'use client';

import { useState, useCallback, useEffect } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Dropzone } from '@/components/ui/dropzone';

export default function PdfMergerPage() {
    const [pdfFiles, setPdfFiles] = useState<File[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<{ url: string; sizeMB: string } | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Limpieza de memoria (Previene fugas de RAM al generar múltiples URLs)
    useEffect(() => {
        return () => {
            if (result?.url) URL.revokeObjectURL(result.url);
        };
    }, [result]);

    const handleAddFile = useCallback((file: File) => {
        setError(null);
        setPdfFiles((prev) => [...prev, file]);
        setResult(null); // Reinicia el resultado si se agregan más archivos
    }, []);

    const handleRemoveFile = useCallback((indexToRemove: number) => {
        setPdfFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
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
            setError('Hubo un error al unir los archivos. Verifica que no estén corruptos o protegidos con contraseña.');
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
                    Combina múltiples documentos PDF en uno solo. Procesamiento 100% privado en tu navegador.
                </p>
            </header>

            <section aria-label="Zona de subida de PDFs" className="mb-8">
                <Dropzone
                    onFileAccept={handleAddFile}
                    acceptMimeTypes={['application/pdf']}
                    maxFileSizeMB={50}
                    isLoading={isProcessing}
                    title="Añadir PDF"
                    description="Añade archivos para combinarlos (Máximo 50MB por archivo)"
                />
            </section>

            {error && (
                <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </p>
            )}

            {pdfFiles.length > 0 && (
                <section aria-labelledby="file-list-heading" className="mb-8">
                    <h2 id="file-list-heading" className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-200">
                        Archivos a procesar ({pdfFiles.length})
                    </h2>
                    <ul className="space-y-3">
                        {pdfFiles.map((file, index) => (
                            <li
                                key={`${file.name}-${index}`}
                                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800"
                            >
                                <div className="flex flex-col overflow-hidden">
                                    <span className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">
                                        {file.name}
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleRemoveFile(index)}
                                    disabled={isProcessing}
                                    aria-label={`Eliminar ${file.name}`}
                                    className="ml-4 p-2 text-slate-400 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50 transition-colors"
                                >
                                    <svg aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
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
                    <h2 id="result-heading" className="text-xl font-bold text-emerald-800 dark:text-emerald-400">
                        ¡PDFs unidos con éxito!
                    </h2>
                    <p className="mt-2 text-sm text-emerald-600 dark:text-emerald-300">
                        El archivo final pesa {result.sizeMB} MB
                    </p>
                    <a
                        href={result.url}
                        download="KrynoTools_Unido.pdf"
                        className="mx-auto mt-6 inline-flex items-center rounded-lg bg-emerald-600 px-8 py-3 font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                    >
                        Descargar Documento
                    </a>
                </section>
            )}
        </article>
    );
}