<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Community;
use App\Models\Event;
use App\Models\JoinRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class DashboardController extends Controller
{
    private function ownedCommunitiesQuery(User $user): Builder
    {
        $email = strtolower($user->email);

        return Community::query()->where(function (Builder $q) use ($user, $email) {
            $q->where('organizer_id', $user->id)
                ->orWhereRaw('LOWER(contact_email) = ?', [$email]);
        });
    }

    public function communities(Request $request): JsonResponse
    {
        $communities = $this->ownedCommunitiesQuery($request->user())
            ->with('category')
            ->withCount(['events', 'joinRequests'])
            ->latest()
            ->get();

        return response()->json(['data' => $communities]);
    }

    public function storeCommunity(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:150'],
            'tagline' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'vision' => ['nullable', 'string'],
            'missions' => ['nullable', 'array'],
            'category_slug' => ['required', 'string', 'exists:categories,slug'],
            'district' => ['required', 'string', 'max:80'],
            'address' => ['nullable', 'string', 'max:255'],
            'contact_phone' => ['required', 'string', 'max:40'],
            'contact_email' => ['nullable', 'email', 'max:150'],
            'schedule_summary' => ['nullable', 'string', 'max:255'],
        ]);

        $user = $request->user();
        $category = Category::where('slug', $data['category_slug'])->firstOrFail();

        $baseSlug = Str::slug($data['name']) ?: 'komunitas';
        $slug = $baseSlug;
        if (Community::where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.substr((string) now()->timestamp, -4);
        }

        $community = Community::create([
            'slug' => $slug,
            'name' => $data['name'],
            'tagline' => $data['tagline'],
            'description' => $data['description'],
            'vision' => $data['vision'] ?? "Menjadi ruang kolaborasi {$category->name} yang terbuka di Kota Pekanbaru.",
            'missions' => $data['missions'] ?? [
                'Menyelenggarakan kegiatan rutin terbuka bagi anggota baru.',
                'Membangun kolaborasi positif di lingkungan Kota Pekanbaru.',
            ],
            'category_id' => $category->id,
            'tags' => [$category->name, 'Pekanbaru'],
            'district' => $data['district'],
            'address' => $data['address'] ?? "{$data['district']}, Kota Pekanbaru",
            'founded_date' => now()->toDateString(),
            'member_count' => 1,
            'is_active' => true,
            'status' => 'pending',
            'contact_phone' => $data['contact_phone'],
            'contact_email' => $data['contact_email'] ?? $user->email,
            'socials' => ['instagram' => 'https://instagram.com'],
            'organizer_id' => $user->id,
            'schedule_summary' => $data['schedule_summary'] ?? 'Akhir pekan · Kegiatan rutin',
        ]);

        return response()->json([
            'message' => 'Pengajuan komunitas baru dikirim ke antrean moderator.',
            'data' => $community->load('category'),
        ], 201);
    }

    public function updateCommunity(Request $request, int $id): JsonResponse
    {
        $community = $this->ownedCommunitiesQuery($request->user())->find($id);

        if (! $community) {
            return response()->json(['message' => 'Komunitas tidak ditemukan atau bukan milik akun ini.'], 404);
        }

        if (in_array($community->status, ['pending', 'suspended'], true)) {
            return response()->json([
                'message' => 'Profil terkunci selama menunggu persetujuan atau sedang ditangguhkan.',
            ], 403);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:3', 'max:150'],
            'tagline' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'vision' => ['nullable', 'string'],
            'category_slug' => ['sometimes', 'string', 'exists:categories,slug'],
            'district' => ['sometimes', 'required', 'string', 'max:80'],
            'address' => ['nullable', 'string', 'max:255'],
            'contact_phone' => ['sometimes', 'required', 'string', 'max:40'],
            'contact_email' => ['sometimes', 'required', 'email', 'max:150'],
            'schedule_summary' => ['nullable', 'string', 'max:255'],
        ]);

        if (isset($data['category_slug'])) {
            $category = Category::where('slug', $data['category_slug'])->firstOrFail();
            $data['category_id'] = $category->id;
            unset($data['category_slug']);
        }

        if ($community->status === 'revision') {
            $data['status'] = 'pending';
        }

        $community->update($data);

        return response()->json([
            'message' => 'Profil komunitas berhasil diperbarui.',
            'data' => $community->fresh('category'),
        ]);
    }

    public function events(Request $request): JsonResponse
    {
        $ownedIds = $this->ownedCommunitiesQuery($request->user())->pluck('id');

        $query = Event::with('community:id,slug,name,status')
            ->whereIn('community_id', $ownedIds)
            ->latest();

        if ($cid = $request->integer('community_id')) {
            $query->where('community_id', $cid);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeEvent(Request $request): JsonResponse
    {
        $data = $request->validate([
            'community_id' => ['required', 'integer'],
            'title' => ['required', 'string', 'min:3', 'max:180'],
            'description' => ['required', 'string'],
            'event_type' => ['sometimes', Rule::in(['Seminar', 'Workshop', 'Aksi Sosial', 'Kompetisi', 'Acara Budaya', 'Lainnya'])],
            'event_date' => ['required', 'date'],
            'time_range' => ['required', 'string', 'max:60'],
            'district' => ['required', 'string', 'max:80'],
            'venue' => ['required', 'string', 'max:255'],
            'mode' => ['sometimes', Rule::in(['Luring', 'Daring', 'Hibrida'])],
            'capacity' => ['sometimes', 'integer', 'min:5'],
            'status' => ['sometimes', Rule::in(['available', 'upcoming', 'ended'])],
            'cover_url' => ['nullable', 'url'],
            'registration_info' => ['nullable', 'string'],
        ]);

        $community = $this->ownedCommunitiesQuery($request->user())->find($data['community_id']);

        if (! $community) {
            return response()->json(['message' => 'Komunitas tidak ditemukan atau bukan milik akun ini.'], 404);
        }

        if ($community->status !== 'approved') {
            return response()->json([
                'message' => 'Komunitas belum disetujui, belum dapat menerbitkan kegiatan.',
            ], 403);
        }

        $slug = (Str::slug($data['title']) ?: 'event').'-'.substr((string) now()->timestamp, -4);

        $event = Event::create([
            ...$data,
            'slug' => $slug,
            'event_type' => $data['event_type'] ?? 'Workshop',
            'mode' => $data['mode'] ?? 'Luring',
            'capacity' => $data['capacity'] ?? 100,
            'status' => $data['status'] ?? 'available',
            'registered_count' => 0,
        ]);

        return response()->json([
            'message' => 'Kegiatan baru berhasil diterbitkan.',
            'data' => $event->load('community:id,slug,name'),
        ], 201);
    }

    public function updateEvent(Request $request, int $id): JsonResponse
    {
        $ownedIds = $this->ownedCommunitiesQuery($request->user())->pluck('id');
        $event = Event::with('community')->whereIn('community_id', $ownedIds)->find($id);

        if (! $event) {
            return response()->json(['message' => 'Kegiatan tidak ditemukan.'], 404);
        }

        if ($event->community->status !== 'approved') {
            return response()->json([
                'message' => 'Komunitas belum disetujui, tidak dapat mengubah kegiatan.',
            ], 403);
        }

        $data = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'min:3', 'max:180'],
            'description' => ['sometimes', 'required', 'string'],
            'event_type' => ['sometimes', Rule::in(['Seminar', 'Workshop', 'Aksi Sosial', 'Kompetisi', 'Acara Budaya', 'Lainnya'])],
            'event_date' => ['sometimes', 'required', 'date'],
            'time_range' => ['sometimes', 'required', 'string', 'max:60'],
            'district' => ['sometimes', 'required', 'string', 'max:80'],
            'venue' => ['sometimes', 'required', 'string', 'max:255'],
            'mode' => ['sometimes', Rule::in(['Luring', 'Daring', 'Hibrida'])],
            'capacity' => ['sometimes', 'integer', 'min:5'],
            'status' => ['sometimes', Rule::in(['available', 'upcoming', 'ended'])],
            'cover_url' => ['nullable', 'url'],
            'registration_info' => ['nullable', 'string'],
        ]);

        $event->update($data);

        return response()->json([
            'message' => 'Kegiatan berhasil diperbarui.',
            'data' => $event->fresh('community:id,slug,name'),
        ]);
    }

    public function deleteEvent(Request $request, int $id): JsonResponse
    {
        $ownedIds = $this->ownedCommunitiesQuery($request->user())->pluck('id');
        $event = Event::whereIn('community_id', $ownedIds)->find($id);

        if (! $event) {
            return response()->json(['message' => 'Kegiatan tidak ditemukan.'], 404);
        }

        $event->delete();

        return response()->json(['message' => 'Kegiatan berhasil dihapus.']);
    }

    public function joinRequests(Request $request): JsonResponse
    {
        $ownedIds = $this->ownedCommunitiesQuery($request->user())->pluck('id');

        $query = JoinRequest::with('community:id,slug,name')
            ->whereIn('community_id', $ownedIds)
            ->latest();

        if ($cid = $request->integer('community_id')) {
            $query->where('community_id', $cid);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function updateJoinRequestStatus(Request $request, int $id): JsonResponse
    {
        $ownedIds = $this->ownedCommunitiesQuery($request->user())->pluck('id');
        $joinRequest = JoinRequest::with('community')->whereIn('community_id', $ownedIds)->find($id);

        if (! $joinRequest) {
            return response()->json(['message' => 'Pengajuan anggota tidak ditemukan.'], 404);
        }

        if ($joinRequest->community->status !== 'approved') {
            return response()->json([
                'message' => 'Komunitas belum disetujui, tidak dapat memproses pengajuan anggota.',
            ], 403);
        }

        $data = $request->validate([
            'status' => ['required', Rule::in(['pending', 'accepted', 'rejected'])],
            'organizer_note' => ['nullable', 'string', 'max:500'],
        ]);

        $joinRequest->update($data);

        return response()->json([
            'message' => 'Status pengajuan anggota berhasil diperbarui.',
            'data' => $joinRequest->fresh(),
        ]);
    }
}
