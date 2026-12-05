<?php

namespace Tests\Feature;

use App\Models\Community;
use App\Models\User;
use Database\Seeders\BlocorexSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BlocorexApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(BlocorexSeeder::class);
    }

    public function test_public_communities_only_returns_approved(): void
    {
        $response = $this->getJson('/api/communities');

        $response->assertOk();
        $this->assertCount(9, $response->json('data'));
    }

    public function test_public_register_blocks_internal_staff_roles(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Penyusup',
            'email' => 'penyusup@example.com',
            'password' => 'secret123',
            'role' => 'admin',
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors(['role']);
    }

    public function test_join_request_requires_uu_pdp_consent(): void
    {
        $fail = $this->postJson('/api/communities/komunitas-pendidikan-riau/join-requests', [
            'applicant_name' => 'Budi Santoso',
            'contact' => '0812-3344-5566',
            'reason' => 'Saya ingin ikut belajar dan berkontribusi dalam kegiatan literasi.',
            'consent_accepted' => false,
        ]);

        $fail->assertStatus(422)->assertJsonValidationErrors(['consent_accepted']);

        $ok = $this->postJson('/api/communities/komunitas-pendidikan-riau/join-requests', [
            'applicant_name' => 'Budi Santoso',
            'contact' => '0812-3344-5566',
            'reason' => 'Saya ingin ikut belajar dan berkontribusi dalam kegiatan literasi.',
            'consent_accepted' => true,
        ]);

        $ok->assertCreated()->assertJsonPath('data.status', 'pending');
    }

    public function test_pending_community_cannot_publish_event_until_approved(): void
    {
        $salsabila = User::where('email', 'literasipanam@blocorex.id')->firstOrFail();
        $panam = Community::where('slug', 'komunitas-literasi-panam')->firstOrFail();

        Sanctum::actingAs($salsabila);

        $blocked = $this->postJson('/api/dashboard/events', [
            'community_id' => $panam->id,
            'title' => 'Bedah Buku Akhir Pekan',
            'description' => 'Diskusi buku terbuka untuk mahasiswa Panam.',
            'event_date' => '2026-07-10',
            'time_range' => '15.30 - 17.30 WIB',
            'district' => 'Tuah Madani',
            'venue' => 'Taman Kampus Tuah Madani',
        ]);

        $blocked->assertForbidden();

        // Moderator approves community
        $moderator = User::where('email', 'moderator@blocorex.id')->firstOrFail();
        Sanctum::actingAs($moderator);

        $this->patchJson("/api/admin/communities/{$panam->id}/moderate", [
            'status' => 'approved',
        ])->assertOk()->assertJsonPath('data.status', 'approved');

        // Now Salsabila can publish the event
        Sanctum::actingAs($salsabila);

        $created = $this->postJson('/api/dashboard/events', [
            'community_id' => $panam->id,
            'title' => 'Bedah Buku Akhir Pekan',
            'description' => 'Diskusi buku terbuka untuk mahasiswa Panam.',
            'event_date' => '2026-07-10',
            'time_range' => '15.30 - 17.30 WIB',
            'district' => 'Tuah Madani',
            'venue' => 'Taman Kampus Tuah Madani',
        ]);

        $created->assertCreated()->assertJsonPath('data.title', 'Bedah Buku Akhir Pekan');
    }

    public function test_rbac_isolates_admin_and_moderator_permissions(): void
    {
        $member = User::where('email', 'aditya@mahasiswa.umri.ac.id')->firstOrFail();
        Sanctum::actingAs($member);
        $this->getJson('/api/admin/stats')->assertForbidden();

        $moderator = User::where('email', 'moderator@blocorex.id')->firstOrFail();
        Sanctum::actingAs($moderator);
        $this->getJson('/api/admin/stats')->assertOk();
        $this->postJson('/api/admin/categories', [
            'name' => 'Olahraga',
            'description' => 'Aktif bergerak bersama warga',
        ])->assertForbidden();

        $admin = User::where('email', 'admin@blocorex.id')->firstOrFail();
        Sanctum::actingAs($admin);
        $this->postJson('/api/admin/categories', [
            'name' => 'Olahraga',
            'description' => 'Aktif bergerak bersama warga',
        ])->assertCreated()->assertJsonPath('data.slug', 'olahraga');
    }
}
