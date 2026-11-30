import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight, Filter, Search, Users, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Pagination from '../../../Components/Admin/Pagination';
import { Badge, Card, CardBody } from '../../../Components/UI';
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

export default function Index({ attendances, seminars, filters }) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [seminarId, setSeminarId] = useState(filters.seminar_id ? String(filters.seminar_id) : '');
    const isInitialMount = useRef(true);

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/admin/attendances',
                {
                    ...(search.trim() ? { search: search.trim() } : {}),
                    ...(seminarId ? { seminar_id: seminarId } : {}),
                },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, seminarId]);

    const hasActiveFilters = Boolean(search.trim() || seminarId);

    const handleReset = () => {
        setSearch('');
        setSeminarId('');
    };

    return (
        <>
            <Head title="Daftar Peserta" />

            <AdminLayout title="Daftar Peserta" activeNav="attendances">
                {/* Search & Seminar Filter */}
                <Card elevated={false} className="mb-4">
                    <CardBody className="space-y-3 py-4">
                        <div className="relative">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-nsa-ink-muted"
                                aria-hidden="true"
                            />
                            <label htmlFor="attendance-search" className="sr-only">
                                Cari nama, instansi, atau email
                            </label>
                            <input
                                id="attendance-search"
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama, instansi, atau email..."
                                className="min-h-12 w-full rounded-nsa-md border border-nsa-border-strong bg-nsa-surface py-2.5 pr-10 pl-10 text-sm text-nsa-ink placeholder:text-nsa-ink-muted/80 focus:border-nsa-ocean"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    aria-label="Hapus kata kunci pencarian"
                                    className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-nsa-sm text-nsa-ink-muted hover:bg-nsa-surface-muted hover:text-nsa-navy"
                                >
                                    <X className="h-4 w-4" aria-hidden="true" />
                                </button>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Filter
                                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-nsa-ocean"
                                    aria-hidden="true"
                                />
                                <label htmlFor="attendance-seminar-filter" className="sr-only">
                                    Filter berdasarkan seminar
                                </label>
                                <select
                                    id="attendance-seminar-filter"
                                    value={seminarId}
                                    onChange={(e) => setSeminarId(e.target.value)}
                                    className="min-h-12 w-full rounded-nsa-md border border-nsa-border-strong bg-nsa-surface py-2.5 pr-3 pl-10 text-sm font-medium text-nsa-ink focus:border-nsa-ocean"
                                >
                                    <option value="">Semua Seminar</option>
                                    {seminars.map((seminar) => (
                                        <option key={seminar.id} value={seminar.id}>
                                            {seminar.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="inline-flex min-h-12 shrink-0 items-center rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-3.5 text-xs font-semibold text-nsa-ink-secondary hover:bg-nsa-surface-muted"
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </CardBody>
                </Card>

                {/* Total Counter */}
                <div className="mb-3 flex items-center justify-between px-1">
                    <p className="text-sm font-bold text-nsa-navy">
                        Total {attendances.total.toLocaleString('id-ID')} Peserta
                    </p>
                    {attendances.total > 0 && (
                        <p className="text-xs text-nsa-ink-muted">
                            Menampilkan {attendances.from}-{attendances.to}
                        </p>
                    )}
                </div>

                {/* Card List (NOT Table) */}
                {attendances.data.length === 0 ? (
                    <Card>
                        <CardBody className="flex flex-col items-center py-12 text-center">
                            <Users
                                className="mb-3 h-9 w-9 text-nsa-ocean"
                                aria-hidden="true"
                            />
                            <h2 className="font-display text-base font-bold text-nsa-navy">
                                {hasActiveFilters
                                    ? 'Tidak ada peserta yang cocok'
                                    : 'Belum ada peserta tercatat'}
                            </h2>
                            <p className="mt-1 max-w-xs text-sm text-nsa-ink-muted">
                                {hasActiveFilters
                                    ? 'Coba ubah kata kunci pencarian atau pilih seminar lain.'
                                    : 'Daftar peserta akan tampil di sini setelah ada yang mengisi absensi.'}
                            </p>
                        </CardBody>
                    </Card>
                ) : (
                    <ul className="space-y-2.5">
                        {attendances.data.map((person) => (
                            <li key={person.id}>
                                <Link
                                    href={`/admin/attendances/${person.id}`}
                                    className="flex items-center gap-3.5 rounded-nsa-lg border border-nsa-border bg-nsa-surface p-4 shadow-xs transition-colors hover:border-nsa-ocean/50 hover:bg-[#fbfdfe]"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-nsa-aqua-tint font-display text-sm font-bold text-nsa-ocean"
                                    >
                                        {getInitials(person.full_name)}
                                    </span>

                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-display text-[15px] font-bold text-nsa-navy">
                                            {person.full_name}
                                        </p>
                                        <p className="truncate text-xs text-nsa-ink-muted">
                                            {person.email || '-'}
                                        </p>
                                        <p className="mt-0.5 truncate text-xs font-medium text-nsa-ink-secondary">
                                            {person.institution || '-'}
                                        </p>
                                    </div>

                                    <div className="flex shrink-0 flex-col items-end gap-1">
                                        <Badge tone="success">Hadir</Badge>
                                        <span className="text-xs font-medium text-nsa-ink-muted">
                                            {person.attended_time_short} WITA
                                        </span>
                                    </div>

                                    <ChevronRight
                                        className="h-4 w-4 shrink-0 text-nsa-ink-muted"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                <Pagination meta={attendances} />
            </AdminLayout>
        </>
    );
}
