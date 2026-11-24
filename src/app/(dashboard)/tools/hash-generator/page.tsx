'use client';

import { useState, useCallback, useEffect } from 'react';

function md5(input: string): string {
    function safeAdd(x: number, y: number): number {
        const lsw = (x & 0xffff) + (y & 0xffff);
        const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
        return (msw << 16) | (lsw & 0xffff);
    }
    function bitRotateLeft(num: number, cnt: number): number {
        return (num << cnt) | (num >>> (32 - cnt));
    }
    function md5cmn(q: number, a: number, b: number, x: number, s: number, t: number): number {
        return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b);
    }
    function md5ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number): number {
        return md5cmn((b & c) | (~b & d), a, b, x, s, t);
    }
    function md5gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number): number {
        return md5cmn((b & d) | (c & ~d), a, b, x, s, t);
    }
    function md5hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number): number {
        return md5cmn(b ^ c ^ d, a, b, x, s, t);
    }
    function md5ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number): number {
        return md5cmn(c ^ (b | ~d), a, b, x, s, t);
    }

    const utf8Bytes = new TextEncoder().encode(input);
    const words: number[] = [];
    for (let i = 0; i < utf8Bytes.length; i++) {
        words[i >> 2] |= utf8Bytes[i] << ((i % 4) * 8);
    }
    const byteLen = utf8Bytes.length;
    words[byteLen >> 2] |= 0x80 << ((byteLen % 4) * 8);
    words[(((byteLen + 8) >> 6) << 4) + 14] = byteLen * 8;

    let a = 1732584193;
    let b = -271733879;
    let c = -1732584194;
    let d = 271733878;

    for (let i = 0; i < words.length; i += 16) {
        const olda = a;
        const oldb = b;
        const oldc = c;
        const oldd = d;

        a = md5ff(a, b, c, d, words[i] || 0, 7, -680876936);
        d = md5ff(d, a, b, c, words[i + 1] || 0, 12, -389564586);
        c = md5ff(c, d, a, b, words[i + 2] || 0, 17, 606105819);
        b = md5ff(b, c, d, a, words[i + 3] || 0, 22, -1044525330);
        a = md5ff(a, b, c, d, words[i + 4] || 0, 7, -176418897);
        d = md5ff(d, a, b, c, words[i + 5] || 0, 12, 1200080426);
        c = md5ff(c, d, a, b, words[i + 6] || 0, 17, -1473231341);
        b = md5ff(b, c, d, a, words[i + 7] || 0, 22, -45705983);
        a = md5ff(a, b, c, d, words[i + 8] || 0, 7, 1770035416);
        d = md5ff(d, a, b, c, words[i + 9] || 0, 12, -1958414417);
        c = md5ff(c, d, a, b, words[i + 10] || 0, 17, -42063);
        b = md5ff(b, c, d, a, words[i + 11] || 0, 22, -1990404162);
        a = md5ff(a, b, c, d, words[i + 12] || 0, 7, 1804603682);
        d = md5ff(d, a, b, c, words[i + 13] || 0, 12, -40341101);
        c = md5ff(c, d, a, b, words[i + 14] || 0, 17, -1502002290);
        b = md5ff(b, c, d, a, words[i + 15] || 0, 22, 1236535329);

        a = md5gg(a, b, c, d, words[i + 1] || 0, 5, -165796510);
        d = md5gg(d, a, b, c, words[i + 6] || 0, 9, -1069501632);
        c = md5gg(c, d, a, b, words[i + 11] || 0, 14, 643717713);
        b = md5gg(b, c, d, a, words[i] || 0, 20, -373897302);
        a = md5gg(a, b, c, d, words[i + 5] || 0, 5, -701558691);
        d = md5gg(d, a, b, c, words[i + 10] || 0, 9, 38016083);
        c = md5gg(c, d, a, b, words[i + 15] || 0, 14, -660478335);
        b = md5gg(b, c, d, a, words[i + 4] || 0, 20, -405537848);
        a = md5gg(a, b, c, d, words[i + 9] || 0, 5, 568446438);
        d = md5gg(d, a, b, c, words[i + 14] || 0, 9, -1019803690);
        c = md5gg(c, d, a, b, words[i + 3] || 0, 14, -187363961);
        b = md5gg(b, c, d, a, words[i + 8] || 0, 20, 1163531501);
        a = md5gg(a, b, c, d, words[i + 13] || 0, 5, -1444681467);
        d = md5gg(d, a, b, c, words[i + 2] || 0, 9, -51403784);
        c = md5gg(c, d, a, b, words[i + 7] || 0, 14, 1735328473);
        b = md5gg(b, c, d, a, words[i + 12] || 0, 20, -1926607734);

        a = md5hh(a, b, c, d, words[i + 5] || 0, 4, -378558);
        d = md5hh(d, a, b, c, words[i + 8] || 0, 11, -2022574463);
        c = md5hh(c, d, a, b, words[i + 11] || 0, 16, 1839030562);
        b = md5hh(b, c, d, a, words[i + 14] || 0, 23, -35309556);
        a = md5hh(a, b, c, d, words[i + 1] || 0, 4, -1530992060);
        d = md5hh(d, a, b, c, words[i + 4] || 0, 11, 1272893353);
        c = md5hh(c, d, a, b, words[i + 7] || 0, 16, -155497632);
        b = md5hh(b, c, d, a, words[i + 10] || 0, 23, -1094730640);
        a = md5hh(a, b, c, d, words[i + 13] || 0, 4, 681279174);
        d = md5hh(d, a, b, c, words[i] || 0, 11, -358537222);
        c = md5hh(c, d, a, b, words[i + 3] || 0, 16, -722521979);
        b = md5hh(b, c, d, a, words[i + 6] || 0, 23, 76029189);
        a = md5hh(a, b, c, d, words[i + 9] || 0, 4, -640364487);
        d = md5hh(d, a, b, c, words[i + 12] || 0, 11, -421815835);
        c = md5hh(c, d, a, b, words[i + 15] || 0, 16, 530742520);
        b = md5hh(b, c, d, a, words[i + 2] || 0, 23, -995338651);

        a = md5ii(a, b, c, d, words[i] || 0, 6, -198630844);
        d = md5ii(d, a, b, c, words[i + 7] || 0, 10, 1126891415);
        c = md5ii(c, d, a, b, words[i + 14] || 0, 15, -1416354905);
        b = md5ii(b, c, d, a, words[i + 5] || 0, 21, -57434055);
        a = md5ii(a, b, c, d, words[i + 12] || 0, 6, 1700485571);
        d = md5ii(d, a, b, c, words[i + 3] || 0, 10, -1894986606);
        c = md5ii(c, d, a, b, words[i + 10] || 0, 15, -1051523);
        b = md5ii(b, c, d, a, words[i + 1] || 0, 21, -2054922799);
        a = md5ii(a, b, c, d, words[i + 8] || 0, 6, 1873313359);
        d = md5ii(d, a, b, c, words[i + 15] || 0, 10, -30611744);
        c = md5ii(c, d, a, b, words[i + 6] || 0, 15, -1560198380);
        b = md5ii(b, c, d, a, words[i + 13] || 0, 21, 1309151649);
        a = md5ii(a, b, c, d, words[i + 4] || 0, 6, -145523070);
        d = md5ii(d, a, b, c, words[i + 11] || 0, 10, -1120210379);
        c = md5ii(c, d, a, b, words[i + 2] || 0, 15, 718787259);
        b = md5ii(b, c, d, a, words[i + 9] || 0, 21, -343485551);

        a = safeAdd(a, olda);
        b = safeAdd(b, oldb);
        c = safeAdd(c, oldc);
        d = safeAdd(d, oldd);
    }

    const hexChars = '0123456789abcdef';
    return [a, b, c, d].map((n) => {
        let str = '';
        for (let j = 0; j < 4; j++) {
            str += hexChars.charAt((n >> (j * 8 + 4)) & 0x0f) + hexChars.charAt((n >> (j * 8)) & 0x0f);
        }
        return str;
    }).join('');
}

