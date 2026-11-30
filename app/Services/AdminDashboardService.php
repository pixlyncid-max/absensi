<?php

namespace App\Services;

use App\Models\Attendance;
use Illuminate\Support\Facades\DB;

class AdminDashboardService
{
    /**
     * @return array{
     *     total_attendees: int,
     *     today_attendees: int,
     *     hourly_attendance: list<array{hour: string, count: int}>,
     *     top_institutions: list<array{institution: string, count: int}>
     * }
     */
    public function getMetrics(?int $seminarId = null): array
    {
        $tz = (string) config('app.timezone', 'Asia/Makassar');
        $todayStart = now($tz)->startOfDay();
        $todayEnd = now($tz)->endOfDay();

        $baseQuery = Attendance::query()
            ->when($seminarId !== null, fn ($q) => $q->where('seminar_id', $seminarId));

        $totalAttendees = (clone $baseQuery)->count();

        $todayAttendees = (clone $baseQuery)
            ->whereBetween('attended_at', [$todayStart, $todayEnd])
            ->count();

        // Group attendance timestamps by hour in app timezone (DB-driver agnostic for MySQL & SQLite tests)
        $hourlyBuckets = [];
        $timestamps = (clone $baseQuery)
            ->orderBy('attended_at')
            ->pluck('attended_at');

        foreach ($timestamps as $timestamp) {
            if ($timestamp === null) {
                continue;
            }
            $hourKey = $timestamp->copy()->timezone($tz)->format('H:00');
            $hourlyBuckets[$hourKey] = ($hourlyBuckets[$hourKey] ?? 0) + 1;
        }

        ksort($hourlyBuckets);

        $hourlyAttendance = [];
        foreach ($hourlyBuckets as $hour => $count) {
            $hourlyAttendance[] = [
                'hour' => $hour,
                'count' => $count,
            ];
        }

        $topInstitutions = (clone $baseQuery)
            ->whereNotNull('institution')
            ->where('institution', '!=', '')
            ->select('institution', DB::raw('COUNT(*) as total'))
            ->groupBy('institution')
            ->orderByDesc('total')
            ->orderBy('institution')
            ->limit(5)
            ->get()
            ->map(fn ($row) => [
                'institution' => (string) $row->institution,
                'count' => (int) $row->total,
            ])
            ->all();

        return [
            'total_attendees' => $totalAttendees,
            'today_attendees' => $todayAttendees,
            'hourly_attendance' => $hourlyAttendance,
            'top_institutions' => $topInstitutions,
        ];
    }
}
