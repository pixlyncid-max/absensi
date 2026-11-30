<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        @if (request()->is('admin') || request()->is('admin/*'))
            <meta name="robots" content="noindex, nofollow" />
        @endif
        <title inertia>{{ config('app.name', 'Absensi Seminar NSA') }}</title>
        @if (file_exists(public_path('images/LOGO ASOSIASI.png')))
            <link rel="icon" type="image/png" href="/images/LOGO%20ASOSIASI.png" />
        @endif
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Source+Sans+3:wght@400;500;600;700&display=swap"
            rel="stylesheet"
        />
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
        @inertiaHead
    </head>
    <body class="min-h-screen bg-nsa-sand text-nsa-ink antialiased">
        @inertia
    </body>
</html>
