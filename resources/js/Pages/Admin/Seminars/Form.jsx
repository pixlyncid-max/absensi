import { Head, Link, useForm } from '@inertiajs/react';
import { Image as ImageIcon, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button, Card, CardBody, Input, Textarea } from '../../../Components/UI';
import AdminLayout from '../../../Layouts/AdminLayout';

function slugify(value) {
    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export default function Form({ seminar, statusOptions }) {
    const isEdit = Boolean(seminar);
    const [slugTouched, setSlugTouched] = useState(isEdit);
    const [coverPreview, setCoverPreview] = useState(seminar?.cover_image ?? null);

    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'put' : 'post',
        title: seminar?.title ?? '',
        slug: seminar?.slug ?? '',
        description: seminar?.description ?? '',
        venue: seminar?.venue ?? '',
        starts_at: seminar?.starts_at ?? '',
        ends_at: seminar?.ends_at ?? '',
        attendance_opens_at: seminar?.attendance_opens_at ?? '',
        attendance_closes_at: seminar?.attendance_closes_at ?? '',
        status: seminar?.status ?? 'draft',
        cover_image: null,
        remove_cover: false,
    });

    const handleTitleChange = (event) => {
        const nextTitle = event.target.value;
        setData('title', nextTitle);
        if (!slugTouched) {
            setData('slug', slugify(nextTitle));
        }
    };

    const handleCoverChange = (event) => {
        const file = event.target.files?.[0] ?? null;
        setData('cover_image', file);
        setData('remove_cover', false);
        if (file) {
            setCoverPreview(URL.createObjectURL(file));
        }
    };

    const handleRemoveCover = () => {
        setData('cover_image', null);
        setData('remove_cover', true);
        setCoverPreview(null);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (processing) return;

        const targetUrl = isEdit ? `/admin/seminars/${seminar.id}` : '/admin/seminars';
        post(targetUrl, {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title={isEdit ? `Ubah Seminar - ${seminar.title}` : 'Buat Seminar Baru'} />

            <AdminLayout
                title={isEdit ? 'Ubah Seminar' : 'Buat Seminar'}
                activeNav="seminars"
                backHref="/admin/seminars"
            >
                <Card>
                    <CardBody>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Input
                                id="seminar-title"
                                label="Judul Seminar"
                                placeholder="Contoh: Seminar Nasional Budidaya Perikanan 2026"
                                value={data.title}
                                onChange={handleTitleChange}
                                error={errors.title}
                                required
                                disabled={processing}
                            />

                            <Input
                                id="seminar-slug"
                                label="Slug URL Absensi"
                                placeholder="budidaya-perikanan-2026"
                                helperText={`Tautan peserta: /s/${data.slug || 'slug-seminar'}`}
                                value={data.slug}
                                onChange={(e) => {
                                    setSlugTouched(true);
                                    setData('slug', e.target.value);
                                }}
                                error={errors.slug}
                                required
                                disabled={processing}
                            />

                            <Textarea
                                id="seminar-description"
                                label="Deskripsi Singkat"
                                placeholder="Ringkasan singkat materi atau tujuan seminar"
                                rows={3}
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                error={errors.description}
                                disabled={processing}
                            />

                            <Input
                                id="seminar-venue"
                                label="Lokasi / Venue"
                                placeholder="Contoh: Auditorium NSA, Makassar"
                                value={data.venue}
                                onChange={(e) => setData('venue', e.target.value)}
                                error={errors.venue}
                                required
                                disabled={processing}
                            />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Input
                                    id="seminar-starts-at"
                                    type="datetime-local"
                                    label="Waktu Mulai Seminar (WITA)"
                                    value={data.starts_at}
                                    onChange={(e) => setData('starts_at', e.target.value)}
                                    error={errors.starts_at}
                                    required
                                    disabled={processing}
                                />
                                <Input
                                    id="seminar-ends-at"
                                    type="datetime-local"
                                    label="Waktu Selesai Seminar (WITA)"
                                    value={data.ends_at}
                                    onChange={(e) => setData('ends_at', e.target.value)}
                                    error={errors.ends_at}
                                    required
                                    disabled={processing}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Input
                                    id="seminar-opens-at"
                                    type="datetime-local"
                                    label="Absensi Dibuka (WITA)"
                                    value={data.attendance_opens_at}
                                    onChange={(e) =>
                                        setData('attendance_opens_at', e.target.value)
                                    }
                                    error={errors.attendance_opens_at}
                                    required
                                    disabled={processing}
                                />
                                <Input
                                    id="seminar-closes-at"
                                    type="datetime-local"
                                    label="Absensi Ditutup (WITA)"
                                    value={data.attendance_closes_at}
                                    onChange={(e) =>
                                        setData('attendance_closes_at', e.target.value)
                                    }
                                    error={errors.attendance_closes_at}
                                    required
                                    disabled={processing}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label
                                    htmlFor="seminar-status"
                                    className="text-sm font-semibold text-nsa-ink"
                                >
                                    Status Seminar
                                    <span aria-hidden="true" className="ml-0.5 text-nsa-danger-ink">
                                        *
                                    </span>
                                </label>
                                <select
                                    id="seminar-status"
                                    value={data.status}
                                    onChange={(e) => setData('status', e.target.value)}
                                    disabled={processing}
                                    className="min-h-12 w-full rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-4 py-3 text-base text-nsa-ink focus:border-nsa-ocean"
                                >
                                    {statusOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.status && (
                                    <p role="alert" className="text-sm font-medium text-nsa-danger-ink">
                                        {errors.status}
                                    </p>
                                )}
                            </div>

                            {/* Cover Image Upload */}
                            <div className="flex flex-col gap-2">
                                <label
                                    htmlFor="seminar-cover"
                                    className="inline-flex items-center gap-2 text-sm font-semibold text-nsa-ink"
                                >
                                    <ImageIcon
                                        className="h-4 w-4 text-nsa-ocean"
                                        aria-hidden="true"
                                    />
                                    <span>Foto Sampul (Opsional, maks. 2 MB)</span>
                                </label>

                                {coverPreview && (
                                    <div className="relative overflow-hidden rounded-nsa-md border border-nsa-border">
                                        <img
                                            src={coverPreview}
                                            alt="Pratinjau foto sampul seminar"
                                            width="480"
                                            height="180"
                                            className="h-40 w-full object-cover"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleRemoveCover}
                                            className="absolute top-2 right-2 inline-flex min-h-9 items-center gap-1 rounded-nsa-sm bg-nsa-navy/85 px-2.5 text-xs font-semibold text-white hover:bg-nsa-navy"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Hapus Sampul</span>
                                        </button>
                                    </div>
                                )}

                                <input
                                    id="seminar-cover"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleCoverChange}
                                    disabled={processing}
                                    className="block w-full rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-3 py-2.5 text-sm text-nsa-ink file:mr-3 file:rounded-nsa-sm file:border-0 file:bg-nsa-aqua-tint file:px-3 file:py-2 file:text-xs file:font-semibold file:text-nsa-aqua-ink hover:file:bg-[#d5ecf2]"
                                />
                                {errors.cover_image && (
                                    <p role="alert" className="text-sm font-medium text-nsa-danger-ink">
                                        {errors.cover_image}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-end">
                                <Link
                                    href="/admin/seminars"
                                    className="inline-flex min-h-12 items-center justify-center rounded-nsa-md border border-nsa-border-strong bg-nsa-surface px-5 text-sm font-semibold text-nsa-ink hover:bg-nsa-surface-muted"
                                >
                                    Batal
                                </Link>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    loading={processing}
                                    loadingText="Menyimpan..."
                                >
                                    <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>{isEdit ? 'Simpan Perubahan' : 'Simpan Seminar'}</span>
                                </Button>
                            </div>
                        </form>
                    </CardBody>
                </Card>
            </AdminLayout>
        </>
    );
}
