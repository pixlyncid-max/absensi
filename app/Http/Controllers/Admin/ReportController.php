<?php

namespace App\Http\Controllers\Admin;

use App\Exports\SeminarAttendanceExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ReportFilterRequest;
use App\Jobs\ExportSeminarToGoogleSheetsJob;
use App\Models\ReportExport;
use App\Models\Seminar;
use App\Services\SeminarReportQuery;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class ReportController extends Controller
{
    public function __construct(
        private readonly SeminarReportQuery $reportQuery,
    ) {}

    public function index(Request $request): Response
    {
        $seminars = Seminar::query()
            ->select(['id', 'title', 'slug', 'starts_at', 'ends_at'])
            ->withCount('attendances')
            ->orderByDesc('starts_at')
            ->get();

        $selectedSeminarId = $request->integer('seminar_id') ?: ($seminars->first()?->id);
        $selectedSeminar = $seminars->firstWhere('id', $selectedSeminarId);

        $dateFrom = $this->sanitizeDate($request->query('date_from'));
        $dateTo = $this->sanitizeDate($request->query('date_to'));

        $totalAttendees = $selectedSeminar
            ? $this->reportQuery->query($selectedSeminar, $dateFrom, $dateTo)->count()
            : 0;

        $tz = (string) config('app.timezone', 'Asia/Makassar');

        return Inertia::render('Admin/Reports/Index', [
            'seminars' => $seminars->map(fn (Seminar $seminar) => [
                'id' => $seminar->id,
                'title' => $seminar->title,
                'slug' => $seminar->slug,
                'attendances_count' => $seminar->attendances_count,
                'date_label' => $seminar->starts_at?->copy()->timezone($tz)->locale('id')->translatedFormat('j M Y'),
            ])->all(),
            'filters' => [
                'seminar_id' => $selectedSeminar?->id,
                'date_from' => $dateFrom ?? '',
                'date_to' => $dateTo ?? '',
            ],
            'totalAttendees' => $totalAttendees,
        ]);
    }

    public function exportExcel(ReportFilterRequest $request): BinaryFileResponse
    {
        $seminar = Seminar::query()->findOrFail($request->integer('seminar_id'));
        $dateFrom = $request->validated('date_from');
        $dateTo = $request->validated('date_to');

        $filename = sprintf('rekap-absensi-%s.xlsx', $seminar->slug);

        return Excel::download(
            new SeminarAttendanceExport($seminar, $dateFrom, $dateTo),
            $filename,
        );
    }

    public function exportPdf(ReportFilterRequest $request): HttpResponse
    {
        $seminar = Seminar::query()->findOrFail($request->integer('seminar_id'));
        $dateFrom = $request->validated('date_from');
        $dateTo = $request->validated('date_to');

        $dataset = $this->reportQuery->buildDataset($seminar, $dateFrom, $dateTo);

        $logoPath = is_file(public_path('images/LOGO ASOSIASI.png'))
            ? public_path('images/LOGO ASOSIASI.png')
            : public_path('images/logo/Logo NSA.png');
        $logoBase64 = is_file($logoPath)
            ? 'data:image/png;base64,'.base64_encode((string) file_get_contents($logoPath))
            : null;

        $tz = (string) config('app.timezone', 'Asia/Makassar');
        $tzLabel = match ($tz) {
            'Asia/Jakarta' => 'WIB',
            'Asia/Makassar' => 'WITA',
            'Asia/Jayapura' => 'WIT',
            default => $tz,
        };

        $printedAt = sprintf(
            '%s, %s %s',
            now($tz)->locale('id')->translatedFormat('j F Y'),
            now($tz)->format('H.i'),
            $tzLabel,
        );

        $pdf = Pdf::loadView('reports.seminar-pdf', [
            'dataset' => $dataset,
            'logoBase64' => $logoBase64,
            'printedAt' => $printedAt,
        ])->setPaper('a4', 'landscape');

        return $pdf->download(sprintf('rekap-absensi-%s.pdf', $seminar->slug));
    }

    public function exportGoogle(ReportFilterRequest $request): JsonResponse
    {
        $seminar = Seminar::query()->findOrFail($request->integer('seminar_id'));

        $reportExport = ReportExport::query()->create([
            'user_id' => $request->user()->id,
            'seminar_id' => $seminar->id,
            'type' => 'google_sheets',
            'status' => ReportExport::STATUS_QUEUED,
            'date_from' => $request->validated('date_from'),
            'date_to' => $request->validated('date_to'),
        ]);

        ExportSeminarToGoogleSheetsJob::dispatch($reportExport->id);

        return response()->json([
            'export_id' => $reportExport->id,
            'status' => $reportExport->fresh()->status,
            'spreadsheet_url' => $reportExport->fresh()->spreadsheet_url,
            'error_message' => $reportExport->fresh()->error_message,
        ], 202);
    }

    public function exportStatus(Request $request, ReportExport $reportExport): JsonResponse
    {
        if ($reportExport->user_id !== $request->user()?->id) {
            abort(403, 'Anda tidak memiliki akses ke status ekspor ini.');
        }

        return response()->json([
            'export_id' => $reportExport->id,
            'status' => $reportExport->status,
            'spreadsheet_url' => $reportExport->spreadsheet_url,
            'error_message' => $reportExport->error_message,
        ]);
    }

    private function sanitizeDate(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return preg_match('/^\d{4}-\d{2}-\d{2}$/', $trimmed) === 1 ? $trimmed : null;
    }
}
