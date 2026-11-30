<?php

namespace Tests\Feature;

use App\Enums\SeminarStatus;
use App\Models\Attendance;
use App\Models\Seminar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminAccessAndFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_any_admin_pages_and_is_redirected_to_admin_login(): void
    {
        $seminar = Seminar::factory()->create();
        $attendance = Attendance::factory()->for($seminar)->create();

        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/seminars')->assertRedirect('/admin/login');
        $this->get('/admin/seminars/create')->assertRedirect('/admin/login');
        $this->post('/admin/seminars', [])->assertRedirect('/admin/login');
        $this->get("/admin/seminars/{$seminar->id}/edit")->assertRedirect('/admin/login');
        $this->patch("/admin/seminars/{$seminar->id}/toggle-status")->assertRedirect('/admin/login');
        $this->delete("/admin/seminars/{$seminar->id}")->assertRedirect('/admin/login');
        $this->get('/admin/attendances')->assertRedirect('/admin/login');
        $this->get("/admin/attendances/{$attendance->id}")->assertRedirect('/admin/login');
        $this->get('/admin/reports')->assertRedirect('/admin/login');
    }

    public function test_non_admin_user_receives_403_on_admin_routes(): void
    {
        $nonAdmin = User::factory()->create(['role' => 'viewer']);

        $this->actingAs($nonAdmin)->get('/admin')->assertForbidden();
        $this->actingAs($nonAdmin)->get('/admin/seminars')->assertForbidden();
        $this->actingAs($nonAdmin)->get('/admin/attendances')->assertForbidden();
    }

    public function test_admin_pages_and_login_send_noindex_header(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->get('/admin/login')
            ->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow');

        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    public function test_admin_can_login_and_logout(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@nsa.or.id',
            'password' => 'rahasia123',
            'role' => 'admin',
        ]);

        $this->from('/admin/login')
            ->post('/admin/login', [
                'email' => 'admin@nsa.or.id',
                'password' => 'salah-password',
            ])
            ->assertRedirect('/admin/login')
            ->assertSessionHasErrors('email');

        $this->assertGuest();

        $this->post('/admin/login', [
            'email' => 'admin@nsa.or.id',
            'password' => 'rahasia123',
            'remember' => true,
        ])->assertRedirect('/admin');

        $this->assertAuthenticatedAs($admin);

        $this->post('/admin/logout')->assertRedirect('/admin/login');
        $this->assertGuest();
    }

    public function test_admin_dashboard_returns_metrics_without_attendance_percentage(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $seminar = Seminar::factory()->acceptingAttendance()->create();

        Attendance::factory()->count(3)->for($seminar)->create([
            'institution' => 'Universitas Hasanuddin',
            'attended_at' => now(),
        ]);

        Attendance::factory()->count(2)->for($seminar)->create([
            'institution' => 'Dinas Kelautan dan Perikanan',
            'attended_at' => now()->subDays(2),
        ]);

        $this->actingAs($admin)
            ->get("/admin?seminar_id={$seminar->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->where('metrics.total_attendees', 5)
                ->where('metrics.today_attendees', 3)
                ->has('metrics.hourly_attendance')
                ->where('metrics.top_institutions.0.institution', 'Universitas Hasanuddin')
                ->where('metrics.top_institutions.0.count', 3));
    }

    public function test_admin_can_crud_seminar_toggle_status_and_upload_cover(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['role' => 'admin']);
        $startsAt = now()->addDay()->setTime(9, 0)->format('Y-m-d\TH:i');
        $endsAt = now()->addDay()->setTime(13, 0)->format('Y-m-d\TH:i');
        $opensAt = now()->addDay()->setTime(8, 30)->format('Y-m-d\TH:i');
        $closesAt = now()->addDay()->setTime(13, 30)->format('Y-m-d\TH:i');

        $this->actingAs($admin)
            ->post('/admin/seminars', [
                'title' => 'Seminar Perikanan Lestari',
                'slug' => 'seminar-perikanan-lestari',
                'description' => 'Diskusi budidaya ramah lingkungan.',
                'venue' => 'Makassar',
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'attendance_opens_at' => $opensAt,
                'attendance_closes_at' => $closesAt,
                'status' => SeminarStatus::Draft->value,
                'cover_image' => UploadedFile::fake()->create('cover.jpg', 100, 'image/jpeg'),
            ])
            ->assertRedirect('/admin/seminars');

        $seminar = Seminar::query()->where('slug', 'seminar-perikanan-lestari')->firstOrFail();
        $this->assertNotNull($seminar->cover_image);

        // Toggle draft -> open
        $this->actingAs($admin)
            ->patch("/admin/seminars/{$seminar->id}/toggle-status")
            ->assertRedirect();

        $this->assertSame(SeminarStatus::Open, $seminar->fresh()->status);

        // Update title
        $this->actingAs($admin)
            ->put("/admin/seminars/{$seminar->id}", [
                'title' => 'Seminar Perikanan Lestari 2026',
                'slug' => 'seminar-perikanan-lestari',
                'description' => 'Deskripsi baru.',
                'venue' => 'Auditorium NSA',
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'attendance_opens_at' => $opensAt,
                'attendance_closes_at' => $closesAt,
                'status' => SeminarStatus::Open->value,
            ])
            ->assertRedirect('/admin/seminars');

        $this->assertSame('Seminar Perikanan Lestari 2026', $seminar->fresh()->title);

        // Delete seminar
        $this->actingAs($admin)
            ->delete("/admin/seminars/{$seminar->id}")
            ->assertRedirect('/admin/seminars');

        $this->assertDatabaseMissing('seminars', ['id' => $seminar->id]);
    }

    public function test_admin_can_search_filter_and_view_attendance_detail(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $seminarA = Seminar::factory()->create(['title' => 'Seminar A']);
        $seminarB = Seminar::factory()->create(['title' => 'Seminar B']);

        $target = Attendance::factory()->for($seminarA)->create([
            'full_name' => 'Rahmat Hidayat',
            'email' => 'rahmat@nsa.or.id',
            'institution' => 'Balai Riset Maros',
        ]);

        Attendance::factory()->for($seminarB)->create([
            'full_name' => 'Peserta Lain',
            'email' => 'lain@nsa.or.id',
            'institution' => 'Instansi Lain',
        ]);

        $this->actingAs($admin)
            ->get("/admin/attendances?search=Rahmat&seminar_id={$seminarA->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Attendances/Index')
                ->where('attendances.total', 1)
                ->where('attendances.data.0.full_name', 'Rahmat Hidayat'));

        $this->actingAs($admin)
            ->get("/admin/attendances/{$target->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Attendances/Show')
                ->where('attendance.full_name', 'Rahmat Hidayat')
                ->where('attendance.seminar_title', 'Seminar A'));
    }
}
