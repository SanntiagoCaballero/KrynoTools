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
};

export function Sidebar() {
    const pathname = usePathname();
    const tools = getAllTools();

    const groupedTools = tools.reduce((acc, tool) => {
        if (!acc[tool.category]) acc[tool.category] = [];
        acc[tool.category].push(tool);
        return acc;
    }, {} as Record<ToolCategory, typeof tools>);

    return (
        <aside aria-label="Navegación principal" className="flex h-full w-full flex-col overflow-y-auto border-r border-slate-200 bg-slate-50 px-4 py-6 dark:border-slate-800 dark:bg-slate-900/50">
            <header className="mb-8 px-2">
                <Link
                    href="/"
                    className="flex items-center gap-2 rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                    <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white shadow-sm">
                        K
                    </span>
                    <div>
                        <span className="block text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                            KrynoTools
                        </span>
                        <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                            Suite de Edición Local
                        </span>
                    </div>
                </Link>
            </header>

            <nav className="flex-1 space-y-8">
                {(Object.entries(groupedTools) as [ToolCategory, typeof tools][]).map(([category, categoryTools]) => (
                    <section key={category} aria-labelledby={`category-${category}`}>
                        <h2 id={`category-${category}`} className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {categoryLabels[category]}
                        </h2>
                        <ul className="space-y-1">
                            {categoryTools.map((tool) => {
                                const isActive = pathname === `/tools/${tool.slug}`;
                                return (
                                    <li key={tool.id}>
                                        <Link
                                            href={`/tools/${tool.slug}`}
                                            aria-current={isActive ? 'page' : undefined}
                                            className={`group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${isActive
                                                ? 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-300'
                                                : 'text-slate-700 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/50 dark:hover:text-white'
                                                }`}
                                        >
                                            <span className="truncate">{tool.name}</span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))}
            </nav>

                <div className="mt-auto pt-6 px-2">
                    <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Apariencia
                    </span>
                    <ThemeToggle showLabels className="w-full justify-between" />
                </div>

                <footer className="mt-6 px-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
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