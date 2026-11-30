<?php

namespace Tests\Feature;

use App\Models\Seminar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityAndProductionTest extends TestCase
{
    use RefreshDatabase;

    public function test_security_headers_are_present_on_public_and_admin_responses(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create();

        $this->get("/s/{$seminar->slug}")
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

        $this->get('/admin/login')
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    public function test_admin_login_is_rate_limited_after_five_attempts(): void
    {
        User::factory()->create([
            'email' => 'ratelimit@nsa.or.id',
            'password' => 'benar123',
            'role' => 'admin',
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->from('/admin/login')->post('/admin/login', [
                'email' => 'ratelimit@nsa.or.id',
                'password' => 'salah-terus',
            ])->assertRedirect('/admin/login');
        }

        $this->from('/admin/login')
            ->post('/admin/login', [
                'email' => 'ratelimit@nsa.or.id',
                'password' => 'salah-terus',
            ])
            ->assertRedirect('/admin/login')
            ->assertSessionHasErrors([
                'email' => 'Terlalu banyak percobaan login. Silakan tunggu satu menit sebelum mencoba lagi.',
            ]);
    }

    public function test_public_attendance_submit_is_rate_limited(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create([
            'slug' => 'seminar-rate-limit-test',
        ]);

        for ($i = 0; $i < 10; $i++) {
            $this->post("/s/{$seminar->slug}/absen", [
                'email' => "peserta{$i}@nsa.or.id",
                'full_name' => "Peserta {$i}",
                'address' => 'Jl. Pantai Losari No. 1, Makassar',
                'institution' => 'NSA',
                'phone' => '081234567890',
            ])->assertRedirect("/s/{$seminar->slug}/berhasil");
        }

        $this->from("/s/{$seminar->slug}/absen")
            ->post("/s/{$seminar->slug}/absen", [
                'email' => 'peserta11@nsa.or.id',
                'full_name' => 'Peserta 11',
                'address' => 'Jl. Pantai Losari No. 1, Makassar',
                'institution' => 'NSA',
                'phone' => '081234567890',
            ])
            ->assertRedirect("/s/{$seminar->slug}/absen")
            ->assertSessionHasErrors([
                'email' => 'Terlalu banyak percobaan pengiriman. Silakan tunggu satu menit lalu coba lagi.',
            ]);
    }

    public function test_custom_nsa_404_page_renders_on_unknown_route(): void
    {
        $this->get('/halaman-yang-tidak-pernah-ada')
            ->assertNotFound()
            ->assertSee('Halaman Tidak Ditemukan')
            ->assertSee('Nusantara Sustainable Aquatic')
            ->assertDontSee('/admin/login');
    }

    public function test_robots_txt_disallows_admin_area(): void
    {
        $robotsPath = is_file(base_path('robots.txt'))
            ? base_path('robots.txt')
            : public_path('robots.txt');

        $robots = file_get_contents($robotsPath);

        $this->assertIsString($robots);
        $this->assertStringContainsString('Disallow: /admin', $robots);
    }
}
