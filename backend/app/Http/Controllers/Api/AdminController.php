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
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function stats(): JsonResponse
    {
        return response()->json([
            'data' => [
                'communities_total' => Community::count(),
                'communities_approved' => Community::where('status', 'approved')->count(),
                'communities_pending' => Community::where('status', 'pending')->count(),
                'events_total' => Event::count(),
                'join_requests_total' => JoinRequest::count(),
                'join_requests_responded' => JoinRequest::where('status', '!=', 'pending')->count(),
                'reports_open' => Report::where('status', 'open')->count(),
                'reports_total' => Report::count(),
            ],
        ]);
    }

    public function communities(Request $request): JsonResponse
    {
        $query = Community::with(['category', 'organizer:id,name,email'])->latest();

        if ($status = $request->string('status')->trim()->toString()) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        return response()->json(['data' => $query->get()]);
    }

    public function moderateCommunity(Request $request, int $id): JsonResponse
    {
        $community = Community::find($id);

        if (! $community) {
            return response()->json(['message' => 'Komunitas tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'status' => ['required', Rule::in(['approved', 'revision', 'suspended', 'pending'])],
            'review_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $community->update([
            'status' => $data['status'],
            'review_note' => $data['status'] === 'approved' ? null : ($data['review_note'] ?? $community->review_note),
        ]);

        return response()->json([
            'message' => 'Status moderasi komunitas berhasil diperbarui.',
            'data' => $community->fresh(['category', 'organizer:id,name,email']),
        ]);
    }

    public function reports(): JsonResponse
    {
        return response()->json([
            'data' => Report::latest()->get(),
        ]);
    }

    public function updateReportStatus(Request $request, int $id): JsonResponse
    {
        $report = Report::find($id);

        if (! $report) {
            return response()->json(['message' => 'Laporan tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'status' => ['required', Rule::in(['open', 'resolved', 'dismissed'])],
        ]);

        $report->update($data);

        return response()->json([
            'message' => 'Status laporan berhasil diperbarui.',
            'data' => $report->fresh(),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'description' => ['nullable', 'string', 'max:255'],
            'icon_name' => ['nullable', 'string', 'max:60'],
            'accent_hex' => ['nullable', 'string', 'max:16'],
            'tint_hex' => ['nullable', 'string', 'max:16'],
        ]);

        $slug = Str::slug($data['name']) ?: 'kategori-'.now()->timestamp;
        if (Category::where('slug', $slug)->exists()) {
            $slug .= '-'.substr((string) now()->timestamp, -3);
        }

        $category = Category::create([
            'slug' => $slug,
            'name' => $data['name'],
            'description' => $data['description'] ?? 'Ruang kolaborasi komunitas lokal',
            'icon_name' => $data['icon_name'] ?? 'Users',
            'accent_hex' => $data['accent_hex'] ?? '#0B63F6',
            'tint_hex' => $data['tint_hex'] ?? '#EFF6FF',
        ]);

        return response()->json([
            'message' => 'Kategori baru berhasil ditambahkan.',
            'data' => $category,
        ], 201);
    }

    public function updateCategory(Request $request, int $id): JsonResponse
    {
        $category = Category::find($id);

        if (! $category) {
            return response()->json(['message' => 'Kategori tidak ditemukan.'], 404);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:80'],
            'description' => ['nullable', 'string', 'max:255'],
            'icon_name' => ['nullable', 'string', 'max:60'],
            'accent_hex' => ['nullable', 'string', 'max:16'],
            'tint_hex' => ['nullable', 'string', 'max:16'],
        ]);

        $category->update($data);

        return response()->json([
            'message' => 'Kategori berhasil diperbarui.',
            'data' => $category->fresh(),
        ]);
    }

    public function deleteCategory(int $id): JsonResponse
    {
        $category = Category::withCount('communities')->find($id);

        if (! $category) {
            return response()->json(['message' => 'Kategori tidak ditemukan.'], 404);
        }

        if ($category->communities_count > 0) {
            return response()->json([
                'message' => 'Kategori tidak dapat dihapus karena masih digunakan oleh komunitas.',
            ], 422);
        }

        $category->delete();

        return response()->json(['message' => 'Kategori berhasil dihapus.']);
    }
}
