import { usePage } from '@inertiajs/react';

export default function NsaLogo({ variant = 'light', className = '' }) {
    const { nsaLogoUrl } = usePage().props;

    return (
        <div
            className={[
                'inline-flex items-center gap-2.5',
                variant === 'light' ? 'text-white' : 'text-nsa-navy',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
        >
            {nsaLogoUrl ? (
                <img
                    src={nsaLogoUrl}
                    alt="Logo Nusantara Sustainable Aquatic"
                    width="40"
                    height="40"
                    fetchPriority="high"
                    className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5 shadow-sm"
                />
            ) : (
                <span
                    className={[
                        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-extrabold tracking-tight',
                        variant === 'light'
                            ? 'bg-white/15 text-white ring-1 ring-white/25'
                            : 'bg-nsa-navy text-white',
                    ].join(' ')}
                    aria-hidden="true"
                >
                    NSA
                </span>
            )}

            <div className="flex flex-col text-left leading-tight">
                <span className="font-display text-xs font-bold tracking-tight">
                    Nusantara Sustainable Aquatic
                </span>
                <span
                    className={
                        variant === 'light'
                            ? 'text-[11px] text-white/80'
                            : 'text-[11px] text-nsa-ink-muted'
                    }
                >
                    absensi.nsa.or.id
                </span>
            </div>
        </div>
    );
}
