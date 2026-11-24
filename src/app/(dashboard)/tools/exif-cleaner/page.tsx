'use client';

import { useState, useCallback, useEffect } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

export default function ExifCleanerPage() {
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<{
        url: string;
        originalName: string;
        savedKB: string;
    } | null>(null);

    // Prevención de fugas de memoria aislando URLs temporales
    useEffect(() => {
        return () => {
            if (result?.url) URL.revokeObjectURL(result.url);
        };
    }, [result]);

    const stripExifData = useCallback(async (file: File) => {
        setIsProcessing(true);
        setError(null);
        setResult(null);

        try {
            const imgUrl = URL.createObjectURL(file);
            const img = new window.Image();
            img.src = imgUrl;

            await new Promise<void>((resolve, reject) => {
                img.onload = () => resolve();
                img.onerror = () => reject(new Error('El archivo de imagen está corrupto o no es válido.'));
            });

            // El uso de Canvas elimina inherentemente metadatos GPS/EXIF al re-renderizar píxeles puros
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('No se pudo inicializar el motor gráfico del navegador.');

            ctx.drawImage(img, 0, 0);

            const blob = await new Promise<Blob | null>((resolve) => {
                // Mantenemos el formato original (jpeg o png) con calidad al 100%
                canvas.toBlob(resolve, file.type, 1.0);
            });

            if (!blob) throw new Error('Falló la reconstrucción de la imagen sin metadatos.');

            URL.revokeObjectURL(imgUrl); // Limpiamos la URL temporal de entrada

            const savedBytes = file.size - blob.size;
            const savedKB = savedBytes > 0 ? (savedBytes / 1024).toFixed(2) : '0.00';

            setResult({
                url: URL.createObjectURL(blob),
                originalName: file.name,
                savedKB,
            });
        } catch (err) {
            console.error('[SecOps] Error al limpiar EXIF:', err);
            setError(err instanceof Error ? err.message : 'Error inesperado al procesar la imagen.');
        } finally {
            setIsProcessing(false);
        }
    }, []);

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Limpiador de Metadatos EXIF
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Elimina coordenadas GPS, fechas y datos de cámara ocultos en tus fotos por seguridad.
                </p>
            </header>

            <section aria-label="Zona de subida de imagen para limpieza" className="mb-8">
                <Dropzone
                    onFileAccept={stripExifData}
                    acceptMimeTypes={['image/jpeg', 'image/png']}
                    maxFileSizeMB={20}
                    isLoading={isProcessing}
                    title="Sube la foto a limpiar"
                    description="Soporta JPG y PNG (Máximo 20MB)"
                />
            </section>

            {error && (
                <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </p>
            )}

            {result && (
                <section aria-labelledby="exif-success-heading" className="rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
                    <h2 id="exif-success-heading" className="text-xl font-bold text-emerald-800 dark:text-emerald-400">
                        ¡Imagen 100% Limpia y Privada!
                    </h2>
                    <p className="mt-2 text-sm text-emerald-600 dark:text-emerald-300">
                        Se eliminaron los datos EXIF (Ahorro de {result.savedKB} KB de metadatos ocultos)
                    </p>
                    <a
                        href={result.url}
                        download={`limpia-${result.originalName}`}
                        className="mx-auto mt-6 inline-flex items-center rounded-lg bg-emerald-600 px-8 py-3 font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                    >
                        Descargar Imagen Segura
                    </a>
                </section>
            )}
        </article>
    );
}