async function computeSubtleHash(algorithm: 'SHA-256' | 'SHA-512' | 'SHA-1', data: ArrayBuffer): Promise<string> {
    const hashBuffer = await crypto.subtle.digest(algorithm, data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default function HashGeneratorPage() {
    const [text, setText] = useState('');
    const [compareHash, setCompareHash] = useState('');
    const [fileName, setFileName] = useState<string | null>(null);
    const [fileBytes, setFileBytes] = useState<ArrayBuffer | null>(null);
    const [hashes, setHashes] = useState<{
        sha256: string;
        sha512: string;
        sha1: string;
        md5: string;
    }>({ sha256: '', sha512: '', sha1: '', md5: '' });
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const calculateHashes = useCallback(async (buffer: ArrayBuffer, rawString?: string) => {
        const [sha256, sha512, sha1] = await Promise.all([
            computeSubtleHash('SHA-256', buffer),
            computeSubtleHash('SHA-512', buffer),
            computeSubtleHash('SHA-1', buffer),
        ]);
        const md5Hash = rawString !== undefined ? md5(rawString) : '';
        setHashes({ sha256, sha512, sha1, md5: md5Hash });
    }, []);

    useEffect(() => {
        if (!fileBytes && text) {
            const encoder = new TextEncoder();
            const buffer = encoder.encode(text).buffer;
            calculateHashes(buffer, text);
        } else if (!fileBytes && !text) {
            setHashes({ sha256: '', sha512: '', sha1: '', md5: '' });
        }
    }, [text, fileBytes, calculateHashes]);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFileName(file.name);
        const buffer = await file.arrayBuffer();
        setFileBytes(buffer);
        calculateHashes(buffer);
    };

    const clearFile = () => {
        setFileName(null);
        setFileBytes(null);
    };

    const copyToClipboard = async (hash: string, key: string) => {
        if (!hash) return;
        await navigator.clipboard.writeText(hash);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    const matchesCompare = (hash: string) => {
        if (!compareHash.trim()) return null;
        return hash.toLowerCase() === compareHash.trim().toLowerCase();
    };

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Generador y Verificador de Hashes
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Calcula y compara huellas SHA-256, SHA-512, SHA-1 y MD5 de texto o archivos de manera 100% privada.
                </p>
            </header>

            {/* Entrada de texto o archivo */}
            <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {fileName ? `Archivo cargado: ${fileName}` : 'Ingresa texto o carga un archivo'}
                    </span>
                    {fileName && (
                        <button
                            type="button"
                            onClick={clearFile}
                            className="text-xs text-red-600 hover:underline dark:text-red-400"
                        >
                            Quitar archivo
                        </button>
                    )}
                </div>

                {!fileName ? (
                    <div>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Escribe o pega aquí el texto para generar sus hashes..."
                            className="h-28 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-4 font-mono text-sm text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                        />
                        <div className="mt-3 flex items-center justify-between">
                            <span className="text-xs text-slate-400">O calcular desde un archivo binario:</span>
                            <label className="cursor-pointer rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">
                                Seleccionar archivo
                                <input type="file" onChange={handleFileSelect} className="hidden" />
                            </label>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-lg bg-slate-50 p-4 text-center dark:bg-slate-950">
                        <p className="font-medium text-slate-700 dark:text-slate-300">
                            Calculando sumas de verificación del archivo <strong className="text-indigo-600 dark:text-indigo-400">{fileName}</strong>
                        </p>
                    </div>
                )}
            </div>

            {/* Comparador de verificación de integridad */}
            <div className="mb-8 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-900/30 dark:bg-indigo-950/20">
                <label htmlFor="compare-input" className="block text-xs font-semibold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
                    Verificar integridad (Comparar con un Hash esperado)
                </label>
                <input
                    id="compare-input"
                    type="text"
                    value={compareHash}
                    onChange={(e) => setCompareHash(e.target.value)}
                    placeholder="Pega un hash aquí para comprobar si coincide exactamente..."
                    className="mt-2 w-full rounded-lg border border-indigo-200 bg-white p-2.5 font-mono text-xs text-slate-800 shadow-sm focus:border-indigo-500 focus:outline-none dark:border-indigo-800 dark:bg-slate-900 dark:text-slate-200"
                />
            </div>

            {/* Lista de Hashes calculados */}
            <div className="space-y-4">
                {[
                    { key: 'sha256', name: 'SHA-256 (Recomendado estándar)', val: hashes.sha256 },
                    { key: 'sha512', name: 'SHA-512 (Alta seguridad)', val: hashes.sha512 },
                    { key: 'sha1', name: 'SHA-1 (Legacy / Git)', val: hashes.sha1 },
                    ...(hashes.md5 ? [{ key: 'md5', name: 'MD5 (Verificación rápida de integridad)', val: hashes.md5 }] : []),
                ].map(({ key, name, val }) => {
                    const match = matchesCompare(val);
                    return (
                        <div
                            key={key}
                            className={`rounded-xl border p-4 transition-colors ${match === true
                                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20'
                                : match === false
                                    ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                                }`}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{name}</span>
                                <div className="flex items-center gap-3">
                                    {match === true && (
                                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">
                                            ✓ Coincide
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => copyToClipboard(val, key)}
                                        disabled={!val}
                                        className="text-xs font-medium text-indigo-600 hover:underline disabled:opacity-30 dark:text-indigo-400"
                                    >
                                        {copiedKey === key ? '¡Copiado!' : 'Copiar'}
                                    </button>
                                </div>
                            </div>
                            <p className="mt-2 break-all font-mono text-xs text-slate-800 dark:text-slate-200">
                                {val || <span className="italic text-slate-400">Esperando entrada...</span>}
                            </p>
                        </div>
                    );
                })}
            </div>
        </article>
    );
}

