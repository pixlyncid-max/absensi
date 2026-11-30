import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import {
    AlertCircle,
    CalendarRange,
    CheckCircle2,
    ExternalLink,
    FileSpreadsheet,
    FileText,
    Loader2,
    Sheet,
    Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Card, CardBody } from '../../../Components/UI';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function Index({ seminars, filters, totalAttendees }) {
    const [seminarId, setSeminarId] = useState(
        filters?.seminar_id ? String(filters.seminar_id) : '',
    );
    const [dateFrom, setDateFrom] = useState(filters?.date_from ?? '');
    const [dateTo, setDateTo] = useState(filters?.date_to ?? '');
    const [dateError, setDateError] = useState('');

    const [googleState, setGoogleState] = useState({
        status: 'idle', // idle | queued | processing | completed | failed
        url: null,
        error: null,
    });

    const pollTimerRef = useRef(null);

    const stopPolling = () => {
        if (pollTimerRef.current) {
            clearInterval(pollTimerRef.current);
            pollTimerRef.current = null;
        }
    };

    useEffect(() => () => stopPolling(), []);

    const applyFilters = (nextSeminarId, nextFrom, nextTo) => {
        if (nextFrom && nextTo && nextTo < nextFrom) {
            setDateError('Tanggal akhir harus sama atau setelah tanggal awal.');
            return;
        }

        setDateError('');
        router.get(
            '/admin/reports',
            {
                ...(nextSeminarId ? { seminar_id: nextSeminarId } : {}),
                ...(nextFrom ? { date_from: nextFrom } : {}),
                ...(nextTo ? { date_to: nextTo } : {}),
            },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const handleSeminarChange = (event) => {
        const value = event.target.value;
        setSeminarId(value);
        setGoogleState({ status: 'idle', url: null, error: null });
        stopPolling();
        applyFilters(value, dateFrom, dateTo);
    };

    const handleDateFromChange = (event) => {
        const value = event.target.value;
        setDateFrom(value);
        applyFilters(seminarId, value, dateTo);
    };

    const handleDateToChange = (event) => {
        const value = event.target.value;
        setDateTo(value);
        applyFilters(seminarId, dateFrom, value);
    };

    const handleResetDates = () => {
        setDateFrom('');
        setDateTo('');
        setDateError('');
        applyFilters(seminarId, '', '');
    };

    const buildQueryString = () => {
        const params = new URLSearchParams();
        if (seminarId) params.set('seminar_id', seminarId);
        if (dateFrom) params.set('date_from', dateFrom);
        if (dateTo) params.set('date_to', dateTo);
        return params.toString();
    };

    const canExport = Boolean(seminarId) && !dateError;
    const isGoogleBusy = googleState.status === 'queued' || googleState.status === 'processing';

    const handleExportGoogle = async () => {
        if (!canExport || isGoogleBusy) return;

        stopPolling();
        setGoogleState({ status: 'queued', url: null, error: null });

        try {
            const { data } = await axios.post('/admin/reports/export-google', {
                seminar_id: Number(seminarId),
                date_from: dateFrom || null,
                date_to: dateTo || null,
            });

            if (data.status === 'completed' && data.spreadsheet_url) {
                setGoogleState({ status: 'completed', url: data.spreadsheet_url, error: null });
                window.open(data.spreadsheet_url, '_blank', 'noopener,noreferrer');
                return;
            }

            if (data.status === 'failed') {
                setGoogleState({
                    status: 'failed',
                    url: null,
                    error: data.error_message || 'Gagal mengekspor ke Google Spreadsheet.',
                });
                return;
            }

            setGoogleState({ status: data.status || 'processing', url: null, error: null });

            const exportId = data.export_id;
            let attempts = 0;

            pollTimerRef.current = setInterval(async () => {
                attempts += 1;
                if (attempts > 45) {
                    stopPolling();
                    setGoogleState({
                        status: 'failed',
                        url: null,
                        error: 'Proses ekspor memakan waktu terlalu lama. Pastikan queue worker sedang berjalan lalu coba lagi.',
                    });
                    return;
                }

                try {
                    const statusResponse = await axios.get(`/admin/reports/exports/${exportId}`);
                    const payload = statusResponse.data;

                    if (payload.status === 'completed' && payload.spreadsheet_url) {
                        stopPolling();
                        setGoogleState({
                            status: 'completed',
                            url: payload.spreadsheet_url,
                            error: null,
                        });
                        window.open(payload.spreadsheet_url, '_blank', 'noopener,noreferrer');
                    } else if (payload.status === 'failed') {
                        stopPolling();
                        setGoogleState({
                            status: 'failed',
                            url: null,
                            error:
                                payload.error_message ||
                                'Gagal mengekspor data ke Google Spreadsheet.',
                        });
                    }
                } catch {
                    stopPolling();
                    setGoogleState({
                        status: 'failed',
                        url: null,
                        error: 'Gagal memeriksa status ekspor Google Spreadsheet.',
                    });
                }
            }, 2000);
        } catch (err) {
            const message =
                err?.response?.data?.message ||
                err?.response?.data?.errors?.date_to?.[0] ||
                'Gagal memulai ekspor ke Google Spreadsheet.';
            setGoogleState({ status: 'failed', url: null, error: message });
        }
    };

    const exportQuery = buildQueryString();

    return (
        <>
            <Head title="Laporan Absensi" />

            <AdminLayout title="Laporan" activeNav="reports">
                {/* Filter Card */}
                <Card elevated={false} className="mb-4">
                    <CardBody className="space-y-4 py-4">
                        <div>
                            <label
                                htmlFor="report-seminar-select"
                                className="mb-1.5 inline-flex items-center gap-2 text-xs font-semibold text-nsa-ink-muted"
                            >
                                <CalendarRange
                                    className="h-4 w-4 text-nsa-ocean"
                                    aria-hidden="true"
                                />
                                <span>Pilih Seminar</span>
                            </label>
                            <select
                                id="report-seminar-select"
                                value={seminarId}
                                onChange={handleSeminarChange}
                                className="min-h-12 w-full rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-3.5 py-2.5 text-sm font-semibold text-nsa-ink focus:border-nsa-ocean"
                            >
                                {seminars.length === 0 ? (
                                    <option value="">Belum ada seminar</option>
                                ) : (
                                    seminars.map((seminar) => (
                                        <option key={seminar.id} value={seminar.id}>
                                            {seminar.title} ({seminar.date_label})
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>

                        <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-nsa-ink-muted">
                                    Rentang Tanggal (Opsional)
                                </span>
                                {(dateFrom || dateTo) && (
                                    <button
                                        type="button"
                                        onClick={handleResetDates}
                                        className="text-xs font-semibold text-nsa-ocean hover:underline"
                                    >
                                        Reset tanggal
                                    </button>
                                )}
                            </div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="report-date-from"
                                        className="mb-1 block text-xs text-nsa-ink-muted"
                                    >
                                        Dari Tanggal
                                    </label>
                                    <input
                                        id="report-date-from"
                                        type="date"
                                        value={dateFrom}
                                        onChange={handleDateFromChange}
                                        className="min-h-12 w-full rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-3.5 py-2.5 text-sm text-nsa-ink focus:border-nsa-ocean"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="report-date-to"
                                        className="mb-1 block text-xs text-nsa-ink-muted"
                                    >
                                        Sampai Tanggal
                                    </label>
                                    <input
                                        id="report-date-to"
                                        type="date"
                                        value={dateTo}
                                        min={dateFrom || undefined}
                                        onChange={handleDateToChange}
                                        className="min-h-12 w-full rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-3.5 py-2.5 text-sm text-nsa-ink focus:border-nsa-ocean"
                                    />
                                </div>
                            </div>
                            {dateError && (
                                <p
                                    role="alert"
                                    className="mt-2 flex items-center gap-1.5 text-xs font-medium text-nsa-danger-ink"
                                >
                                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>{dateError}</span>
                                </p>
                            )}
                        </div>
                    </CardBody>
                </Card>

                {/* Total Attendees Summary */}
                <Card className="mb-4">
                    <CardBody className="flex items-center gap-4">
                        <span
                            aria-hidden="true"
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-aqua-tint text-nsa-ocean"
                        >
                            <Users className="h-6 w-6" />
                        </span>
                        <div>
                            <p className="text-xs font-semibold text-nsa-ink-muted">
                                Total Peserta pada Laporan
                            </p>
                            <p className="mt-0.5 font-display text-3xl font-extrabold text-nsa-navy">
                                {totalAttendees.toLocaleString('id-ID')}
                            </p>
                        </div>
                    </CardBody>
                </Card>

                {/* Google Export Status Feedback */}
                {googleState.status === 'completed' && googleState.url && (
                    <div
                        role="status"
                        className="mb-4 flex flex-col gap-2.5 rounded-nsa-md border border-nsa-success-ink/25 bg-nsa-success-bg p-4 text-sm text-nsa-success-ink sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div className="flex items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>
                                Spreadsheet berhasil dibuat dan dibagikan ke email admin Anda.
                            </span>
                        </div>
                        <a
                            href={googleState.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-nsa-sm bg-nsa-success-ink px-3.5 text-xs font-semibold text-white hover:opacity-90"
                        >
                            <span>Buka Spreadsheet</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                    </div>
                )}

                {googleState.status === 'failed' && googleState.error && (
                    <div
                        role="alert"
                        className="mb-4 flex items-start gap-2.5 rounded-nsa-md border border-nsa-danger-border/40 bg-nsa-danger-bg p-4 text-sm font-medium text-nsa-danger-ink"
                    >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{googleState.error}</span>
                    </div>
                )}

                {/* Three Export Buttons */}
                <div className="space-y-3">
                    <button
                        type="button"
                        onClick={handleExportGoogle}
                        disabled={!canExport || isGoogleBusy}
                        className="flex min-h-16 w-full items-center gap-4 rounded-nsa-lg border border-nsa-ocean/25 bg-nsa-aqua-tint/70 px-4 py-3.5 text-left transition-colors hover:bg-nsa-aqua-tint disabled:opacity-60"
                    >
                        <span
                            aria-hidden="true"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-ocean text-white"
                        >
                            {isGoogleBusy ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <Sheet className="h-5 w-5" />
                            )}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="font-display text-sm font-bold text-nsa-navy">
                                {isGoogleBusy
                                    ? 'Menyiapkan Google Spreadsheet...'
                                    : 'Ekspor ke Google Spreadsheet'}
                            </p>
                            <p className="mt-0.5 text-xs text-nsa-ink-secondary">
                                {isGoogleBusy
                                    ? 'Sedang memproses di antrean, mohon tunggu sebentar.'
                                    : 'Buat spreadsheet baru dengan akses edit khusus email admin Anda.'}
                            </p>
                        </div>
                    </button>

                    {canExport ? (
                        <a
                            href={`/admin/reports/export-excel?${exportQuery}`}
                            className="flex min-h-16 w-full items-center gap-4 rounded-nsa-lg border border-nsa-success-ink/25 bg-nsa-success-bg/80 px-4 py-3.5 text-left transition-colors hover:bg-nsa-success-bg"
                        >
                            <span
                                aria-hidden="true"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-success-ink text-white"
                            >
                                <FileSpreadsheet className="h-5 w-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="font-display text-sm font-bold text-nsa-navy">
                                    Ekspor ke Excel (.xlsx)
                                </p>
                                <p className="mt-0.5 text-xs text-nsa-ink-secondary">
                                    Unduh data lengkap peserta seminar dalam format spreadsheet.
                                </p>
                            </div>
                        </a>
                    ) : (
                        <div className="flex min-h-16 w-full items-center gap-4 rounded-nsa-lg border border-nsa-border bg-nsa-surface-muted px-4 py-3.5 opacity-60">
                            <span
                                aria-hidden="true"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-border-strong text-white"
                            >
                                <FileSpreadsheet className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="font-display text-sm font-bold text-nsa-ink-muted">
                                    Ekspor ke Excel (.xlsx)
                                </p>
                                <p className="text-xs text-nsa-ink-muted">
                                    Pilih seminar dan rentang tanggal valid terlebih dahulu.
                                </p>
                            </div>
                        </div>
                    )}

                    {canExport ? (
                        <a
                            href={`/admin/reports/export-pdf?${exportQuery}`}
                            className="flex min-h-16 w-full items-center gap-4 rounded-nsa-lg border border-nsa-danger-ink/20 bg-nsa-danger-bg/80 px-4 py-3.5 text-left transition-colors hover:bg-nsa-danger-bg"
                        >
                            <span
                                aria-hidden="true"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-danger-ink text-white"
                            >
                                <FileText className="h-5 w-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="font-display text-sm font-bold text-nsa-navy">
                                    Ekspor ke PDF (.pdf)
                                </p>
                                <p className="mt-0.5 text-xs text-nsa-ink-secondary">
                                    Unduh rekap absensi siap cetak dengan kop resmi NSA.
                                </p>
                            </div>
                        </a>
                    ) : (
                        <div className="flex min-h-16 w-full items-center gap-4 rounded-nsa-lg border border-nsa-border bg-nsa-surface-muted px-4 py-3.5 opacity-60">
                            <span
                                aria-hidden="true"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-border-strong text-white"
                            >
                                <FileText className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="font-display text-sm font-bold text-nsa-ink-muted">
                                    Ekspor ke PDF (.pdf)
                                </p>
                                <p className="text-xs text-nsa-ink-muted">
                                    Pilih seminar dan rentang tanggal valid terlebih dahulu.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </AdminLayout>
        </>
    );
}
