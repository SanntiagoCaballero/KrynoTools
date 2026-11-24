'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';

export default function UuidGeneratorPage() {
    const [tab, setTab] = useState<'uuid' | 'password'>('uuid');

    // Estado para UUID
    const [uuidCount, setUuidCount] = useState<number>(5);
    const [uppercase, setUppercase] = useState<boolean>(false);
    const [removeHyphens, setRemoveHyphens] = useState<boolean>(false);
    const [uuids, setUuids] = useState<string[]>([]);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
    const [copiedAll, setCopiedAll] = useState<boolean>(false);

    // Estado para Contraseñas / Tokens
    const [pwdLength, setPwdLength] = useState<number>(18);
    const [useUpper, setUseUpper] = useState<boolean>(true);
    const [useLower, setUseLower] = useState<boolean>(true);
    const [useNumbers, setUseNumbers] = useState<boolean>(true);
    const [useSymbols, setUseSymbols] = useState<boolean>(true);
    const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(true);
    const [generatedPassword, setGeneratedPassword] = useState<string>('');

    const generateUuids = useCallback(() => {
        const results: string[] = [];
        for (let i = 0; i < uuidCount; i++) {
            let id = crypto.randomUUID();
            if (removeHyphens) id = id.replace(/-/g, '');
            if (uppercase) id = id.toUpperCase();
            results.push(id);
        }
        setUuids(results);
    }, [uuidCount, uppercase, removeHyphens]);

    const handleToggleCharset = (type: 'upper' | 'lower' | 'numbers' | 'symbols') => {
        const activeCount = Number(useUpper) + Number(useLower) + Number(useNumbers) + Number(useSymbols);
        if (type === 'upper') {
            if (useUpper && activeCount <= 1) return;
            setUseUpper(!useUpper);
        } else if (type === 'lower') {
            if (useLower && activeCount <= 1) return;
            setUseLower(!useLower);
        } else if (type === 'numbers') {
            if (useNumbers && activeCount <= 1) return;
            setUseNumbers(!useNumbers);
        } else if (type === 'symbols') {
            if (useSymbols && activeCount <= 1) return;
            setUseSymbols(!useSymbols);
        }
    };

    const generatePassword = useCallback(() => {
        let chars = '';
        if (useLower) chars += 'abcdefghijklmnopqrstuvwxyz';
        if (useUpper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (useNumbers) chars += '0123456789';
        if (useSymbols) chars += '!@#$%^&*()_+~|}{[]:;?><,.-=';

        if (excludeAmbiguous) {
            chars = chars.replace(/[il1Lo0O]/g, '');
        }

        if (!chars) return;

        const array = new Uint32Array(pwdLength);
        crypto.getRandomValues(array);
        let pwd = '';
        for (let i = 0; i < pwdLength; i++) {
            pwd += chars[array[i] % chars.length];
        }
        setGeneratedPassword(pwd);
    }, [pwdLength, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous]);

    const passwordStrength = useMemo(() => {
        const variety = Number(useUpper) + Number(useLower) + Number(useNumbers) + Number(useSymbols);
        if (pwdLength < 10 || variety <= 1) return { label: 'Débil', color: 'text-red-500 bg-red-100 dark:bg-red-950/40' };
        if (pwdLength < 14 || variety <= 2) return { label: 'Media', color: 'text-amber-500 bg-amber-100 dark:bg-amber-950/40' };
        if (pwdLength < 20 || variety <= 3) return { label: 'Fuerte', color: 'text-indigo-500 bg-indigo-100 dark:bg-indigo-950/40' };
        return { label: 'Ultra Segura (Militar)', color: 'text-emerald-500 bg-emerald-100 dark:bg-emerald-950/40' };
    }, [pwdLength, useUpper, useLower, useNumbers, useSymbols]);

    useEffect(() => {
        generateUuids();
        generatePassword();
    }, [generateUuids, generatePassword]);

    const copyUuid = async (val: string, index: number) => {
        await navigator.clipboard.writeText(val);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 1500);
    };

    const copyAllUuids = async () => {
        if (uuids.length === 0) return;
        await navigator.clipboard.writeText(uuids.join('\n'));
        setCopiedAll(true);
        setTimeout(() => setCopiedAll(false), 2000);
    };

    const copyPassword = async () => {
        if (!generatedPassword) return;
        await navigator.clipboard.writeText(generatedPassword);
        setCopiedAll(true);
        setTimeout(() => setCopiedAll(false), 2000);
    };

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Generador de UUID y Claves Criptográficas
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Crea identificadores UUID v4 o contraseñas seguras con aleatoriedad criptográfica nativa de tu dispositivo.
                </p>
            </header>

            <div className="mb-8 flex justify-center">
                <div className="flex flex-wrap justify-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                    <button
                        type="button"
                        onClick={() => setTab('uuid')}
                        className={`rounded-lg px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-all ${tab === 'uuid'
                            ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                            }`}
                    >
                        Generador de UUID v4
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('password')}
                        className={`rounded-lg px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-all ${tab === 'password'
                            ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                            }`}
                    >
                        Contraseñas y Tokens Seguros
                    </button>
                </div>
            </div>

            {tab === 'uuid' ? (
                <div>
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-4">
                            <label htmlFor="uuid-count" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                Cantidad:
                            </label>
                            <input
                                id="uuid-count"
                                type="number"
                                min={1}
                                max={50}
                                value={uuidCount}
                                onChange={(e) => setUuidCount(Math.min(50, Math.max(1, parseInt(e.target.value) || 1)))}
                                className="w-20 rounded-lg border border-slate-300 bg-slate-50 p-2 text-center text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-700 dark:text-slate-300">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={uppercase}
                                    onChange={(e) => setUppercase(e.target.checked)}
                                    className="accent-indigo-600"
                                />
                                Mayúsculas
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={removeHyphens}
                                    onChange={(e) => setRemoveHyphens(e.target.checked)}
                                    className="accent-indigo-600"
                                />
                                Sin guiones
                            </label>
                        </div>

                        <button
                            type="button"
                            onClick={generateUuids}
                            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                        >
                            Regenerar
                        </button>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                UUIDs Generados ({uuids.length})
                            </span>
                            <button
                                type="button"
                                onClick={copyAllUuids}
                                className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                {copiedAll ? '¡Todos copiados!' : 'Copiar lista completa'}
                            </button>
                        </div>
                        <ul className="space-y-2">
                            {uuids.map((id, index) => (
                                <li
                                    key={index}
                                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 sm:px-4 py-2 sm:py-2.5 font-mono text-xs sm:text-sm text-slate-800 transition-colors hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800/60"
                                >
                                    <span className="min-w-0 truncate sm:break-normal">{id}</span>
                                    <button
                                        type="button"
                                        onClick={() => copyUuid(id, index)}
                                        className="flex-shrink-0 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        {copiedIndex === index ? '✓ Copiado' : 'Copiar'}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-8 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-950">
                        <div className="mb-3 flex justify-center">
                            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${passwordStrength.color}`}>
                                Seguridad: {passwordStrength.label}
                            </span>
                        </div>
                        <span className="block font-mono text-2xl font-bold tracking-wide text-slate-900 break-all dark:text-white">
                            {generatedPassword}
                        </span>
                        <div className="mt-5 flex justify-center gap-4">
                            <button
                                type="button"
                                onClick={copyPassword}
                                className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                            >
                                {copiedAll ? '¡Copiada!' : 'Copiar Clave'}
                            </button>
                            <button
                                type="button"
                                onClick={generatePassword}
                                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                                Generar Otra
                            </button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
                                <span>Longitud de clave: <strong>{pwdLength} caracteres</strong></span>
                                <span className="text-xs text-slate-500">Recomendado: 16+</span>
                            </div>
                            <input
                                type="range"
                                min={8}
                                max={64}
                                value={pwdLength}
                                onChange={(e) => setPwdLength(parseInt(e.target.value))}
                                className="mt-3 w-full accent-indigo-600 cursor-pointer"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm text-slate-700 dark:text-slate-300">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={useUpper}
                                    onChange={() => handleToggleCharset('upper')}
                                    className="accent-indigo-600"
                                />
                                Incluir Mayúsculas (A-Z)
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={useLower}
                                    onChange={() => handleToggleCharset('lower')}
                                    className="accent-indigo-600"
                                />
                                Incluir Minúsculas (a-z)
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={useNumbers}
                                    onChange={() => handleToggleCharset('numbers')}
                                    className="accent-indigo-600"
                                />
                                Incluir Números (0-9)
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={useSymbols}
                                    onChange={() => handleToggleCharset('symbols')}
                                    className="accent-indigo-600"
                                />
                                Incluir Símbolos (!@#$%)
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer sm:col-span-2">
                                <input
                                    type="checkbox"
                                    checked={excludeAmbiguous}
                                    onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                                    className="accent-indigo-600"
                                />
                                Excluir caracteres ambiguos (0, O, l, 1, I)
                            </label>
                        </div>
                    </div>
                </div>
            )}
        </article>
    );
}
