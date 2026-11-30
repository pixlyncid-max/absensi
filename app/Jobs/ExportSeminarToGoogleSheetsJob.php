<?php

namespace App\Jobs;

use App\Models\ReportExport;
use App\Services\GoogleSpreadsheetExportService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

class ExportSeminarToGoogleSheetsJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    public int $timeout = 120;

    public function __construct(
        public readonly int $reportExportId,
    ) {}

    public function handle(GoogleSpreadsheetExportService $exportService): void
    {
        $reportExport = ReportExport::query()
            ->with(['seminar', 'user'])
            ->find($this->reportExportId);

        if ($reportExport === null || $reportExport->seminar === null || $reportExport->user === null) {
            return;
        }

        $reportExport->update([
            'status' => ReportExport::STATUS_PROCESSING,
            'error_message' => null,
        ]);

        try {
            $result = $exportService->export(
                seminar: $reportExport->seminar,
                recipientEmail: $reportExport->user->email,
                dateFrom: $reportExport->date_from?->format('Y-m-d'),
                dateTo: $reportExport->date_to?->format('Y-m-d'),
            );

            $reportExport->update([
                'status' => ReportExport::STATUS_COMPLETED,
                'spreadsheet_id' => $result['spreadsheet_id'],
                'spreadsheet_url' => $result['spreadsheet_url'],
                'error_message' => null,
            ]);
        } catch (Throwable $exception) {
            $reportExport->update([
                'status' => ReportExport::STATUS_FAILED,
                'error_message' => $exception->getMessage() ?: 'Gagal mengekspor data ke Google Spreadsheet.',
            ]);
        }
    }
}
