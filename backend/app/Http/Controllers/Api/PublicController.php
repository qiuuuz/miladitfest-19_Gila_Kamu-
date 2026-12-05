<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Community;
use App\Models\Event;
use App\Models\JoinRequest;
use App\Models\Report;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PublicController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = Category::withCount([
            'communities' => fn ($q) => $q->where('status', 'approved'),
        ])->get();

        return response()->json(['data' => $categories]);
    }

    public function communities(Request $request): JsonResponse
    {
        $query = Community::with(['category', 'organizer:id,name,email'])
            ->where('status', 'approved');

        if ($cat = $request->string('kategori')->trim()->toString()) {
            if ($cat !== 'all') {
                $query->whereHas('category', fn ($q) => $q->where('slug', $cat));
            }
        }

        if ($district = $request->string('kecamatan')->trim()->toString()) {
            if ($district !== 'all') {
                $query->where('district', $district);
            }
        }

        if ($q = $request->string('q')->trim()->toString()) {
            $query->where(function ($sub) use ($q) {
                $sub->where('name', 'like', "%{$q}%")
                    ->orWhere('tagline', 'like', "%{$q}%")
                    ->orWhere('description', 'like', "%{$q}%")
                    ->orWhere('district', 'like', "%{$q}%");
            });
        }

        $sort = $request->string('sort', 'popular')->toString();
        if ($sort === 'name') {
            $query->orderBy('name');
        } elseif ($sort === 'newest') {
            $query->latest();
        } else {
            $query->orderByDesc('member_count');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function showCommunity(Request $request, string $slug): JsonResponse
    {
        $community = Community::with([
            'category',
            'organizer:id,name,email',
            'events' => fn ($q) => $q->orderBy('event_date'),
            'joinRequests' => fn ($q) => $q->latest(),
        ])->where('slug', $slug)->first();

        if (! $community) {
            return response()->json(['message' => 'Komunitas tidak ditemukan.'], 404);
        }

        if ($community->status !== 'approved') {
            $user = $request->user('sanctum');
            $canPreview = $user && (
                $user->isPlatformStaff()
                || $user->id === $community->organizer_id
                || strtolower($user->email) === strtolower($community->contact_email)
            );

            if (! $canPreview) {
                return response()->json(['message' => 'Komunitas belum tersedia untuk publik.'], 404);
            }
        }

        return response()->json(['data' => $community]);
    }

    public function submitJoinRequest(Request $request, string $slug): JsonResponse
    {
        $community = Community::where('slug', $slug)->first();

        if (! $community || $community->status !== 'approved') {
            return response()->json([
                'message' => 'Komunitas belum disetujui sehingga belum dapat menerima pengajuan anggota.',
            ], 403);
        }

        $data = $request->validate([
            'applicant_name' => ['required', 'string', 'min:2', 'max:120'],
            'contact' => ['required', 'string', 'min:6', 'max:150'],
            'reason' => ['required', 'string', 'min:12', 'max:1000'],
            'consent_accepted' => ['required', 'accepted'],
        ], [
            'applicant_name.min' => 'Nama lengkap minimal 2 karakter.',
            'contact.min' => 'Masukkan nomor WhatsApp atau email aktif untuk tindak lanjut pengurus.',
            'reason.min' => 'Tuliskan alasan singkat atau minat kontribusimu (minimal 12 karakter).',
            'consent_accepted.accepted' => 'Kamu perlu menyetujui tujuan pengumpulan data minimum.',
        ]);

        $user = $request->user('sanctum');

        $joinRequest = JoinRequest::create([
            'community_id' => $community->id,
            'user_id' => $user?->id,
            'applicant_name' => trim($data['applicant_name']),
            'contact' => trim($data['contact']),
            'reason' => trim($data['reason']),
            'consent_accepted' => true,
            'status' => 'pending',
        ]);

        return response()->json([
            'message' => 'Permintaan bergabung berhasil dikirim.',
            'data' => $joinRequest,
        ], 201);
    }

    public function events(Request $request): JsonResponse
    {
        $query = Event::with('community:id,slug,name,district')
            ->whereHas('community', fn ($q) => $q->where('status', 'approved'));

        if ($type = $request->string('type')->trim()->toString()) {
            if ($type !== 'all') {
                $query->where('event_type', $type);
            }
        }

        if ($status = $request->string('status')->trim()->toString()) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        if ($district = $request->string('kecamatan')->trim()->toString()) {
            if ($district !== 'all') {
                $query->where('district', $district);
            }
        }

        if ($q = $request->string('q')->trim()->toString()) {
            $query->where(function ($sub) use ($q) {
                $sub->where('title', 'like', "%{$q}%")
                    ->orWhere('description', 'like', "%{$q}%")
                    ->orWhere('venue', 'like', "%{$q}%")
                    ->orWhere('district', 'like', "%{$q}%");
            });
        }

        $sort = $request->string('sort', 'recent')->toString();
        if ($sort === 'capacity') {
            $query->orderByDesc('capacity');
        } elseif ($sort === 'newest') {
            $query->orderBy('event_date');
        } else {
            $query->latest()->orderBy('event_date');
        }

        return response()->json(['data' => $query->get()]);
    }

    public function showEvent(string $idOrSlug): JsonResponse
    {
        $event = Event::with('community:id,slug,name,district,contact_phone,contact_email')
            ->where(function ($q) use ($idOrSlug) {
                $q->where('slug', $idOrSlug);
                if (ctype_digit($idOrSlug)) {
                    $q->orWhere('id', (int) $idOrSlug);
                }
            })->first();

        if (! $event) {
            return response()->json(['message' => 'Kegiatan tidak ditemukan.'], 404);
        }

        return response()->json(['data' => $event]);
    }

    public function registerEvent(Request $request, string $idOrSlug): JsonResponse
    {
        $event = Event::where(function ($q) use ($idOrSlug) {
            $q->where('slug', $idOrSlug);
            if (ctype_digit($idOrSlug)) {
                $q->orWhere('id', (int) $idOrSlug);
            }
        })->first();

        if (! $event) {
            return response()->json(['message' => 'Kegiatan tidak ditemukan.'], 404);
        }

        if ($event->status === 'ended') {
            return response()->json(['message' => 'Kegiatan ini telah berakhir.'], 422);
        }

        if ($event->registered_count >= $event->capacity) {
            return response()->json(['message' => 'Kuota peserta sudah penuh.'], 422);
        }

        $request->validate([
            'participant_name' => ['required', 'string', 'min:2', 'max:120'],
            'participant_contact' => ['required', 'string', 'min:6', 'max:150'],
        ]);

        $event->increment('registered_count');
        $event->refresh();

        return response()->json([
            'message' => 'Pendaftaran kehadiran kegiatan berhasil dicatat.',
            'data' => $event,
        ]);
    }

    public function submitReport(Request $request): JsonResponse
    {
        $data = $request->validate([
            'target_type' => ['required', Rule::in(['community', 'event'])],
            'target_id' => ['required', 'integer'],
            'target_name' => ['required', 'string', 'max:150'],
            'reporter_name' => ['required', 'string', 'min:2', 'max:120'],
            'reporter_contact' => ['required', 'string', 'min:5', 'max:150'],
            'reason' => ['required', 'string', 'max:200'],
            'details' => ['nullable', 'string', 'max:1000'],
        ]);

        $report = Report::create([
            ...$data,
            'status' => 'open',
        ]);

        return response()->json([
            'message' => 'Laporan berhasil dikirim ke Administrator BlocoreX.',
            'data' => $report,
        ], 201);
    }
}
