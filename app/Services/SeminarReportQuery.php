<?php

namespace App\Services;

use App\Models\Attendance;
use App\Models\Seminar;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class SeminarReportQuery
{
    /**
     * @return Builder<Attendance>
     */
    public function query(Seminar $seminar, ?string $dateFrom = null, ?string $dateTo = null): Builder
    {
        $tz = (string) config('app.timezone', 'Asia/Makassar');

        return Attendance::query()
            ->where('seminar_id', $seminar->id)
            ->when($dateFrom !== null && $dateFrom !== '', function (Builder $query) use ($dateFrom, $tz): void {
                $start = Carbon::createFromFormat('Y-m-d', $dateFrom, $tz)->startOfDay();
                $query->where('attended_at', '>=', $start);
            })
            ->when($dateTo !== null && $dateTo !== '', function (Builder $query) use ($dateTo, $tz): void {
                $end = Carbon::createFromFormat('Y-m-d', $dateTo, $tz)->endOfDay();
                $query->where('attended_at', '<=', $end);
            })
            ->orderBy('attended_at');
    }

    /**
     * @return array{
     *     seminar_title: string,
     *     seminar_date_label: string,
     *     date_range_label: string,
     *     total: int,
     *     headings: list<string>,
     *     rows: list<list<int|string>>
     * }
     */
    public function buildDataset(Seminar $seminar, ?string $dateFrom = null, ?string $dateTo = null): array
    {
        $tz = (string) config('app.timezone', 'Asia/Makassar');
        $tzLabel = match ($tz) {
            'Asia/Jakarta' => 'WIB',
            'Asia/Makassar' => 'WITA',
            'Asia/Jayapura' => 'WIT',
            default => $tz,
        };

        /** @var Collection<int, Attendance> $attendances */
        $attendances = $this->query($seminar, $dateFrom, $dateTo)->get();

        $rows = $attendances->values()->map(function (Attendance $attendance, int $index) use ($tz, $tzLabel): array {
            $attendedAt = $attendance->attended_at?->copy()->timezone($tz)->locale('id');

            return [
                $index + 1,
                $attendedAt ? sprintf('%s %s', $attendedAt->format('d/m/Y H.i'), $tzLabel) : '-',
                $attendance->full_name,
                $attendance->email ?: '-',
                $attendance->institution ?: '-',
                $attendance->address,
                $attendance->phone ?: '-',
            ];
        })->all();

        $seminarDate = $seminar->starts_at?->copy()->timezone($tz)->locale('id')->translatedFormat('l, j F Y') ?? '-';

        $dateRangeLabel = 'Semua Tanggal';
        if ($dateFrom && $dateTo) {
            $fromFmt = Carbon::createFromFormat('Y-m-d', $dateFrom, $tz)->locale('id')->translatedFormat('j M Y');
            $toFmt = Carbon::createFromFormat('Y-m-d', $dateTo, $tz)->locale('id')->translatedFormat('j M Y');
            $dateRangeLabel = "{$fromFmt} s.d. {$toFmt}";
        } elseif ($dateFrom) {
            $fromFmt = Carbon::createFromFormat('Y-m-d', $dateFrom, $tz)->locale('id')->translatedFormat('j M Y');
            $dateRangeLabel = "Mulai {$fromFmt}";
        } elseif ($dateTo) {
            $toFmt = Carbon::createFromFormat('Y-m-d', $dateTo, $tz)->locale('id')->translatedFormat('j M Y');
            $dateRangeLabel = "Sampai {$toFmt}";
        }

        return [
            'seminar_title' => $seminar->title,
            'seminar_date_label' => $seminarDate,
            'date_range_label' => $dateRangeLabel,
            'total' => count($rows),
            'headings' => [
                'No',
                'Waktu Hadir',
                'Nama Lengkap',
                'Email',
                'Asal Instansi',
                'Alamat',
                'No. HP',
            ],
            'rows' => $rows,
        ];
    }
}
