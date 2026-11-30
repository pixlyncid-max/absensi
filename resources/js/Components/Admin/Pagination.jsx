import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ meta }) {
    if (!meta || meta.last_page <= 1) {
        return null;
    }

    return (
        <nav
            aria-label="Navigasi halaman"
            className="mt-5 flex items-center justify-between gap-3 rounded-nsa-md border border-nsa-border bg-nsa-surface px-4 py-2.5"
        >
            {meta.prev_page_url ? (
                <Link
                    href={meta.prev_page_url}
                    preserveScroll
                    className="inline-flex min-h-11 items-center gap-1 rounded-nsa-sm px-3 text-sm font-semibold text-nsa-ocean hover:bg-nsa-aqua-tint"
                >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Sebelumnya</span>
                </Link>
            ) : (
                <span className="inline-flex min-h-11 items-center gap-1 px-3 text-sm font-medium text-nsa-ink-muted/60">
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Sebelumnya</span>
                </span>
            )}

            <span className="text-xs font-semibold text-nsa-ink-muted">
                Hal. {meta.current_page} / {meta.last_page}
            </span>

            {meta.next_page_url ? (
                <Link
                    href={meta.next_page_url}
                    preserveScroll
                    className="inline-flex min-h-11 items-center gap-1 rounded-nsa-sm px-3 text-sm font-semibold text-nsa-ocean hover:bg-nsa-aqua-tint"
                >
                    <span>Berikutnya</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
            ) : (
                <span className="inline-flex min-h-11 items-center gap-1 px-3 text-sm font-medium text-nsa-ink-muted/60">
                    <span>Berikutnya</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </span>
            )}
        </nav>
    );
}
