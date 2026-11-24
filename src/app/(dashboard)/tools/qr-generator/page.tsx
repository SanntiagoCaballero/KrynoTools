'use client';

import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';

export default function QrGeneratorPage() {
    const [text, setText] = useState('');
    const [darkColor, setDarkColor] = useState('#0f172a');
    const [lightColor, setLightColor] = useState('#ffffff');
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Ref para aplicar un 'debounce' manual y evitar sobrecargar el renderizado
    const timerRef = useRef<NodeJS.Timeout>();

    useEffect(() => {
        if (!text.trim()) {
            setQrDataUrl(null);
            setError(null);
            return;
        }

        // Debounce de 300ms para optimizar rendimiento mientras el usuario escribe
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(async () => {
            try {
                setError(null);
                // Generamos un canvas en memoria con calidad alta (scale: 8)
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
                console.error('[DevOps] Error generando QR:', err);
                setError('Error al generar el QR. Intenta con un texto más corto.');
                setQrDataUrl(null);
            }
        }, 300);

        return () => clearTimeout(timerRef.current);
    }, [text, darkColor, lightColor]);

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
                        <legend className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Contenido del QR
                        </legend>
                        <label htmlFor="qr-input" className="sr-only">URL o Texto</label>
                        <textarea
                            id="qr-input"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="https://tu-sitio.com o un mensaje de texto..."
                            className="h-32 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-900 shadow-inner transition-colors focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            spellCheck={false}
                        />
                    </fieldset>

                    <fieldset className="grid grid-cols-2 gap-4">
                        <legend className="sr-only">Opciones de color</legend>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="color-dark" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                Color Principal
                            </label>
                            <input
                                id="color-dark"
                                type="color"
                                value={darkColor}
                                onChange={(e) => setDarkColor(e.target.value)}
                                className="h-10 w-full cursor-pointer rounded border-none bg-transparent"
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="color-light" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                Color de Fondo
                            </label>
                            <input
                                id="color-light"
                                type="color"
                                value={lightColor}
                                onChange={(e) => setLightColor(e.target.value)}
                                className="h-10 w-full cursor-pointer rounded border-none bg-transparent"
                            />
                        </div>
                    </fieldset>
                </form>

                <section aria-labelledby="qr-result-heading" className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-8 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                    <h2 id="qr-result-heading" className="sr-only">Resultado del Código QR</h2>

                    {error ? (
                        <p role="alert" className="font-medium text-red-600 dark:text-red-400">{error}</p>
                    ) : qrDataUrl ? (
                        <figure className="flex flex-col items-center gap-6">
                            <img
                                src={qrDataUrl}
                                alt="Código QR Generado"
                                className="rounded-xl shadow-md ring-1 ring-slate-900/10"
                            />
                            <a
                                href={qrDataUrl}
                                download="KrynoTools-QR.png"
                                className="inline-flex items-center rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                            >
                                Descargar PNG (Alta Resolución)
                            </a>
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