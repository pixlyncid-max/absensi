<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>500 - Gangguan Sementara | Absensi Seminar NSA</title>
    <style>
        :root {
            --navy: #0b2545;
            --navy-soft: #133b6b;
            --ocean: #0e5a8a;
            --ocean-hover: #0a466d;
            --danger-bg: #feeceb;
            --danger-ink: #b42318;
            --sand: #f7f5f0;
            --surface: #ffffff;
            --border: #d9e2ec;
            --ink-secondary: #334e68;
            --ink-muted: #486581;
        }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            background: var(--sand);
            color: var(--navy);
            font-family: 'Source Sans 3', system-ui, -apple-system, sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
        }
        .card {
            width: 100%;
            max-width: 430px;
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 22px;
            overflow: hidden;
            box-shadow: 0 10px 30px -12px rgba(11, 37, 69, 0.14);
        }
        .hero {
            background: linear-gradient(180deg, var(--navy) 0%, var(--navy-soft) 60%, var(--ocean) 100%);
            color: #ffffff;
            padding: 28px 24px 16px;
            text-align: center;
        }
        .code {
            display: inline-block;
            background: var(--danger-bg);
            color: var(--danger-ink);
            font-weight: 700;
            font-size: 13px;
            padding: 6px 12px;
            border-radius: 8px;
            margin-bottom: 14px;
        }
        .hero h1 {
            margin: 0;
            font-size: 24px;
            line-height: 1.25;
            font-weight: 800;
        }
        .wave {
            display: block;
            width: 100%;
            height: 44px;
            margin-top: 12px;
        }
        .body {
            padding: 20px 24px 28px;
            text-align: center;
        }
        .body p {
            margin: 0 0 22px;
            font-size: 15px;
            line-height: 1.6;
            color: var(--ink-secondary);
        }
        .actions {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }
        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            min-height: 48px;
            padding: 12px 20px;
            border-radius: 12px;
            border: none;
            cursor: pointer;
            background: var(--ocean);
            color: #ffffff;
            text-decoration: none;
            font-weight: 700;
            font-size: 15px;
        }
        .btn:hover { background: var(--ocean-hover); }
        .btn-outline {
            background: var(--surface);
            color: var(--navy);
            border: 1px solid #7b93ab;
        }
        .btn-outline:hover { background: #f0f4f8; }
        .footer {
            margin-top: 20px;
            font-size: 12px;
            color: var(--ink-muted);
        }
    </style>
</head>
<body>
    <main class="card">
        <header class="hero">
            <span class="code">Kesalahan 500</span>
            <h1>Terjadi Gangguan Sementara</h1>
            <svg class="wave" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,44 C260,92 540,4 820,48 C1080,88 1280,58 1440,30 L1440,96 L0,96 Z" fill="rgba(14,165,183,0.28)" />
                <path d="M0,58 C240,18 520,94 840,54 C1120,20 1300,68 1440,48 L1440,96 L0,96 Z" fill="#ffffff" />
            </svg>
        </header>
        <div class="body">
            <p>
                Sistem sedang mengalami kendala teknis. Silakan muat ulang halaman dalam beberapa saat atau hubungi panitia NSA apabila kendala berlanjut.
            </p>
            <div class="actions">
                <button type="button" class="btn" onclick="window.location.reload()">Muat Ulang Halaman</button>
                <a class="btn btn-outline" href="https://www.nsa.or.id" rel="noopener noreferrer">Kunjungi Website NSA</a>
            </div>
            <div class="footer">Nusantara Sustainable Aquatic</div>
        </div>
    </main>
</body>
</html>
