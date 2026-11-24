'use client';

import { useState, useCallback, useEffect } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

interface FaviconAsset {
    name: string;
    size: number;
    url: string;
    description: string;
}

// Estructura binaria estándar de un archivo ICO que empaqueta múltiples imágenes PNG
function buildIcoFile(images: { size: number; pngBytes: Uint8Array }[]): Blob {
    const numImages = images.length;
    const headerSize = 6;
    const entrySize = 16;
    let currentOffset = headerSize + numImages * entrySize;

    // Calcular tamaño total del buffer binario
    let totalSize = currentOffset;
    for (const img of images) {
        totalSize += img.pngBytes.byteLength;
    }

    const buffer = new ArrayBuffer(totalSize);
    const view = new DataView(buffer);

    // ICONDIR Header
    view.setUint16(0, 0, true); // Reservado
    view.setUint16(2, 1, true); // Tipo 1 = ICO
    view.setUint16(4, numImages, true); // Cantidad de imágenes

    // ICONDIRENTRY Array
    for (let i = 0; i < numImages; i++) {
        const img = images[i];
        const entryOffset = headerSize + i * entrySize;
        const width = img.size >= 256 ? 0 : img.size;
        const height = img.size >= 256 ? 0 : img.size;

        view.setUint8(entryOffset + 0, width);
        view.setUint8(entryOffset + 1, height);
        view.setUint8(entryOffset + 2, 0); // Paleta
        view.setUint8(entryOffset + 3, 0); // Reservado
        view.setUint16(entryOffset + 4, 1, true); // Planos de color
        view.setUint16(entryOffset + 6, 32, true); // Bits por píxel
        view.setUint32(entryOffset + 8, img.pngBytes.byteLength, true); // Tamaño de datos PNG
        view.setUint32(entryOffset + 12, currentOffset, true); // Offset de inicio

        // Copiar bytes PNG
        new Uint8Array(buffer, currentOffset, img.pngBytes.byteLength).set(img.pngBytes);
        currentOffset += img.pngBytes.byteLength;
    }

    return new Blob([buffer], { type: 'image/x-icon' });
}

