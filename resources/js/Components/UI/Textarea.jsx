import { forwardRef, useId } from 'react';

const Textarea = forwardRef(function Textarea(
    {
        id,
        label,
        icon = null,
        helperText = null,
        error = null,
        required = false,
        rows = 3,
        className = '',
        wrapperClassName = '',
        ...props
    },
    ref,
) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const errorId = `${textareaId}-error`;
    const helperId = `${textareaId}-helper`;
    const describedBy = [error ? errorId : null, helperText ? helperId : null]
        .filter(Boolean)
        .join(' ') || undefined;

    return (
        <div className={['flex flex-col gap-1.5', wrapperClassName].filter(Boolean).join(' ')}>
            {label && (
                <label
                    htmlFor={textareaId}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-nsa-ink"
                >
                    {icon && (
                        <span aria-hidden="true" className="text-nsa-ocean shrink-0">
                            {icon}
                        </span>
                    )}
                    <span>
                        {label}
                        {required && (
                            <span aria-hidden="true" className="ml-0.5 text-nsa-danger-ink">
                                *
                            </span>
                        )}
                    </span>
                </label>
            )}

            <textarea
                ref={ref}
                id={textareaId}
                rows={rows}
                required={required}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={describedBy}
                className={[
                    'min-h-24 w-full resize-y rounded-nsa-md border bg-nsa-surface px-4 py-3 text-base text-nsa-ink',
                    'placeholder:text-nsa-ink-muted/80 transition-colors duration-150',
                    'disabled:bg-nsa-surface-muted disabled:text-nsa-ink-muted',
                    error
                        ? 'border-nsa-danger-border bg-nsa-danger-bg/30 focus-visible:outline-nsa-danger-border'
                        : 'border-nsa-border-strong hover:border-nsa-navy-soft focus:border-nsa-ocean',
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
                {...props}
            />

            {error && (
                <p
                    id={errorId}
                    role="alert"
                    className="flex items-start gap-1.5 text-sm font-medium text-nsa-danger-ink"
                >
                    <span aria-hidden="true" className="mt-0.5 shrink-0 font-bold">
                        !
                    </span>
                    <span>{error}</span>
                </p>
            )}

            {helperText && !error && (
                <p id={helperId} className="text-sm text-nsa-ink-muted">
                    {helperText}
                </p>
            )}
        </div>
    );
});

export default Textarea;
