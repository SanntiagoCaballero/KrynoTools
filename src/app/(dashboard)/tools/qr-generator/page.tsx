'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import QRCode from 'qrcode';

function getLuminance(hexColor: string): number {
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;
    const [rl, gl, bl] = [r, g, b].map((v) =>
        v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    );
    return rl * 0.2126 + gl * 0.7152 + bl * 0.0722;
}

function getContrastRatio(color1: string, color2: string): number {
    try {
        const l1 = getLuminance(color1);
        const l2 = getLuminance(color2);
        const lighter = Math.max(l1, l2);
        const darker = Math.min(l1, l2);
        return (lighter + 0.05) / (darker + 0.05);
    } catch {
        return 1;
    }
}

const PRESETS = [
    { name: 'Clásico', dark: '#000000', light: '#ffffff' },
    { name: 'Azul Noche', dark: '#1e3a8a', light: '#f8fafc' },
    { name: 'Esmeralda', dark: '#064e3b', light: '#ecfdf5' },
    { name: 'Púrpura', dark: '#581c87', light: '#faf5ff' },
    { name: 'Invertido', dark: '#ffffff', light: '#0f172a' },
];

export default function QrGeneratorPage() {
    const [text, setText] = useState('');
    const [darkColor, setDarkColor] = useState('#0f172a');
    const [lightColor, setLightColor] = useState('#ffffff');
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const timerRef = useRef<NodeJS.Timeout>();

    const contrastRatio = useMemo(() => getContrastRatio(darkColor, lightColor), [darkColor, lightColor]);
    const isLowContrast = contrastRatio < 3.0;
    const isIdenticalColor = darkColor.toLowerCase() === lightColor.toLowerCase();

    useEffect(() => {
        if (!text.trim()) {
            setQrDataUrl(null);
            setError(null);
            return;
        }

        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(async () => {
            try {
                setError(null);
                const url = await QRCode.toDataURL(text, {
                    width: 400,
                    margin: 2,
                    color: {
                        dark: darkColor,
                        light: lightColor,
                    },
                    errorCorrectionLevel: 'H',
                });
                setQrDataUrl(url);
            } catch (err) {
                console.error('Error generando QR:', err);
                setError('Error al generar el QR. Intenta con un texto más corto.');
                setQrDataUrl(null);
            }
        }, 300);

        return () => clearTimeout(timerRef.current);
    }, [text, darkColor, lightColor]);

    const invertColors = () => {
        setDarkColor(lightColor);
        setLightColor(darkColor);
    };

    const fixContrast = () => {
        const darkLum = getLuminance(darkColor);
        if (darkLum > 0.5) {
            setLightColor('#000000');
        } else {
            setLightColor('#ffffff');
        }
    };

    return (
        <article className="mx-auto max-w-5xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Generador de Códigos QR Pro
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Genera códigos QR de alta resolución, personalizables y seguros, sin compartir tu enlace con terceros.
                </p>
            </header>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <fieldset>
                        <div className="mb-2 flex items-center justify-between">
                            <legend className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                Contenido del QR
                            </legend>
                            <span className={`text-xs ${text.length > 500 ? 'text-amber-600 font-bold' : 'text-slate-400'}`}>
                                {text.length} caracteres
                            </span>
                        </div>
                        <label htmlFor="qr-input" className="sr-only">URL o Texto</label>
                        <textarea
                            id="qr-input"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="https://tu-sitio.com o un mensaje de texto..."
                            className="h-32 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 shadow-inner transition-colors focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            spellCheck={false}
                        />
                        {text.length > 500 && (
                            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                                ℹ️ El contenido es extenso. La matriz resultante será densa; asegúrate de imprimir o mostrar el código en buen tamaño.
                            </p>
                        )}
                    </fieldset>

                    {/* Paletas rápidas */}
                    <div>
                        <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Paletas recomendadas
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {PRESETS.map((p) => (
                                <button
                                    key={p.name}
                                    type="button"
                                    onClick={() => { setDarkColor(p.dark); setLightColor(p.light); }}
                                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                >
                                    <span className="h-3 w-3 rounded-full border border-slate-300 shadow-inner" style={{ backgroundColor: p.dark }} />
                                    <span className="h-3 w-3 rounded-full border border-slate-300 shadow-inner" style={{ backgroundColor: p.light }} />
                                    <span>{p.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <fieldset className="grid grid-cols-2 gap-4">
                        <legend className="sr-only">Opciones de color</legend>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="color-dark" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                Color del Patrón
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    id="color-dark"
                                    type="color"
                                    value={darkColor}
                                    onChange={(e) => setDarkColor(e.target.value)}
                                    className="h-10 w-14 cursor-pointer rounded border border-slate-200 bg-transparent p-1"
                                />
                                <span className="font-mono text-xs uppercase text-slate-500">{darkColor}</span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="color-light" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                Color de Fondo
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    id="color-light"
                                    type="color"
                                    value={lightColor}
                                    onChange={(e) => setLightColor(e.target.value)}
                                    className="h-10 w-14 cursor-pointer rounded border border-slate-200 bg-transparent p-1"
                                />
                                <span className="font-mono text-xs uppercase text-slate-500">{lightColor}</span>
                            </div>
                        </div>
                    </fieldset>

                    {/* Alerta de contraste */}
                    {isLowContrast && (
                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                            <p className="font-bold">
                                {isIdenticalColor
                                    ? '⚠️ Colores idénticos: el código QR no será visible.'
                                    : `⚠️ Contraste insuficiente (${contrastRatio.toFixed(1)}:1): los lectores ópticos no podrán escanear este código.`}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={fixContrast}
                                    className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white shadow-sm hover:bg-amber-700 transition-colors"
                                >
                                    Ajustar Fondo Automático
                                </button>
                                <button
                                    type="button"
                                    onClick={invertColors}
                                    className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 font-semibold text-amber-800 hover:bg-amber-100 transition-colors dark:bg-slate-900 dark:text-amber-200"
                                >
                                    Invertir
                                </button>
                            </div>
                        </div>
                    )}
                </form>

                <section aria-labelledby="qr-result-heading" className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-8 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                    <h2 id="qr-result-heading" className="sr-only">Resultado del Código QR</h2>

                    {error ? (
                        <p role="alert" className="font-medium text-red-600 dark:text-red-400">{error}</p>
                    ) : qrDataUrl ? (
                        <figure className="flex flex-col items-center gap-6">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={qrDataUrl}
                                alt="Código QR Generado"
                                className="max-w-full h-auto object-contain rounded-xl shadow-md ring-1 ring-slate-900/10"
                            />
                            <a
                                href={qrDataUrl}
                                download="KrynoTools-QR.png"
                                className={`inline-flex max-w-full items-center justify-center text-center rounded-lg px-6 py-3 font-semibold text-white shadow-sm transition-colors ${isIdenticalColor
                                    ? 'cursor-not-allowed bg-slate-400 opacity-60 pointer-events-none'
                                    : 'bg-indigo-600 hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2'
                                }`}
                            >
                                Descargar PNG (Alta Resolución)
                            </a>
                            {isLowContrast && !isIdenticalColor && (
                                <span className="text-[11px] text-amber-600 dark:text-amber-400">
                                    Aviso: Se descargará con bajo contraste.
                                </span>
                            )}
                        </figure>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-600">
                            <svg className="mb-4 h-16 w-16 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                            </svg>
                            <p className="text-sm font-medium">Escribe algo para generar el QR</p>
                        </div>
                    )}
                </section>
            </div>
        </article>
    );
}
