<?php

namespace App\Services;

use App\Models\Seminar;
use Google\Client as GoogleClient;
use Google\Service\Drive;
use Google\Service\Drive\Permission;
use Google\Service\Sheets;
use Google\Service\Sheets\BatchUpdateSpreadsheetRequest;
use Google\Service\Sheets\Spreadsheet;
use Google\Service\Sheets\SpreadsheetProperties;
use Google\Service\Sheets\ValueRange;
use RuntimeException;

class GoogleSpreadsheetExportService
{
    public function __construct(
        private readonly SeminarReportQuery $reportQuery,
    ) {}

    /**
     * Membuat spreadsheet baru di Google Drive menggunakan Service Account
     * dan memberikan akses edit (writer) hanya kepada email admin yang login.
     *
     * @return array{spreadsheet_id: string, spreadsheet_url: string}
     */
    public function export(
        Seminar $seminar,
        string $recipientEmail,
        ?string $dateFrom = null,
        ?string $dateTo = null,
    ): array {
        $credentialsPath = $this->resolveCredentialsPath();

        if (! is_file($credentialsPath) || ! is_readable($credentialsPath)) {
            throw new RuntimeException(
                'File kredensial Google Service Account belum ditemukan di storage/app/google/. Hubungi administrator sistem.',
            );
        }

        $client = new GoogleClient();
        $client->setApplicationName((string) config('app.name', 'Absensi Seminar NSA'));
        $client->setAuthConfig($credentialsPath);
        $client->setScopes([
            Sheets::SPREADSHEETS,
            Drive::DRIVE_FILE,
        ]);

        $sheetsService = new Sheets($client);
        $driveService = new Drive($client);

        $dataset = $this->reportQuery->buildDataset($seminar, $dateFrom, $dateTo);

        $spreadsheet = new Spreadsheet([
            'properties' => new SpreadsheetProperties([
                'title' => sprintf('Rekap Absensi - %s', $seminar->title),
            ]),
        ]);

        $created = $sheetsService->spreadsheets->create($spreadsheet, [
            'fields' => 'spreadsheetId,spreadsheetUrl,sheets.properties.sheetId',
        ]);

        $spreadsheetId = (string) $created->getSpreadsheetId();
        $spreadsheetUrl = (string) ($created->getSpreadsheetUrl()
            ?: "https://docs.google.com/spreadsheets/d/{$spreadsheetId}/edit");
        $firstSheetId = (int) ($created->getSheets()[0]?->getProperties()?->getSheetId() ?? 0);

        $values = [
            ['Nusantara Sustainable Aquatic (NSA) - Rekap Absensi Seminar'],
            ['Judul Seminar', $dataset['seminar_title']],
            ['Tanggal Seminar', $dataset['seminar_date_label']],
            ['Rentang Filter', $dataset['date_range_label']],
            ['Total Peserta', (string) $dataset['total']],
            [],
            $dataset['headings'],
            ...$dataset['rows'],
        ];

        $sheetsService->spreadsheets_values->update(
            $spreadsheetId,
            'A1',
            new ValueRange(['values' => $values]),
            ['valueInputOption' => 'USER_ENTERED'],
        );

        // Format header row (baris ke-7, index 6) & auto-resize kolom
        $sheetsService->spreadsheets->batchUpdate(
            $spreadsheetId,
            new BatchUpdateSpreadsheetRequest([
                'requests' => [
                    [
                        'repeatCell' => [
                            'range' => [
                                'sheetId' => $firstSheetId,
                                'startRowIndex' => 6,
                                'endRowIndex' => 7,
                                'startColumnIndex' => 0,
                                'endColumnIndex' => 7,
                            ],
                            'cell' => [
                                'userEnteredFormat' => [
                                    'textFormat' => ['bold' => true],
                                ],
                            ],
                            'fields' => 'userEnteredFormat.textFormat.bold',
                        ],
                    ],
                    [
                        'autoResizeDimensions' => [
                            'dimensions' => [
                                'sheetId' => $firstSheetId,
                                'dimension' => 'COLUMNS',
                                'startIndex' => 0,
                                'endIndex' => 7,
                            ],
                        ],
                    ],
                ],
            ]),
        );

        // Beri akses edit KHUSUS ke email admin yang sedang login (BUKAN link publik)
        $permission = new Permission([
            'type' => 'user',
            'role' => 'writer',
            'emailAddress' => $recipientEmail,
        ]);

        $driveService->permissions->create($spreadsheetId, $permission, [
            'sendNotificationEmail' => false,
        ]);

        return [
            'spreadsheet_id' => $spreadsheetId,
            'spreadsheet_url' => $spreadsheetUrl,
        ];
    }

    private function resolveCredentialsPath(): string
    {
        $configured = (string) config('absensi.google.service_account_path', '');

        if ($configured === '') {
            return storage_path('app/google/service-account.json');
        }

        if (str_starts_with($configured, '/') || preg_match('/^[A-Za-z]:[\\\\\/]/', $configured) === 1) {
            return $configured;
        }

        return base_path($configured);
    }
}
