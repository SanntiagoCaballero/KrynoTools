'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getAllTools, ToolCategory } from '@/core/registry/tools-registry';
import { ThemeToggle } from '@/components/theme/theme-toggle';

const categoryLabels: Record<ToolCategory, string> = {
    image: 'Imágenes y Multimedia',
    pdf: 'Documentos PDF',
    dev: 'Utilidades Dev',
    utility: 'Herramientas Varias',
    game: 'Minijuegos & Pausa',
};

interface SidebarProps {
    readonly onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps = {}) {
    const pathname = usePathname();
    const tools = getAllTools();

    const groupedTools = tools.reduce((acc, tool) => {
        if (!acc[tool.category]) acc[tool.category] = [];
        acc[tool.category].push(tool);
        return acc;
    }, {} as Record<ToolCategory, typeof tools>);

    return (
        <aside aria-label="Navegación principal" className="flex h-full w-full flex-col overflow-y-auto overflow-x-hidden border-r border-slate-200 bg-slate-50 px-3 sm:px-4 py-5 dark:border-slate-800 dark:bg-slate-900/50">
            <header className="mb-6 px-1">
                <Link
                    href="/"
                    onClick={onNavigate}
                    className="flex items-center gap-2 rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                    <span aria-hidden="true" className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white shadow-sm">
                        K
                    </span>
                    <div className="min-w-0">
                        <span className="block text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                            KrynoTools
                        </span>
                        <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                            Suite de Edición Local
                        </span>
                    </div>
                </Link>
            </header>

            <nav className="flex-1 space-y-6">
                {(Object.entries(groupedTools) as [ToolCategory, typeof tools][]).map(([category, categoryTools]) => (
                    <section key={category} aria-labelledby={`category-${category}`}>
                        <h2 id={`category-${category}`} className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {categoryLabels[category]}
                        </h2>
                        <ul className="space-y-1">
                            {categoryTools.map((tool) => {
                                const isActive = pathname === `/tools/${tool.slug}`;
                                return (
                                    <li key={tool.id}>
                                        <Link
                                            href={`/tools/${tool.slug}`}
                                            onClick={onNavigate}
                                            aria-current={isActive ? 'page' : undefined}
                                            className={`group flex items-center rounded-lg px-2.5 sm:px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${isActive
                                                ? 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-300'
                                                : 'text-slate-700 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:text-white'
                                                }`}
                                        >
                                            <span className="min-w-0 truncate">{tool.name}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
            </nav>

            <div className="mt-auto pt-6 px-1">
                <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Apariencia
                </span>
                <ThemeToggle showLabels className="w-full" />
            </div>

            <footer className="mt-5 px-1">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Procesamiento 100% Privado
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                        Tus archivos no se suben a servidores.
                    </p>
                </div>
            </footer>
        </aside>
    );
}