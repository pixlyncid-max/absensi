<?php

namespace App\Http\Controllers\Public;

use App\Actions\RecordAttendanceAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAttendanceRequest;
use App\Http\Resources\PublicSeminarResource;
use App\Models\Seminar;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class SeminarAttendanceController extends Controller
{
    public function home(Request $request): Response|RedirectResponse
    {
        $activeSeminar = Seminar::query()
            ->acceptingAttendance()
            ->orderBy('starts_at')
            ->first();

        if ($activeSeminar !== null) {
            return redirect()->route('public.seminar.landing', ['slug' => $activeSeminar->slug]);
        }

        $upcomingSeminar = Seminar::query()
            ->where('attendance_opens_at', '>', now())
            ->orderBy('attendance_opens_at')
            ->first();

        if ($upcomingSeminar !== null) {
            return Inertia::render('Public/SeminarStatus', [
                'reason' => 'upcoming',
                'seminar' => PublicSeminarResource::make($upcomingSeminar)->resolve($request),
            ]);
        }

        return Inertia::render('Public/SeminarStatus', [
            'reason' => 'no_active_seminar',
            'seminar' => null,
        ]);
    }

    public function landing(Request $request, string $slug): Response|HttpResponse
    {
        $seminar = Seminar::query()->where('slug', $slug)->first();

        if ($seminar === null) {
            return Inertia::render('Public/SeminarStatus', [
                'reason' => 'not_found',
                'seminar' => null,
            ])->toResponse($request)->setStatusCode(404);
        }

        $resource = PublicSeminarResource::make($seminar)->resolve($request);

        if ($resource['availability'] !== 'open') {
            return Inertia::render('Public/SeminarStatus', [
                'reason' => $resource['availability'],
                'seminar' => $resource,
            ]);
        }

        return Inertia::render('Public/SeminarLanding', [
            'seminar' => $resource,
        ]);
    }

    public function create(Request $request, string $slug): Response|RedirectResponse|HttpResponse
    {
        $seminar = Seminar::query()->where('slug', $slug)->first();

        if ($seminar === null) {
            return Inertia::render('Public/SeminarStatus', [
                'reason' => 'not_found',
                'seminar' => null,
            ])->toResponse($request)->setStatusCode(404);
        }

        if (! $seminar->isAcceptingAttendance()) {
            return redirect()->route('public.seminar.landing', ['slug' => $seminar->slug]);
        }

        return Inertia::render('Public/AttendanceForm', [
            'seminar' => PublicSeminarResource::make($seminar)->resolve($request),
        ]);
    }

    public function store(
        StoreAttendanceRequest $request,
        string $slug,
        RecordAttendanceAction $recordAttendance,
    ): RedirectResponse|HttpResponse {
        $seminar = Seminar::query()->where('slug', $slug)->first();

        if ($seminar === null) {
            return Inertia::render('Public/SeminarStatus', [
                'reason' => 'not_found',
                'seminar' => null,
            ])->toResponse($request)->setStatusCode(404);
        }

        if (! $seminar->isAcceptingAttendance()) {
            return redirect()->route('public.seminar.landing', ['slug' => $seminar->slug]);
        }

        $result = $recordAttendance->execute(
            seminar: $seminar,
            data: $request->validated(),
            ipAddress: $request->ip(),
            userAgent: $request->userAgent(),
        );

        $tz = (string) config('app.timezone', 'Asia/Makassar');
        $tzLabel = match ($tz) {
            'Asia/Jakarta' => 'WIB',
            'Asia/Makassar' => 'WITA',
            'Asia/Jayapura' => 'WIT',
            default => $tz,
        };

        $attendedAt = $result['attendance']->attended_at
            ->copy()
            ->timezone($tz)
            ->locale('id');

        $request->session()->put("attendance_receipt.{$seminar->slug}", [
            'full_name' => $result['attendance']->full_name,
            'seminar_title' => $seminar->title,
            'attended_at_label' => sprintf(
                '%s, %s %s',
                $attendedAt->translatedFormat('l, j F Y'),
                $attendedAt->format('H.i'),
                $tzLabel,
            ),
            'duplicate' => $result['duplicate'],
        ]);

        return redirect()->route('public.seminar.success', ['slug' => $seminar->slug]);
    }

    public function success(Request $request, string $slug): Response|RedirectResponse|HttpResponse
    {
        $seminar = Seminar::query()->where('slug', $slug)->first();

        if ($seminar === null) {
            return Inertia::render('Public/SeminarStatus', [
                'reason' => 'not_found',
                'seminar' => null,
            ])->toResponse($request)->setStatusCode(404);
        }

        $receipt = $request->session()->get("attendance_receipt.{$seminar->slug}");

        if (! is_array($receipt)) {
            return redirect()->route('public.seminar.landing', ['slug' => $seminar->slug]);
        }

        return Inertia::render('Public/AttendanceSuccess', [
            'receipt' => $receipt,
            'seminarSlug' => $seminar->slug,
        ]);
    }
}
