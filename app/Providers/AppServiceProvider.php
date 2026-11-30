<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Carbon::setLocale(config('app.locale', 'id'));

        RateLimiter::for('attendance-submit', function (Request $request) {
            $slug = (string) $request->route('slug', 'unknown');

            return Limit::perMinute(10)
                ->by($request->ip().'|'.$slug)
                ->response(function (Request $request, array $headers) {
                    return back()
                        ->withErrors([
                            'email' => 'Terlalu banyak percobaan pengiriman. Silakan tunggu satu menit lalu coba lagi.',
                        ])
                        ->withHeaders($headers);
                });
        });

        RateLimiter::for('admin-login', function (Request $request) {
            $email = mb_strtolower(trim((string) $request->input('email')));

            return Limit::perMinute(5)
                ->by($request->ip().'|'.$email)
                ->response(function (Request $request, array $headers) {
                    return back()
                        ->withErrors([
                            'email' => 'Terlalu banyak percobaan login. Silakan tunggu satu menit sebelum mencoba lagi.',
                        ])
                        ->withHeaders($headers);
                });
        });

        RateLimiter::for('admin-export', function (Request $request) {
            return Limit::perMinute(20)->by((string) ($request->user()?->id ?: $request->ip()));
        });
    }
}
