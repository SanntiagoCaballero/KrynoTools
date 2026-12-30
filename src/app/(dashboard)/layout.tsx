'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export default function DashboardLayout({
    children,
}: {
    readonly children: React.ReactNode;
}) {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex h-screen overflow-hidden bg-white dark:bg-slate-950">
            {/* Sidebar de escritorio fija */}
            <div className="hidden w-72 flex-shrink-0 md:block">
                <Sidebar />
            </div>

            {/* Drawer móvil con overlay */}
            {mobileOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    className="fixed inset-0 z-50 flex md:hidden"
                >
                    <div
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
                        onClick={() => setMobileOpen(false)}
                        aria-hidden="true"
                    />

                    <div className="relative flex w-4/5 max-w-xs flex-1 flex-col bg-slate-50 dark:bg-slate-900 shadow-2xl">
                        <div className="absolute top-4 right-3 z-10">
                            <button
                                type="button"
                                onClick={() => setMobileOpen(false)}
                                aria-label="Cerrar menú"
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-200/60 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
                            >
                                ✕
                            </button>
                        </div>
                        <Sidebar onNavigate={() => setMobileOpen(false)} />
                    </div>
                </div>
            )}

            <main className="flex-1 overflow-y-auto overflow-x-hidden focus:outline-none min-w-0" tabIndex={-1}>
                {/* Header móvil con botón hamburguesa */}
                <header className="sticky top-0 z-10 flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/80">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Abrir menú de herramientas"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                            <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded bg-gradient-to-br from-indigo-600 to-indigo-800 text-[10px] font-black text-white">
                                KT
                            </span>
                            <span className="text-sm font-bold tracking-tight">KrynoTools</span>
                        </div>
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
