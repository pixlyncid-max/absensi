<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\AdminAttendanceResource;
use App\Models\Attendance;
use App\Models\Seminar;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $seminarId = $request->integer('seminar_id') ?: null;

        $attendances = Attendance::query()
            ->with('seminar:id,title,slug')
            ->when($seminarId !== null, fn ($query) => $query->where('seminar_id', $seminarId))
            ->when($search !== '', function ($query) use ($search): void {
                $like = '%'.$search.'%';
                $query->where(function ($sub) use ($like): void {
                    $sub->where('full_name', 'like', $like)
                        ->orWhere('institution', 'like', $like)
                        ->orWhere('email', 'like', $like);
                });
            })
            ->orderByDesc('attended_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Attendance $attendance) => AdminAttendanceResource::make($attendance)->resolve($request));

        $seminars = Seminar::query()
            ->select(['id', 'title'])
            ->orderByDesc('starts_at')
            ->get()
            ->map(fn (Seminar $seminar) => [
                'id' => $seminar->id,
                'title' => $seminar->title,
            ])
            ->all();

        return Inertia::render('Admin/Attendances/Index', [
            'attendances' => $attendances,
            'seminars' => $seminars,
            'filters' => [
                'search' => $search,
                'seminar_id' => $seminarId,
            ],
        ]);
    }

    public function show(Request $request, Attendance $attendance): Response
    {
        $attendance->load('seminar:id,title,slug');

        return Inertia::render('Admin/Attendances/Show', [
            'attendance' => AdminAttendanceResource::make($attendance)->resolve($request),
        ]);
    }
}
