<?php

namespace Tests\Feature;

use App\Enums\SeminarStatus;
use App\Models\Attendance;
use App\Models\Seminar;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AttendanceUniquenessTest extends TestCase
{
    use RefreshDatabase;

    public function test_same_email_cannot_be_recorded_twice_for_the_same_seminar(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create();

        Attendance::factory()->for($seminar)->create([
            'email' => 'peserta@nsa.or.id',
        ]);

        $this->expectException(QueryException::class);

        Attendance::factory()->for($seminar)->create([
            'email' => 'peserta@nsa.or.id',
        ]);
    }

    public function test_email_is_normalized_so_case_variants_cannot_duplicate_in_same_seminar(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create();

        $first = Attendance::factory()->for($seminar)->create([
            'email' => '  Budi.Santoso@NSA.OR.ID  ',
        ]);

        $this->assertSame('budi.santoso@nsa.or.id', $first->email);

        $this->expectException(QueryException::class);

        Attendance::factory()->for($seminar)->create([
            'email' => 'budi.santoso@nsa.or.id',
        ]);
    }

    public function test_same_email_can_attend_different_seminars(): void
    {
        $firstSeminar = Seminar::factory()->acceptingAttendance()->create();
        $secondSeminar = Seminar::factory()->acceptingAttendance()->create();

        Attendance::factory()->for($firstSeminar)->create([
            'email' => 'peserta@nsa.or.id',
        ]);

        Attendance::factory()->for($secondSeminar)->create([
            'email' => 'peserta@nsa.or.id',
        ]);

        $this->assertDatabaseCount('attendances', 2);
        $this->assertSame(1, $firstSeminar->attendances()->count());
        $this->assertSame(1, $secondSeminar->attendances()->count());
    }

    public function test_seminar_accepting_attendance_scope_filters_by_status_and_time_window(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 11, 30, 10, 0, 0, 'Asia/Makassar'));

        try {
            $this->assertSame('Asia/Makassar', config('app.timezone'));

            $active = Seminar::factory()->create([
                'status' => SeminarStatus::Open,
                'attendance_opens_at' => now()->subMinutes(30),
                'attendance_closes_at' => now()->addHours(2),
            ]);

            $draft = Seminar::factory()->create([
                'status' => SeminarStatus::Draft,
                'attendance_opens_at' => now()->subMinutes(30),
                'attendance_closes_at' => now()->addHours(2),
            ]);

            $closed = Seminar::factory()->create([
                'status' => SeminarStatus::Closed,
                'attendance_opens_at' => now()->subMinutes(30),
                'attendance_closes_at' => now()->addHours(2),
            ]);

            $notOpenedYet = Seminar::factory()->create([
                'status' => SeminarStatus::Open,
                'attendance_opens_at' => now()->addMinutes(15),
                'attendance_closes_at' => now()->addHours(2),
            ]);

            $alreadyEnded = Seminar::factory()->create([
                'status' => SeminarStatus::Open,
                'attendance_opens_at' => now()->subHours(3),
                'attendance_closes_at' => now()->subMinutes(1),
            ]);

            $acceptingIds = Seminar::query()->acceptingAttendance()->pluck('id')->all();

            $this->assertSame([$active->id], $acceptingIds);
            $this->assertTrue($active->isAcceptingAttendance());
            $this->assertFalse($draft->isAcceptingAttendance());
            $this->assertFalse($closed->isAcceptingAttendance());
            $this->assertFalse($notOpenedYet->isAcceptingAttendance());
            $this->assertFalse($alreadyEnded->isAcceptingAttendance());
        } finally {
            Carbon::setTestNow();
        }
    }
}
