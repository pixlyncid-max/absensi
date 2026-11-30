<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Seminar;
use App\Services\AdminDashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request, AdminDashboardService $dashboardService): Response
    {
        $seminars = Seminar::query()
            ->select(['id', 'title', 'slug', 'status', 'starts_at'])
            ->withCount('attendances')
            ->orderByDesc('starts_at')
            ->get()
            ->map(fn (Seminar $seminar) => [
                'id' => $seminar->id,
                'title' => $seminar->title,
                'slug' => $seminar->slug,
                'status' => $seminar->status->value,
                'status_label' => $seminar->status->label(),
                'attendances_count' => $seminar->attendances_count,
            ])
            ->all();

        $selectedSeminarId = $request->integer('seminar_id') ?: null;

        if ($selectedSeminarId !== null && ! collect($seminars)->contains('id', $selectedSeminarId)) {
            $selectedSeminarId = null;
        }

        return Inertia::render('Admin/Dashboard', [
            'seminars' => $seminars,
            'selectedSeminarId' => $selectedSeminarId,
            'metrics' => $dashboardService->getMetrics($selectedSeminarId),
        ]);
    }
}
