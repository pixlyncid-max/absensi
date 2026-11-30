import { Head, router } from '@inertiajs/react';
import { Building2, CalendarRange, Clock, Users } from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { Card, CardBody, CardHeader } from '../../Components/UI';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Dashboard({ seminars, selectedSeminarId, metrics }) {
    const handleSeminarChange = (event) => {
        const value = event.target.value;
        router.get(
            '/admin',
            value ? { seminar_id: value } : {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const maxInstitutionCount = metrics.top_institutions.length > 0
        ? Math.max(...metrics.top_institutions.map((item) => item.count))
        : 1;

    return (
        <>
            <Head title="Dashboard Admin" />

            <AdminLayout title="Dashboard" activeNav="dashboard">
                {/* Seminar Selector */}
                <Card elevated={false} className="mb-4">
                    <CardBody className="py-3.5 sm:py-4">
                        <label
                            htmlFor="dashboard-seminar-select"
                            className="mb-1.5 inline-flex items-center gap-2 text-xs font-semibold text-nsa-ink-muted"
                        >
                            <CalendarRange className="h-4 w-4 text-nsa-ocean" aria-hidden="true" />
                            <span>Pilih Seminar</span>
                        </label>
                        <select
                            id="dashboard-seminar-select"
                            value={selectedSeminarId ?? ''}
                            onChange={handleSeminarChange}
                            className="min-h-12 w-full rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-3.5 py-2.5 text-sm font-semibold text-nsa-ink transition-colors hover:border-nsa-navy-soft focus:border-nsa-ocean"
                        >
                            <option value="">Semua Seminar</option>
                            {seminars.map((seminar) => (
                                <option key={seminar.id} value={seminar.id}>
                                    {seminar.title} ({seminar.attendances_count} peserta)
                                </option>
                            ))}
                        </select>
                    </CardBody>
                </Card>

                {/* KPI Stat Cards (Total & Hari Ini) */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <Card>
                        <CardBody className="flex items-center gap-4">
                            <span
                                aria-hidden="true"
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-aqua-tint text-nsa-ocean"
                            >
                                <Users className="h-6 w-6" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs font-semibold text-nsa-ink-muted">
                                    Total Peserta Hadir
                                </p>
                                <p className="mt-0.5 font-display text-3xl font-extrabold tracking-tight text-nsa-navy">
                                    {metrics.total_attendees.toLocaleString('id-ID')}
                                </p>
                            </div>
                        </CardBody>
                    </Card>

                    <Card>
                        <CardBody className="flex items-center gap-4">
                            <span
                                aria-hidden="true"
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-success-bg text-nsa-success-ink"
                            >
                                <Clock className="h-6 w-6" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs font-semibold text-nsa-ink-muted">
                                    Terdaftar Hari Ini (WITA)
                                </p>
                                <p className="mt-0.5 font-display text-3xl font-extrabold tracking-tight text-nsa-navy">
                                    {metrics.today_attendees.toLocaleString('id-ID')}
                                </p>
                            </div>
                        </CardBody>
                    </Card>
                </div>

                {/* Hourly Attendance Chart + Top 5 Institutions */}
                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <Card className="lg:col-span-7">
                        <CardHeader>
                            <h2 className="font-display text-base font-bold text-nsa-navy">
                                Kehadiran per Jam (WITA)
                            </h2>
                            <p className="mt-0.5 text-xs text-nsa-ink-muted">
                                Distribusi waktu pengisian absensi peserta.
                            </p>
                        </CardHeader>
                        <CardBody>
                            {metrics.hourly_attendance.length === 0 ? (
                                <div className="flex h-52 flex-col items-center justify-center rounded-nsa-md bg-nsa-surface-muted px-4 text-center">
                                    <Clock
                                        className="mb-2 h-6 w-6 text-nsa-ink-muted"
                                        aria-hidden="true"
                                    />
                                    <p className="text-sm font-semibold text-nsa-ink">
                                        Belum ada data kehadiran
                                    </p>
                                    <p className="mt-0.5 text-xs text-nsa-ink-muted">
                                        Grafik akan muncul setelah peserta mengisi absensi.
                                    </p>
                                </div>
                            ) : (
                                <div className="h-60 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={metrics.hourly_attendance}
                                            margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                                        >
                                            <CartesianGrid
                                                strokeDasharray="3 3"
                                                vertical={false}
                                                stroke="#d9e2ec"
                                            />
                                            <XAxis
                                                dataKey="hour"
                                                tick={{ fill: '#486581', fontSize: 12 }}
                                                axisLine={{ stroke: '#d9e2ec' }}
                                                tickLine={false}
                                            />
                                            <YAxis
                                                allowDecimals={false}
                                                tick={{ fill: '#486581', fontSize: 12 }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <Tooltip
                                                cursor={{ fill: 'rgba(14, 165, 183, 0.08)' }}
                                                contentStyle={{
                                                    borderRadius: '10px',
                                                    borderColor: '#d9e2ec',
                                                    fontSize: '13px',
                                                }}
                                                formatter={(value) => [`${value} peserta`, 'Hadir']}
                                            />
                                            <Bar
                                                dataKey="count"
                                                fill="#0e5a8a"
                                                radius={[6, 6, 0, 0]}
                                                maxBarSize={40}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </CardBody>
                    </Card>

                    <Card className="lg:col-span-5">
                        <CardHeader>
                            <h2 className="font-display text-base font-bold text-nsa-navy">
                                5 Instansi Terbanyak
                            </h2>
                            <p className="mt-0.5 text-xs text-nsa-ink-muted">
                                Asal instansi dengan jumlah peserta tertinggi.
                            </p>
                        </CardHeader>
                        <CardBody>
                            {metrics.top_institutions.length === 0 ? (
                                <div className="flex h-52 flex-col items-center justify-center rounded-nsa-md bg-nsa-surface-muted px-4 text-center">
                                    <Building2
                                        className="mb-2 h-6 w-6 text-nsa-ink-muted"
                                        aria-hidden="true"
                                    />
                                    <p className="text-sm font-semibold text-nsa-ink">
                                        Belum ada data instansi
                                    </p>
                                    <p className="mt-0.5 text-xs text-nsa-ink-muted">
                                        Daftar instansi teratas akan tampil di sini.
                                    </p>
                                </div>
                            ) : (
                                <ol className="space-y-3.5">
                                    {metrics.top_institutions.map((item, index) => {
                                        const widthPercent = Math.max(
                                            10,
                                            Math.round((item.count / maxInstitutionCount) * 100),
                                        );

                                        return (
                                            <li key={item.institution} className="space-y-1.5">
                                                <div className="flex items-baseline justify-between gap-2 text-sm">
                                                    <span className="min-w-0 truncate font-semibold text-nsa-ink">
                                                        {index + 1}. {item.institution}
                                                    </span>
                                                    <span className="shrink-0 font-display text-xs font-bold text-nsa-ocean">
                                                        {item.count}
                                                    </span>
                                                </div>
                                                <div
                                                    aria-hidden="true"
                                                    className="h-2 w-full overflow-hidden rounded-full bg-nsa-surface-muted"
                                                >
                                                    <div
                                                        className="h-full rounded-full bg-nsa-ocean"
                                                        style={{ width: `${widthPercent}%` }}
                                                    />
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            )}
                        </CardBody>
                    </Card>
                </div>
            </AdminLayout>
        </>
    );
}
