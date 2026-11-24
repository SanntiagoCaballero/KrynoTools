'use client';

import { useState, useMemo } from 'react';

type DiffType = 'added' | 'removed' | 'unchanged';

interface DiffLine {
    type: DiffType;
    text: string;
    oldLineNumber?: number;
    newLineNumber?: number;
}

// Algoritmo LCS (Longest Common Subsequence) para cálculo de diferencias línea a línea
function computeDiff(
    linesA: string[],
    linesB: string[],
    ignoreWhitespace: boolean,
    ignoreCase: boolean
): DiffLine[] {
    const normalize = (str: string) => {
        let res = str;
        if (ignoreWhitespace) res = res.trim();
        if (ignoreCase) res = res.toLowerCase();
        return res;
    };

    const n = linesA.length;
    const m = linesB.length;

    // Matriz DP de subsecuencia común más larga
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) {
            if (normalize(linesA[i]) === normalize(linesB[j])) {
                dp[i + 1][j + 1] = dp[i][j] + 1;
            } else {
                dp[i + 1][j + 1] = Math.max(dp[i + 1][j], dp[i][j + 1]);
            }
        }
    }

    // Reconstrucción del diff desde el final
    const result: DiffLine[] = [];
    let i = n;
    let j = m;

    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && normalize(linesA[i - 1]) === normalize(linesB[j - 1])) {
            result.push({
                type: 'unchanged',
                text: linesA[i - 1],
                oldLineNumber: i,
                newLineNumber: j,
            });
            i--;
            j--;
        } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
            result.push({
                type: 'added',
                text: linesB[j - 1],
                newLineNumber: j,
            });
            j--;
        } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
            result.push({
                type: 'removed',
                text: linesA[i - 1],
                oldLineNumber: i,
            });
            i--;
        }
    }

    return result.reverse();
}

const SAMPLE_A = `// Configuración inicial del servicio
const puerto = 3000;
const modo = "desarrollo";
const baseDeDatos = "postgres://localhost/kryno";

function iniciarServidor() {
    console.log("Iniciando en puerto " + puerto);
}`;

const SAMPLE_B = `// Configuración optimizada para producción
const puerto = process.env.PORT || 8080;
const modo = "produccion";
const baseDeDatos = process.env.DATABASE_URL;
const habilitarSSL = true;

function iniciarServidor() {
    console.log(\`Servidor activo en puerto \${puerto}\`);
}`;

