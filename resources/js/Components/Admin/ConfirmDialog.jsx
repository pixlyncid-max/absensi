import { useEffect } from 'react';
import { Button } from '../UI';

export default function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = 'Hapus',
    loading = false,
    onConfirm,
    onCancel,
}) {
    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !loading) {
                onCancel();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, loading, onCancel]);

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-nsa-navy/60 p-4"
            onClick={(event) => {
                if (event.target === event.currentTarget && !loading) onCancel();
            }}
        >
            <div className="w-full max-w-sm rounded-nsa-lg border border-nsa-border bg-nsa-surface p-5 shadow-nsa-card">
                <h2
                    id="confirm-dialog-title"
                    className="font-display text-base font-bold text-nsa-navy"
                >
                    {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-nsa-ink-secondary">{message}</p>

                <div className="mt-5 flex items-center justify-end gap-2.5">
                    <Button variant="outline" size="sm" onClick={onCancel} disabled={loading}>
                        Batal
                    </Button>
                    <Button
                        variant="danger"
                        size="sm"
                        onClick={onConfirm}
                        loading={loading}
                        loadingText="Menghapus..."
                    >
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
}
