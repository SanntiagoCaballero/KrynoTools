import { Sidebar } from '@/components/layout/sidebar';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export default function DashboardLayout({
    children,
}: {
    readonly children: React.ReactNode;
}) {
    return (
        <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950">
            <div className="hidden w-72 flex-shrink-0 md:block">
                <Sidebar />
            </div>

            <main className="flex-1 overflow-y-auto focus:outline-none" tabIndex={-1}>
                    <header className="sticky top-0 z-10 flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/80">
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                            <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded bg-indigo-600 text-xs text-white">
                                K
                            </span>
                            KrynoTools
                        </div>
                        <ThemeToggle />
                    </header>

                    <section className="py-6 sm:py-8">
                        {children}
                    </section>
            </main>
        </div>
    );
}