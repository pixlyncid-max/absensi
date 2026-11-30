<?php

use App\Http\Controllers\Admin\AttendanceController as AdminAttendanceController;
use App\Http\Controllers\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Admin\SeminarController as AdminSeminarController;
use App\Http\Controllers\Public\SeminarAttendanceController;
use Illuminate\Support\Facades\Route;

Route::get('/', [SeminarAttendanceController::class, 'home'])->name('public.home');

// Halaman publik peserta (tanpa link ke admin)
Route::prefix('s')->name('public.seminar.')->group(function (): void {
    Route::get('/{slug}', [SeminarAttendanceController::class, 'landing'])->name('landing');
    Route::get('/{slug}/absen', [SeminarAttendanceController::class, 'create'])->name('form');
    Route::post('/{slug}/absen', [SeminarAttendanceController::class, 'store'])
        ->middleware('throttle:attendance-submit')
        ->name('store');
    Route::get('/{slug}/berhasil', [SeminarAttendanceController::class, 'success'])->name('success');
});

// Area Admin (noindex + proteksi khusus admin)
Route::prefix('admin')
    ->name('admin.')
    ->middleware('admin.noindex')
    ->group(function (): void {
        Route::get('/login', [AdminAuthController::class, 'showLogin'])->name('login');
        Route::post('/login', [AdminAuthController::class, 'login'])
            ->middleware('throttle:admin-login')
            ->name('login.store');

        Route::middleware('admin')->group(function (): void {
            Route::post('/logout', [AdminAuthController::class, 'logout'])->name('logout');

            Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');

            Route::get('/seminars', [AdminSeminarController::class, 'index'])->name('seminars.index');
            Route::get('/seminars/create', [AdminSeminarController::class, 'create'])->name('seminars.create');
            Route::post('/seminars', [AdminSeminarController::class, 'store'])->name('seminars.store');
            Route::get('/seminars/{seminar}/edit', [AdminSeminarController::class, 'edit'])->name('seminars.edit');
            Route::put('/seminars/{seminar}', [AdminSeminarController::class, 'update'])->name('seminars.update');
            Route::patch('/seminars/{seminar}/toggle-status', [AdminSeminarController::class, 'toggleStatus'])
                ->name('seminars.toggle-status');
            Route::delete('/seminars/{seminar}', [AdminSeminarController::class, 'destroy'])->name('seminars.destroy');

            Route::get('/attendances', [AdminAttendanceController::class, 'index'])->name('attendances.index');
            Route::get('/attendances/{attendance}', [AdminAttendanceController::class, 'show'])->name('attendances.show');

            Route::get('/reports', [AdminReportController::class, 'index'])->name('reports.index');
            Route::get('/reports/export-excel', [AdminReportController::class, 'exportExcel'])
                ->middleware('throttle:admin-export')
                ->name('reports.export-excel');
            Route::get('/reports/export-pdf', [AdminReportController::class, 'exportPdf'])
                ->middleware('throttle:admin-export')
                ->name('reports.export-pdf');
            Route::post('/reports/export-google', [AdminReportController::class, 'exportGoogle'])
                ->middleware('throttle:admin-export')
                ->name('reports.export-google');
            Route::get('/reports/exports/{reportExport}', [AdminReportController::class, 'exportStatus'])
                ->name('reports.exports.status');
        });
    });
