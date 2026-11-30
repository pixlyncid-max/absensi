import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Calendar, Clock, MapPin } from 'lucide-react';
import NsaLogo from '../../Components/Public/NsaLogo';
import PublicShell from '../../Components/Public/PublicShell';
import { Card, CardBody, WaveDivider } from '../../Components/UI';

export default function SeminarLanding({ seminar }) {
    return (
        <>
            <Head title={seminar.title} />

            <PublicShell>
                {/* Hero with maritime gradient or cover image + wave divider */}
                <header className="relative overflow-hidden bg-gradient-to-b from-nsa-navy via-nsa-navy-soft to-nsa-ocean text-white">
                    {seminar.cover_image ? (
                        <>
                            <img
                                src={seminar.cover_image}
                                alt={`Sampul ${seminar.title}`}
                                width="430"
                                height="320"
                                fetchPriority="high"
                                className="absolute inset-0 h-full w-full object-cover"
                            />
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-b from-nsa-navy/85 via-nsa-navy/80 to-nsa-navy/95"
                            />
                        </>
                    ) : (
                        <div aria-hidden="true" className="nsa-aquatic-pattern absolute inset-0" />
                    )}

                    <div className="relative z-10 px-5 pt-6 pb-10">
                        <div className="mb-6">
                            <NsaLogo variant="light" />
                        </div>

                        <div className="mb-3 inline-flex items-center gap-1.5 rounded-nsa-sm bg-nsa-aqua-tint px-3 py-1.5 text-xs font-semibold text-nsa-aqua-ink">
                            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{seminar.event_type_label}</span>
                        </div>

                        <h1 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-[1.65rem]">
                            {seminar.title}
                        </h1>

                        {seminar.description && (
                            <p className="mt-3 text-[15px] leading-relaxed text-[#d6eef5]">
                                {seminar.description}
                            </p>
                        )}
                    </div>

                    <WaveDivider
                        fill="var(--nsa-sand)"
                        accentFill="rgba(14, 165, 183, 0.28)"
                        className="relative z-10 -mb-px"
                    />
                </header>

                {/* Schedule details & primary CTA */}
                <section aria-label="Informasi jadwal seminar" className="flex flex-1 flex-col px-5 pt-2 pb-8">
                    <Card className="-mt-4 relative z-20">
                        <CardBody className="space-y-4">
                            <div className="flex items-start gap-3.5">
                                <span
                                    aria-hidden="true"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-aqua-tint text-nsa-ocean"
                                >
                                    <Calendar className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-nsa-ink-muted">Tanggal</p>
                                    <p className="mt-0.5 text-[15px] font-semibold text-nsa-ink">
                                        {seminar.date_label}
                                    </p>
                                </div>
                            </div>

                            <div className="border-t border-nsa-border/80" />

                            <div className="flex items-start gap-3.5">
                                <span
                                    aria-hidden="true"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-aqua-tint text-nsa-ocean"
                                >
                                    <MapPin className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-nsa-ink-muted">Lokasi</p>
                                    <p className="mt-0.5 text-[15px] font-semibold text-nsa-ink">
                                        {seminar.venue}
                                    </p>
                                </div>
                            </div>

                            <div className="border-t border-nsa-border/80" />

                            <div className="flex items-start gap-3.5">
                                <span
                                    aria-hidden="true"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md bg-nsa-aqua-tint text-nsa-ocean"
                                >
                                    <Clock className="h-5 w-5" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-nsa-ink-muted">Waktu Pelaksanaan</p>
                                    <p className="mt-0.5 text-[15px] font-semibold text-nsa-ink">
                                        {seminar.time_range_label}
                                    </p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>

                    <div className="mt-6">
                        <Link
                            href={`/s/${seminar.slug}/absen`}
                            className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-nsa-md bg-nsa-ocean px-6 py-3.5 font-display text-base font-semibold text-white shadow-nsa-button transition-colors duration-150 hover:bg-nsa-ocean-hover active:bg-nsa-ocean-active"
                        >
                            <span>Isi Absensi Sekarang</span>
                            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                        </Link>
                    </div>

                    <p className="mt-auto pt-8 text-center text-xs text-nsa-ink-muted">
                        Nusantara Sustainable Aquatic
                    </p>
                </section>
            </PublicShell>
        </>
    );
}
