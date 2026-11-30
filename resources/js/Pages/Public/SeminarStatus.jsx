import { Head } from '@inertiajs/react';
import { CalendarClock, Clock, ExternalLink, MapPin, SearchX } from 'lucide-react';
import NsaLogo from '../../Components/Public/NsaLogo';
import PublicShell from '../../Components/Public/PublicShell';
import { Badge, Card, CardBody, WaveDivider } from '../../Components/UI';

const STATUS_CONTENT = {
    upcoming: {
        badge: 'Belum Dibuka',
        badgeTone: 'warning',
        title: 'Absensi Seminar Belum Dibuka',
        description:
            'Formulir absensi untuk seminar ini belum aktif. Silakan kembali sesuai jadwal pembukaan absensi di bawah ini.',
        Icon: CalendarClock,
    },
    closed: {
        badge: 'Sudah Ditutup',
        badgeTone: 'closed',
        title: 'Absensi Seminar Telah Ditutup',
        description:
            'Waktu pengisian absensi untuk seminar ini telah berakhir. Hubungi panitia NSA apabila Anda memerlukan bantuan.',
        Icon: Clock,
    },
    not_found: {
        badge: 'Tidak Ditemukan',
        badgeTone: 'neutral',
        title: 'Seminar Tidak Ditemukan',
        description:
            'Tautan atau kode QR absensi yang Anda buka tidak terdaftar. Pastikan Anda menggunakan tautan resmi dari panitia NSA.',
        Icon: SearchX,
    },
    no_active_seminar: {
        badge: 'Belum Ada Jadwal Aktif',
        badgeTone: 'info',
        title: 'Belum Ada Absensi Seminar yang Dibuka',
        description:
            'Saat ini belum ada seminar NSA yang sedang membuka absensi. Silakan pindai kode QR atau buka tautan seminar yang dibagikan panitia saat acara berlangsung.',
        Icon: CalendarClock,
    },
};

export default function SeminarStatus({ reason = 'not_found', seminar = null }) {
    const content = STATUS_CONTENT[reason] ?? STATUS_CONTENT.not_found;
    const StatusIcon = content.Icon;

    return (
        <>
            <Head title={content.title} />

            <PublicShell>
                <header className="relative overflow-hidden bg-gradient-to-b from-nsa-navy via-nsa-navy-soft to-nsa-ocean text-white">
                    <div aria-hidden="true" className="nsa-aquatic-pattern absolute inset-0" />

                    <div className="relative z-10 px-5 pt-6 pb-8">
                        <div className="mb-6">
                            <NsaLogo variant="light" />
                        </div>

                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-nsa-md bg-white/15 text-white ring-1 ring-white/25">
                            <StatusIcon className="h-6 w-6" aria-hidden="true" />
                        </div>

                        <Badge tone={content.badgeTone} className="mb-3">
                            {content.badge}
                        </Badge>

                        <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-white">
                            {content.title}
                        </h1>
                        <p className="mt-2.5 text-[15px] leading-relaxed text-[#d6eef5]">
                            {content.description}
                        </p>
                    </div>

                    <WaveDivider
                        fill="var(--nsa-sand)"
                        accentFill="rgba(14, 165, 183, 0.28)"
                        className="relative z-10 -mb-px"
                    />
                </header>

                <section aria-label="Informasi status seminar" className="flex flex-1 flex-col px-5 pt-2 pb-8">
                    {seminar && (
                        <Card className="-mt-4 relative z-20 mb-6">
                            <CardBody className="space-y-3.5">
                                <div>
                                    <p className="text-xs font-semibold text-nsa-ink-muted">Nama Seminar</p>
                                    <p className="mt-0.5 font-display text-base font-bold text-nsa-navy">
                                        {seminar.title}
                                    </p>
                                </div>

                                {seminar.venue && (
                                    <div className="flex items-start gap-2.5 border-t border-nsa-border/80 pt-3">
                                        <MapPin
                                            className="mt-0.5 h-4 w-4 shrink-0 text-nsa-ocean"
                                            aria-hidden="true"
                                        />
                                        <p className="text-sm text-nsa-ink-secondary">{seminar.venue}</p>
                                    </div>
                                )}

                                {reason === 'upcoming' && seminar.attendance_opens_label && (
                                    <div className="flex items-start gap-2.5 border-t border-nsa-border/80 pt-3">
                                        <CalendarClock
                                            className="mt-0.5 h-4 w-4 shrink-0 text-nsa-ocean"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <p className="text-xs font-semibold text-nsa-ink-muted">
                                                Absensi Dibuka
                                            </p>
                                            <p className="text-sm font-semibold text-nsa-ink">
                                                {seminar.attendance_opens_label}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {reason === 'closed' && seminar.attendance_closes_label && (
                                    <div className="flex items-start gap-2.5 border-t border-nsa-border/80 pt-3">
                                        <Clock
                                            className="mt-0.5 h-4 w-4 shrink-0 text-nsa-ocean"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <p className="text-xs font-semibold text-nsa-ink-muted">
                                                Absensi Ditutup
                                            </p>
                                            <p className="text-sm font-semibold text-nsa-ink">
                                                {seminar.attendance_closes_label}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </CardBody>
                        </Card>
                    )}

                    <div className={seminar ? '' : 'mt-4'}>
                        <a
                            href="https://www.nsa.or.id"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-nsa-md bg-nsa-ocean px-6 py-3.5 font-display text-base font-semibold text-white shadow-nsa-button transition-colors duration-150 hover:bg-nsa-ocean-hover active:bg-nsa-ocean-active"
                        >
                            <span>Kunjungi Website NSA</span>
                            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </a>
                    </div>

                    <p className="mt-auto pt-8 text-center text-xs text-nsa-ink-muted">
                        Nusantara Sustainable Aquatic
                    </p>
                </section>
            </PublicShell>
        </>
    );
}
