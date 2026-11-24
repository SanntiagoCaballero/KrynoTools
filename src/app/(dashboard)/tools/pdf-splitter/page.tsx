'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Dropzone } from '@/components/ui/dropzone';

export default function PdfSplitterPage() {
    const [file, setFile] = useState<File | null>(null);
    const [pageCount, setPageCount] = useState<number>(0);
    const [pageRange, setPageRange] = useState<string>('1');
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [downloadSize, setDownloadSize] = useState<string>('');

    useEffect(() => {
        return () => {
            if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        };
    }, [downloadUrl]);

    const handleFileAccept = useCallback(async (acceptedFile: File) => {
        setError(null);
        setDownloadUrl(null);
        setIsProcessing(true);
        try {
            const buffer = await acceptedFile.arrayBuffer();
            const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
            if (pdfDoc.isEncrypted) {
                throw new Error('El PDF está protegido con contraseña. Desbloquéalo antes de dividirlo.');
            }
            const total = pdfDoc.getPageCount();
            setPageCount(total);
            setFile(acceptedFile);
            setPageRange(total > 1 ? `1-${Math.min(2, total)}` : '1');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo leer el archivo PDF.');
            setFile(null);
            setPageCount(0);
        } finally {
            setIsProcessing(false);
        }
    }, []);

    const parsedSelection = useMemo(() => {
        if (!pageCount || !pageRange.trim()) {
            return { valid: false, pages: [], outOfBounds: [] };
        }

        const indices = new Set<number>();
        const outOfBounds: number[] = [];
        const parts = pageRange.split(',').map((p) => p.trim());

        for (const part of parts) {
            if (part.includes('-')) {
                const [startStr, endStr] = part.split('-').map((s) => parseInt(s.trim(), 10));
                if (!isNaN(startStr) && !isNaN(endStr)) {
                    const start = Math.min(startStr, endStr);
                    const end = Math.max(startStr, endStr);
                    for (let i = start; i <= end; i++) {
                        if (i >= 1 && i <= pageCount) {
                            indices.add(i);
                        } else {
                            outOfBounds.push(i);
                        }
                    }
                }
            } else {
                const pageNum = parseInt(part, 10);
                if (!isNaN(pageNum)) {
                    if (pageNum >= 1 && pageNum <= pageCount) {
                        indices.add(pageNum);
                    } else {
                        outOfBounds.push(pageNum);
                    }
                }
            }
        }

        const sorted = Array.from(indices).sort((a, b) => a - b);
        return {
            valid: sorted.length > 0 && outOfBounds.length === 0,
            pages: sorted,
            outOfBounds,
        };
    }, [pageRange, pageCount]);

    const setShortcut = (type: 'all' | 'even' | 'odd' | 'first-last') => {
        if (!pageCount) return;
        if (type === 'all') {
            setPageRange(`1-${pageCount}`);
        } else if (type === 'even') {
            const evens = Array.from({ length: pageCount }, (_, i) => i + 1).filter((p) => p % 2 === 0);
            setPageRange(evens.join(', ') || '2');
        } else if (type === 'odd') {
            const odds = Array.from({ length: pageCount }, (_, i) => i + 1).filter((p) => p % 2 !== 0);
            setPageRange(odds.join(', ') || '1');
        } else if (type === 'first-last') {
            setPageRange(pageCount > 1 ? `1, ${pageCount}` : '1');
        }
    };

    const processSplit = useCallback(async () => {
        if (!file || pageCount === 0 || !parsedSelection.valid) return;
        setError(null);
        setIsProcessing(true);

        try {
            const indicesToExtract = parsedSelection.pages.map((p) => p - 1);
            const sourceBuffer = await file.arrayBuffer();
            const sourcePdf = await PDFDocument.load(sourceBuffer, { ignoreEncryption: true });
            const newPdf = await PDFDocument.create();

            const copiedPages = await newPdf.copyPages(sourcePdf, indicesToExtract);
            copiedPages.forEach((page) => newPdf.addPage(page));

            const newBytes = await newPdf.save();
            const blob = new Blob([newBytes.buffer as ArrayBuffer], { type: 'application/pdf' });

            setDownloadUrl(URL.createObjectURL(blob));
            setDownloadSize((blob.size / 1024 / 1024).toFixed(2));
        } catch (err) {
            console.error('Error dividiendo PDF:', err);
            setError('Error al extraer páginas del PDF.');
        } finally {
            setIsProcessing(false);
        }
    }, [file, pageCount, parsedSelection]);

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Dividir y Extraer Páginas de PDF
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Extrae páginas específicas o rangos de tu archivo PDF en segundos, sin subir nada a internet.
                </p>
            </header>

            {!file ? (
                <section aria-label="Carga de documento PDF" className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
                    <Dropzone
                        onFileAccept={handleFileAccept}
                        acceptMimeTypes={['application/pdf']}
                        maxFileSizeMB={50}
                        isLoading={isProcessing}
                        title="Selecciona el archivo PDF a dividir"
                        description="Soporta documentos PDF de hasta 50 MB"
                    />
                </section>
            ) : (
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="min-w-0 flex-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                Documento cargado
                            </span>
                            <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white">{file.name}</h2>
                            <p className="text-sm text-slate-500">
                                Total de páginas: <strong className="text-slate-800 dark:text-slate-200">{pageCount}</strong> | {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => { setFile(null); setDownloadUrl(null); }}
                            className="flex-shrink-0 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Cambiar PDF
                        </button>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <label htmlFor="range-input" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                Páginas a extraer:
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setShortcut('all')}
                                    className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                >
                                    Todas (1-{pageCount})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShortcut('odd')}
                                    className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                >
                                    Impares
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShortcut('even')}
                                    className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                >
                                    Pares
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShortcut('first-last')}
                                    className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                >
                                    Extremos
                                </button>
                            </div>
                        </div>

                        <input
                            id="range-input"
                            type="text"
                            value={pageRange}
                            onChange={(e) => setPageRange(e.target.value)}
                            placeholder="Ejemplo: 1-3, 5"
                            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-sm text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                        />

                        {/* Feedback visual interactivo */}
                        <div className="mt-3 text-xs">
                            {parsedSelection.valid ? (
                                <p className="font-medium text-emerald-600 dark:text-emerald-400">
                                    ✓ Se extraerán {parsedSelection.pages.length} páginas: [{parsedSelection.pages.join(', ')}]
                                </p>
                            ) : parsedSelection.outOfBounds.length > 0 ? (
                                <p className="font-semibold text-red-600 dark:text-red-400">
                                    ⚠️ Las páginas [{parsedSelection.outOfBounds.join(', ')}] no existen en este documento (máximo {pageCount}).
                                </p>
                            ) : (
                                <p className="text-slate-500">
                                    Ingresa un formato válido como 1-3, 5 (entre 1 y {pageCount})
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={processSplit}
                            disabled={isProcessing || !parsedSelection.valid}
                            className="mt-6 w-full rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isProcessing ? 'Extrayendo páginas...' : `Extraer ${parsedSelection.pages.length || 0} Página(s)`}
                        </button>
                    </div>

                    {downloadUrl && (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
                            <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-400">
                                ¡Páginas Extraídas con Éxito!
                            </h3>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                Tamaño del nuevo archivo: {downloadSize} MB
                            </p>
                            <a
                                href={downloadUrl}
                                download={`extraido-${file.name}`}
                                className="mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                            >
                                Descargar PDF Extraído
                            </a>
                        </div>
                    )}
                </div>
            )}

            {error && (
                <p role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </p>
            )}
        </article>
    );
}