export default function FaviconGeneratorPage() {
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [background, setBackground] = useState<'transparent' | 'white' | 'black' | 'custom'>('transparent');
    const [customBgColor, setCustomBgColor] = useState<string>('#4f46e5');
    const [shape, setShape] = useState<'square' | 'rounded' | 'circle'>('square');
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [assets, setAssets] = useState<FaviconAsset[]>([]);
    const [icoUrl, setIcoUrl] = useState<string | null>(null);
    const [manifestUrl, setManifestUrl] = useState<string | null>(null);
    const [copiedHtml, setCopiedHtml] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            if (icoUrl) URL.revokeObjectURL(icoUrl);
            if (manifestUrl) URL.revokeObjectURL(manifestUrl);
            assets.forEach((a) => URL.revokeObjectURL(a.url));
        };
    }, [previewUrl, icoUrl, manifestUrl, assets]);

    const handleFileAccept = useCallback((acceptedFile: File) => {
        setError(null);
        setAssets([]);
        setIcoUrl(null);
        setManifestUrl(null);
        setFile(acceptedFile);
        setPreviewUrl(URL.createObjectURL(acceptedFile));
    }, []);

    const generateAssets = useCallback(async () => {
        if (!file) return;
        setIsGenerating(true);
        setError(null);

        try {
            const imgUrl = URL.createObjectURL(file);
            const img = new Image();
            img.src = imgUrl;

            await new Promise<void>((resolve, reject) => {
                img.onload = () => resolve();
                img.onerror = () => reject(new Error('No se pudo procesar la imagen original.'));
            });

            const sizes = [
                { name: 'favicon-16x16.png', size: 16, desc: 'Pestaña del navegador estándar' },
                { name: 'favicon-32x32.png', size: 32, desc: 'Pestañas de alta densidad / Retina' },
                { name: 'favicon-48x48.png', size: 48, desc: 'Iconos de escritorio' },
                { name: 'apple-touch-icon.png', size: 180, desc: 'Acceso directo en pantalla de inicio de iPhone/iPad' },
                { name: 'android-chrome-192x192.png', size: 192, desc: 'Aplicación PWA en Android' },
                { name: 'android-chrome-512x512.png', size: 512, desc: 'Icono de pantalla de carga PWA / Splash' },
            ];

            const generatedAssets: FaviconAsset[] = [];
            const icoPngBytes: { size: number; pngBytes: Uint8Array }[] = [];

            for (const item of sizes) {
                const canvas = document.createElement('canvas');
                canvas.width = item.size;
                canvas.height = item.size;
                const ctx = canvas.getContext('2d');
                if (!ctx) continue;

                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';

                // Recorte de forma (redondeado / circular)
                if (shape === 'circle') {
                    ctx.beginPath();
                    ctx.arc(item.size / 2, item.size / 2, item.size / 2, 0, Math.PI * 2);
                    ctx.clip();
                } else if (shape === 'rounded') {
                    const radius = Math.round(item.size * 0.2);
                    ctx.beginPath();
                    ctx.moveTo(radius, 0);
                    ctx.lineTo(item.size - radius, 0);
                    ctx.quadraticCurveTo(item.size, 0, item.size, radius);
                    ctx.lineTo(item.size, item.size - radius);
                    ctx.quadraticCurveTo(item.size, item.size, item.size - radius, item.size);
                    ctx.lineTo(radius, item.size);
                    ctx.quadraticCurveTo(0, item.size, 0, item.size - radius);
                    ctx.lineTo(0, radius);
                    ctx.quadraticCurveTo(0, 0, radius, 0);
                    ctx.closePath();
                    ctx.clip();
                }

                // Fondo
                if (background === 'white') {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, item.size, item.size);
                } else if (background === 'black') {
                    ctx.fillStyle = '#000000';
                    ctx.fillRect(0, 0, item.size, item.size);
                } else if (background === 'custom') {
                    ctx.fillStyle = customBgColor;
                    ctx.fillRect(0, 0, item.size, item.size);
                }

                ctx.drawImage(img, 0, 0, item.size, item.size);

                const blob = await new Promise<Blob | null>((resolve) => {
                    canvas.toBlob(resolve, 'image/png');
                });

                if (blob) {
                    const url = URL.createObjectURL(blob);
                    generatedAssets.push({
                        name: item.name,
                        size: item.size,
                        url,
                        description: item.desc,
                    });

                    // Tamaños que se empaquetan dentro del favicon.ico
                    if (item.size === 16 || item.size === 32 || item.size === 48) {
                        const arrBuffer = await blob.arrayBuffer();
                        icoPngBytes.push({
                            size: item.size,
                            pngBytes: new Uint8Array(arrBuffer),
                        });
                    }
                }
            }

            URL.revokeObjectURL(imgUrl);

            // Generar archivo binario favicon.ico
            if (icoPngBytes.length > 0) {
                const icoBlob = buildIcoFile(icoPngBytes);
                setIcoUrl(URL.createObjectURL(icoBlob));
            }

            // Generar archivo site.webmanifest
            const manifestObj = {
                name: 'Mi Aplicación Web',
                short_name: 'App',
                icons: [
                    { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
                ],
                theme_color: customBgColor || '#ffffff',
                background_color: '#ffffff',
                display: 'standalone',
            };
            const manifestBlob = new Blob([JSON.stringify(manifestObj, null, 2)], {
                type: 'application/json',
            });
            setManifestUrl(URL.createObjectURL(manifestBlob));

            setAssets(generatedAssets);
        } catch (err) {
            console.error('Error generando favicons:', err);
            setError(err instanceof Error ? err.message : 'Error al procesar los iconos.');
        } finally {
            setIsGenerating(false);
        }
    }, [file, background, customBgColor, shape]);

    const htmlSnippet = `<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">\n<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">`;

    const handleCopyHtml = async () => {
        await navigator.clipboard.writeText(htmlSnippet);
        setCopiedHtml(true);
        setTimeout(() => setCopiedHtml(false), 2000);
    };

    return (
        <article className="mx-auto max-w-5xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Generador de Favicons y Recursos PWA
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Convierte tu logo en un paquete completo de favicons .ico, iconos para iOS/Android y manifest web de forma instantánea.
                </p>
            </header>

            {!file ? (
                <section aria-label="Zona de subida de logo para favicon" className="mb-8">
                    <Dropzone
                        onFileAccept={handleFileAccept}
                        acceptMimeTypes={['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']}
                        maxFileSizeMB={15}
                        title="Selecciona el logo o imagen para generar favicons"
                        description="Soporta PNG, SVG, JPEG y WebP (hasta 15 MB)"
                    />
                </section>
            ) : (
                <div className="space-y-6">
                    {/* Panel de Configuración de Estilo */}
                    <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
                        {/* Fondo */}
                        <div>
                            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                                Fondo del Icono:
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { id: 'transparent', label: 'Transparente' },
                                    { id: 'white', label: 'Blanco' },
                                    { id: 'black', label: 'Negro' },
                                    { id: 'custom', label: 'Color...' },
                                ].map((b) => (
                                    <button
                                        key={b.id}
                                        type="button"
                                        onClick={() => setBackground(b.id as typeof background)}
                                        className={`rounded-lg py-2 px-2 text-xs font-semibold transition-all text-center ${background === b.id
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                            }`}
                                    >
                                        {b.label}
                                    </button>
                                ))}
                            </div>
                            {background === 'custom' && (
                                <div className="mt-3 flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={customBgColor}
                                        onChange={(e) => setCustomBgColor(e.target.value)}
                                        className="h-8 w-12 cursor-pointer rounded border border-slate-300 bg-transparent"
                                    />
                                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400 uppercase">
                                        {customBgColor}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Forma */}
                        <div>
                            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                                Forma del Icono:
                            </span>
                            <div className="grid grid-cols-3 gap-2">
                                {[
                                    { id: 'square', label: 'Cuadrado' },
                                    { id: 'rounded', label: 'Redondeado' },
                                    { id: 'circle', label: 'Círculo' },
                                ].map((s) => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        onClick={() => setShape(s.id as typeof shape)}
                                        className={`rounded-lg py-2 px-1 text-xs font-semibold transition-all text-center ${shape === s.id
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                            }`}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Acciones */}
                        <div className="flex flex-col justify-end">
                            <button
                                type="button"
                                onClick={generateAssets}
                                disabled={isGenerating}
                                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                {isGenerating ? 'Generando paquete...' : 'Generar Todos los Iconos'}
                            </button>
                            <button
                                type="button"
                                onClick={() => { setFile(null); setPreviewUrl(null); setAssets([]); }}
                                className="mt-2 text-center text-xs text-slate-500 hover:text-red-500 hover:underline"
                            >
                                Cambiar imagen fuente
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                            {error}
                        </p>
                    )}

                    {/* Ficha de Descargas y Recursos */}
                    {assets.length > 0 && (
                        <div className="space-y-6">
                            {/* Descargas Principales (.ico y manifest) */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {icoUrl && (
                                    <div className="flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/40">
                                        <div>
                                            <span className="font-bold text-sm text-indigo-900 dark:text-indigo-300 block">
                                                favicon.ico (Multi-Resolución)
                                            </span>
                                            <span className="text-xs text-slate-600 dark:text-slate-400">
                                                Incluye 16x16, 32x32 y 48x48 en un solo archivo
                                            </span>
                                        </div>
                                        <a
                                            href={icoUrl}
                                            download="favicon.ico"
                                            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                                        >
                                            Descargar .ICO
                                        </a>
                                    </div>
                                )}

                                {manifestUrl && (
                                    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                        <div>
                                            <span className="font-bold text-sm text-slate-800 dark:text-slate-200 block">
                                                site.webmanifest
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                Archivo de manifiesto para instalación PWA
                                            </span>
                                        </div>
                                        <a
                                            href={manifestUrl}
                                            download="site.webmanifest"
                                            className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                        >
                                            Descargar Manifest
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Lista de Iconos PNG Individuales */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4">
                                    Iconos PNG Generados en Memoria
                                </h2>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {assets.map((asset) => (
                                        <div
                                            key={asset.name}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={asset.url}
                                                    alt={asset.name}
                                                    className="h-10 w-10 flex-shrink-0 object-contain rounded ring-1 ring-slate-200 dark:ring-slate-800 bg-slate-100 dark:bg-slate-900"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-200 font-mono">
                                                        {asset.name}
                                                    </p>
                                                    <p className="truncate text-[11px] text-slate-500">
                                                        {asset.description}
                                                    </p>
                                                </div>
                                            </div>
                                            <a
                                                href={asset.url}
                                                download={asset.name}
                                                className="flex-shrink-0 rounded-lg p-1.5 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/40 text-xs font-bold"
                                                title={`Descargar ${asset.name}`}
                                            >
                                                ⬇
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Código HTML para copiar */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                        Etiquetas HTML para tu &lt;head&gt; (Next.js / HTML):
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleCopyHtml}
                                        className="text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        {copiedHtml ? '✓ ¡Copiado!' : 'Copiar código HTML'}
                                    </button>
                                </div>
                                <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                                    {htmlSnippet}
                                </pre>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}
