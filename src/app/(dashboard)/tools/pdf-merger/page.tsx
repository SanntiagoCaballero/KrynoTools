'use client';

import { useState, useCallback, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Dropzone } from '@/components/ui/dropzone';

export default function PdfMergerPage() {
    const [pdfFiles, setPdfFiles] = useState<File[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<{ url: string; sizeMB: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (result?.url) URL.revokeObjectURL(result.url);
        };
    }, [result]);

    const handleAddFile = useCallback(async (file: File) => {
        setError(null);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
            if (pdfDoc.isEncrypted) {
                setError(`El archivo "${file.name}" está protegido con contraseña y no puede ser combinado.`);
                return;
            }
        } catch (err) {
            console.warn('Advertencia inspeccionando PDF:', err);
        }

        setPdfFiles((prev) => [...prev, file]);
        setResult(null);
    }, []);

    const handleRemoveFile = useCallback((indexToRemove: number) => {
        setPdfFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
        setResult(null);
    }, []);

    const handleMoveUp = useCallback((index: number) => {
        if (index <= 0) return;
        setPdfFiles((prev) => {
            const next = [...prev];
            const temp = next[index];
            next[index] = next[index - 1];
            next[index - 1] = temp;
            return next;
        });
        setResult(null);
    }, []);

    const handleMoveDown = useCallback((index: number) => {
        setPdfFiles((prev) => {
            if (index >= prev.length - 1) return prev;
            const next = [...prev];
            const temp = next[index];
            next[index] = next[index + 1];
            next[index + 1] = temp;
            return next;
        });
        setResult(null);
    }, []);

    const processMerge = useCallback(async () => {
        if (pdfFiles.length < 2) {
            setError('Necesitas al menos 2 archivos para unir.');
            return;
        }

        setIsProcessing(true);
        setError(null);

        try {
            const mergedPdf = await PDFDocument.create();

            for (const file of pdfFiles) {
                const arrayBuffer = await file.arrayBuffer();
                const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
                if (pdfDoc.isEncrypted) {
                    throw new Error(`El archivo "${file.name}" está protegido con contraseña.`);
                }
                const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
                copiedPages.forEach((page) => mergedPdf.addPage(page));
            }

            const pdfBytes = await mergedPdf.save();
            const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });

            setResult({
                url: URL.createObjectURL(blob),
                sizeMB: (blob.size / 1024 / 1024).toFixed(2),
            });
        } catch (err) {
            console.error('Error procesando PDF:', err);
            setError(err instanceof Error ? err.message : 'Hubo un error al unir los archivos.');
        } finally {
            setIsProcessing(false);
        }
    }, [pdfFiles]);

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Unir Archivos PDF
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Combina múltiples documentos PDF en el orden exacto que necesites. Procesamiento 100% privado en tu navegador.
                </p>
            </header>

            <section aria-label="Zona de subida de PDFs" className="mb-8">
                <Dropzone
                    onFileAccept={handleAddFile}
                    acceptMimeTypes={['application/pdf']}
                    maxFileSizeMB={50}
                    isLoading={isProcessing}
                    title="Añadir PDF a la cola"
                    description="Arrastra documentos para combinarlos (Máximo 50MB por archivo)"
                />
            </section>

            {error && (
                <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </p>
            )}

            {pdfFiles.length > 0 && (
                <section aria-labelledby="file-list-heading" className="mb-8">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 id="file-list-heading" className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                            Secuencia de documentos ({pdfFiles.length})
                        </h2>
                        <span className="text-xs text-slate-500">Usa las flechas para reordenar la secuencia</span>
                    </div>

                    <ul className="space-y-3">
                        {pdfFiles.map((file, index) => (
                            <li
                                key={`${file.name}-${index}`}
                                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                    <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                                        {index + 1}
                                    </span>
                                    <div className="flex min-w-0 flex-1 flex-col">
                                        <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            {file.name}
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                                    <button
                                        type="button"
                                        onClick={() => handleMoveUp(index)}
                                        disabled={index === 0 || isProcessing}
                                        aria-label="Subir posición"
                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleMoveDown(index)}
                                        disabled={index === pdfFiles.length - 1 || isProcessing}
                                        aria-label="Bajar posición"
                                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveFile(index)}
                                        disabled={isProcessing}
                                        aria-label={`Eliminar ${file.name}`}
                                        className="ml-2 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 dark:hover:bg-red-950/30"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-6 flex justify-end">
                        <button
                            type="button"
                            onClick={processMerge}
                            disabled={pdfFiles.length < 2 || isProcessing}
                            className="inline-flex items-center rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isProcessing ? 'Uniendo documentos...' : 'Unir Archivos PDF'}
                        </button>
                    </div>
                </section>
            )}

            {result && (
                <section aria-labelledby="result-heading" className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
                    <h2 id="result-heading" className="text-xl font-bold text-emerald-900 dark:text-emerald-300">
                        ¡Documentos unidos con éxito!
                    </h2>
                    <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">
                        El nuevo archivo PDF combinado pesa {result.sizeMB} MB.
                    </p>
                    <div className="mt-6">
                        <a
                            href={result.url}
                            download="KrynoTools-Unido.pdf"
                            className="inline-flex items-center rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                        >
                            Descargar PDF Combinado
                        </a>
                    </div>
                </section>
            )}
        </article>
    );
}
