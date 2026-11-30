import { Head } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    CalendarClock,
    Home,
    Mail,
    Phone,
    User,
} from 'lucide-react';
import { Badge, Card, CardBody, CardHeader } from '../../../Components/UI';
import AdminLayout from '../../../Layouts/AdminLayout';

function getInitials(name) {
    const parts = (name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Show({ attendance }) {
    const infoRows = [
        { label: 'Email', value: attendance.email || '-', icon: Mail },
        { label: 'Nama Lengkap', value: attendance.full_name, icon: User },
        { label: 'Alamat', value: attendance.address, icon: Home },
        { label: 'Asal Instansi', value: attendance.institution || '-', icon: Building2 },
        { label: 'Nomor Handphone', value: attendance.phone || '-', icon: Phone },
    ];

    return (
        <>
            <Head title={`Detail Peserta - ${attendance.full_name}`} />

            <AdminLayout
                title="Detail Peserta"
                activeNav="attendances"
                backHref="/admin/attendances"
            >
                {/* Header Summary Card */}
                <Card className="mb-4">
                    <CardBody className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3.5">
                            <span
                                aria-hidden="true"
                                className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-nsa-aqua-tint font-display text-base font-extrabold text-nsa-ocean"
                            >
                                {getInitials(attendance.full_name)}
                            </span>
                            <div className="min-w-0">
                                <h2 className="truncate font-display text-lg font-bold text-nsa-navy">
                                    {attendance.full_name}
                                </h2>
                                {attendance.seminar_title && (
                                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-nsa-ink-muted">
                                        <BookOpen
                                            className="h-3.5 w-3.5 shrink-0 text-nsa-ocean"
                                            aria-hidden="true"
                                        />
                                        <span className="truncate">{attendance.seminar_title}</span>
                                    </p>
                                )}
                            </div>
                        </div>

                        <Badge tone="success" className="shrink-0">
                            Hadir
                        </Badge>
                    </CardBody>
                </Card>

                {/* Participant Information Card */}
                <Card className="mb-4">
                    <CardHeader>
                        <h3 className="font-display text-sm font-bold text-nsa-navy">
                            Informasi Peserta
                        </h3>
                    </CardHeader>
                    <CardBody className="divide-y divide-nsa-border/80 py-1 sm:py-1">
                        {infoRows.map((row) => {
                            const Icon = row.icon;
                            return (
                                <div key={row.label} className="flex items-start gap-3.5 py-3.5">
                                    <span
                                        aria-hidden="true"
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-nsa-sm bg-nsa-aqua-tint text-nsa-ocean"
                                    >
                                        <Icon className="h-4 w-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-nsa-ink-muted">
                                            {row.label}
                                        </p>
                                        <p className="mt-0.5 text-sm font-semibold text-nsa-ink break-words">
                                            {row.value}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </CardBody>
                </Card>

                {/* Timestamp Card */}
                <Card elevated={false} className="bg-nsa-aqua-tint/60 border-nsa-aqua/25">
                    <CardBody className="flex items-start gap-3.5 py-4">
                        <span
                            aria-hidden="true"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-surface text-nsa-ocean"
                        >
                            <CalendarClock className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-nsa-aqua-ink">
                                Waktu Absensi
                            </p>
                            <p className="mt-0.5 text-sm font-bold text-nsa-navy">
                                {attendance.attended_at_label}
                            </p>
                        </div>
                    </CardBody>
                </Card>
            </AdminLayout>
        </>
    );
}
