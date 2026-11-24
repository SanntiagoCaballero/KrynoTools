'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

export default function ImageResizerPage() {
    const [file, setFile] = useState<File | null>(null);
    const [origWidth, setOrigWidth] = useState<number>(0);
    const [origHeight, setOrigHeight] = useState<number>(0);
    const [width, setWidth] = useState<number>(0);
    const [height, setHeight] = useState<number>(0);
    const [lockAspect, setLockAspect] = useState<boolean>(true);
    const [aspectRatioPreset, setAspectRatioPreset] = useState<'free' | '1:1' | '16:9' | '9:16' | '4:5'>('free');
    const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/webp');
    const [quality, setQuality] = useState<number>(0.85);
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [downloadSize, setDownloadSize] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const imageRef = useRef<HTMLImageElement | null>(null);

    useEffect(() => {
        return () => {
            if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        };
    }, [downloadUrl]);

    const handleFileAccept = useCallback((acceptedFile: File) => {
        setError(null);
        setDownloadUrl(null);
        setFile(acceptedFile);

        const url = URL.createObjectURL(acceptedFile);
        const img = new Image();
        img.onload = () => {
            setOrigWidth(img.naturalWidth);
            setOrigHeight(img.naturalHeight);
            setWidth(img.naturalWidth);
            setHeight(img.naturalHeight);
            setLockAspect(true);
            setAspectRatioPreset('free');
            imageRef.current = img;
            URL.revokeObjectURL(url);
        };
        img.onerror = () => {
            setError('No se pudo decodificar la imagen seleccionada.');
            URL.revokeObjectURL(url);
        };
        img.src = url;
    }, []);

    const handleWidthChange = (newWidth: number) => {
        setWidth(newWidth);
        if (lockAspect && origWidth > 0 && origHeight > 0) {
            setHeight(Math.round((newWidth * origHeight) / origWidth));
        }
    };

    const handleHeightChange = (newHeight: number) => {
        setHeight(newHeight);
        if (lockAspect && origWidth > 0 && origHeight > 0) {
            setWidth(Math.round((newHeight * origWidth) / origHeight));
        }
    };

    const applyPercentage = (pct: number) => {
        if (!origWidth || !origHeight) return;
        const newW = Math.round((origWidth * pct) / 100);
        const newH = Math.round((origHeight * pct) / 100);
        setWidth(newW);
        setHeight(newH);
    };

    const applyAspectPreset = (preset: 'free' | '1:1' | '16:9' | '9:16' | '4:5') => {
        setAspectRatioPreset(preset);
        if (!origWidth || !origHeight) return;

        if (preset === 'free') {
            setWidth(origWidth);
            setHeight(origHeight);
            setLockAspect(true);
            return;
        }

        let targetRatio = 1;
        if (preset === '16:9') targetRatio = 16 / 9;
        else if (preset === '9:16') targetRatio = 9 / 16;
        else if (preset === '4:5') targetRatio = 4 / 5;

        // Calcular dimensión base manteniendo proporción seleccionada
        const currentW = width || origWidth;
        const newH = Math.round(currentW / targetRatio);
        setWidth(currentW);
        setHeight(newH);
        setLockAspect(false);
    };

    const processResize = useCallback(async () => {
        if (!file || !width || !height) return;
        setIsProcessing(true);
        setError(null);

        try {
            const imgUrl = URL.createObjectURL(file);
            const img = new Image();
            img.src = imgUrl;

            await new Promise<void>((resolve, reject) => {
                img.onload = () => resolve();
                img.onerror = () => reject(new Error('No se pudo cargar la imagen original.'));
            });

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('No se pudo inicializar Canvas 2D.');

            // Suavizado de imagen de alta calidad
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            ctx.drawImage(img, 0, 0, width, height);
            URL.revokeObjectURL(imgUrl);

            const blob = await new Promise<Blob | null>((resolve) => {
                canvas.toBlob(resolve, format, format === 'image/png' ? undefined : quality);
            });

            if (!blob) throw new Error('Falló la compresión o redimensionado de la imagen.');

            setDownloadUrl(URL.createObjectURL(blob));
            setDownloadSize((blob.size / 1024).toFixed(1));
        } catch (err) {
            console.error('Error al redimensionar:', err);
            setError(err instanceof Error ? err.message : 'Error inesperado al redimensionar.');
        } finally {
            setIsProcessing(false);
        }
    }, [file, width, height, format, quality]);

    const getExtension = () => {
        if (format === 'image/jpeg') return 'jpg';
        if (format === 'image/webp') return 'webp';
        return 'png';
    };

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Redimensionar y Recortar Imagen
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Cambia la resolución en píxeles o porcentaje y ajusta proporciones para redes sociales en tu propio navegador.
                </p>
            </header>

            {!file ? (
                <section aria-label="Carga de imagen" className="mb-8">
                    <Dropzone
                        onFileAccept={handleFileAccept}
                        acceptMimeTypes={['image/png', 'image/jpeg', 'image/webp']}
                        maxFileSizeMB={30}
                        title="Selecciona la imagen a redimensionar"
                        description="Soporta PNG, JPEG y WebP (hasta 30 MB)"
                    />
                </section>
            ) : (
                <div className="space-y-6">
                    {/* Ficha de Información de la Imagen */}
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="min-w-0 flex-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                Imagen cargada
                            </span>
                            <h2 className="truncate text-base font-bold text-slate-900 dark:text-white">
                                {file.name}
                            </h2>
                            <p className="text-xs text-slate-500 font-mono">
                                Original: {origWidth} × {origHeight} px | {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => { setFile(null); setDownloadUrl(null); }}
                            className="flex-shrink-0 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Cambiar imagen
                        </button>
                    </div>

                    {/* Presets de Proporción (Social Media) */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                            Ajuste de Proporción Rápido (Redes Sociales):
                        </span>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                            {[
                                { id: 'free', label: 'Original / Libre' },
                                { id: '1:1', label: '1:1 Cuadrado (Post)' },
                                { id: '16:9', label: '16:9 Paisaje (YouTube)' },
                                { id: '9:16', label: '9:16 Vertical (Reels/TikTok)' },
                                { id: '4:5', label: '4:5 Retrato (Instagram)' },
                            ].map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => applyAspectPreset(p.id as typeof aspectRatioPreset)}
                                    className={`rounded-lg py-2 px-2 text-xs font-semibold transition-all truncate text-center ${aspectRatioPreset === p.id
                                        ? 'bg-indigo-600 text-white shadow-sm'
                                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                        }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Dimensiones en Píxeles y Porcentaje */}
                    <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
                        {/* Píxeles */}
                        <div>
                            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                                Dimensiones Exactas (Píxeles):
                            </span>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="w-input" className="text-xs text-slate-500 block mb-1">Ancho (px)</label>
                                    <input
                                        id="w-input"
                                        type="number"
                                        min={1}
                                        max={10000}
                                        value={width}
                                        onChange={(e) => handleWidthChange(parseInt(e.target.value) || 1)}
                                        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 font-mono text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="h-input" className="text-xs text-slate-500 block mb-1">Alto (px)</label>
                                    <input
                                        id="h-input"
                                        type="number"
                                        min={1}
                                        max={10000}
                                        value={height}
                                        onChange={(e) => handleHeightChange(parseInt(e.target.value) || 1)}
                                        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 font-mono text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    />
                                </div>
                            </div>

                            <label className="mt-3 flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    checked={lockAspect}
                                    onChange={(e) => setLockAspect(e.target.checked)}
                                    className="accent-indigo-600"
                                />
                                Bloquear relación de aspecto
                            </label>
                        </div>

                        {/* Escala porcentual */}
                        <div>
                            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                                Escalar por Porcentaje:
                            </span>
                            <div className="grid grid-cols-5 gap-2">
                                {[25, 50, 75, 100, 150].map((pct) => (
                                    <button
                                        key={pct}
                                        type="button"
                                        onClick={() => applyPercentage(pct)}
                                        className="rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                    >
                                        {pct}%
                                    </button>
                                ))}
                            </div>

                            {/* Formato y calidad */}
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <div>
                                    <label htmlFor="format-select" className="text-xs text-slate-500 block mb-1">Formato</label>
                                    <select
                                        id="format-select"
                                        value={format}
                                        onChange={(e) => setFormat(e.target.value as typeof format)}
                                        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="image/webp">WebP (Moderno)</option>
                                        <option value="image/jpeg">JPEG (Universal)</option>
                                        <option value="image/png">PNG (Sin pérdida)</option>
                                    </select>
                                </div>
                                {format !== 'image/png' && (
                                    <div>
                                        <label htmlFor="q-slider" className="text-xs text-slate-500 block mb-1">
                                            Calidad ({Math.round(quality * 100)}%)
                                        </label>
                                        <input
                                            id="q-slider"
                                            type="range"
                                            min="0.4"
                                            max="1.0"
                                            step="0.05"
                                            value={quality}
                                            onChange={(e) => setQuality(parseFloat(e.target.value))}
                                            className="w-full accent-indigo-600 mt-2 cursor-pointer"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={processResize}
                            disabled={isProcessing}
                            className="w-full sm:w-auto rounded-xl bg-indigo-600 px-8 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
                        >
                            {isProcessing ? 'Procesando...' : `Redimensionar a ${width} × ${height} px`}
                        </button>
                    </div>

                    {downloadUrl && (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
                            <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                                ¡Imagen Redimensionada con Éxito!
                            </h3>
                            <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-400">
                                Resolución final: {width} × {height} px | Peso: {downloadSize} KB
                            </p>
                            <a
                                href={downloadUrl}
                                download={`redimensionada-${width}x${height}.${getExtension()}`}
                                className="mx-auto mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-8 py-3 font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                            >
                                Descargar Imagen
                            </a>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

