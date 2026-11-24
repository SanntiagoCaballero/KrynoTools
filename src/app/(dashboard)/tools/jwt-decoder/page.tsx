'use client';

import { useState, useMemo, useCallback } from 'react';

// Decodificación segura de Base64URL a JSON con soporte UTF-8 en cliente
function decodeBase64Url(str: string): string {
    let output = str.replace(/-/g, '+').replace(/_/g, '/');
    switch (output.length % 4) {
        case 0:
            break;
        case 2:
            output += '==';
            break;
        case 3:
            output += '=';
            break;
        default:
            throw new Error('Cadena Base64URL con longitud inválida.');
    }

    const binary = atob(output);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
}

const SAMPLE_JWT =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFsZXhhbmRlciBDYWJhbGxlcm8iLCJhZG1pbiI6dHJ1ZSwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5OTk5OTk5OTl9.4flqO4bN_tDkIq7eBqC4FzV3M4N6oR7kP2_s1T5uV8w';

export default function JwtDecoderPage() {
    const [jwtInput, setJwtInput] = useState('');
    const [copiedSection, setCopiedSection] = useState<string | null>(null);

    const parsedJwt = useMemo(() => {
        const raw = jwtInput.trim();
        if (!raw) return null;

        const parts = raw.split('.');
        if (parts.length !== 3) {
            return {
                valid: false,
                error: 'Estructura de JWT inválida. Un token debe tener 3 partes separadas por puntos (header.payload.signature).',
            };
        }

        try {
            const headerJson = decodeBase64Url(parts[0]);
            const payloadJson = decodeBase64Url(parts[1]);

            const header = JSON.parse(headerJson);
            const payload = JSON.parse(payloadJson);
            const signature = parts[2];

            // Inspección de timestamps
            let expDate: Date | null = null;
            let iatDate: Date | null = null;
            let isExpired = false;
            let timeRemainingText = '';

            if (typeof payload.exp === 'number') {
                expDate = new Date(payload.exp * 1000);
                const diffMs = expDate.getTime() - Date.now();
                isExpired = diffMs <= 0;

                const absMinutes = Math.floor(Math.abs(diffMs) / 60000);
                const absHours = Math.floor(absMinutes / 60);
                const absDays = Math.floor(absHours / 24);

                if (isExpired) {
                    timeRemainingText = absDays > 0
                        ? `Caducó hace ${absDays} días`
                        : absHours > 0
                            ? `Caducó hace ${absHours} horas`
                            : `Caducó hace ${absMinutes} minutos`;
                } else {
                    timeRemainingText = absDays > 0
                        ? `Válido por ${absDays} días más`
                        : absHours > 0
                            ? `Válido por ${absHours} horas más`
                            : `Válido por ${absMinutes} minutos más`;
                }
            }

            if (typeof payload.iat === 'number') {
                iatDate = new Date(payload.iat * 1000);
            }

            return {
                valid: true,
                header,
                payload,
                signature,
                rawHeader: JSON.stringify(header, null, 2),
                rawPayload: JSON.stringify(payload, null, 2),
                expDate,
                iatDate,
                isExpired,
                timeRemainingText,
            };
        } catch (err) {
            return {
                valid: false,
                error: err instanceof Error ? err.message : 'Error al decodificar Base64 o parsear JSON.',
            };
        }
    }, [jwtInput]);

    const handleCopy = useCallback(async (content: string, section: string) => {
        await navigator.clipboard.writeText(content);
        setCopiedSection(section);
        setTimeout(() => setCopiedSection(null), 2000);
    }, []);

    return (
        <article className="mx-auto max-w-5xl p-6">
            <header className="mb-8 text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <span>🛡️ Inspección 100% Local</span>
                    <span>•</span>
                    <span>Tu token nunca viaja por internet</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Decodificador e Inspector de JWT
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Inspecciona claims, algoritmos de firma y fechas de caducidad en tokens JSON Web Token sin comprometer credenciales corporativas.
                </p>
            </header>

            {/* Entrada del Token */}
            <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                    <label htmlFor="jwt-input" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Token JWT (Encoded):
                    </label>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setJwtInput(SAMPLE_JWT)}
                            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                            Cargar ejemplo
                        </button>
                        {jwtInput && (
                            <button
                                type="button"
                                onClick={() => setJwtInput('')}
                                className="text-xs text-red-500 hover:underline"
                            >
                                Limpiar
                            </button>
                        )}
                    </div>
                </div>

                <textarea
                    id="jwt-input"
                    value={jwtInput}
                    onChange={(e) => setJwtInput(e.target.value)}
                    placeholder="Pega tu token eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    spellCheck={false}
                    className="h-32 w-full resize-none break-all rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-xs text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                />
            </div>

            {/* Error */}
            {parsedJwt && !parsedJwt.valid && (
                <div role="alert" className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                    {parsedJwt.error}
                </div>
            )}

            {/* Resultados Decodificados */}
            {parsedJwt && parsedJwt.valid && (
                <div className="space-y-6">
                    {/* Barra de Estado y Expiración */}
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-wrap items-center gap-3">
                            {parsedJwt.expDate ? (
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${parsedJwt.isExpired
                                        ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400'
                                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                                        }`}
                                >
                                    <span>{parsedJwt.isExpired ? '● EXPIRADO' : '● ACTIVO'}</span>
                                    <span>({parsedJwt.timeRemainingText})</span>
                                </span>
                            ) : (
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                                    Sin fecha de expiración (exp)
                                </span>
                            )}

                            {parsedJwt.header?.alg && (
                                <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-mono font-bold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
                                    Algoritmo: {parsedJwt.header.alg}
                                </span>
                            )}
                        </div>

                        {parsedJwt.expDate && (
                            <span className="text-xs text-slate-500 font-mono">
                                Caduca: {parsedJwt.expDate.toLocaleString()}
                            </span>
                        )}
                    </div>

                    {/* Fichas Header y Payload */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        {/* Header */}
                        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="mb-3 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                                    Header (Cabecera)
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleCopy(parsedJwt.rawHeader || '', 'header')}
                                    className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                    {copiedSection === 'header' ? '✓ Copiado' : 'Copiar'}
                                </button>
                            </div>
                            <pre className="h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-rose-950 dark:border-slate-800 dark:bg-slate-950 dark:text-rose-200">
                                {parsedJwt.rawHeader}
                            </pre>
                        </div>

                        {/* Payload */}
                        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="mb-3 flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                    Payload (Datos y Reclamaciones)
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleCopy(parsedJwt.rawPayload || '', 'payload')}
                                    className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                    {copiedSection === 'payload' ? '✓ Copiado' : 'Copiar'}
                                </button>
                            </div>
                            <pre className="h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-indigo-950 dark:border-slate-800 dark:bg-slate-950 dark:text-indigo-200">
                                {parsedJwt.rawPayload}
                            </pre>
                        </div>
                    </div>

                    {/* Firma Digital */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <span className="block text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                            Signature (Firma Criptográfica)
                        </span>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-700 break-all dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                            {parsedJwt.signature}
                        </div>
                    </div>
                </div>
            )}
        </article>
    );
}
