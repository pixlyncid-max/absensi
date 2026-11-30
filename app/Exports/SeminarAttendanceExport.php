<?php

namespace App\Exports;

use App\Models\Seminar;
use App\Services\SeminarReportQuery;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class SeminarAttendanceExport implements FromArray, ShouldAutoSize, WithStyles, WithTitle
{
    public function __construct(
        private readonly Seminar $seminar,
        private readonly ?string $dateFrom = null,
        private readonly ?string $dateTo = null,
    ) {}

    /**
     * @return list<list<int|string>>
     */
    public function array(): array
    {
        $dataset = app(SeminarReportQuery::class)->buildDataset(
            $this->seminar,
            $this->dateFrom,
            $this->dateTo,
        );

        return [
            ['Nusantara Sustainable Aquatic (NSA) - Rekap Absensi Seminar'],
            ['Judul Seminar', $dataset['seminar_title']],
            ['Tanggal Seminar', $dataset['seminar_date_label']],
            ['Rentang Filter', $dataset['date_range_label']],
            ['Total Peserta', (string) $dataset['total']],
            [],
            $dataset['headings'],
            ...$dataset['rows'],
        ];
    }

    public function title(): string
    {
        return 'Rekap Absensi';
    }

    /**
     * @return array<int|string, array<string, mixed>>
     */
    public function styles(Worksheet $sheet): array
    {
        return [
            1 => ['font' => ['bold' => true, 'size' => 13]],
            7 => ['font' => ['bold' => true]],
        ];
    }
}
