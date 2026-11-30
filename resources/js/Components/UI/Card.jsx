export function Card({ as: Component = 'div', elevated = true, className = '', children, ...props }) {
    return (
        <Component
            className={[
                'rounded-nsa-lg border border-nsa-border bg-nsa-surface',
                elevated ? 'shadow-nsa-card' : '',
                className,
            ]
                .filter(Boolean)
                .join(' ')}
            {...props}
        >
            {children}
        </Component>
    );
}

export function CardHeader({ className = '', children, ...props }) {
    return (
        <div
            className={['border-b border-nsa-border px-5 py-4 sm:px-6', className]
                .filter(Boolean)
                .join(' ')}
            {...props}
        >
            {children}
        </div>
    );
}

export function CardBody({ className = '', children, ...props }) {
    return (
        <div className={['px-5 py-5 sm:px-6 sm:py-6', className].filter(Boolean).join(' ')} {...props}>
            {children}
        </div>
    );
}

export function CardFooter({ className = '', children, ...props }) {
    return (
        <div
            className={['border-t border-nsa-border px-5 py-4 sm:px-6', className]
                .filter(Boolean)
                .join(' ')}
            {...props}
        >
            {children}
        </div>
    );
}

export default Card;
