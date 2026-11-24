'use client';

import { useState, useCallback } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

export default function ImageCompressorPage() {
    const [isProcessing, setIsProcessing] = useState(false);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [compressionStats, setCompressionStats] = useState<{
        originalSize: string;
        newSize: string;
        savedPercentage: string;
    } | null>(null);

    const processImage = useCallback(async (file: File) => {
        // ... [Mantén aquí el mismo código lógico del Canvas que funcionaba perfecto] ...
    }, []);

    return (
        <article className="mx-auto max-w-3xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Compresor de Imágenes a WebP
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Comprime tus imágenes PNG o JPG localmente sin subir nada al servidor.
                </p>
            </header>

            {/* Contenedor Principal de Acción */}
            <section
                aria-label="Zona de subida de imagen"
                className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
            >
                <Dropzone
                    onFileAccept={processImage}
                    acceptMimeTypes={['image/png', 'image/jpeg', 'image/webp']}
                    maxFileSizeMB={20}
                    isLoading={isProcessing}
                    title="Arrastra tu Imagen Aquí"
                />
            </section>

            {/* Resultados presentados semánticamente */}
            {compressionStats && downloadUrl && (
                <section
                    aria-label="Resultados de la compresión"
                    className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30"
                >
                    <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-400">
                        ¡Compresión Exitosa!
                    </h3>

                    <dl className="mt-4 flex justify-center gap-8 text-sm text-slate-600 dark:text-slate-300">
                        <div className="flex flex-col">
                            <dt className="text-xs uppercase tracking-wide opacity-70">Original</dt>
                            <dd className="font-mono font-medium">{compressionStats.originalSize}</dd>
                        </div>
                        <div className="flex flex-col">
                            <dt className="text-xs uppercase tracking-wide opacity-70">Nuevo Tamaño</dt>
                            <dd className="font-mono font-medium text-emerald-600 dark:text-emerald-400">{compressionStats.newSize}</dd>
                        </div>
                        <div className="flex flex-col">
                            <dt className="text-xs uppercase tracking-wide opacity-70">Ahorro</dt>
                            <dd className="font-mono font-medium">{compressionStats.savedPercentage}</dd>
                        </div>
                    </dl>

                    <a
                        href={downloadUrl}
                        download="imagen-comprimida.webp"
                        className="mx-auto mt-6 inline-flex items-center rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                    >
                        Descargar Imagen WebP
                    </a>
                </section>
            )}
        </article>
    );
}