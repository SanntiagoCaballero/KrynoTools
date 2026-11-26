'use client';

import React from 'react';
import Link from 'next/link';

// Iconos vectoriales nativos para las tarjetas destacadas
function SparklesIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            <path d="M5 3v4" /><path d="M19 17v4" /><path d="M3 5h4" /><path d="M17 19h4" />
        </svg>
    );
}

function ArrowRightIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </svg>
    );
}

interface FeaturedTool {
    id: string;
    slug: string;
    name: string;
    badge: string;
    badgeColor: string;
    description: string;
    gradient: string;
    hoverBorder: string;
    iconText: string;
    tags: string[];
    highlightMetric: string;
}

const FEATURED_TOOLS: FeaturedTool[] = [
    {
        id: 'feat-1',
        slug: 'whatsapp-sticker-maker',
        name: 'Creador de Stickers WhatsApp',
        badge: '🔥 Viral & Creativo',
        badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
        description: 'Diseña stickers oficiales WebP 512×512 con borde blanco, textos meme y pista de audio integrada para WhatsApp.',
        gradient: 'from-emerald-500/10 via-emerald-500/5 to-teal-500/5',
        hoverBorder: 'hover:border-emerald-500/60 dark:hover:border-emerald-500/60',
        iconText: '🎨',
        tags: ['WebP Oficial', 'Audio / Sonido', 'Borde Meme'],
        highlightMetric: 'Formato WebP 512×512',
    },
    {
        id: 'feat-2',
        slug: 'images-to-pdf',
        name: 'Convertir Fotos a PDF',
        badge: '⭐ #1 Más Buscada',
        badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
        description: 'Agrupa decenas de imágenes JPG o PNG y conviértelas en un documento PDF ordenado, con orientación y márgenes ajustables.',
        gradient: 'from-rose-500/10 via-rose-500/5 to-red-500/5',
        hoverBorder: 'hover:border-rose-500/60 dark:hover:border-rose-500/60',
        iconText: '📄',
        tags: ['PDF Rápido', 'Reordenar', 'A4 / Carta'],
        highlightMetric: 'Cero compresión externa',
    },
    {
        id: 'feat-3',
        slug: 'ocr-extractor',
        name: 'Extractor de Texto OCR',
        badge: '🧠 IA en Navegador (Wasm)',
        badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
        description: 'Reconoce y extrae texto de imágenes y capturas mediante WebAssembly local sin que tus documentos viajen a ningún servidor.',
        gradient: 'from-indigo-500/10 via-indigo-500/5 to-purple-500/5',
        hoverBorder: 'hover:border-indigo-500/60 dark:hover:border-indigo-500/60',
        iconText: '🔍',
        tags: ['Tesseract Wasm', '100% Offline', 'Copiar Texto'],
        highlightMetric: 'WebAssembly Nativo',
    },
    {
        id: 'feat-4',
        slug: 'typing-test',
        name: 'Test de Mecanografía y WPM',
        badge: '⚡ Desafío Interactivo',
        badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
        description: 'Mide tus palabras por minuto (WPM), pulsaciones y precisión con sonido de teclado mecánico y modos de español o código dev.',
        gradient: 'from-amber-500/10 via-amber-500/5 to-orange-500/5',
        hoverBorder: 'hover:border-amber-500/60 dark:hover:border-amber-500/60',
        iconText: '⌨️',
        tags: ['WPM & CPM', 'Modo Código', 'Audio Sintetizado'],
        highlightMetric: 'Tiempo real en vivo',
    },
    {
        id: 'feat-5',
        slug: 'image-compressor',
        name: 'Compresor de Imágenes',
        badge: '🚀 Ahorro Extremo',
        badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30',
        description: 'Reduce hasta un 85% el peso de tus fotos sin pérdida de calidad visible. Ideal para sitios web rápidos y envíos por correo.',
        gradient: 'from-sky-500/10 via-sky-500/5 to-blue-500/5',
        hoverBorder: 'hover:border-sky-500/60 dark:hover:border-sky-500/60',
        iconText: '🗜️',
        tags: ['Hasta -85% peso', 'JPEG / WebP', 'Privacidad total'],
        highlightMetric: 'En memoria local',
    },
    {
        id: 'feat-6',
        slug: 'jwt-decoder',
        name: 'Decodificador e Inspector JWT',
        badge: '🛡️ Seguridad Dev',
        badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
        description: 'Inspecciona tokens JSON Web Token sin riesgo de seguridad: decodifica el Header, Payload y comprueba expiración al instante.',
        gradient: 'from-purple-500/10 via-purple-500/5 to-indigo-500/5',
        hoverBorder: 'hover:border-purple-500/60 dark:hover:border-purple-500/60',
        iconText: '🔑',
        tags: ['Header & Payload', 'Expiración', 'Cero Fugas'],
        highlightMetric: 'Tokens 100% seguros',
    },
];

export function FeaturedTools() {
    return (
        <section aria-labelledby="featured-tools-heading" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                        <SparklesIcon className="w-3.5 h-3.5 text-amber-500" />
                        <span>TOP SELECCIÓN • HERRAMIENTAS MÁS POPULARES</span>
                    </div>
                    <h2 id="featured-tools-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2 tracking-tight">
                        Las favoritas de la comunidad
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                        Accesos directos a las utilidades con mayor demanda en diseño, documentos, desarrollo y entretenimiento sin intermediarios.
                    </p>
                </div>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    6 de 23 herramientas estrella
                </span>
            </div>

            {/* Parrilla de Tarjetas Ricas */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {FEATURED_TOOLS.map((tool) => (
                    <Link
                        key={tool.id}
                        href={`/tools/${tool.slug}`}
                        className={`group relative flex flex-col justify-between rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br ${tool.gradient} p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${tool.hoverBorder} overflow-hidden`}
                    >
                        <div>
                            {/* Cabecera de la Tarjeta */}
                            <div className="flex items-center justify-between gap-2">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tool.badgeColor}`}>
                                    {tool.badge}
                                </span>
                                <span className="text-2xl select-none" aria-hidden="true">
                                    {tool.iconText}
                                </span>
                            </div>

                            {/* Título y Descripción */}
                            <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {tool.name}
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3">
                                {tool.description}
                            </p>

                            {/* Tags de características */}
                            <div className="flex flex-wrap gap-1.5 mt-4">
                                {tool.tags.map((t) => (
                                    <span
                                        key={t}
                                        className="rounded-md bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300"
                                    >
                                        {t}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Pie de la tarjeta */}
                        <div className="mt-6 pt-3.5 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-xs font-semibold">
                            <span className="text-[11px] text-slate-500 font-mono">
                                {tool.highlightMetric}
                            </span>
                            <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                                <span>Abrir</span>
                                <ArrowRightIcon className="w-3.5 h-3.5" />
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}
