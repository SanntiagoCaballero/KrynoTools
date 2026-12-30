'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { getAllTools, ToolCategory } from '@/core/registry/tools-registry';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { FeaturedTools } from '@/components/showcase/featured-tools';
import { CreatorProfile } from '@/components/author/creator-profile';

const categoryMeta: Record<ToolCategory, { title: string; icon: string; color: string }> = {
    pdf: { title: 'Documentos PDF', icon: '📄', color: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400' },
    image: { title: 'Imágenes y Gráficos', icon: '🖼️', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' },
    dev: { title: 'Utilidades de Desarrollo', icon: '💻', color: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400' },
    utility: { title: 'Herramientas y Seguridad', icon: '⚡', color: 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400' },
    game: { title: 'Minijuegos & Pausa', icon: '🎮', color: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' },
};

function SearchIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
        </svg>
    );
}

function ClearIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
        </svg>
    );
}

const ALL_TOOLS = getAllTools();

export default function HomePage() {
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // Filtrado de herramientas por búsqueda y categoría
    const filteredTools = useMemo(() => {
        return ALL_TOOLS.filter(tool => {
            const matchesCategory = selectedCategory === 'all' || tool.category === selectedCategory;
            const matchesQuery = searchQuery.trim() === '' ||
                tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tool.slug.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesQuery;
        });
    }, [selectedCategory, searchQuery]);

    // Agrupación de resultados filtrados
    const grouped = useMemo(() => {
        return filteredTools.reduce((acc, tool) => {
            if (!acc[tool.category]) acc[tool.category] = [];
            acc[tool.category].push(tool);
            return acc;
        }, {} as Record<ToolCategory, typeof ALL_TOOLS>);
    }, [filteredTools]);

    return (
        <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 py-6 sm:py-8 px-4 sm:px-6 lg:px-8 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            {/* Barra de Navegación Superior */}
            <nav className="mx-auto mb-10 flex max-w-6xl items-center justify-between gap-4">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white flex-shrink-0">
                    <span aria-hidden="true" className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-800 text-xs font-black tracking-tight text-white shadow-sm">
                        KT
                        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    <span className="text-xl tracking-tight">KrynoTools</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                    <Link
                        href="/portafolio"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/80 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-950/70 transition-colors"
                    >
                        <span>Portafolio</span>
                        <span className="hidden sm:inline">• Santiago Caballero</span>
                    </Link>
                    <ThemeToggle showLabels responsiveLabels />
                </div>
            </nav>

            {/* Cabecera Principal y Filosofía */}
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

            <div className="mx-auto mt-16 max-w-6xl space-y-16">
                {/* 1. Vitrina de Herramientas Destacadas / Más Usadas */}
                <FeaturedTools />

                {/* 2. Sección del Creador (Santiago Caballero) */}
                <CreatorProfile />

                {/* 3. Catálogo Completo con Buscador y Filtro Rápido */}
                <section aria-labelledby="catalog-heading" className="space-y-6 pt-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                        <div>
                            <h2 id="catalog-heading" className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                                Catálogo Completo de Herramientas
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                Explora las {ALL_TOOLS.length} utilidades organizadas por categoría o busca directamente.
                            </p>
                        </div>

                        {/* Barra de Búsqueda Rápida */}
                        <div className="relative w-full md:w-72">
                            <input
                                type="text"
                                placeholder="Buscar herramienta..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 py-2 pl-9 pr-8 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                            />
                            <SearchIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    aria-label="Limpiar búsqueda"
                                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                >
                                    <ClearIcon className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Botones de Filtro por Categoría */}
                    <div className="flex flex-wrap items-center gap-1.5 pb-2">
                        <button
                            onClick={() => setSelectedCategory('all')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${selectedCategory === 'all'
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                        >
                            Todas ({ALL_TOOLS.length})
                        </button>
                        {(Object.entries(categoryMeta) as [ToolCategory, { title: string; icon: string }][]).map(([cat, meta]) => {
                            const count = ALL_TOOLS.filter(t => t.category === cat).length;
                            return (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${selectedCategory === cat
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    <span>{meta.icon}</span>
                                    <span>{meta.title}</span>
                                    <span className="opacity-70 text-[10px]">({count})</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Parrilla de Resultados */}
                    {filteredTools.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
                            <span className="text-3xl">🔍</span>
                            <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                                No se encontraron herramientas
                            </h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                No hay resultados para &quot;{searchQuery}&quot;. Intenta con otro término o limpia el filtro.
                            </p>
                            <button
                                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                                className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
                            >
                                Restablecer filtros
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-12">
                            {(Object.entries(grouped) as [ToolCategory, typeof ALL_TOOLS][]).map(([category, categoryTools]) => {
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
                    )}
                </section>
            </div>

            {/* Pie de Página */}
            <footer className="mt-24 border-t border-slate-200 pt-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-500 space-y-2">
                <p>&copy; {new Date().getFullYear()} KrynoTools • Creado con ❤️ por <a href="#creador" className="font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400">Santiago Caballero</a>.</p>
                <p className="text-[11px] text-slate-400">Código Abierto • Arquitectura 100% en Cliente • Privacidad Garantizada.</p>
            </footer>
        </main>
    );
}
