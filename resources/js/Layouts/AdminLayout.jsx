import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarRange,
    CheckCircle2,
    FileBarChart2,
    LayoutDashboard,
    LogOut,
    User,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import NsaLogo from '../Components/Public/NsaLogo';
import { WaveDivider } from '../Components/UI';

const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { key: 'seminars', label: 'Seminar', href: '/admin/seminars', icon: CalendarRange },
    { key: 'attendances', label: 'Peserta', href: '/admin/attendances', icon: Users },
    { key: 'reports', label: 'Laporan', href: '/admin/reports', icon: FileBarChart2 },
];

export default function AdminLayout({
    title,
    activeNav = 'dashboard',
    backHref = null,
    headerAction = null,
    children,
}) {
    const { auth, flash } = usePage().props;
    const [profileOpen, setProfileOpen] = useState(false);
    const [flashDismissed, setFlashDismissed] = useState(false);
    const profileMenuRef = useRef(null);

    useEffect(() => {
        setFlashDismissed(false);
    }, [flash?.success, flash?.error]);

    useEffect(() => {
        if (!profileOpen) return;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setProfileOpen(false);
            }
        };

        const handleClickOutside = (event) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
                setProfileOpen(false);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [profileOpen]);

    const handleLogout = () => {
        setProfileOpen(false);
        router.post('/admin/logout');
    };

    const showFlash = !flashDismissed && (flash?.success || flash?.error);

    return (
        <div className="min-h-screen bg-nsa-sand text-nsa-ink lg:flex">
            {/* Desktop Sidebar */}
            <aside
                aria-label="Navigasi admin"
                className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:bg-nsa-navy lg:text-white"
            >
                <div className="nsa-aquatic-pattern flex flex-1 flex-col">
                    <div className="border-b border-white/10 px-5 py-5">
                        <NsaLogo variant="light" />
                    </div>

                    <nav className="flex-1 space-y-1.5 px-3 py-5">
                        {NAV_ITEMS.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeNav === item.key;

                            return (
                                <Link
                                    key={item.key}
                                    href={item.href}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={[
                                        'flex min-h-11 items-center gap-3 rounded-nsa-md px-3.5 py-2.5 text-sm font-semibold transition-colors',
                                        isActive
                                            ? 'bg-nsa-ocean text-white shadow-sm'
                                            : 'text-[#cde5ef] hover:bg-white/10 hover:text-white',
                                    ].join(' ')}
                                >
                                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="border-t border-white/10 p-4">
                        <div className="mb-3 px-1">
                            <p className="truncate text-sm font-semibold text-white">
                                {auth?.user?.name || 'Admin NSA'}
                            </p>
                            <p className="truncate text-xs text-[#b8d8e6]">{auth?.user?.email}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-nsa-md bg-white/10 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                        >
                            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Keluar</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Column */}
            <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
                {/* Mobile Header with maritime wave + Desktop Topbar */}
                <header className="relative bg-gradient-to-r from-nsa-navy via-nsa-navy-soft to-nsa-ocean text-white lg:border-b lg:border-nsa-border lg:bg-none lg:bg-nsa-surface lg:text-nsa-navy">
                    <div
                        aria-hidden="true"
                        className="nsa-aquatic-pattern absolute inset-0 lg:hidden"
                    />

                    <div className="relative z-20 mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:py-4">
                        <div className="flex min-w-0 items-center gap-2.5">
                            {backHref && (
                                <Link
                                    href={backHref}
                                    aria-label="Kembali"
                                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md text-white transition-colors hover:bg-white/15 lg:text-nsa-navy lg:hover:bg-nsa-surface-muted"
                                >
                                    <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                                </Link>
                            )}
                            <h1 className="truncate font-display text-lg font-bold tracking-tight text-white lg:text-xl lg:text-nsa-navy">
                                {title}
                            </h1>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            {headerAction}

                            {/* Profile / Logout Menu (Mobile & Desktop shortcut) */}
                            <div ref={profileMenuRef} className="relative">
                                <button
                                    type="button"
                                    onClick={() => setProfileOpen((open) => !open)}
                                    aria-label="Menu profil dan keluar"
                                    aria-expanded={profileOpen}
                                    aria-haspopup="menu"
                                    className="inline-flex h-11 w-11 items-center justify-center rounded-nsa-md bg-white/15 text-white ring-1 ring-white/20 transition-colors hover:bg-white/25 lg:bg-nsa-surface-muted lg:text-nsa-navy lg:ring-nsa-border lg:hover:bg-nsa-border"
                                >
                                    <User className="h-5 w-5" aria-hidden="true" />
                                </button>

                                {profileOpen && (
                                    <div
                                        role="menu"
                                        className="absolute right-0 mt-2 w-60 rounded-nsa-lg border border-nsa-border bg-nsa-surface p-2 text-nsa-ink shadow-nsa-card"
                                    >
                                        <div className="border-b border-nsa-border px-3 py-2.5">
                                            <p className="truncate text-sm font-bold text-nsa-navy">
                                                {auth?.user?.name || 'Admin NSA'}
                                            </p>
                                            <p className="truncate text-xs text-nsa-ink-muted">
                                                {auth?.user?.email}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={handleLogout}
                                            className="mt-1 flex min-h-11 w-full items-center gap-2.5 rounded-nsa-md px-3 py-2 text-left text-sm font-semibold text-nsa-danger-ink transition-colors hover:bg-nsa-danger-bg"
                                        >
                                            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span>Keluar dari Admin</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <WaveDivider
                        fill="var(--nsa-sand)"
                        accentFill="rgba(14, 165, 183, 0.25)"
                        className="relative z-10 -mb-px lg:hidden [&>svg]:h-6"
                    />
                </header>

                {/* Page Content */}
                <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 pb-24 sm:px-6 lg:pt-6 lg:pb-10">
                    {showFlash && (
                        <div
                            role="status"
                            className={[
                                'mb-4 flex items-start justify-between gap-3 rounded-nsa-md border px-4 py-3 text-sm font-medium',
                                flash?.error
                                    ? 'border-nsa-danger-border/40 bg-nsa-danger-bg text-nsa-danger-ink'
                                    : 'border-nsa-success-ink/25 bg-nsa-success-bg text-nsa-success-ink',
                            ].join(' ')}
                        >
                            <div className="flex items-start gap-2.5">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>{flash?.error || flash?.success}</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setFlashDismissed(true)}
                                aria-label="Tutup notifikasi"
                                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-current opacity-80 hover:opacity-100"
                            >
                                <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                    )}

                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation */}
            <nav
                aria-label="Navigasi bawah admin"
                className="fixed inset-x-0 bottom-0 z-30 border-t border-nsa-border bg-nsa-surface shadow-nsa-nav lg:hidden"
            >
                <div className="mx-auto grid max-w-lg grid-cols-4">
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeNav === item.key;

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                aria-current={isActive ? 'page' : undefined}
                                className={[
                                    'flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors',
                                    isActive
                                        ? 'text-nsa-ocean'
                                        : 'text-nsa-ink-muted hover:text-nsa-navy',
                                ].join(' ')}
                            >
                                <Icon
                                    className={['h-5 w-5', isActive ? 'stroke-[2.4]' : ''].join(' ')}
                                    aria-hidden="true"
                                />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}
