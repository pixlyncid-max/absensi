<?php

namespace Database\Factories;

use App\Enums\SeminarStatus;
use App\Models\Seminar;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Seminar>
 */
class SeminarFactory extends Factory
{
    protected $model = Seminar::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = 'Seminar ' . fake()->words(4, true);
        $startsAt = now()->addDays(fake()->numberBetween(1, 14))->setTime(9, 0);
        $endsAt = (clone $startsAt)->addHours(4);

        return [
            'title' => Str::title($title),
            'slug' => Str::slug($title) . '-' . Str::lower(Str::random(5)),
            'description' => fake()->paragraph(2),
            'venue' => fake()->randomElement([
                'Auditorium Nusantara Sustainable Aquatic, Makassar',
                'Ballroom Hotel Pantai Losari, Makassar',
                'Gedung Pertemuan Kelautan & Perikanan, Kendari',
                'Aula Balai Riset Perikanan Budidaya, Maros',
            ]),
            'starts_at' => $startsAt,
            'ends_at' => $endsAt,
            'attendance_opens_at' => (clone $startsAt)->subMinutes(30),
            'attendance_closes_at' => (clone $endsAt)->addMinutes(30),
            'cover_image' => null,
            'status' => SeminarStatus::Draft,
        ];
    }

    public function draft(): static
    {
        return $this->state(fn () => [
            'status' => SeminarStatus::Draft,
        ]);
    }

    public function open(): static
    {
        return $this->state(fn () => [
            'status' => SeminarStatus::Open,
        ]);
    }

    public function closed(): static
    {
        return $this->state(fn () => [
            'status' => SeminarStatus::Closed,
        ]);
    }

    public function acceptingAttendance(): static
    {
        $startsAt = now()->subHour();
        $endsAt = now()->addHours(3);

        return $this->state(fn () => [
            'status' => SeminarStatus::Open,
            'starts_at' => $startsAt,
            'ends_at' => $endsAt,
            'attendance_opens_at' => now()->subMinutes(90),
            'attendance_closes_at' => now()->addHours(3),
        ]);
    }
}