export default function DiffCheckerPage() {
    const [textA, setTextA] = useState('');
    const [textB, setTextB] = useState('');
    const [viewMode, setViewMode] = useState<'split' | 'unified'>('split');
    const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
    const [ignoreCase, setIgnoreCase] = useState(false);

    const diffResults = useMemo(() => {
        if (!textA && !textB) return null;

        const linesA = textA ? textA.split(/\r?\n/) : [];
        const linesB = textB ? textB.split(/\r?\n/) : [];

        const diffs = computeDiff(linesA, linesB, ignoreWhitespace, ignoreCase);

        let addedCount = 0;
        let removedCount = 0;
        let unchangedCount = 0;

        diffs.forEach((d) => {
            if (d.type === 'added') addedCount++;
            else if (d.type === 'removed') removedCount++;
            else unchangedCount++;
        });

        return {
            diffs,
            addedCount,
            removedCount,
            unchangedCount,
        };
    }, [textA, textB, ignoreWhitespace, ignoreCase]);

    const handleSwap = () => {
        const temp = textA;
        setTextA(textB);
        setTextB(temp);
    };

    const handleLoadSample = () => {
        setTextA(SAMPLE_A);
        setTextB(SAMPLE_B);
    };

    const handleClear = () => {
        setTextA('');
        setTextB('');
    };

    return (
        <article className="mx-auto max-w-6xl p-6">
            <header className="mb-8 text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
                    <span>🔍 Inspección Privada</span>
                    <span>•</span>
                    <span>Tus cláusulas y código no se envían a ningún servidor</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Comparador de Texto y Código (Diff Checker)
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Compara dos versiones de contratos, documentos o archivos fuente y visualiza los cambios línea por línea.
                </p>
            </header>

            {/* Acciones Rápidas */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={handleLoadSample}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                        Cargar ejemplo
                    </button>
                    <button
                        type="button"
                        onClick={handleSwap}
                        disabled={!textA && !textB}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                        Intercambiar (A ⇄ B)
                    </button>
                    <button
                        type="button"
                        onClick={handleClear}
                        disabled={!textA && !textB}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-red-400"
                    >
                        Limpiar campos
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={ignoreWhitespace}
                            onChange={(e) => setIgnoreWhitespace(e.target.checked)}
                            className="accent-indigo-600"
                        />
                        Ignorar espacios iniciales/finales
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={ignoreCase}
                            onChange={(e) => setIgnoreCase(e.target.checked)}
                            className="accent-indigo-600"
                        />
                        Ignorar mayúsculas
                    </label>
                </div>
            </div>

            {/* Cajas de Entrada (Texto A y Texto B) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-8">
                {/* Texto A */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-2 flex items-center justify-between">
                        <label htmlFor="text-a" className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Texto Original (Versión A)
                        </label>
                        <span className="text-xs text-slate-400 font-mono">
                            {textA ? textA.split(/\r?\n/).length : 0} líneas
                        </span>
                    </div>
                    <textarea
                        id="text-a"
                        value={textA}
                        onChange={(e) => setTextA(e.target.value)}
                        placeholder="Pega aquí el documento o código original..."
                        className="h-64 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    />
                </div>

                {/* Texto B */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-2 flex items-center justify-between">
                        <label htmlFor="text-b" className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Texto Modificado (Versión B)
                        </label>
                        <span className="text-xs text-slate-400 font-mono">
                            {textB ? textB.split(/\r?\n/).length : 0} líneas
                        </span>
                    </div>
                    <textarea
                        id="text-b"
                        value={textB}
                        onChange={(e) => setTextB(e.target.value)}
                        placeholder="Pega aquí la nueva versión con las modificaciones..."
                        className="h-64 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                    />
                </div>
            </div>

            {/* Panel de Resultados y Diferencias Visuales */}
            {diffResults && (
                <section aria-labelledby="diff-heading" className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-wrap items-center gap-3">
                            <h2 id="diff-heading" className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                Resultado de Diferencias:
                            </h2>
                            <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-mono">
                                +{diffResults.addedCount} añadidas
                            </span>
                            <span className="rounded-md bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800 dark:bg-red-950 dark:text-red-300 font-mono">
                                -{diffResults.removedCount} eliminadas
                            </span>
                            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400 font-mono">
                                ={diffResults.unchangedCount} sin cambios
                            </span>
                        </div>

                        {/* Selector de Vista (Lado a Lado / Unificada) */}
                        <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                            <button
                                type="button"
                                onClick={() => setViewMode('split')}
                                className={`rounded px-3 py-1 text-xs font-semibold transition-all ${viewMode === 'split'
                                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                            >
                                Lado a Lado
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('unified')}
                                className={`rounded px-3 py-1 text-xs font-semibold transition-all ${viewMode === 'unified'
                                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                            >
                                Unificada
                            </button>
                        </div>
                    </div>

                    {/* Visor de Código Diff */}
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 font-mono text-xs">
                        {viewMode === 'unified' ? (
                            /* Vista Unificada */
                            <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                {diffResults.diffs.map((line, idx) => (
                                    <div
                                        key={idx}
                                        className={`flex items-start px-4 py-1 transition-colors ${line.type === 'added'
                                            ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
                                            : line.type === 'removed'
                                                ? 'bg-red-50 text-red-950 dark:bg-red-950/40 dark:text-red-200'
                                                : 'text-slate-800 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40'
                                            }`}
                                    >
                                        <span className="w-8 select-none text-right pr-2 text-slate-400 font-mono text-[10px]">
                                            {line.oldLineNumber || ''}
                                        </span>
                                        <span className="w-8 select-none text-right pr-3 text-slate-400 font-mono text-[10px]">
                                            {line.newLineNumber || ''}
                                        </span>
                                        <span className="w-4 select-none font-bold">
                                            {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                                        </span>
                                        <span className="flex-1 whitespace-pre-wrap break-all">
                                            {line.text}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* Vista Lado a Lado */
                            <div className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-800">
                                {/* Columna A */}
                                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    <div className="bg-slate-50 px-4 py-2 text-xs font-bold text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                                        Versión A (Original)
                                    </div>
                                    {diffResults.diffs.map((line, idx) => {
                                        if (line.type === 'added') {
                                            return <div key={idx} className="h-6 bg-slate-100/50 dark:bg-slate-950/50" />;
                                        }
                                        return (
                                            <div
                                                key={idx}
                                                className={`flex items-start px-3 py-1 ${line.type === 'removed'
                                                    ? 'bg-red-50 text-red-950 dark:bg-red-950/40 dark:text-red-200'
                                                    : 'text-slate-800 dark:text-slate-300'
                                                    }`}
                                            >
                                                <span className="w-6 select-none text-right pr-2 text-slate-400 font-mono text-[10px]">
                                                    {line.oldLineNumber}
                                                </span>
                                                <span className="w-3 select-none font-bold">
                                                    {line.type === 'removed' ? '-' : ' '}
                                                </span>
                                                <span className="flex-1 whitespace-pre-wrap break-all">
                                                    {line.text}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Columna B */}
                                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    <div className="bg-slate-50 px-4 py-2 text-xs font-bold text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                                        Versión B (Modificado)
                                    </div>
                                    {diffResults.diffs.map((line, idx) => {
                                        if (line.type === 'removed') {
                                            return <div key={idx} className="h-6 bg-slate-100/50 dark:bg-slate-950/50" />;
                                        }
                                        return (
                                            <div
                                                key={idx}
                                                className={`flex items-start px-3 py-1 ${line.type === 'added'
                                                    ? 'bg-emerald-50 text-emerald-950 dark:bg-emerald-950/40 dark:text-emerald-200'
                                                    : 'text-slate-800 dark:text-slate-300'
                                                    }`}
                                            >
                                                <span className="w-6 select-none text-right pr-2 text-slate-400 font-mono text-[10px]">
                                                    {line.newLineNumber}
                                                </span>
                                                <span className="w-3 select-none font-bold">
                                                    {line.type === 'added' ? '+' : ' '}
                                                </span>
                                                <span className="flex-1 whitespace-pre-wrap break-all">
                                                    {line.text}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            )}
        </article>
    );
}

