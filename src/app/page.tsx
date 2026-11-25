import Link from 'next/link';
import { getAllTools, ToolCategory } from '@/core/registry/tools-registry';
import { ThemeToggle } from '@/components/theme/theme-toggle';

const categoryMeta: Record<ToolCategory, { title: string; icon: string; color: string }> = {
    pdf: { title: 'Documentos PDF', icon: '📄', color: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400' },
    image: { title: 'Imágenes y Gráficos', icon: '🖼️', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' },
    dev: { title: 'Utilidades de Desarrollo', icon: '💻', color: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400' },
    utility: { title: 'Herramientas y Seguridad', icon: '⚡', color: 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400' },
    game: { title: 'Minijuegos & Pausa', icon: '🎮', color: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' },
};

export default function HomePage() {
    const tools = getAllTools();

    const grouped = tools.reduce((acc, tool) => {
        if (!acc[tool.category]) acc[tool.category] = [];
        acc[tool.category].push(tool);
        return acc;
    }, {} as Record<ToolCategory, typeof tools>);

    return (
            <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 py-6 sm:py-8 px-4 sm:px-6 lg:px-8 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
                <nav className="mx-auto mb-10 flex max-w-6xl items-center justify-between gap-4">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white flex-shrink-0">
                        <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white shadow-sm">
                            K
                        </span>
                        <span className="text-xl tracking-tight">KrynoTools</span>
                    </div>
                    <div className="flex-shrink-0">
                        <ThemeToggle showLabels responsiveLabels />
                    </div>
                </nav>

                <header className="mx-auto max-w-4xl text-center">
                    <div className="mb-6 inline-flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs sm:text-sm font-semibold text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
                        <span>🛡️ Procesamiento 100% en Cliente</span>
                        <span className="text-indigo-300 dark:text-indigo-700">•</span>
                        <span>Cero Servidores</span>
                        <span className="text-indigo-300 dark:text-indigo-700">•</span>
                        <span>Máxima Privacidad</span>
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white text-balance">
                        KrynoTools: Tu navaja suiza web, <span className="text-indigo-600 dark:text-indigo-400">sin límites.</span>
                    </h1>
                    <p className="mt-6 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-400 text-balance">
                        Herramientas de alto rendimiento para desarrolladores, diseñadores y profesionales. Tus datos nunca viajan por la red: se procesan en la memoria de tu propio navegador.
                    </p>
                </header>

                {/* Parrilla de Categorías y Herramientas */}
                <div className="mx-auto mt-16 max-w-6xl space-y-12">
                    {(Object.entries(grouped) as [ToolCategory, typeof tools][]).map(([category, categoryTools]) => {
                        const meta = categoryMeta[category];
                        return (
                            <section key={category} aria-labelledby={`sec-${category}`}>
                                <div className="mb-6 flex items-center gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                                    <span className="text-2xl" aria-hidden="true">{meta.icon}</span>
                                    <h2 id={`sec-${category}`} className="text-xl font-bold text-slate-900 dark:text-white">
                                        {meta.title}
                                    </h2>
                                    <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                        {categoryTools.length} {categoryTools.length === 1 ? 'herramienta' : 'herramientas'}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                    {categoryTools.map((tool) => (
                                        <Link
                                            key={tool.id}
                                            href={`/tools/${tool.slug}`}
                                            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between">
                                                    <span className={`rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-wider ${meta.color}`}>
                                                        {tool.engine.replace('-', ' ')}
                                                    </span>
                                                    <span className="text-xs text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                                        Abrir &rarr;
                                                    </span>
                                                </div>
                                                <h3 className="mt-3 text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 transition-colors">
                                                    {tool.name}
                                                </h3>
                                                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                                    {tool.description}
                                                </p>
                                            </div>

                                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                                                <span>{tool.maxFileSizeMB > 0 ? `Máx: ${tool.maxFileSizeMB} MB` : 'En tiempo real'}</span>
                                                <span className="font-mono text-indigo-600 dark:text-indigo-400">100% offline</span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        );
                    })}
                </div>

                {/* Pie de Página */}
                <footer className="mt-24 border-t border-slate-200 pt-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500">
                    <p>&copy; {new Date().getFullYear()} KrynoTools • Código Abierto, Procesamiento Local y Privacidad Garantizada.</p>
                </footer>
            </main>
            );
}
