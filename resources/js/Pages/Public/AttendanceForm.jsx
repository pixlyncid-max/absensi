import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Building2, Check, Home, Mail, Phone, User } from 'lucide-react';
import { useRef, useState } from 'react';
import PublicShell from '../../Components/Public/PublicShell';
import { Button, Card, CardBody, Input, Textarea } from '../../Components/UI';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-\s()]{8,25}$/;

function validateField(name, rawValue) {
    const value = (rawValue ?? '').trim();

    switch (name) {
        case 'email':
            if (!value) return 'Email wajib diisi.';
            if (!EMAIL_PATTERN.test(value)) return 'Format email tidak valid. Contoh: nama@email.com.';
            return '';
        case 'full_name':
            if (!value) return 'Nama lengkap wajib diisi.';
            if (value.length < 2) return 'Nama lengkap minimal 2 karakter.';
            return '';
        case 'address':
            if (!value) return 'Alamat wajib diisi.';
            if (value.length < 5) return 'Alamat minimal 5 karakter.';
            return '';
        case 'institution':
            if (!value) return 'Asal instansi wajib diisi.';
            if (value.length < 2) return 'Asal instansi minimal 2 karakter.';
            return '';
        case 'phone':
            if (!value) return 'Nomor handphone wajib diisi.';
            if (value.length < 8) return 'Nomor handphone minimal 8 digit.';
            if (!PHONE_PATTERN.test(value)) {
                return 'Nomor handphone hanya boleh berisi angka, spasi, +, atau tanda hubung.';
            }
            return '';
        default:
            return '';
    }
}

export default function AttendanceForm({ seminar }) {
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        email: '',
        full_name: '',
        address: '',
        institution: '',
        phone: '',
    });

    const [touched, setTouched] = useState({});
    const [clientErrors, setClientErrors] = useState({});
    const submitLockRef = useRef(false);

    const handleChange = (field) => (event) => {
        const nextValue = event.target.value;
        setData(field, nextValue);
        if (errors[field]) {
            clearErrors(field);
        }
        if (touched[field]) {
            setClientErrors((prev) => ({
                ...prev,
                [field]: validateField(field, nextValue),
            }));
        }
    };

    const handleBlur = (field) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }));
        setClientErrors((prev) => ({
            ...prev,
            [field]: validateField(field, data[field]),
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (processing || submitLockRef.current) {
            return;
        }

        const fields = ['email', 'full_name', 'address', 'institution', 'phone'];
        const nextErrors = {};
        let hasError = false;

        fields.forEach((field) => {
            const message = validateField(field, data[field]);
            if (message) {
                nextErrors[field] = message;
                hasError = true;
            }
        });

        setTouched({
            email: true,
            full_name: true,
            address: true,
            institution: true,
            phone: true,
        });
        setClientErrors(nextErrors);

        if (hasError) {
            const firstInvalid = fields.find((field) => nextErrors[field]);
            if (firstInvalid) {
                document.getElementById(`field-${firstInvalid}`)?.focus();
            }
            return;
        }

        submitLockRef.current = true;
        post(`/s/${seminar.slug}/absen`, {
            preserveScroll: true,
            onFinish: () => {
                submitLockRef.current = false;
            },
        });
    };

    const fieldError = (field) => errors[field] || clientErrors[field] || null;

    return (
        <>
            <Head title={`Form Absensi - ${seminar.title}`} />

            <PublicShell className="bg-nsa-surface sm:bg-nsa-sand">
                {/* Clean sticky top bar */}
                <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-nsa-border bg-nsa-surface px-4 py-3.5">
                    <Link
                        href={`/s/${seminar.slug}`}
                        aria-label="Kembali ke halaman informasi seminar"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-nsa-md text-nsa-navy transition-colors hover:bg-nsa-surface-muted active:bg-nsa-border"
                    >
                        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                    </Link>

                    <div className="min-w-0 flex-1 pr-11 text-center">
                        <h1 className="font-display text-lg font-bold tracking-tight text-nsa-navy">
                            Form Absensi Peserta
                        </h1>
                    </div>
                </header>

                <div className="flex-1 px-5 pt-5 pb-12">
                    <div className="mb-5 text-center">
                        <p className="text-sm leading-relaxed text-nsa-ink-secondary">
                            Lengkapi data diri Anda dengan benar untuk mencatat kehadiran pada{' '}
                            <span className="font-semibold text-nsa-navy">{seminar.title}</span>.
                        </p>
                    </div>

                    <Card elevated={false} className="border-nsa-border/90 bg-nsa-surface">
                        <CardBody>
                            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                                <Input
                                    id="field-email"
                                    name="email"
                                    type="email"
                                    inputMode="email"
                                    autoComplete="email"
                                    label="Email"
                                    icon={<Mail className="h-4 w-4" />}
                                    placeholder="contoh@email.com"
                                    value={data.email}
                                    onChange={handleChange('email')}
                                    onBlur={handleBlur('email')}
                                    error={fieldError('email')}
                                    required
                                    disabled={processing}
                                />

                                <Input
                                    id="field-full_name"
                                    name="full_name"
                                    type="text"
                                    autoComplete="name"
                                    label="Nama Lengkap"
                                    icon={<User className="h-4 w-4" />}
                                    placeholder="Masukkan nama lengkap"
                                    value={data.full_name}
                                    onChange={handleChange('full_name')}
                                    onBlur={handleBlur('full_name')}
                                    error={fieldError('full_name')}
                                    required
                                    disabled={processing}
                                />

                                <Textarea
                                    id="field-address"
                                    name="address"
                                    autoComplete="street-address"
                                    label="Alamat"
                                    icon={<Home className="h-4 w-4" />}
                                    placeholder="Masukkan alamat lengkap"
                                    rows={3}
                                    value={data.address}
                                    onChange={handleChange('address')}
                                    onBlur={handleBlur('address')}
                                    error={fieldError('address')}
                                    required
                                    disabled={processing}
                                />

                                <Input
                                    id="field-institution"
                                    name="institution"
                                    type="text"
                                    autoComplete="organization"
                                    label="Asal Instansi"
                                    icon={<Building2 className="h-4 w-4" />}
                                    placeholder="Contoh: Universitas Hasanuddin"
                                    value={data.institution}
                                    onChange={handleChange('institution')}
                                    onBlur={handleBlur('institution')}
                                    error={fieldError('institution')}
                                    required
                                    disabled={processing}
                                />

                                <Input
                                    id="field-phone"
                                    name="phone"
                                    type="tel"
                                    inputMode="tel"
                                    autoComplete="tel"
                                    label="Nomor Handphone"
                                    icon={<Phone className="h-4 w-4" />}
                                    placeholder="08xxxxxxxxxx"
                                    value={data.phone}
                                    onChange={handleChange('phone')}
                                    onBlur={handleBlur('phone')}
                                    error={fieldError('phone')}
                                    required
                                    disabled={processing}
                                />

                                <div className="pt-2">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        fullWidth
                                        loading={processing}
                                        loadingText="Menyimpan Absensi..."
                                        disabled={processing}
                                    >
                                        <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
                                        <span>Submit Absensi</span>
                                    </Button>
                                </div>
                            </form>
                        </CardBody>
                    </Card>
                </div>
            </PublicShell>
        </>
    );
}
