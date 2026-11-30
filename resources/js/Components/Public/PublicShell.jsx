export default function PublicShell({ children, className = '' }) {
    return (
        <div className="min-h-screen w-full bg-nsa-sand sm:py-8 sm:px-4">
            <main
                className={[
                    'mx-auto flex min-h-screen w-full max-w-[430px] flex-col bg-nsa-sand',
                    'sm:min-h-0 sm:overflow-hidden sm:rounded-nsa-xl sm:border sm:border-nsa-border sm:shadow-nsa-card',
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
            >
                {children}
            </main>
        </div>
    );
}
