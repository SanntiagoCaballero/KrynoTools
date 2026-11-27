'use client';

import { useState, useCallback, useEffect } from 'react';
import { PDFDocument, PageSizes } from 'pdf-lib';
import { Dropzone } from '@/components/ui/dropzone';

interface ImageItem {
    id: string;
    file: File;
    previewUrl: string;
}

export default function ImagesToPdfPage() {
    const [images, setImages] = useState<ImageItem[]>([]);
    const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
    const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
    const [margin, setMargin] = useState<number>(20);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [downloadSize, setDownloadSize] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (downloadUrl) URL.revokeObjectURL(downloadUrl);
            images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
        };
    }, [downloadUrl, images]);

    const handleAddImages = useCallback((file: File) => {
        setError(null);
        setDownloadUrl(null);
        const newItem: ImageItem = {
            id: `${file.name}-${Date.now()}-${Math.random()}`,
            file,
            previewUrl: URL.createObjectURL(file),
        };
        setImages((prev) => [...prev, newItem]);
    }, []);

    const removeImage = (idToRemove: string) => {
        setImages((prev) => {
            const target = prev.find((i) => i.id === idToRemove);
            if (target) URL.revokeObjectURL(target.previewUrl);
            return prev.filter((i) => i.id !== idToRemove);
        });
        setDownloadUrl(null);
    };

    const moveImage = (index: number, direction: 'up' | 'down') => {
        setImages((prev) => {
            const next = [...prev];
            const targetIndex = direction === 'up' ? index - 1 : index + 1;
            if (targetIndex < 0 || targetIndex >= next.length) return prev;
            const temp = next[index];
            next[index] = next[targetIndex];
            next[targetIndex] = temp;
            return next;
        });
        setDownloadUrl(null);
    };

    // Reordenamiento interactivo con Drag and Drop nativo
    const handleDragStart = (index: number) => {
        setDraggedIndex(index);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDrop = (targetIndex: number) => {
        if (draggedIndex === null || draggedIndex === targetIndex) return;
        setImages((prev) => {
            const next = [...prev];
            const [draggedItem] = next.splice(draggedIndex, 1);
            next.splice(targetIndex, 0, draggedItem);
            return next;
        });
        setDraggedIndex(null);
        setDownloadUrl(null);
    };

    // Conversión de imagen a PNG en canvas para garantizar compatibilidad con pdf-lib (especialmente para WebP)
    const convertToPngBytes = async (file: File): Promise<Uint8Array> => {
        if (file.type === 'image/png' || file.type === 'image/jpeg') {
            const buf = await file.arrayBuffer();
            return new Uint8Array(buf);
        }

        return new Promise<Uint8Array>((resolve, reject) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    URL.revokeObjectURL(url);
                    reject(new Error('No se pudo inicializar canvas 2D.'));
                    return;
                }
                ctx.drawImage(img, 0, 0);
                URL.revokeObjectURL(url);
                canvas.toBlob(async (blob) => {
                    if (!blob) {
                        reject(new Error('Fallo al exportar imagen rasterizada.'));
                        return;
                    }
                    const arrayBuf = await blob.arrayBuffer();
                    resolve(new Uint8Array(arrayBuf));
                }, 'image/png');
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error(`No se pudo leer la imagen ${file.name}`));
            };
            img.src = url;
        });
    };

    const generatePdf = async () => {
        if (images.length === 0) return;
        setIsProcessing(true);
        setError(null);

        try {
            const pdfDoc = await PDFDocument.create();

            for (const item of images) {
                const imgBytes = await convertToPngBytes(item.file);
                const isJpg = item.file.type === 'image/jpeg';
                const embeddedImage = isJpg
                    ? await pdfDoc.embedJpg(imgBytes)
                    : await pdfDoc.embedPng(imgBytes);

                const imgDims = embeddedImage.scale(1);

                let pageWidth: number;
                let pageHeight: number;

                if (pageSize === 'fit') {
                    pageWidth = imgDims.width + margin * 2;
                    pageHeight = imgDims.height + margin * 2;
                } else {
                    const standardSize = pageSize === 'letter' ? PageSizes.Letter : PageSizes.A4;
                    if (orientation === 'landscape') {
                        pageWidth = standardSize[1];
                        pageHeight = standardSize[0];
                    } else {
                        pageWidth = standardSize[0];
                        pageHeight = standardSize[1];
                    }
                }

                const page = pdfDoc.addPage([pageWidth, pageHeight]);

                // Ajuste proporcional al área imprimible respetando márgenes
                const printableWidth = pageWidth - margin * 2;
                const printableHeight = pageHeight - margin * 2;

                const scaleFactor = Math.min(
                    printableWidth / imgDims.width,
                    printableHeight / imgDims.height
                );

                const renderWidth = imgDims.width * scaleFactor;
                const renderHeight = imgDims.height * scaleFactor;

                // Centrado en la página
                const x = margin + (printableWidth - renderWidth) / 2;
                const y = margin + (printableHeight - renderHeight) / 2;

                page.drawImage(embeddedImage, {
                    x,
                    y,
                    width: renderWidth,
                    height: renderHeight,
                });
            }

            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
            setDownloadUrl(URL.createObjectURL(blob));
            setDownloadSize((blob.size / 1024 / 1024).toFixed(2));
        } catch (err) {
            console.error('Error generando PDF desde imágenes:', err);
            setError(err instanceof Error ? err.message : 'Error inesperado al generar el PDF.');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Convertir Imágenes a PDF
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Agrupa y transforma fotos JPG, PNG o WebP en un único documento PDF con formato personalizable en tu navegador.
                </p>
            </header>

            {/* Zona de Subida */}
            <section aria-label="Zona de subida de fotos" className="mb-8">
                <Dropzone
                    onFileAccept={handleAddImages}
                    acceptMimeTypes={['image/png', 'image/jpeg', 'image/webp']}
                    maxFileSizeMB={50}
                    title="Añadir fotos o capturas"
                    description="Soporta PNG, JPEG y WebP (hasta 50 MB por imagen)"
                />
            </section>

            {error && (
                <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </p>
            )}

            {images.length > 0 && (
                <div className="space-y-6">
                    {/* Panel de Configuración de Página */}
                    <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
                        {/* Tamaño de Página */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                Tamaño de Hoja:
                            </label>
                            <select
                                value={pageSize}
                                onChange={(e) => { setPageSize(e.target.value as typeof pageSize); setDownloadUrl(null); }}
                                className="mt-2 w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            >
                                <option value="a4">A4 Estándar (210 x 297 mm)</option>
                                <option value="letter">Carta / Letter (8.5 x 11 in)</option>
                                <option value="fit">Ajustar al tamaño de cada foto</option>
                            </select>
                        </div>

                        {/* Orientación */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                Orientación:
                            </label>
                            <select
                                value={orientation}
                                disabled={pageSize === 'fit'}
                                onChange={(e) => { setOrientation(e.target.value as typeof orientation); setDownloadUrl(null); }}
                                className="mt-2 w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-xs font-medium text-slate-800 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            >
                                <option value="portrait">Vertical (Retrato)</option>
                                <option value="landscape">Horizontal (Paisaje)</option>
                            </select>
                        </div>

                        {/* Márgenes */}
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                Márgenes:
                            </label>
                            <select
                                value={margin}
                                onChange={(e) => { setMargin(parseInt(e.target.value, 10)); setDownloadUrl(null); }}
                                className="mt-2 w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            >
                                <option value="0">Sin márgenes (Borde a borde)</option>
                                <option value="20">Margen estándar (20 pt)</option>
                                <option value="40">Margen amplio (40 pt)</option>
                            </select>
                        </div>
                    </div>

                    {/* Lista y Reordenamiento de Imágenes con Drag & Drop */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                            <div>
                                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                    Fotos en cola ({images.length} {images.length === 1 ? 'página' : 'páginas'})
                                </span>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                    💡 Arrastra las tarjetas para reordenar las hojas del PDF o usa las flechas.
                                </p>
                            </div>

                            {/* Alternador de Vista (Cuadrícula / Lista) */}
                            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg self-start sm:self-auto text-xs font-semibold">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    className={`px-2.5 py-1 rounded-md transition-all ${
                                        viewMode === 'grid'
                                            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                                    }`}
                                >
                                    Cuadrícula
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('list')}
                                    className={`px-2.5 py-1 rounded-md transition-all ${
                                        viewMode === 'list'
                                            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                                    }`}
                                >
                                    Lista
                                </button>
                            </div>
                        </div>

                        {/* Modo Cuadrícula Visual */}
                        {viewMode === 'grid' ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {images.map((item, index) => (
                                    <div
                                        key={item.id}
                                        draggable
                                        onDragStart={() => handleDragStart(index)}
                                        onDragOver={handleDragOver}
                                        onDrop={() => handleDrop(index)}
                                        className={`group relative flex flex-col justify-between rounded-xl border bg-slate-50 dark:bg-slate-950 p-2.5 transition-all cursor-grab active:cursor-grabbing hover:shadow-md ${
                                            draggedIndex === index
                                                ? 'border-indigo-500 opacity-40 scale-95 ring-2 ring-indigo-500/20'
                                                : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-800'
                                        }`}
                                    >
                                        {/* Badge de Número de Página y Botón Eliminar */}
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow-2xs">
                                                {index + 1}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => removeImage(item.id)}
                                                aria-label="Eliminar página"
                                                className="rounded-md p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                                            >
                                                ✕
                                            </button>
                                        </div>

                                        {/* Miniatura de la Imagen */}
                                        <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg bg-slate-200/50 dark:bg-slate-800/50 flex items-center justify-center">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={item.previewUrl}
                                                alt={item.file.name}
                                                className="h-full w-full object-contain pointer-events-none"
                                            />
                                        </div>

                                        {/* Nombre y Controles rápidos */}
                                        <div className="mt-2 flex items-center justify-between gap-1">
                                            <span className="truncate text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                                {item.file.name}
                                            </span>
                                            <div className="flex items-center gap-0.5">
                                                <button
                                                    type="button"
                                                    onClick={() => moveImage(index, 'up')}
                                                    disabled={index === 0}
                                                    title="Mover hacia la izquierda"
                                                    className="rounded p-1 text-[11px] text-slate-400 hover:text-indigo-600 disabled:opacity-20"
                                                >
                                                    ←
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => moveImage(index, 'down')}
                                                    disabled={index === images.length - 1}
                                                    title="Mover hacia la derecha"
                                                    className="rounded p-1 text-[11px] text-slate-400 hover:text-indigo-600 disabled:opacity-20"
                                                >
                                                    →
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* Modo Lista */
                            <ul className="space-y-3">
                                {images.map((item, index) => (
                                    <li
                                        key={item.id}
                                        draggable
                                        onDragStart={() => handleDragStart(index)}
                                        onDragOver={handleDragOver}
                                        onDrop={() => handleDrop(index)}
                                        className={`flex items-center justify-between gap-3 rounded-xl border bg-slate-50 p-3 dark:bg-slate-950 transition-all cursor-grab active:cursor-grabbing ${
                                            draggedIndex === index
                                                ? 'border-indigo-500 opacity-40 ring-2 ring-indigo-500/20'
                                                : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                                        }`}
                                    >
                                        <div className="flex min-w-0 flex-1 items-center gap-3">
                                            <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                                                {index + 1}
                                            </span>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={item.previewUrl}
                                                alt={item.file.name}
                                                className="h-12 w-12 flex-shrink-0 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-800 pointer-events-none"
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                    {item.file.name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {(item.file.size / 1024 / 1024).toFixed(2)} MB
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-shrink-0 items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => moveImage(index, 'up')}
                                                disabled={index === 0}
                                                aria-label="Subir"
                                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800"
                                            >
                                                ↑
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveImage(index, 'down')}
                                                disabled={index === images.length - 1}
                                                aria-label="Bajar"
                                                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800"
                                            >
                                                ↓
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeImage(item.id)}
                                                aria-label="Eliminar"
                                                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <div className="mt-6 flex justify-end">
                            <button
                                type="button"
                                onClick={generatePdf}
                                disabled={isProcessing}
                                className="w-full sm:w-auto rounded-xl bg-indigo-600 px-8 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                {isProcessing ? 'Construyendo PDF...' : `Generar PDF (${images.length} Páginas)`}
                            </button>
                        </div>
                    </div>

                    {/* Resultado */}
                    {downloadUrl && (
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
                            <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                                ¡Documento PDF Creado con Éxito!
                            </h3>
                            <p className="mt-1 text-sm text-emerald-600 dark:text-emerald-400">
                                {images.length} páginas generadas | Tamaño final: {downloadSize} MB
                            </p>
                            <a
                                href={downloadUrl}
                                download="documento-krynotools.pdf"
                                className="mx-auto mt-4 inline-flex items-center rounded-lg bg-emerald-600 px-8 py-3 font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                            >
                                Descargar PDF
                            </a>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

