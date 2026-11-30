const TONE_CLASSES = {
    open: 'bg-nsa-success-bg text-nsa-success-ink',
    success: 'bg-nsa-success-bg text-nsa-success-ink',
    draft: 'bg-nsa-warning-bg text-nsa-warning-ink',
    warning: 'bg-nsa-warning-bg text-nsa-warning-ink',
    closed: 'bg-nsa-danger-bg text-nsa-danger-ink',
    danger: 'bg-nsa-danger-bg text-nsa-danger-ink',
    info: 'bg-nsa-aqua-tint text-nsa-aqua-ink',
    neutral: 'bg-nsa-surface-muted text-nsa-ink-secondary',
};

export default function Badge({ tone = 'info', className = '', children, ...props }) {
    return (
        <span
            className={[
                'inline-flex items-center gap-1.5 rounded-nsa-sm px-2.5 py-1 text-xs font-semibold leading-none',
                TONE_CLASSES[tone] ?? TONE_CLASSES.info,
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            {...props}
        >
            {children}
        </span>
    );
}
