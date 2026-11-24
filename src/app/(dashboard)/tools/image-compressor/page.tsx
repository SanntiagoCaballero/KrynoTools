'use client';

import { useState, useCallback, useEffect } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

export default function ImageCompressorPage() {
    const [isProcessing, setIsProcessing] = useState(false);
    const [quality, setQuality] = useState<number>(0.8);
    const [error, setError] = useState<string | null>(null);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [fileName, setFileName] = useState<string>('imagen-comprimida.webp');
    const [isLargerThanOriginal, setIsLargerThanOriginal] = useState<boolean>(false);
    const [compressionStats, setCompressionStats] = useState<{
        originalSize: string;
        newSize: string;
        savedPercentage: string;
    } | null>(null);

    useEffect(() => {
        return () => {
            if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        };
    }, [downloadUrl]);

    const formatBytes = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
    };

    const processImage = useCallback(async (file: File) => {
        setIsProcessing(true);
        setError(null);
        setCompressionStats(null);
        setIsLargerThanOriginal(false);

        try {
            const imgUrl = URL.createObjectURL(file);
            const img = new window.Image();
            img.src = imgUrl;

            await new Promise<void>((resolve, reject) => {
                img.onload = () => resolve();
                img.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
            });

            // Protección de dimensiones máximas para evitar cuelgues de memoria en navegadores
            const maxDimension = 4096;
            let targetWidth = img.naturalWidth || img.width;
            let targetHeight = img.naturalHeight || img.height;

            if (targetWidth > maxDimension || targetHeight > maxDimension) {
                if (targetWidth > targetHeight) {
                    targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
                    targetWidth = maxDimension;
                } else {
                    targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
                    targetHeight = maxDimension;
                }
            }

            const canvas = document.createElement('canvas');
            canvas.width = targetWidth;
            canvas.height = targetHeight;

            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('No se pudo inicializar el contexto 2D de Canvas.');

            ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
            URL.revokeObjectURL(imgUrl);

            const blob = await new Promise<Blob | null>((resolve) => {
                canvas.toBlob(resolve, 'image/webp', quality);
            });

            if (!blob) throw new Error('No se pudo generar la imagen comprimida.');

            const originalBytes = file.size;
            const newBytes = blob.size;
            const isLarger = newBytes >= originalBytes;
            setIsLargerThanOriginal(isLarger);

            const savedPercentage = isLarger
                ? `+${Math.round(((newBytes - originalBytes) / originalBytes) * 100)}%`
                : `${Math.round(((originalBytes - newBytes) / originalBytes) * 100)}%`;

            const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
            setFileName(`${baseName}-optimizada.webp`);

            setCompressionStats({
                originalSize: formatBytes(originalBytes),
                newSize: formatBytes(newBytes),
                savedPercentage,
            });

            setDownloadUrl(URL.createObjectURL(blob));
        } catch (err) {
            console.error('Error al procesar la imagen:', err);
            setError(err instanceof Error ? err.message : 'Error inesperado al comprimir.');
        } finally {
            setIsProcessing(false);
        }
    }, [quality]);

    return (
        <article className="mx-auto max-w-3xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Compresor y Conversor a WebP
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Reduce el tamaño de tus imágenes PNG o JPEG convirtiéndolas a formato WebP moderno, directo en tu navegador.
                </p>
            </header>

            <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                    <label htmlFor="quality-slider" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Calidad de compresión: <span className="font-bold text-indigo-600 dark:text-indigo-400">{Math.round(quality * 100)}%</span>
                    </label>
                    <span className="text-xs text-slate-500">Recomendado: 75% - 85%</span>
                </div>
                <input
                    id="quality-slider"
                    type="range"
                    min="0.4"
                    max="0.95"
                    step="0.05"
                    value={quality}
                    onChange={(e) => setQuality(parseFloat(e.target.value))}
                    className="mt-3 w-full accent-indigo-600 cursor-pointer"
                />
            </div>

            <section
                aria-label="Zona de subida de imagen"
                className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
            >
                <Dropzone
                    onFileAccept={processImage}
                    acceptMimeTypes={['image/png', 'image/jpeg', 'image/webp']}
                    maxFileSizeMB={25}
                    isLoading={isProcessing}
                    title="Arrastra tu imagen aquí"
                    description="Soporta PNG, JPEG y WebP (hasta 25 MB)"
                />
            </section>

            {error && (
                <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </p>
            )}

            {compressionStats && downloadUrl && (
                <section
                    aria-label="Resultados de la compresión"
                    className={`mt-8 rounded-xl border p-6 text-center ${isLargerThanOriginal
                        ? 'border-amber-300 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30'
                        : 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/30'
                    }`}
                >
                    <h3 className={`text-lg font-semibold ${isLargerThanOriginal ? 'text-amber-800 dark:text-amber-400' : 'text-emerald-800 dark:text-emerald-400'}`}>
                        {isLargerThanOriginal ? '⚠️ La imagen ya estaba muy optimizada' : '¡Compresión Completada con Éxito!'}
                    </h3>

                    {isLargerThanOriginal && (
                        <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                            A calidad {Math.round(quality * 100)}%, el archivo WebP resultó más pesado que el original. Te recomendamos bajar el slider de calidad a 70% o 65% y volver a intentarlo.
                        </p>
                    )}

                    <dl className="mt-4 flex flex-wrap justify-center gap-4 sm:gap-8 text-sm text-slate-600 dark:text-slate-300">
                        <div className="flex flex-col">
                            <dt className="text-xs uppercase tracking-wide opacity-70">Original</dt>
                            <dd className="font-mono font-medium">{compressionStats.originalSize}</dd>
                        </div>
                        <div className="flex flex-col">
                            <dt className="text-xs uppercase tracking-wide opacity-70">Nuevo Tamaño</dt>
                            <dd className={`font-mono font-semibold ${isLargerThanOriginal ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                {compressionStats.newSize}
                            </dd>
                        </div>
                        <div className="flex flex-col">
                            <dt className="text-xs uppercase tracking-wide opacity-70">{isLargerThanOriginal ? 'Diferencia' : 'Ahorro'}</dt>
                            <dd className={`font-mono font-semibold ${isLargerThanOriginal ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
                                {compressionStats.savedPercentage}
                            </dd>
                        </div>
                    </dl>

                    <a
                        href={downloadUrl}
                        download={fileName}
                        className="mx-auto mt-6 inline-flex items-center rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        Descargar Imagen WebP
                    </a>
                </section>
            )}
        </article>
    );
}
