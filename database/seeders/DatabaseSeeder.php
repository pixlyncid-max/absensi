<?php

namespace Database\Seeders;

use App\Enums\SeminarStatus;
use App\Models\Attendance;
use App\Models\Seminar;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => (string) config('absensi.admin.email')],
            [
                'name' => (string) config('absensi.admin.name'),
                'password' => (string) config('absensi.admin.password'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ],
        );

        $activeSeminar = Seminar::updateOrCreate(
            ['slug' => 'budidaya-perikanan-berkelanjutan-2026'],
            [
                'title' => 'Seminar Nasional Budidaya Perikanan Berkelanjutan 2026',
                'description' => 'Forum diskusi praktis mengenai manajemen kualitas air, pakan ramah lingkungan, dan ketertelusuran produk akuakultur bersama praktisi dan akademisi kelautan.',
                'venue' => 'Auditorium Nusantara Sustainable Aquatic, Makassar',
                'starts_at' => now()->subHour(),
                'ends_at' => now()->addHours(4),
                'attendance_opens_at' => now()->subHours(2),
                'attendance_closes_at' => now()->addHours(5),
                'cover_image' => null,
                'status' => SeminarStatus::Open,
            ],
        );

        $pastSeminar = Seminar::updateOrCreate(
            ['slug' => 'pengelolaan-ekosistem-pesisir-mangrove-2026'],
            [
                'title' => 'Lokakarya Pengelolaan Ekosistem Pesisir & Mangrove',
                'description' => 'Pelatihan lapangan dan pemaparan kebijakan rehabilitasi kawasan pesisir untuk mendukung produktivitas tambak tradisional yang berkelanjutan.',
                'venue' => 'Aula Balai Riset Perikanan Budidaya, Maros',
                'starts_at' => now()->subDays(7)->setTime(9, 0),
                'ends_at' => now()->subDays(7)->setTime(14, 0),
                'attendance_opens_at' => now()->subDays(7)->setTime(8, 0),
                'attendance_closes_at' => now()->subDays(7)->setTime(14, 30),
                'cover_image' => null,
                'status' => SeminarStatus::Closed,
            ],
        );

        if ($activeSeminar->attendances()->count() === 0) {
            Attendance::factory()
                ->count(18)
                ->for($activeSeminar)
                ->create([
                    'attended_at' => fn () => now()->subMinutes(fake()->numberBetween(5, 90)),
                ]);
        }

        if ($pastSeminar->attendances()->count() === 0) {
            Attendance::factory()
                ->count(12)
                ->for($pastSeminar)
                ->create([
                    'attended_at' => fn () => now()->subDays(7)->setTime(8, fake()->numberBetween(15, 55)),
                ]);
        }
    }
}
