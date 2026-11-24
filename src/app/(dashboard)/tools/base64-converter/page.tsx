'use client';

import { useState, useCallback } from 'react';

export default function Base64ConverterPage() {
    const [mode, setMode] = useState<'base64' | 'url' | 'file'>('base64');
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [fileName, setFileName] = useState<string | null>(null);

    const encodeText = useCallback(() => {
        setError(null);
        if (!input) {
            setOutput('');
            return;
        }
        try {
            if (mode === 'base64') {
                const bytes = new TextEncoder().encode(input);
                let binary = '';
                const len = bytes.byteLength;
                for (let i = 0; i < len; i++) {
                    binary += String.fromCharCode(bytes[i]);
                }
                setOutput(btoa(binary));
            } else if (mode === 'url') {
                setOutput(encodeURIComponent(input));
            }
        } catch {
            setError('Error al codificar el texto ingresado.');
        }
    }, [input, mode]);

    const decodeText = useCallback(() => {
        setError(null);
        if (!input) {
            setOutput('');
            return;
        }
        try {
            if (mode === 'base64') {
                let clean = input.trim().replace(/-/g, '+').replace(/_/g, '/');
                if (clean.length === 1) {
                    throw new Error('Longitud insuficiente');
                }
                while (clean.length % 4 !== 0) {
                    clean += '=';
                }
                const binary = atob(clean);
                const bytes = new Uint8Array(binary.length);
                for (let i = 0; i < binary.length; i++) {
                    bytes[i] = binary.charCodeAt(i);
                }
                setOutput(new TextDecoder().decode(bytes));
            } else if (mode === 'url') {
                setOutput(decodeURIComponent(input.trim()));
            }
        } catch {
            setError('Cadena no válida para decodificar. Verifica el formato de entrada.');
        }
    }, [input, mode]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        setError(null);
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
            setError('El archivo supera el límite de 10 MB.');
            return;
        }

        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setOutput(reader.result);
            }
        };
        reader.onerror = () => setError('Error al leer el archivo en Base64.');
        reader.readAsDataURL(file);
    };

    const copyToClipboard = async () => {
        if (!output) return;
        await navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <article className="mx-auto max-w-5xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Codificador y Decodificador Base64 / URL
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Convierte texto y archivos a Base64 o URL Encode con soporte completo UTF-8 y Data URL.
                </p>
            </header>

            {/* Selector de modo */}
            <div className="mb-6 flex justify-center">
                <div className="flex flex-wrap justify-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    <button
                        type="button"
                        onClick={() => { setMode('base64'); setOutput(''); setError(null); }}
                        className={`rounded-lg px-3 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-all ${mode === 'base64'
                            ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                            }`}
                    >
                        Base64 Texto
                    </button>
                    <button
                        type="button"
                        onClick={() => { setMode('url'); setOutput(''); setError(null); }}
                        className={`rounded-lg px-3 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-all ${mode === 'url'
                            ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                            }`}
                    >
                        URL Encode / Decode
                    </button>
                    <button
                        type="button"
                        onClick={() => { setMode('file'); setOutput(''); setError(null); }}
                        className={`rounded-lg px-3 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-all ${mode === 'file'
                            ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                            }`}
                    >
                        Archivo a Data URI
                    </button>
                </div>
            </div>

            {error && (
                <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </p>
            )}

            {mode !== 'file' ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Panel Entrada */}
                    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <label htmlFor="base64-input" className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Texto de Entrada
                        </label>
                        <textarea
                            id="base64-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Pega o escribe tu texto aquí..."
                            className="h-72 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-sm text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                        />
                        <div className="mt-4 flex flex-col sm:flex-row gap-3">
                            <button
                                type="button"
                                onClick={encodeText}
                                className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                            >
                                Codificar (Encode)
                            </button>
                            <button
                                type="button"
                                onClick={decodeText}
                                className="flex-1 rounded-lg bg-slate-800 px-4 py-2.5 font-semibold text-white shadow-sm hover:bg-slate-900 transition-colors dark:bg-slate-700 dark:hover:bg-slate-600"
                            >
                                Decodificar (Decode)
                            </button>
                        </div>
                    </div>

                    {/* Panel Salida */}
                    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Resultado</span>
                            <button
                                type="button"
                                onClick={copyToClipboard}
                                disabled={!output}
                                className="text-sm font-medium text-indigo-600 hover:underline disabled:opacity-40 dark:text-indigo-400"
                            >
                                {copied ? '¡Copiado!' : 'Copiar'}
                            </button>
                        </div>
                        <textarea
                            value={output}
                            readOnly
                            placeholder="El resultado aparecerá aquí..."
                            className="h-72 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                        />
                        <button
                            type="button"
                            onClick={() => { setInput(''); setOutput(''); setError(null); }}
                            className="mt-4 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                            Limpiar campos
                        </button>
                    </div>
                </div>
            ) : (
                /* Modo Archivo a Data URI */
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-center">
                        <span className="text-4xl">📎</span>
                        <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                            Convierte cualquier archivo a Base64 Data URL
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Ideal para insertar imágenes o fuentes directamente en tu HTML o CSS (límite recomendado: 10 MB).
                        </p>
                        <label className="mt-5 inline-block cursor-pointer rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-700">
                            {fileName ? `Cambiar archivo (${fileName})` : 'Seleccionar Archivo'}
                            <input type="file" onChange={handleFileUpload} className="hidden" />
                        </label>
                    </div>

                    {output && (
                        <div className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-800">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Data URL generada</span>
                                <button
                                    type="button"
                                    onClick={copyToClipboard}
                                    className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                    {copied ? '¡Copiado!' : 'Copiar todo'}
                                </button>
                            </div>
                            <textarea
                                value={output}
                                readOnly
                                className="h-44 w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            />
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

