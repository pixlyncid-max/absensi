import { forwardRef } from 'react';

const VARIANT_CLASSES = {
    primary:
        'bg-nsa-ocean text-white shadow-nsa-button hover:bg-nsa-ocean-hover active:bg-nsa-ocean-active disabled:bg-nsa-border-strong disabled:text-white/90 disabled:shadow-none',
    secondary:
        'bg-nsa-aqua-tint text-nsa-aqua-ink hover:bg-[#d5ecf2] active:bg-[#c2e2eb] disabled:bg-nsa-surface-muted disabled:text-nsa-ink-muted',
    outline:
        'border border-nsa-border-strong bg-nsa-surface text-nsa-ink hover:bg-nsa-surface-muted active:bg-nsa-border disabled:border-nsa-border disabled:text-nsa-ink-muted',
    ghost:
        'bg-transparent text-nsa-ink-secondary hover:bg-nsa-surface-muted active:bg-nsa-border disabled:text-nsa-ink-muted',
    danger:
        'bg-nsa-danger-ink text-white hover:bg-[#912018] active:bg-[#7a1b14] disabled:bg-nsa-border-strong disabled:text-white/90',
};

const SIZE_CLASSES = {
    sm: 'min-h-11 px-4 text-sm',
    md: 'min-h-12 px-5 text-base',
    lg: 'min-h-13 px-6 text-base',
};

const Button = forwardRef(function Button(
    {
        type = 'button',
        variant = 'primary',
        size = 'md',
        fullWidth = false,
        loading = false,
        loadingText = 'Memproses...',
        disabled = false,
        className = '',
        children,
        ...props
    },
    ref,
) {
    const isDisabled = disabled || loading;

    return (
        <button
            ref={ref}
            type={type}
            disabled={isDisabled}
            aria-busy={loading || undefined}
            className={[
                'inline-flex items-center justify-center gap-2 rounded-nsa-md font-display font-semibold tracking-[-0.01em]',
                'transition-colors duration-150',
                'disabled:opacity-75',
                VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary,
                SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
                fullWidth ? 'w-full' : '',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            {...props}
        >
            {loading ? (
                <>
                    <span
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
                    />
                    <span>{loadingText}</span>
                </>
            ) : (
                children
            )}
        </button>
    );
});

export default Button;
