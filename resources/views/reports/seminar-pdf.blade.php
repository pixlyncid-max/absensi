<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8" />
    <title>Rekap Absensi - {{ $dataset['seminar_title'] }}</title>
    <style>
        @page {
            margin: 18mm 14mm;
        }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 10px;
            color: #0b2545;
            margin: 0;
            padding: 0;
        }
        .kop {
            width: 100%;
            border-bottom: 3px solid #0b2545;
            padding-bottom: 10px;
            margin-bottom: 14px;
        }
        .kop-accent {
            height: 3px;
            background-color: #0ea5b7;
            margin-top: -12px;
            margin-bottom: 14px;
        }
        .kop-table {
            width: 100%;
            border-collapse: collapse;
        }
        .kop-table td {
            vertical-align: middle;
        }
        .kop-logo {
            width: 72px;
        }
        .kop-logo img {
            max-width: 64px;
            max-height: 48px;
        }
        .kop-org {
            font-size: 15px;
            font-weight: bold;
            color: #0b2545;
            margin: 0 0 2px 0;
        }
        .kop-sub {
            font-size: 10px;
            color: #334e68;
            margin: 0;
        }
        .meta-box {
            background-color: #f7f5f0;
            border: 1px solid #d9e2ec;
            border-radius: 6px;
            padding: 10px 12px;
            margin-bottom: 14px;
        }
        .meta-table {
            width: 100%;
            border-collapse: collapse;
        }
        .meta-table td {
            padding: 2px 4px;
            vertical-align: top;
        }
        .meta-label {
            width: 130px;
            font-weight: bold;
            color: #334e68;
        }
        table.data {
            width: 100%;
            border-collapse: collapse;
        }
        table.data th {
            background-color: #0b2545;
            color: #ffffff;
            text-align: left;
            padding: 7px 6px;
            font-size: 9.5px;
            border: 1px solid #0b2545;
        }
        table.data td {
            padding: 6px;
            border: 1px solid #d9e2ec;
            vertical-align: top;
            word-wrap: break-word;
        }
        table.data tbody tr:nth-child(even) {
            background-color: #f8fafc;
        }
        .col-no {
            width: 28px;
            text-align: center;
        }
        .empty {
            text-align: center;
            padding: 18px;
            color: #486581;
        }
        .footer {
            margin-top: 14px;
            font-size: 8.5px;
            color: #486581;
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="kop">
        <table class="kop-table">
            <tr>
                @if ($logoBase64)
                    <td class="kop-logo">
                        <img src="{{ $logoBase64 }}" alt="Logo NSA" />
                    </td>
                @endif
                <td>
                    <p class="kop-org">NUSANTARA SUSTAINABLE AQUATIC (NSA)</p>
                    <p class="kop-sub">Daftar Hadir Peserta Seminar &bull; absensi.nsa.or.id &bull; https://www.nsa.or.id</p>
                </td>
            </tr>
        </table>
    </div>
    <div class="kop-accent"></div>

    <div class="meta-box">
        <table class="meta-table">
            <tr>
                <td class="meta-label">Judul Seminar</td>
                <td>: <strong>{{ $dataset['seminar_title'] }}</strong></td>
            </tr>
            <tr>
                <td class="meta-label">Tanggal Seminar</td>
                <td>: {{ $dataset['seminar_date_label'] }}</td>
            </tr>
            <tr>
                <td class="meta-label">Rentang Filter</td>
                <td>: {{ $dataset['date_range_label'] }}</td>
            </tr>
            <tr>
                <td class="meta-label">Total Peserta Hadir</td>
                <td>: {{ number_format($dataset['total'], 0, ',', '.') }} peserta</td>
            </tr>
        </table>
    </div>

    <table class="data">
        <thead>
            <tr>
                <th class="col-no">No</th>
                <th style="width: 110px;">Waktu Hadir</th>
                <th style="width: 140px;">Nama Lengkap</th>
                <th style="width: 150px;">Email</th>
                <th style="width: 145px;">Asal Instansi</th>
                <th>Alamat</th>
                <th style="width: 95px;">No. HP</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($dataset['rows'] as $row)
                <tr>
                    <td class="col-no">{{ $row[0] }}</td>
                    <td>{{ $row[1] }}</td>
                    <td>{{ $row[2] }}</td>
                    <td>{{ $row[3] }}</td>
                    <td>{{ $row[4] }}</td>
                    <td>{{ $row[5] }}</td>
                    <td>{{ $row[6] }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="7" class="empty">Belum ada data peserta pada rentang waktu yang dipilih.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Dicetak pada {{ $printedAt }}
    </div>
</body>
</html>
