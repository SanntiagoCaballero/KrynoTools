'use client';

import { useState, useMemo, useCallback } from 'react';

export default function WordCounterPage() {
    const [text, setText] = useState('');
    const [copied, setCopied] = useState(false);

    const stats = useMemo(() => {
        const raw = text;
        const trimmed = raw.trim();

        const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
        const characters = raw.length;
        const charactersNoSpaces = raw.replace(/\s/g, '').length;
        const paragraphs = trimmed ? trimmed.split(/\n+/).filter((p) => p.trim().length > 0).length : 0;
        const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;

        // Tiempos estimados estándar de lectura (200 ppm) y discurso (130 ppm)
        const readingMinutes = Math.ceil(words / 200);
        const speakingMinutes = Math.ceil(words / 130);

        // Densidad de palabras más frecuentes
        const wordMap = new Map<string, number>();
        if (trimmed) {
            const tokens = trimmed.toLowerCase().match(/\b[a-záéíóúüñA-ZÁÉÍÓÚÜÑ0-9_]{3,}\b/g) || [];
            tokens.forEach((w) => {
                wordMap.set(w, (wordMap.get(w) || 0) + 1);
            });
        }

        const topKeywords = Array.from(wordMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([word, count]) => ({
                word,
                count,
                percentage: words > 0 ? Math.round((count / words) * 100) : 0,
            }));

        return {
            words,
            characters,
            charactersNoSpaces,
            paragraphs,
            sentences,
            readingMinutes,
            speakingMinutes,
            topKeywords,
        };
    }, [text]);

    const handleCopy = useCallback(async () => {
        if (!text) return;
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [text]);

    const transformCase = (type: 'upper' | 'lower' | 'title' | 'clean-spaces') => {
        if (!text) return;
        if (type === 'upper') {
            setText(text.toUpperCase());
        } else if (type === 'lower') {
            setText(text.toLowerCase());
        } else if (type === 'title') {
            setText(
                text.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase())
            );
        } else if (type === 'clean-spaces') {
            setText(text.replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n\n').trim());
        }
    };

    return (
        <article className="mx-auto max-w-5xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Contador de Palabras y Métricas de Texto
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Analiza extensión, tiempo de lectura, párrafos y densidad de palabras clave en tiempo real con privacidad total.
                </p>
            </header>

            {/* Fichas de Estadísticas Clave */}
            <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {[
                    { label: 'Palabras', value: stats.words, highlight: true },
                    { label: 'Caracteres', value: stats.characters },
                    { label: 'Sin espacios', value: stats.charactersNoSpaces },
                    { label: 'Párrafos', value: stats.paragraphs },
                    { label: 'Oraciones', value: stats.sentences },
                    { label: 'Lectura', value: `${stats.readingMinutes} min` },
                    { label: 'Discurso', value: `${stats.speakingMinutes} min` },
                ].map((item, idx) => (
                    <div
                        key={idx}
                        className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center transition-all ${item.highlight
                            ? 'border-indigo-300 bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-950/30'
                            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                            }`}
                    >
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {item.label}
                        </span>
                        <span className={`mt-1 font-mono text-xl font-bold ${item.highlight ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>
                            {item.value}
                        </span>
                    </div>
                ))}
            </div>

            {/* Área de Entrada y Acciones Rápidas */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="text-input" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Pega o escribe tu texto aquí:
                    </label>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={handleCopy}
                            disabled={!text}
                            className="text-xs font-semibold text-indigo-600 hover:underline disabled:opacity-30 dark:text-indigo-400"
                        >
                            {copied ? '✓ ¡Copiado!' : 'Copiar texto'}
                        </button>
                        <button
                            type="button"
                            onClick={() => setText('')}
                            disabled={!text}
                            className="text-xs font-semibold text-red-500 hover:underline disabled:opacity-30 dark:text-red-400"
                        >
                            Limpiar
                        </button>
                    </div>
                </div>

                <textarea
                    id="text-input"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Empieza a escribir o pega cualquier documento, ensayo o publicación para analizarlo..."
                    className="h-72 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />

                {/* Transformaciones Rápidas */}
                <div className="mt-4 flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-500 mr-2">Formato rápido:</span>
                    <button
                        type="button"
                        onClick={() => transformCase('upper')}
                        disabled={!text}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                        MAYÚSCULAS
                    </button>
                    <button
                        type="button"
                        onClick={() => transformCase('lower')}
                        disabled={!text}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                        minúsculas
                    </button>
                    <button
                        type="button"
                        onClick={() => transformCase('title')}
                        disabled={!text}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                        Tipo Título
                    </button>
                    <button
                        type="button"
                        onClick={() => transformCase('clean-spaces')}
                        disabled={!text}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                        Limpiar espacios extra
                    </button>
                </div>
            </div>

            {/* Densidad de Palabras Clave */}
            {stats.topKeywords.length > 0 && (
                <section aria-labelledby="keywords-heading" className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 id="keywords-heading" className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Palabras Más Frecuentes (Densidad)
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-5">
                        {stats.topKeywords.map(({ word, count, percentage }) => (
                            <div
                                key={word}
                                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-950 dark:text-slate-200"
                            >
                                <span className="font-semibold text-indigo-600 dark:text-indigo-400 truncate">{word}</span>
                                <span className="text-slate-500 font-mono">{count} ({percentage}%)</span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </article>
    );
}

