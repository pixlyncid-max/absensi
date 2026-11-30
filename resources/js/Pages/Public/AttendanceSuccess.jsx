import { Head } from '@inertiajs/react';
import { BookOpen, CalendarClock, Check, ExternalLink, User } from 'lucide-react';
import NsaLogo from '../../Components/Public/NsaLogo';
import PublicShell from '../../Components/Public/PublicShell';
import { Card, CardBody, WaveDivider } from '../../Components/UI';

export default function AttendanceSuccess({ receipt }) {
    const isDuplicate = Boolean(receipt?.duplicate);
    const headingText = isDuplicate
        ? 'Kehadiran Anda Sudah Tercatat'
        : 'Absensi Berhasil!';
    const subtitleText = isDuplicate
        ? 'Email Anda sebelumnya telah terdaftar hadir pada seminar ini.'
        : 'Terima kasih, kehadiran Anda pada seminar telah tercatat.';

    return (
        <>
            <Head title={headingText} />

            <PublicShell>
                {/* Soft ocean-tinted confirmation header */}
                <header className="relative overflow-hidden bg-gradient-to-b from-nsa-aqua-tint via-[#eef8fa] to-nsa-sand pt-8 pb-6 text-center">
                    <div className="mb-6 flex justify-center">
                        <NsaLogo variant="dark" />
                    </div>

                    {/* Checkmark with calm water-ripple rings */}
                    <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
                        <span
                            aria-hidden="true"
                            className="nsa-ripple-ring absolute inset-0 rounded-full border-2 border-nsa-aqua/55"
                        />
                        <span
                            aria-hidden="true"
                            className="nsa-ripple-ring-delay absolute inset-0 rounded-full border-2 border-nsa-ocean/40"
                        />
                        <span
                            aria-hidden="true"
                            className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-nsa-ocean text-white shadow-nsa-button"
                        >
                            <Check className="h-10 w-10 stroke-[2.75]" />
                        </span>
                    </div>

                    <div className="mt-6 px-6">
                        <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-nsa-navy">
                            {headingText}
                        </h1>
                        <p className="mt-2 text-[15px] leading-relaxed text-nsa-ink-secondary">
                            {subtitleText}
                        </p>
                    </div>

                    <WaveDivider
                        fill="var(--nsa-sand)"
                        accentFill="rgba(14, 165, 183, 0.16)"
                        className="mt-4 -mb-px"
                    />
                </header>

                <section aria-label="Ringkasan kehadiran" className="flex flex-1 flex-col px-5 pt-1 pb-8">
                    <Card>
                        <CardBody className="space-y-4">
                            <div className="flex items-start gap-3.5">
                                <span
                                    aria-hidden="true"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-aqua-tint text-nsa-ocean"
                                >
                                    <User className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-nsa-ink-muted">Nama Peserta</p>
                                    <p className="mt-0.5 text-[15px] font-semibold text-nsa-ink break-words">
                                        {receipt.full_name}
                                    </p>
                                </div>
                            </div>

                            <div className="border-t border-nsa-border/80" />

                            <div className="flex items-start gap-3.5">
                                <span
                                    aria-hidden="true"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-aqua-tint text-nsa-ocean"
                                >
                                    <BookOpen className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-nsa-ink-muted">Seminar</p>
                                    <p className="mt-0.5 text-[15px] font-semibold text-nsa-ink break-words">
                                        {receipt.seminar_title}
                                    </p>
                                </div>
                            </div>

                            <div className="border-t border-nsa-border/80" />

                            <div className="flex items-start gap-3.5">
                                <span
                                    aria-hidden="true"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-aqua-tint text-nsa-ocean"
                                >
                                    <CalendarClock className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-nsa-ink-muted">Waktu Tercatat</p>
                                    <p className="mt-0.5 text-[15px] font-semibold text-nsa-ink">
                                        {receipt.attended_at_label}
                                    </p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>

                    <div className="mt-6">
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
