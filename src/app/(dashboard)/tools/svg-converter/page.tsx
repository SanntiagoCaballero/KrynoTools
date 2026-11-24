'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

export default function SvgConverterPage() {
    const [svgContent, setSvgContent] = useState<string>('');
    const [fileName, setFileName] = useState<string>('vector.svg');
    const [scale, setScale] = useState<number>(2);
    const [format, setFormat] = useState<'png' | 'webp'>('png');
    const [background, setBackground] = useState<'transparent' | 'white' | 'black'>('transparent');
    const [isConverting, setIsConverting] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

    const previewContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        return () => {
            if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        };
    }, [downloadUrl]);

    const handleFileAccept = useCallback(async (file: File) => {
        setError(null);
        setDownloadUrl(null);
        try {
            const text = await file.text();
            if (!text.includes('<svg')) {
                throw new Error('El archivo no parece ser un gráfico vectorial SVG válido.');
            }
            setSvgContent(text);
            setFileName(file.name);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al leer el archivo SVG.');
        }
    }, []);

    const convertToRaster = useCallback(async () => {
        if (!svgContent) return;
        setIsConverting(true);
        setError(null);

        try {
            // Crear Blob para el SVG y convertirlo a URL
            const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);

            const img = new Image();
            img.src = url;

            await new Promise<void>((resolve, reject) => {
                img.onload = () => resolve();
                img.onerror = () => reject(new Error('No se pudo renderizar el SVG en el lienzo gráfico.'));
            });

            // Dimensiones con escala
            const width = (img.naturalWidth || 500) * scale;
            const height = (img.naturalHeight || 500) * scale;

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('No se pudo inicializar el Canvas 2D.');

            // Fondo
            if (background === 'white') {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, width, height);
            } else if (background === 'black') {
                ctx.fillStyle = '#000000';
                ctx.fillRect(0, 0, width, height);
            }

            ctx.drawImage(img, 0, 0, width, height);
            URL.revokeObjectURL(url);

            const mimeType = format === 'webp' ? 'image/webp' : 'image/png';
            const rasterBlob = await new Promise<Blob | null>((resolve) => {
                canvas.toBlob(resolve, mimeType, 0.95);
            });

            if (!rasterBlob) throw new Error('Fallo al exportar el archivo rasterizado.');

            setDownloadUrl(URL.createObjectURL(rasterBlob));
        } catch (err) {
            console.error('Error al convertir SVG:', err);
            setError(err instanceof Error ? err.message : 'Error inesperado al convertir el SVG.');
        } finally {
            setIsConverting(false);
        }
    }, [svgContent, scale, format, background]);

    const baseName = fileName.substring(0, fileName.lastIndexOf('.')) || fileName;

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Conversor SVG a PNG / WebP
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Transforma vectores SVG en imágenes rasterizadas de alta fidelidad con resolución escalable.
                </p>
            </header>

            {!svgContent ? (
                <div className="space-y-6">
                    <section aria-label="Zona de carga de archivo SVG" className="rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
                        <Dropzone
                            onFileAccept={handleFileAccept}
                            acceptMimeTypes={['image/svg+xml']}
                            maxFileSizeMB={10}
                            title="Arrastra tu archivo SVG aquí"
                            description="Soporta archivos .svg (hasta 10 MB)"
                        />
                    </section>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <label htmlFor="svg-paste" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                            O pega directamente el código XML de tu SVG:
                        </label>
                        <textarea
                            id="svg-paste"
                            rows={4}
                            onChange={(e) => {
                                if (e.target.value.includes('<svg')) {
                                    setSvgContent(e.target.value);
                                    setFileName('vector-pegado.svg');
                                }
                            }}
                            placeholder='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">...</svg>'
                            className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-xs text-slate-800 shadow-inner focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                        />
                    </div>
                </div>
            ) : (
                <div className="space-y-8">
                    {/* Visualización y configuración */}
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                        {/* Vista previa del SVG */}
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-8 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                            <span className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Vista Previa Vectorial
                            </span>
                            <div
                                ref={previewContainerRef}
                                dangerouslySetInnerHTML={{ __html: svgContent }}
                                className="max-h-64 max-w-full overflow-hidden [&>svg]:h-auto [&>svg]:max-h-64 [&>svg]:w-auto [&>svg]:max-w-full"
                            />
                            <button
                                type="button"
                                onClick={() => { setSvgContent(''); setDownloadUrl(null); }}
                                className="mt-6 text-xs text-slate-500 hover:text-red-600 hover:underline"
                            >
                                Cambiar imagen SVG
                            </button>
                        </div>

                        {/* Opciones de exportación */}
                        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="space-y-5">
                                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                    Opciones de Renderizado
                                </h2>

                                {/* Escala */}
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                        Escala de Resolución:
                                    </label>
                                    <div className="mt-2 grid grid-cols-3 gap-2">
                                        {[1, 2, 4].map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => { setScale(s); setDownloadUrl(null); }}
                                                className={`min-w-0 rounded-lg py-2 px-1 text-xs sm:text-sm font-semibold transition-all truncate text-center ${scale === s
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                    }`}
                                            >
                                                {s}x {s === 1 ? '(Estándar)' : s === 2 ? '(HD)' : '(4K)'}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Formato */}
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                        Formato de Salida:
                                    </label>
                                    <div className="mt-2 grid grid-cols-2 gap-2">
                                        {(['png', 'webp'] as const).map((fmt) => (
                                            <button
                                                key={fmt}
                                                type="button"
                                                onClick={() => { setFormat(fmt); setDownloadUrl(null); }}
                                                className={`min-w-0 rounded-lg py-2 px-2 text-xs sm:text-sm font-semibold uppercase transition-all text-center ${format === fmt
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                    }`}
                                            >
                                                {fmt}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Fondo */}
                                <div>
                                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                        Fondo:
                                    </label>
                                    <div className="mt-2 grid grid-cols-3 gap-2">
                                        {[
                                            { id: 'transparent', label: 'Transparente' },
                                            { id: 'white', label: 'Blanco' },
                                            { id: 'black', label: 'Negro' },
                                        ].map((bg) => (
                                            <button
                                                key={bg.id}
                                                type="button"
                                                onClick={() => { setBackground(bg.id as typeof background); setDownloadUrl(null); }}
                                                className={`min-w-0 rounded-lg py-2 px-1 text-xs font-semibold transition-all truncate text-center ${background === bg.id
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                    }`}
                                            >
                                                {bg.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={convertToRaster}
                                disabled={isConverting}
                                className="mt-6 w-full rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-40"
                            >
                                {isConverting ? 'Renderizando...' : `Convertir a ${format.toUpperCase()}`}
                            </button>
                        </div>
                    </div>

                    {/* Descarga */}
                    {downloadUrl && (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
                            <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-400">
                                ¡Imagen Rasterizada Lista!
                            </h3>
                            <a
                                href={downloadUrl}
                                download={`${baseName}-${scale}x.${format}`}
                                className="mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                            >
                                Descargar {format.toUpperCase()} ({scale}x)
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

