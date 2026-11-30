<?php

namespace Database\Factories;

use App\Models\Attendance;
use App\Models\Seminar;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Attendance>
 */
class AttendanceFactory extends Factory
{
    protected $model = Attendance::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'seminar_id' => Seminar::factory(),
            'email' => fake()->unique()->safeEmail(),
            'full_name' => fake()->name(),
            'address' => fake()->streetAddress() . ', ' . fake()->city(),
            'institution' => fake()->randomElement([
                'Dinas Kelautan dan Perikanan Sulawesi Selatan',
                'Universitas Hasanuddin - FIKP',
                'Balai Riset Perikanan Budidaya Air Payau Maros',
                'Politeknik Pertanian Negeri Pangkep',
                'Koperasi Pembudidaya Rumput Laut Nusantara',
                'Nusantara Sustainable Aquatic',
                'Kelompok Pembudidaya Ikan Mina Bahari',
                'PT Samudra Akuakultur Indonesia',
            ]),
            'phone' => '08' . fake()->numerify('##########'),
            'attended_at' => now()->subMinutes(fake()->numberBetween(1, 180)),
            'ip_address' => fake()->ipv4(),
            'user_agent' => fake()->userAgent(),
        ];
    }
}
