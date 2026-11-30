<?php

namespace Tests\Feature;

use App\Exports\SeminarAttendanceExport;
use App\Models\Attendance;
use App\Models\ReportExport;
use App\Models\Seminar;
use App\Models\User;
use App\Services\GoogleSpreadsheetExportService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Maatwebsite\Excel\Facades\Excel;
use Mockery\MockInterface;
use RuntimeException;
use Tests\TestCase;

class AdminReportExportTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_export_seminar_attendance_to_excel_with_date_range_filter(): void
    {
        Excel::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        $seminar = Seminar::factory()->create([
            'title' => 'Seminar Nasional Akuakultur',
            'slug' => 'seminar-nasional-akuakultur',
        ]);

        Attendance::factory()->for($seminar)->create([
            'full_name' => 'Peserta Dalam Rentang',
            'email' => 'dalam@nsa.or.id',
            'attended_at' => Carbon::create(2026, 11, 20, 10, 0, 0, 'Asia/Makassar'),
        ]);

        Attendance::factory()->for($seminar)->create([
            'full_name' => 'Peserta Luar Rentang',
            'email' => 'luar@nsa.or.id',
            'attended_at' => Carbon::create(2026, 11, 10, 10, 0, 0, 'Asia/Makassar'),
        ]);

        $this->actingAs($admin)
            ->get("/admin/reports/export-excel?seminar_id={$seminar->id}&date_from=2026-11-18&date_to=2026-11-22")
            ->assertOk();

        Excel::assertDownloaded('rekap-absensi-seminar-nasional-akuakultur.xlsx', function (SeminarAttendanceExport $export): bool {
            $rows = $export->array();

            // Baris 7 (index 6) adalah heading 7 kolom, baris 8 (index 7) adalah peserta pertama
            return $rows[6] === ['No', 'Waktu Hadir', 'Nama Lengkap', 'Email', 'Asal Instansi', 'Alamat', 'No. HP']
                && count($rows) === 8
                && $rows[7][2] === 'Peserta Dalam Rentang'
                && $rows[7][3] === 'dalam@nsa.or.id';
        });
    }

    public function test_admin_can_export_seminar_attendance_to_pdf(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $seminar = Seminar::factory()->create([
            'slug' => 'seminar-pdf-test',
        ]);

        Attendance::factory()->count(2)->for($seminar)->create();

        $response = $this->actingAs($admin)
            ->get("/admin/reports/export-pdf?seminar_id={$seminar->id}");

        $response->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $response->headers->get('content-type'));
    }

    public function test_google_spreadsheet_export_job_runs_and_shares_edit_access_with_logged_in_admin(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin.laporan@nsa.or.id',
            'role' => 'admin',
        ]);
        $seminar = Seminar::factory()->create(['slug' => 'seminar-gsheet-test']);

        $this->mock(GoogleSpreadsheetExportService::class, function (MockInterface $mock) use ($seminar, $admin): void {
            $mock->shouldReceive('export')
                ->once()
                ->withArgs(function (Seminar $passedSeminar, string $recipientEmail, ?string $dateFrom, ?string $dateTo) use ($seminar, $admin): bool {
                    return $passedSeminar->id === $seminar->id
                        && $recipientEmail === $admin->email
                        && $dateFrom === '2026-11-01'
                        && $dateTo === '2026-11-30';
                })
                ->andReturn([
                    'spreadsheet_id' => 'sheet-mock-123',
                    'spreadsheet_url' => 'https://docs.google.com/spreadsheets/d/sheet-mock-123/edit',
                ]);
        });

        $response = $this->actingAs($admin)
            ->postJson('/admin/reports/export-google', [
                'seminar_id' => $seminar->id,
                'date_from' => '2026-11-01',
                'date_to' => '2026-11-30',
            ]);

        $response->assertStatus(202)
            ->assertJson([
                'status' => ReportExport::STATUS_COMPLETED,
                'spreadsheet_url' => 'https://docs.google.com/spreadsheets/d/sheet-mock-123/edit',
            ]);

        $exportId = $response->json('export_id');

        $this->actingAs($admin)
            ->getJson("/admin/reports/exports/{$exportId}")
            ->assertOk()
            ->assertJson([
                'status' => ReportExport::STATUS_COMPLETED,
                'spreadsheet_url' => 'https://docs.google.com/spreadsheets/d/sheet-mock-123/edit',
            ]);

        // Admin lain tidak boleh membaca status ekspor milik admin ini
        $otherAdmin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($otherAdmin)
            ->getJson("/admin/reports/exports/{$exportId}")
            ->assertForbidden();
    }

    public function test_google_spreadsheet_export_records_friendly_error_when_service_fails(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $seminar = Seminar::factory()->create();

        $this->mock(GoogleSpreadsheetExportService::class, function (MockInterface $mock): void {
            $mock->shouldReceive('export')
                ->once()
                ->andThrow(new RuntimeException('File kredensial Google Service Account belum ditemukan di storage/app/google/.'));
        });

        $response = $this->actingAs($admin)
            ->postJson('/admin/reports/export-google', [
                'seminar_id' => $seminar->id,
            ]);

        $response->assertStatus(202)
            ->assertJson([
                'status' => ReportExport::STATUS_FAILED,
                'error_message' => 'File kredensial Google Service Account belum ditemukan di storage/app/google/.',
            ]);
    }
}
