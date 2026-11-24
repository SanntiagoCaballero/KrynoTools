'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';

const COUNTRY_PRESETS = [
    { name: 'Colombia (+57)', code: '57' },
    { name: 'España (+34)', code: '34' },
    { name: 'México (+52)', code: '52' },
    { name: 'Argentina (+54)', code: '54' },
    { name: 'Chile (+56)', code: '56' },
    { name: 'Perú (+51)', code: '51' },
    { name: 'Estados Unidos / Canadá (+1)', code: '1' },
    { name: 'Ecuador (+593)', code: '593' },
    { name: 'Venezuela (+58)', code: '58' },
    { name: 'Otro / Personalizado', code: '' },
];

const MESSAGE_PRESETS = [
    '¡Hola! Me gustaría solicitar más información.',
    'Hola, quiero agendar una cita o reunión.',
    'Hola, tengo una consulta sobre sus servicios.',
    '¡Hola! Vi tu perfil en internet y me gustaría conversar.',
];

export default function WhatsAppLinkGeneratorPage() {
    const [countryCode, setCountryCode] = useState('57');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [message, setMessage] = useState('');
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [copiedLink, setCopiedLink] = useState(false);
    const [copiedHtml, setCopiedHtml] = useState(false);

    // Sanitización de número (solo dígitos)
    const cleanNumber = useMemo(() => {
        const raw = `${countryCode}${phoneNumber}`.replace(/\D/g, '');
        return raw;
    }, [countryCode, phoneNumber]);

    const generatedUrl = useMemo(() => {
        if (!cleanNumber) return '';
        const encodedMsg = message.trim() ? `?text=${encodeURIComponent(message.trim())}` : '';
        return `https://wa.me/${cleanNumber}${encodedMsg}`;
    }, [cleanNumber, message]);

    const htmlSnippet = useMemo(() => {
        if (!generatedUrl) return '';
        return `<a href="${generatedUrl}" target="_blank" rel="noopener noreferrer">Contactar por WhatsApp</a>`;
    }, [generatedUrl]);

    // Generación reactiva de QR para el enlace
    useEffect(() => {
        if (!generatedUrl) {
            setQrDataUrl(null);
            return;
        }

        const timer = setTimeout(async () => {
            try {
                const url = await QRCode.toDataURL(generatedUrl, {
                    width: 320,
                    margin: 2,
                    color: {
                        dark: '#0f172a',
                        light: '#ffffff',
                    },
                    errorCorrectionLevel: 'M',
                });
                setQrDataUrl(url);
            } catch (err) {
                console.error('Error generando QR para WhatsApp:', err);
                setQrDataUrl(null);
            }
        }, 200);

        return () => clearTimeout(timer);
    }, [generatedUrl]);

    const copyToClipboard = useCallback(async (content: string, type: 'link' | 'html') => {
        if (!content) return;
        await navigator.clipboard.writeText(content);
        if (type === 'link') {
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 2000);
        } else {
            setCopiedHtml(true);
            setTimeout(() => setCopiedHtml(false), 2000);
        }
    }, []);

    return (
        <article className="mx-auto max-w-5xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Generador de Enlaces y Códigos QR de WhatsApp
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Crea enlaces directos a chats de WhatsApp con mensaje personalizado y código QR listo para imprimir o compartir.
                </p>
            </header>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* Formulario de Configuración */}
                <form onSubmit={(e) => e.preventDefault()} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    {/* País y Teléfono */}
                    <fieldset>
                        <legend className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                            Número de Teléfono
                        </legend>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                                <label htmlFor="country-select" className="text-xs text-slate-500 block mb-1">
                                    País / Prefijo
                                </label>
                                <select
                                    id="country-select"
                                    value={countryCode}
                                    onChange={(e) => setCountryCode(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                >
                                    {COUNTRY_PRESETS.map((p) => (
                                        <option key={p.name} value={p.code}>
                                            {p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="phone-input" className="text-xs text-slate-500 block mb-1">
                                    Número (sin ceros ni símbolos)
                                </label>
                                <input
                                    id="phone-input"
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    placeholder="Ej: 3001234567"
                                    className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 font-mono text-sm text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                />
                            </div>
                        </div>
                    </fieldset>

                    {/* Mensaje Personalizado */}
                    <fieldset>
                        <div className="mb-2 flex items-center justify-between">
                            <label htmlFor="wa-message" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                Mensaje Predefinido (Opcional)
                            </label>
                            <span className="text-xs text-slate-400 font-mono">{message.length} caracteres</span>
                        </div>
                        <textarea
                            id="wa-message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Escribe el texto con el que iniciará la conversación..."
                            className="h-28 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                        />

                        {/* Mensajes sugeridos */}
                        <div className="mt-2.5">
                            <span className="block text-xs font-semibold text-slate-500 mb-1.5">Mensajes rápidos:</span>
                            <div className="flex flex-wrap gap-1.5">
                                {MESSAGE_PRESETS.map((preset, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setMessage(preset)}
                                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                    >
                                        {preset}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </fieldset>
                </form>

                {/* Panel de Vista Previa y Exportación */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4">
                            Enlace y Código QR Resultante
                        </h2>

                        {cleanNumber.length >= 6 ? (
                            <div className="space-y-5">
                                {/* Vista previa del enlace */}
                                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                    <span className="block text-xs font-semibold text-slate-500 mb-1">Enlace directo:</span>
                                    <p className="font-mono text-xs text-indigo-600 break-all dark:text-indigo-400">
                                        {generatedUrl}
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => copyToClipboard(generatedUrl, 'link')}
                                            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                                        >
                                            {copiedLink ? '✓ ¡Enlace Copiado!' : 'Copiar Enlace'}
                                        </button>
                                        <a
                                            href={generatedUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                        >
                                            Probar en WhatsApp ↗
                                        </a>
                                    </div>
                                </div>

                                {/* Código QR */}
                                {qrDataUrl && (
                                    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-slate-900">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={qrDataUrl}
                                            alt="Código QR WhatsApp"
                                            className="h-44 w-44 rounded-lg shadow-sm"
                                        />
                                        <a
                                            href={qrDataUrl}
                                            download={`qr-whatsapp-${cleanNumber}.png`}
                                            className="mt-3 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                        >
                                            Descargar Imagen QR (PNG)
                                        </a>
                                    </div>
                                )}

                                {/* Snippet HTML */}
                                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-semibold text-slate-500">Botón HTML para sitios web:</span>
                                        <button
                                            type="button"
                                            onClick={() => copyToClipboard(htmlSnippet, 'html')}
                                            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                        >
                                            {copiedHtml ? '✓ Copiado' : 'Copiar código HTML'}
                                        </button>
                                    </div>
                                    <code className="block rounded bg-slate-100 p-2 font-mono text-[11px] text-slate-700 break-all dark:bg-slate-950 dark:text-slate-300">
                                        {htmlSnippet}
                                    </code>
                                </div>
                            </div>
                        ) : (
                            <div className="flex h-64 flex-col items-center justify-center text-center text-slate-400 dark:text-slate-600">
                                <span className="text-4xl mb-2">💬</span>
                                <p className="text-sm font-medium">Ingresa un número de teléfono válido para generar tu enlace y QR</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}

