<?php

namespace Tests\Feature;

use App\Enums\SeminarStatus;
use App\Models\Attendance;
use App\Models\Seminar;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicAttendanceFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_and_form_render_for_open_seminar_within_attendance_window(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create([
            'title' => 'Seminar Nasional Akuakultur 2026',
            'slug' => 'seminar-nasional-akuakultur-2026',
        ]);

        $this->get("/s/{$seminar->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SeminarLanding')
                ->where('seminar.slug', $seminar->slug)
                ->where('seminar.title', $seminar->title)
                ->where('seminar.availability', 'open'));

        $this->get("/s/{$seminar->slug}/absen")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/AttendanceForm')
                ->where('seminar.slug', $seminar->slug));
    }

    public function test_participant_can_submit_attendance_successfully(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 11, 30, 14, 15, 0, 'Asia/Makassar'));

        try {
            $seminar = Seminar::factory()->acceptingAttendance()->create([
                'title' => 'Seminar Budidaya Berkelanjutan',
                'slug' => 'seminar-budidaya-berkelanjutan',
            ]);

            $response = $this->post("/s/{$seminar->slug}/absen", [
                'email' => 'Andi.Pratama@NSA.or.id',
                'full_name' => 'Andi Pratama',
                'address' => 'Jl. Perintis Kemerdekaan No. 10, Makassar',
                'institution' => 'Universitas Hasanuddin',
                'phone' => '081234567890',
            ]);

            $response->assertRedirect("/s/{$seminar->slug}/berhasil");

            $this->assertDatabaseHas('attendances', [
                'seminar_id' => $seminar->id,
                'email' => 'andi.pratama@nsa.or.id',
                'full_name' => 'Andi Pratama',
                'institution' => 'Universitas Hasanuddin',
                'phone' => '081234567890',
            ]);

            $this->get("/s/{$seminar->slug}/berhasil")
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Public/AttendanceSuccess')
                    ->where('receipt.full_name', 'Andi Pratama')
                    ->where('receipt.seminar_title', 'Seminar Budidaya Berkelanjutan')
                    ->where('receipt.duplicate', false)
                    ->where('receipt.attended_at_label', fn (string $label) => str_contains($label, 'WITA')));
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_duplicate_email_submission_redirects_to_success_with_duplicate_flag(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create([
            'slug' => 'seminar-duplikat-test',
        ]);

        Attendance::factory()->for($seminar)->create([
            'email' => 'peserta@nsa.or.id',
            'full_name' => 'Siti Rahma',
        ]);

        $response = $this->post("/s/{$seminar->slug}/absen", [
            'email' => 'PESERTA@NSA.OR.ID',
            'full_name' => 'Siti Rahma',
            'address' => 'Jl. Ahmad Yani No. 5, Makassar',
            'institution' => 'Dinas Kelautan dan Perikanan',
            'phone' => '081345678901',
        ]);

        $response->assertRedirect("/s/{$seminar->slug}/berhasil");
        $this->assertDatabaseCount('attendances', 1);

        $this->get("/s/{$seminar->slug}/berhasil")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/AttendanceSuccess')
                ->where('receipt.full_name', 'Siti Rahma')
                ->where('receipt.duplicate', true));
    }

    public function test_seminar_outside_attendance_hours_shows_status_and_blocks_submission(): void
    {
        $upcomingSeminar = Seminar::factory()->create([
            'slug' => 'seminar-belum-buka',
            'status' => SeminarStatus::Open,
            'attendance_opens_at' => now()->addHours(2),
            'attendance_closes_at' => now()->addHours(5),
        ]);

        $closedSeminar = Seminar::factory()->create([
            'slug' => 'seminar-sudah-tutup',
            'status' => SeminarStatus::Open,
            'attendance_opens_at' => now()->subHours(5),
            'attendance_closes_at' => now()->subHour(),
        ]);

        $this->get("/s/{$upcomingSeminar->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SeminarStatus')
                ->where('reason', 'upcoming'));

        $this->get("/s/{$closedSeminar->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SeminarStatus')
                ->where('reason', 'closed'));

        $this->get("/s/{$upcomingSeminar->slug}/absen")
            ->assertRedirect("/s/{$upcomingSeminar->slug}");

        $this->post("/s/{$closedSeminar->slug}/absen", [
            'email' => 'telat@nsa.or.id',
            'full_name' => 'Peserta Terlambat',
            'address' => 'Jl. Merdeka No. 1, Makassar',
            'institution' => 'NSA',
            'phone' => '081234567899',
        ])->assertRedirect("/s/{$closedSeminar->slug}");

        $this->assertDatabaseCount('attendances', 0);
    }

    public function test_unknown_seminar_slug_returns_404_status_page(): void
    {
        $this->get('/s/seminar-tidak-terdaftar')
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SeminarStatus')
                ->where('reason', 'not_found')
                ->where('seminar', null));
    }

    public function test_invalid_form_submission_returns_indonesian_validation_errors(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create();

        $this->from("/s/{$seminar->slug}/absen")
            ->post("/s/{$seminar->slug}/absen", [
                'email' => 'bukan-email',
                'full_name' => '',
                'address' => 'abc',
                'institution' => '',
                'phone' => '123',
            ])
            ->assertRedirect("/s/{$seminar->slug}/absen")
            ->assertSessionHasErrors([
                'email' => 'Format email tidak valid. Contoh: nama@email.com.',
                'full_name' => 'Nama lengkap wajib diisi.',
                'address' => 'Alamat minimal 5 karakter.',
                'phone' => 'Nomor handphone minimal 8 digit.',
            ]);

        $this->assertDatabaseCount('attendances', 0);
    }

    public function test_participant_can_submit_with_only_full_name_and_address(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create();

        $this->post("/s/{$seminar->slug}/absen", [
            'email' => '',
            'full_name' => 'Peserta Tanpa Email',
            'address' => 'Jl. Perintis Kemerdekaan No. 1, Makassar',
            'institution' => '',
            'phone' => '',
        ])->assertRedirect("/s/{$seminar->slug}/berhasil");

        $this->post("/s/{$seminar->slug}/absen", [
            'email' => '',
            'full_name' => 'Peserta Kedua Tanpa Email',
            'address' => 'Jl. Pettarani No. 2, Makassar',
            'institution' => '',
            'phone' => '',
        ])->assertRedirect("/s/{$seminar->slug}/berhasil");

        $this->assertDatabaseCount('attendances', 2);
        $this->assertDatabaseHas('attendances', [
            'seminar_id' => $seminar->id,
            'full_name' => 'Peserta Tanpa Email',
            'email' => null,
            'institution' => null,
            'phone' => null,
        ]);
    }

    public function test_direct_visit_to_success_page_without_receipt_redirects_to_landing(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create();

        $this->get("/s/{$seminar->slug}/berhasil")
            ->assertRedirect("/s/{$seminar->slug}");
    }
}
