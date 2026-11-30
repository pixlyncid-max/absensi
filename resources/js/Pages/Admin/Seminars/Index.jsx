import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar,
    Check,
    Copy,
    Lock,
    LockOpen,
    MapPin,
    Pencil,
    Plus,
    QrCode,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import ConfirmDialog from '../../../Components/Admin/ConfirmDialog';
import Pagination from '../../../Components/Admin/Pagination';
import QrCodeModal from '../../../Components/Admin/QrCodeModal';
import { Badge, Button, Card, CardBody } from '../../../Components/UI';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function Index({ seminars }) {
    const [qrSeminar, setQrSeminar] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    const handleCopyLink = async (seminar) => {
        try {
            await navigator.clipboard.writeText(seminar.public_url);
            setCopiedId(seminar.id);
            setTimeout(() => setCopiedId(null), 2000);
        } catch {
            // Clipboard fallback not needed
        }
    };

    const handleToggleStatus = (seminar) => {
        router.patch(
            `/admin/seminars/${seminar.id}/toggle-status`,
            {},
            { preserveScroll: true },
        );
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/seminars/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Kelola Seminar" />

            <AdminLayout
                title="Seminar"
                activeNav="seminars"
                headerAction={
                    <Link
                        href="/admin/seminars/create"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-nsa-md bg-white/15 px-3.5 text-sm font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white/25 lg:bg-nsa-ocean lg:text-white lg:ring-0 lg:hover:bg-nsa-ocean-hover"
                    >
                        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Buat</span>
                    </Link>
                }
            >
                {seminars.data.length === 0 ? (
                    <Card>
                        <CardBody className="flex flex-col items-center py-12 text-center">
                            <Calendar
                                className="mb-3 h-10 w-10 text-nsa-ocean"
                                aria-hidden="true"
                            />
                            <h2 className="font-display text-lg font-bold text-nsa-navy">
                                Belum Ada Seminar
                            </h2>
                            <p className="mt-1 max-w-xs text-sm text-nsa-ink-muted">
                                Buat seminar pertama untuk mendapatkan tautan absensi dan QR code
                                unik.
                            </p>
                            <Link
                                href="/admin/seminars/create"
                                className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-nsa-md bg-nsa-ocean px-5 font-display text-sm font-semibold text-white shadow-nsa-button hover:bg-nsa-ocean-hover"
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                <span>Buat Seminar Baru</span>
                            </Link>
                        </CardBody>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {seminars.data.map((seminar) => {
                            const isOpen = seminar.status === 'open';
                            const isCopied = copiedId === seminar.id;

                            return (
                                <Card key={seminar.id} className="overflow-hidden">
                                    {seminar.cover_image && (
                                        <div className="h-32 w-full overflow-hidden bg-nsa-navy">
                                            <img
                                                src={seminar.cover_image}
                                                alt={`Sampul ${seminar.title}`}
                                                width="480"
                                                height="128"
                                                loading="lazy"
                                                decoding="async"
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    )}

                                    <CardBody className="space-y-3.5">
                                        <div className="flex items-start justify-between gap-2">
                                            <Badge tone={seminar.status}>
                                                {seminar.status_label}
                                            </Badge>
                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-nsa-ink-secondary">
                                                <Users
                                                    className="h-3.5 w-3.5 text-nsa-ocean"
                                                    aria-hidden="true"
                                                />
                                                {seminar.attendances_count ?? 0} peserta
                                            </span>
                                        </div>

                                        <div>
                                            <h2 className="font-display text-base leading-snug font-bold text-nsa-navy">
                                                {seminar.title}
                                            </h2>
                                            <div className="mt-2 space-y-1 text-xs text-nsa-ink-secondary">
                                                <p className="flex items-center gap-1.5">
                                                    <Calendar
                                                        className="h-3.5 w-3.5 shrink-0 text-nsa-ocean"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {seminar.date_label} ({seminar.time_range_label})
                                                    </span>
                                                </p>
                                                <p className="flex items-center gap-1.5">
                                                    <MapPin
                                                        className="h-3.5 w-3.5 shrink-0 text-nsa-ocean"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="truncate">{seminar.venue}</span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Public Link Box */}
                                        <div className="flex items-center gap-2 rounded-nsa-md bg-nsa-surface-muted px-3 py-2">
                                            <code className="min-w-0 flex-1 truncate text-xs font-medium text-nsa-ink-secondary">
                                                /s/{seminar.slug}
                                            </code>
                                            <button
                                                type="button"
                                                onClick={() => handleCopyLink(seminar)}
                                                className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-nsa-sm bg-nsa-surface px-2.5 text-xs font-semibold text-nsa-ocean ring-1 ring-nsa-border hover:bg-nsa-aqua-tint"
                                            >
                                                {isCopied ? (
                                                    <>
                                                        <Check
                                                            className="h-3.5 w-3.5 text-nsa-success-ink"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Tersalin</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                                        <span>Salin</span>
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setQrSeminar(seminar)}
                                                aria-label={`Tampilkan QR code untuk ${seminar.title}`}
                                                className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-nsa-sm bg-nsa-ocean px-2.5 text-xs font-semibold text-white hover:bg-nsa-ocean-hover"
                                            >
                                                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>QR</span>
                                            </button>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-wrap items-center gap-2 border-t border-nsa-border/80 pt-3">
                                            <Button
                                                variant={isOpen ? 'outline' : 'secondary'}
                                                size="sm"
                                                onClick={() => handleToggleStatus(seminar)}
                                                className="flex-1"
                                            >
                                                {isOpen ? (
                                                    <>
                                                        <Lock className="h-4 w-4" aria-hidden="true" />
                                                        <span>Tutup</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <LockOpen
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Buka</span>
                                                    </>
                                                )}
                                            </Button>

                                            <Link
                                                href={`/admin/seminars/${seminar.id}/edit`}
                                                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-3.5 text-sm font-semibold text-nsa-ink hover:bg-nsa-surface-muted"
                                            >
                                                <Pencil className="h-4 w-4" aria-hidden="true" />
                                                <span>Ubah</span>
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => setDeleteTarget(seminar)}
                                                aria-label={`Hapus seminar ${seminar.title}`}
                                                className="inline-flex min-h-11 w-11 items-center justify-center rounded-nsa-md border border-nsa-danger-border/35 bg-nsa-danger-bg text-nsa-danger-ink hover:bg-[#fcd9d7]"
                                            >
                                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </CardBody>
                                </Card>
                            );
                        })}
                    </div>
                )}

                <Pagination meta={seminars} />

                <QrCodeModal seminar={qrSeminar} onClose={() => setQrSeminar(null)} />

                <ConfirmDialog
                    open={Boolean(deleteTarget)}
                    title="Hapus Seminar?"
                    message={
                        deleteTarget
                            ? `Seminar "${deleteTarget.title}" beserta seluruh data absensi pesertanya akan dihapus permanen.`
                            : ''
                    }
                    confirmLabel="Ya, Hapus"
                    loading={deleting}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            </AdminLayout>
        </>
    );
}
