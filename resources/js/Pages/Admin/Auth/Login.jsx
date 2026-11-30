import { Head, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import NsaLogo from '../../../Components/Public/NsaLogo';
import { Button, Card, CardBody, Input, WaveDivider } from '../../../Components/UI';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (event) => {
        event.preventDefault();
        if (processing) return;
        post('/admin/login');
    };

    return (
        <>
            <Head title="Login Admin" />

            <div className="min-h-screen w-full bg-nsa-sand sm:flex sm:items-center sm:justify-center sm:p-6">
                <main className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-nsa-surface sm:min-h-0 sm:overflow-hidden sm:rounded-nsa-xl sm:border sm:border-nsa-border sm:shadow-nsa-card">
                    {/* Maritime Wave Header */}
                    <header className="relative overflow-hidden bg-gradient-to-b from-nsa-navy via-nsa-navy-soft to-nsa-ocean text-white">
                        <div aria-hidden="true" className="nsa-aquatic-pattern absolute inset-0" />

                        <div className="relative z-10 flex flex-col items-center px-6 pt-8 pb-6 text-center">
                            <NsaLogo variant="light" className="mb-6" />

                            <span
                                aria-hidden="true"
                                className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25"
                            >
                                <ShieldCheck className="h-7 w-7" />
                            </span>
                        </div>

                        <WaveDivider
                            fill="var(--nsa-surface)"
                            accentFill="rgba(14, 165, 183, 0.25)"
                            className="relative z-10 -mb-px"
                        />
                    </header>

                    <div className="flex-1 px-6 pt-3 pb-10">
                        <div className="mb-6 text-center">
                            <h1 className="font-display text-2xl font-extrabold tracking-tight text-nsa-navy">
                                Admin Seminar
                            </h1>
                            <p className="mt-1 text-sm text-nsa-ink-secondary">
                                Masuk untuk mengelola seminar dan daftar hadir peserta.
                            </p>
                        </div>

                        <Card elevated={false} className="border-none bg-transparent">
                            <CardBody className="p-0 sm:p-0">
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <Input
                                        id="admin-email"
                                        name="email"
                                        type="email"
                                        inputMode="email"
                                        autoComplete="username"
                                        label="Email Admin"
                                        icon={<Mail className="h-4 w-4" />}
                                        placeholder="admin@nsa.or.id"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        error={errors.email}
                                        required
                                        disabled={processing}
                                    />

                                    <div className="flex flex-col gap-1.5">
                                        <label
                                            htmlFor="admin-password"
                                            className="inline-flex items-center gap-2 text-sm font-semibold text-nsa-ink"
                                        >
                                            <Lock
                                                className="h-4 w-4 shrink-0 text-nsa-ocean"
                                                aria-hidden="true"
                                            />
                                            <span>
                                                Password
                                                <span
                                                    aria-hidden="true"
                                                    className="ml-0.5 text-nsa-danger-ink"
                                                >
                                                    *
                                                </span>
                                            </span>
                                        </label>

                                        <div className="relative">
                                            <input
                                                id="admin-password"
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                autoComplete="current-password"
                                                placeholder="Masukkan password"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                required
                                                disabled={processing}
                                                aria-invalid={errors.password ? 'true' : undefined}
                                                aria-describedby={
                                                    errors.password ? 'admin-password-error' : undefined
                                                }
                                                className={[
                                                    'min-h-12 w-full rounded-nsa-md border bg-nsa-surface py-3 pr-12 pl-4 text-base text-nsa-ink',
                                                    'placeholder:text-nsa-ink-muted/80 transition-colors duration-150',
                                                    errors.password
                                                        ? 'border-nsa-danger-border bg-nsa-danger-bg/30'
                                                        : 'border-nsa-border-strong hover:border-nsa-navy-soft focus:border-nsa-ocean',
                                                ].join(' ')}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                aria-label={
                                                    showPassword
                                                        ? 'Sembunyikan password'
                                                        : 'Lihat password'
                                                }
                                                className="absolute top-1/2 right-1.5 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-nsa-sm text-nsa-ink-muted hover:bg-nsa-surface-muted hover:text-nsa-navy"
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                                                ) : (
                                                    <Eye className="h-5 w-5" aria-hidden="true" />
                                                )}
                                            </button>
                                        </div>

                                        {errors.password && (
                                            <p
                                                id="admin-password-error"
                                                role="alert"
                                                className="flex items-start gap-1.5 text-sm font-medium text-nsa-danger-ink"
                                            >
                                                <span aria-hidden="true" className="font-bold">
                                                    !
                                                </span>
                                                <span>{errors.password}</span>
                                            </p>
                                        )}
                                    </div>

                                    <label
                                        htmlFor="admin-remember"
                                        className="inline-flex min-h-11 items-center gap-2.5 text-sm font-medium text-nsa-ink-secondary select-none"
                                    >
                                        <input
                                            id="admin-remember"
                                            name="remember"
                                            type="checkbox"
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                            disabled={processing}
                                            className="h-4 w-4 rounded border-nsa-border-strong text-nsa-ocean accent-nsa-ocean"
                                        />
                                        <span>Ingat saya</span>
                                    </label>

                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        fullWidth
                                        loading={processing}
                                        loadingText="Memeriksa..."
                                    >
                                        <LogIn className="h-5 w-5 shrink-0" aria-hidden="true" />
                                        <span>Masuk</span>
                                    </Button>
                                </form>
                            </CardBody>
                        </Card>
                    </div>
                </main>
            </div>
        </>
    );
}
