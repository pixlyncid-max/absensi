export default function WaveDivider({
    fill = 'var(--nsa-sand)',
    accentFill = 'rgba(14, 165, 183, 0.22)',
    layered = true,
    flip = false,
    className = '',
}) {
    return (
        <div
            aria-hidden="true"
            className={[
                'pointer-events-none w-full overflow-hidden leading-none select-none',
                flip ? 'rotate-180' : '',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
        >
            <svg
                viewBox="0 0 1440 96"
                preserveAspectRatio="none"
                className="block h-10 w-full sm:h-14"
                focusable="false"
            >
                {layered && (
                    <path
                        d="M0,44 C260,92 540,4 820,48 C1080,88 1280,58 1440,30 L1440,96 L0,96 Z"
                        fill={accentFill}
                    />
                )}
                <path
                    d="M0,58 C240,18 520,94 840,54 C1120,20 1300,68 1440,48 L1440,96 L0,96 Z"
                    fill={fill}
                />
            </svg>
        </div>
    );
}
