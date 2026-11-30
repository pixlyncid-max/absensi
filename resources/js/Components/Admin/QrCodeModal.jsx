import { Check, Copy, Download, X } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { Button } from '../UI';

export default function QrCodeModal({ seminar, onClose }) {
    const [qrDataUrl, setQrDataUrl] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!seminar) return;

        let active = true;
        QRCode.toDataURL(seminar.public_url, {
            width: 1024,
            margin: 3,
            color: {
                dark: '#0B2545',
                light: '#FFFFFF',
            },
        })
            .then((url) => {
                if (active) setQrDataUrl(url);
            })
            .catch(() => {
                if (active) setQrDataUrl('');
            });

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            active = false;
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [seminar, onClose]);

    if (!seminar) return null;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(seminar.public_url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard API fallback not needed in secure contexts
        }
    };

    const handleDownloadPng = () => {
        if (!qrDataUrl) return;
        const link = document.createElement('a');
        link.href = qrDataUrl;
        link.download = `qr-absensi-${seminar.slug}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-nsa-navy/60 p-4"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div className="w-full max-w-sm rounded-nsa-lg border border-nsa-border bg-nsa-surface p-5 shadow-nsa-card">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2
                            id="qr-modal-title"
                            className="font-display text-base font-bold text-nsa-navy"
                        >
                            QR Code Absensi
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-nsa-ink-muted">
                            {seminar.title}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog QR code"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-nsa-md text-nsa-ink-muted hover:bg-nsa-surface-muted hover:text-nsa-navy"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>

                <div className="mt-4 flex flex-col items-center rounded-nsa-md border border-nsa-border bg-white p-4">
                    {qrDataUrl ? (
                        <img
                            src={qrDataUrl}
                            alt={`QR Code untuk ${seminar.title}`}
                            width="224"
                            height="224"
                            className="h-56 w-56 object-contain"
                        />
                    ) : (
                        <div className="flex h-56 w-56 items-center justify-center text-sm text-nsa-ink-muted">
                            Membuat QR code...
                        </div>
                    )}
                    <p className="mt-3 w-full break-all rounded-nsa-sm bg-nsa-surface-muted px-3 py-2 text-center text-xs font-medium text-nsa-ink-secondary">
                        {seminar.public_url}
                    </p>
                </div>

                <div className="mt-4 flex flex-col gap-2.5">
                    <Button
                        variant="primary"
                        fullWidth
                        onClick={handleDownloadPng}
                        disabled={!qrDataUrl}
                    >
                        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Unduh QR (PNG)</span>
                    </Button>
                    <Button variant="outline" fullWidth onClick={handleCopy}>
                        {copied ? (
                            <>
                                <Check className="h-4 w-4 shrink-0 text-nsa-success-ink" aria-hidden="true" />
                                <span>Tautan Tersalin</span>
                            </>
                        ) : (
                            <>
                                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>Salin Tautan Absensi</span>
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
