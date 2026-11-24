'use client';

import { useState, useCallback } from 'react';

export default function JsonFormatterPage() {
    const [inputData, setInputData] = useState('');
    const [outputData, setOutputData] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const processJson = useCallback((action: 'format' | 'minify') => {
        setError(null);
        setCopied(false);

        const trimmedInput = inputData.trim();
        if (!trimmedInput) {
            setOutputData('');
            return;
        }

        try {
            const parsed = JSON.parse(trimmedInput);
            const processed = action === 'format'
                ? JSON.stringify(parsed, null, 2)
                : JSON.stringify(parsed);

            setOutputData(processed);
        } catch (err) {
            setOutputData('');
            if (err instanceof Error) {
                const match = err.message.match(/at position (\d+)/);
                if (match) {
                    const pos = parseInt(match[1], 10);
                    const lines = trimmedInput.substring(0, pos).split('\n');
                    const line = lines.length;
                    const col = lines[lines.length - 1].length + 1;
                    setError(`Error en Línea ${line}, Columna ${col}: ${err.message}`);
                } else {
                    setError(`Error de sintaxis: ${err.message}`);
                }
            } else {
                setError('JSON Inválido');
            }
        }
    }, [inputData]);

    const handleCopy = useCallback(async () => {
        if (!outputData) return;
        try {
            await navigator.clipboard.writeText(outputData);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Fallo al copiar al portapapeles', err);
        }
    }, [outputData]);

    return (
        <article className="mx-auto max-w-6xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Navaja Suiza JSON
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Valida, indenta y comprime estructuras JSON en memoria sin enviar datos sensibles a servidores.
                </p>
            </header>

            <form onSubmit={(e) => e.preventDefault()} className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* Editor de Entrada */}
                <fieldset className="flex flex-col">
                    <legend className="sr-only">Panel de entrada de datos JSON</legend>
                    <label htmlFor="json-input" className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Código Fuente
                    </label>
                    <textarea
                        id="json-input"
                        value={inputData}
                        onChange={(e) => setInputData(e.target.value)}
                        placeholder='{"ejemplo": "Pega tu código aquí"}'
                        spellCheck={false}
                        className="h-[320px] sm:h-[480px] w-full resize-none rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm leading-relaxed text-slate-800 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    />

                    <menu className="mt-4 flex flex-col sm:flex-row gap-3 p-0">
                        <button
                            type="button"
                            onClick={() => processJson('format')}
                            className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                        >
                            Indentar / Formatear
                        </button>
                        <button
                            type="button"
                            onClick={() => processJson('minify')}
                            className="flex-1 rounded-lg bg-slate-800 px-4 py-2.5 font-semibold text-white shadow-sm transition-colors hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 dark:bg-slate-700 dark:hover:bg-slate-600"
                        >
                            Comprimir / Minificar
                        </button>
                    </menu>
                </fieldset>

                {/* Panel de Salida y Resultados */}
                <fieldset className="flex flex-col">
                    <legend className="sr-only">Panel de resultados JSON</legend>
                    <div className="mb-3 flex items-center justify-between">
                        <label htmlFor="json-output" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Resultado Procesado
                        </label>
                        <button
                            type="button"
                            onClick={handleCopy}
                            disabled={!outputData}
                            className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-800 focus-visible:outline-none focus-visible:underline disabled:opacity-40 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                            {copied ? '¡Copiado!' : 'Copiar al portapapeles'}
                        </button>
                    </div>

                    <div className="relative h-[320px] sm:h-[480px] w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-50 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                        {error ? (
                            <div role="alert" className="flex h-full flex-col items-center justify-center p-8 text-center text-red-600 dark:text-red-400">
                                <svg aria-hidden="true" className="mb-3 h-10 w-10 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                <p className="font-semibold">{error}</p>
                            </div>
                        ) : (
                            <textarea
                                id="json-output"
                                value={outputData}
                                readOnly
                                placeholder="El código procesado aparecerá aquí..."
                                spellCheck={false}
                                className="h-full w-full resize-none bg-transparent p-4 font-mono text-sm leading-relaxed text-slate-800 focus:outline-none dark:text-slate-200"
                            />
                        )}
                    </div>
                </fieldset>
            </form>
        </article>
    );
}