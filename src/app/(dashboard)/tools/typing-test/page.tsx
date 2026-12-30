'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';

// Iconos vectoriales nativos para cero dependencias externas
function KeyboardIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h8" />
        </svg>
    );
}

function TimerIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="10" x2="14" y1="2" y2="2" />
            <line x1="12" x2="15" y1="14" y2="11" />
            <circle cx="12" cy="14" r="8" />
        </svg>
    );
}

function RotateCcwIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
        </svg>
    );
}

function TrophyIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V17c0 .55-.45 1-1 1H8c-.55 0-1 .45-1 1v1h10v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-2.34" />
            <path d="M18 4H6v7a6 6 0 0 0 12 0V4Z" />
        </svg>
    );
}

function Volume2Icon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
    );
}

function VolumeXIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="22" x2="16" y1="9" y2="15" />
            <line x1="16" x2="22" y1="9" y2="15" />
        </svg>
    );
}

function FlameIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3.5z" />
        </svg>
    );
}

function ZapIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
    );
}

function CodeIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
        </svg>
    );
}

function BookIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
            <path d="M6 6h10" />
            <path d="M6 10h10" />
        </svg>
    );
}

function QuoteIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
            <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
        </svg>
    );
}

function ShareIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
            <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
        </svg>
    );
}

function CheckCircleIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    );
}

function InfoIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" x2="12" y1="16" y2="12" />
            <line x1="12" x2="12.01" y1="8" y2="8" />
        </svg>
    );
}

type Duration = 15 | 30 | 60;
type TextCategory = 'spanish' | 'code' | 'quotes';

interface TypingStats {
    wpm: number;
    rawWpm: number;
    cpm: number;
    accuracy: number;
    correctChars: number;
    incorrectChars: number;
    totalChars: number;
}

interface BestRecord {
    wpm: number;
    accuracy: number;
    date: string;
}

const SPANISH_WORDS = [
    'tiempo', 'persona', 'vida', 'mundo', 'gobierno', 'casa', 'trabajo', 'punto',
    'mano', 'lugar', 'caso', 'semana', 'grupo', 'sistema', 'parte', 'ciudad',
    'historia', 'mujer', 'hombre', 'momento', 'camino', 'verdad', 'noche', 'agua',
    'forma', 'fuerza', 'luz', 'idea', 'cambio', 'familia', 'amigo', 'palabra',
    'cuenta', 'orden', 'futuro', 'espacio', 'sentido', 'salud', 'proyecto', 'energia',
    'base', 'campo', 'musica', 'juego', 'efecto', 'fondo', 'nivel', 'linea',
    'papel', 'razon', 'vista', 'sociedad', 'realidad', 'paso', 'estado', 'poder',
    'accion', 'viaje', 'memoria', 'deseo', 'cultura', 'equipo',
    'recurso', 'proceso', 'imagen', 'origen', 'modelo', 'mensaje', 'calor',
    'bosque', 'estrella', 'silencio', 'esperanza', 'victoria', 'talento', 'voz'
];

const CODE_WORDS = [
    'const', 'let', 'function', 'return', 'import', 'export', 'default', 'interface',
    'async', 'await', 'Promise', 'resolve', 'reject', 'console.log', 'try', 'catch',
    'throw', 'new Error', 'useState', 'useEffect', 'useCallback', 'useMemo', 'useRef',
    'Boolean', 'String', 'Number', 'Array.map', 'Array.filter', 'Array.reduce',
    'JSON.stringify', 'JSON.parse', 'localStorage.getItem', 'setTimeout', 'setInterval',
    'Math.floor', 'Math.random', 'document.getElementById', 'window.addEventListener',
    'typeof', 'instanceof', 'null', 'undefined', 'true', 'false', 'switch', 'case',
    'break', 'continue', 'while', 'for', 'class', 'extends', 'super', 'this'
];

const QUOTES_LIST = [
    'El unico modo de hacer un gran trabajo es amar lo que haces.',
    'La simplicidad es la maxima sofisticacion en el diseno y en la vida.',
    'No cuentes los dias haz que los dias cuenten con cada esfuerzo.',
    'La mejor manera de predecir el futuro es crearlo hoy mismo.',
    'La logica te llevara de la A a la B pero la imaginacion a todas partes.',
    'El conocimiento habla pero la sabiduria escucha atentamente.',
    'Cada linea de codigo bien escrita es un paso hacia un sistema mas robusto.'
];

const LOCAL_STORAGE_KEY = 'krynotools_typing_records';

export default function TypingTestPage() {
    const [duration, setDuration] = useState<Duration>(30);
    const [category, setCategory] = useState<TextCategory>('spanish');
    const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

    const [targetText, setTargetText] = useState<string>('');
    const [userInput, setUserInput] = useState<string>('');

    const [isActive, setIsActive] = useState<boolean>(false);
    const [isFinished, setIsFinished] = useState<boolean>(false);
    const [timeLeft, setTimeLeft] = useState<number>(30);

    const [stats, setStats] = useState<TypingStats>({
        wpm: 0,
        rawWpm: 0,
        cpm: 0,
        accuracy: 100,
        correctChars: 0,
        incorrectChars: 0,
        totalChars: 0,
    });

    const [bestRecords, setBestRecords] = useState<Record<string, BestRecord>>({});
    const [copiedShare, setCopiedShare] = useState<boolean>(false);

    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);

    // Carga de récords previos guardados en cliente
    useEffect(() => {
        try {
            const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (saved) {
                setBestRecords(JSON.parse(saved));
            }
        } catch {
            // Manejo silencioso en entornos restringidos
        }
    }, []);

    // Generador de audio sintetizado para feedback táctil mecánico
    const playKeystrokeSound = useCallback((isError: boolean = false) => {
        if (!soundEnabled) return;
        try {
            const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (!audioCtxRef.current) {
                audioCtxRef.current = new AudioContextClass();
            }
            if (audioCtxRef.current.state === 'suspended') {
                audioCtxRef.current.resume();
            }

            const ctx = audioCtxRef.current;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.connect(gain);
            gain.connect(ctx.destination);

            const now = ctx.currentTime;

            if (isError) {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(140, now);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.start(now);
                osc.stop(now + 0.08);
            } else {
                osc.type = 'triangle';
                const freq = 420 + Math.random() * 80;
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
                osc.start(now);
                osc.stop(now + 0.04);
            }
        } catch {
            // AudioContext no disponible en entorno de prueba
        }
    }, [soundEnabled]);

    // Inicialización del texto objetivo según categoría
    const generateNewText = useCallback((cat: TextCategory = category) => {
        let text = '';
        if (cat === 'quotes') {
            const shuffled = [...QUOTES_LIST].sort(() => 0.5 - Math.random());
            text = shuffled.slice(0, 3).join(' ');
        } else {
            const pool = cat === 'code' ? CODE_WORDS : SPANISH_WORDS;
            const shuffled = [...pool].sort(() => 0.5 - Math.random());
            const selected = shuffled.slice(0, 50);
            text = selected.join(' ');
        }

        setTargetText(text);
        setUserInput('');
        setIsActive(false);
        setIsFinished(false);
        setTimeLeft(duration);
        startTimeRef.current = null;
        if (timerRef.current) clearInterval(timerRef.current);

        setStats({
            wpm: 0,
            rawWpm: 0,
            cpm: 0,
            accuracy: 100,
            correctChars: 0,
            incorrectChars: 0,
            totalChars: 0,
        });

        setTimeout(() => {
            inputRef.current?.focus();
        }, 50);
    }, [category, duration]);

    // Recargar al cambiar duración o categoría
    useEffect(() => {
        generateNewText(category);
    }, [category, duration, generateNewText]);

    // Cálculo y guardado de resultados finales
    const handleFinishTest = useCallback((finalInput: string, elapsedSecs: number) => {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsActive(false);
        setIsFinished(true);

        const safeElapsed = Math.max(elapsedSecs, 1);
        const minutes = safeElapsed / 60;

        let correct = 0;
        let incorrect = 0;

        for (let i = 0; i < finalInput.length; i++) {
            if (finalInput[i] === targetText[i]) {
                correct++;
            } else {
                incorrect++;
            }
        }

        // Estándar internacional: 5 caracteres equivalen a 1 palabra
        const calculatedWpm = Math.max(0, Math.round((correct / 5) / minutes));
        const rawWpm = Math.max(0, Math.round((finalInput.length / 5) / minutes));
        const calculatedCpm = Math.max(0, Math.round(correct / minutes));
        const totalTyped = finalInput.length;
        const calculatedAccuracy = totalTyped > 0 ? Math.round((correct / totalTyped) * 100) : 100;

        const finalStats: TypingStats = {
            wpm: calculatedWpm,
            rawWpm,
            cpm: calculatedCpm,
            accuracy: calculatedAccuracy,
            correctChars: correct,
            incorrectChars: incorrect,
            totalChars: totalTyped,
        };

        setStats(finalStats);

        // Actualizar récord si supera el anterior
        const recordKey = `${category}_${duration}`;
        setBestRecords(prev => {
            const currentBest = prev[recordKey];
            if (!currentBest || calculatedWpm > currentBest.wpm) {
                const updated = {
                    ...prev,
                    [recordKey]: {
                        wpm: calculatedWpm,
                        accuracy: calculatedAccuracy,
                        date: new Date().toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })
                    }
                };
                try {
                    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
                } catch {
                    // Ignorar error de cuota
                }
                return updated;
            }
            return prev;
        });
    }, [category, duration, targetText]);

    // Manejo del cronómetro regresivo
    useEffect(() => {
        if (!isActive) return;

        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!);
                    const currentInput = inputRef.current ? inputRef.current.value : userInput;
                    handleFinishTest(currentInput, duration);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isActive, duration, userInput, handleFinishTest]);

    // Manejo de pulsaciones de teclado en tiempo real
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (isFinished) return;

        const val = e.target.value;
        const prevLen = userInput.length;
        const newLen = val.length;

        // Iniciar reloj al primer caracter tecleado
        if (!isActive && newLen > 0) {
            setIsActive(true);
            startTimeRef.current = Date.now();
        }

        // Si se agregó un nuevo caracter, reproducir sonido
        if (newLen > prevLen) {
            const typedChar = val[newLen - 1];
            const targetChar = targetText[newLen - 1];
            playKeystrokeSound(typedChar !== targetChar);
        }

        setUserInput(val);

        // Si el usuario completa el texto antes del límite
        if (val.length >= targetText.length && targetText.length > 0) {
            const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : duration - timeLeft;
            handleFinishTest(val, elapsed);
            return;
        }

        // Métricas intermedias en vivo
        if (startTimeRef.current) {
            const elapsedSec = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
            const minutes = elapsedSec / 60;
            let correct = 0;
            let incorrect = 0;
            for (let i = 0; i < val.length; i++) {
                if (val[i] === targetText[i]) correct++;
                else incorrect++;
            }
            const liveWpm = Math.max(0, Math.round((correct / 5) / minutes));
            const liveCpm = Math.max(0, Math.round(correct / minutes));
            const liveAccuracy = val.length > 0 ? Math.round((correct / val.length) * 100) : 100;

            setStats({
                wpm: liveWpm,
                rawWpm: Math.round((val.length / 5) / minutes),
                cpm: liveCpm,
                accuracy: liveAccuracy,
                correctChars: correct,
                incorrectChars: incorrect,
                totalChars: val.length,
            });
        }
    };

    // Atajos de teclado (Tab / Escape para reinicio instantáneo)
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Tab' || e.key === 'Escape') {
            e.preventDefault();
            generateNewText();
        }
    };

    // Compartir resultado
    const copyShareText = () => {
        const text = `⚡ Mi velocidad de mecanografía en KrynoTools: ${stats.wpm} WPM con ${stats.accuracy}% de precisión (${duration}s, modo ${category}). ¡Pruébalo 100% gratis y local!`;
        navigator.clipboard.writeText(text);
        setCopiedShare(true);
        setTimeout(() => setCopiedShare(false), 2500);
    };

    const currentRecordKey = `${category}_${duration}`;
    const personalBest = bestRecords[currentRecordKey];

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Encabezado Principal */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-800">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg">
                            <KeyboardIcon className="w-5 h-5" />
                        </div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                            Test de Mecanografía y Velocidad
                        </h1>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                        Mide palabras por minuto (WPM), precisión y pulsaciones en tiempo real sin servidores.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        title={soundEnabled ? 'Silenciar teclado' : 'Activar sonido de teclado'}
                        className={`p-2 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5 ${
                            soundEnabled
                                ? 'bg-amber-50 border-amber-300 text-amber-700 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-400'
                                : 'bg-white border-slate-200 text-slate-500 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400'
                        }`}
                    >
                        {soundEnabled ? <Volume2Icon className="w-4 h-4" /> : <VolumeXIcon className="w-4 h-4" />}
                        <span className="hidden sm:inline">{soundEnabled ? 'Sonido ON' : 'Sonido OFF'}</span>
                    </button>
                    <Link
                        href="/herramientas"
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                        Volver
                    </Link>
                </div>
            </div>

            {/* Barra de Configuración de Modo y Tiempo */}
            <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                {/* Categoría de texto */}
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800/80 p-1 rounded-lg">
                    <button
                        onClick={() => setCategory('spanish')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                            category === 'spanish'
                                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                        }`}
                    >
                        <BookIcon className="w-3.5 h-3.5 text-amber-500" />
                        Español
                    </button>
                    <button
                        onClick={() => setCategory('code')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                            category === 'code'
                                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                        }`}
                    >
                        <CodeIcon className="w-3.5 h-3.5 text-blue-500" />
                        Código Dev
                    </button>
                    <button
                        onClick={() => setCategory('quotes')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                            category === 'quotes'
                                ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                        }`}
                    >
                        <QuoteIcon className="w-3.5 h-3.5 text-emerald-500" />
                        Citas
                    </button>
                </div>

                {/* Selección de Duración */}
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800/80 p-1 rounded-lg">
                    {([15, 30, 60] as Duration[]).map(d => (
                        <button
                            key={d}
                            onClick={() => setDuration(d)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1 ${
                                duration === d
                                    ? 'bg-amber-500 text-white shadow-sm'
                                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                            }`}
                        >
                            <TimerIcon className="w-3.5 h-3.5" />
                            {d}s
                        </button>
                    ))}
                </div>

                {/* Récord Personal */}
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-zinc-400">
                    <TrophyIcon className="w-4 h-4 text-amber-500" />
                    <span>Mejor marca:</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                        {personalBest ? `${personalBest.wpm} WPM (${personalBest.accuracy}%)` : '--'}
                    </span>
                </div>
            </div>

            {/* Panel de Métricas en Vivo */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-3.5 shadow-sm">
                    <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 text-xs">
                        <span>Tiempo Restante</span>
                        <TimerIcon className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <p className={`text-2xl font-extrabold mt-1 tracking-tight ${timeLeft <= 5 && isActive ? 'text-rose-500 animate-pulse' : 'text-slate-900 dark:text-white'}`}>
                        {timeLeft}s
                    </p>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-3.5 shadow-sm">
                    <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 text-xs">
                        <span>Velocidad (WPM)</span>
                        <FlameIcon className="w-3.5 h-3.5 text-amber-500" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">
                        {stats.wpm}
                    </p>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-3.5 shadow-sm">
                    <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 text-xs">
                        <span>Precisión</span>
                        <ZapIcon className="w-3.5 h-3.5 text-blue-500" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">
                        {stats.accuracy}%
                    </p>
                </div>

                <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-3.5 shadow-sm">
                    <div className="flex items-center justify-between text-slate-500 dark:text-zinc-400 text-xs">
                        <span>Pulsaciones (CPM)</span>
                        <KeyboardIcon className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">
                        {stats.cpm}
                    </p>
                </div>
            </div>

            {/* Área Principal de Tipografía interactiva estilo Monkeytype */}
            <div
                ref={containerRef}
                onClick={() => inputRef.current?.focus()}
                className="relative bg-white dark:bg-zinc-900 border-2 border-slate-200 dark:border-zinc-800 hover:border-amber-400/50 dark:hover:border-amber-500/50 rounded-2xl p-6 sm:p-8 cursor-text transition-all shadow-sm min-h-[220px] flex flex-col justify-center select-none"
            >
                {/* Input transparente oculto para capturar texto en móviles y desktop */}
                <input
                    ref={inputRef}
                    type="text"
                    value={userInput}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    disabled={isFinished}
                    autoFocus
                    spellCheck={false}
                    autoCapitalize="off"
                    autoComplete="off"
                    autoCorrect="off"
                    className="absolute opacity-0 inset-0 w-full h-full cursor-text"
                />

                {/* Renderizado de caracteres con validación visual inmediata */}
                <div className="font-mono text-lg sm:text-2xl leading-relaxed tracking-wide flex flex-wrap gap-y-2 select-none">
                    {targetText.split('').map((char, index) => {
                        let colorClass = 'text-slate-400 dark:text-zinc-600';
                        const isTyped = index < userInput.length;
                        const isCurrent = index === userInput.length;

                        if (isTyped) {
                            if (userInput[index] === char) {
                                colorClass = 'text-emerald-500 dark:text-emerald-400 font-semibold';
                            } else {
                                colorClass = 'text-rose-500 dark:text-rose-400 bg-rose-500/10 rounded-sm font-semibold underline decoration-rose-500 decoration-2';
                            }
                        }

                        return (
                            <span
                                key={index}
                                className={`relative transition-colors duration-75 ${colorClass}`}
                            >
                                {/* Cursor dinámico parpadeante */}
                                {isCurrent && !isFinished && (
                                    <span className="absolute -left-[1px] top-1 bottom-1 w-[2px] bg-amber-500 animate-pulse rounded-full" />
                                )}
                                {char === ' ' ? '\u00A0' : char}
                            </span>
                        );
                    })}
                </div>

                {/* Indicación inferior con atajos */}
                <div className="mt-8 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-500 border-t border-slate-100 dark:border-zinc-800/80 pt-4">
                    <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-zinc-800 rounded font-mono text-[10px]">Tab</span>
                        <span>o</span>
                        <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-zinc-800 rounded font-mono text-[10px]">Esc</span>
                        <span>para reiniciar</span>
                    </div>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            generateNewText();
                        }}
                        className="flex items-center gap-1.5 px-3 py-1 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 rounded-lg transition-colors font-medium"
                    >
                        <RotateCcwIcon className="w-3.5 h-3.5" />
                        Reiniciar
                    </button>
                </div>
            </div>

            {/* Modal / Tarjeta de Resultados al Finalizar */}
            {isFinished && (
                <div className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border-2 border-amber-500/30 rounded-2xl p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-amber-500/20">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-amber-500 text-white rounded-xl shadow-md">
                                <TrophyIcon className="w-6 h-6" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    ¡Prueba Completada!
                                </h2>
                                <p className="text-xs text-slate-600 dark:text-zinc-400">
                                    Modo {category === 'spanish' ? 'Español' : category === 'code' ? 'Código' : 'Citas'} • {duration} Segundos
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <button
                                onClick={copyShareText}
                                className="flex-1 sm:flex-initial px-4 py-2 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-amber-500/50 rounded-xl text-xs font-semibold text-slate-700 dark:text-zinc-200 flex items-center justify-center gap-2 transition-all shadow-sm"
                            >
                                {copiedShare ? (
                                    <>
                                        <CheckCircleIcon className="w-4 h-4 text-emerald-500" />
                                        <span>¡Copiado!</span>
                                    </>
                                ) : (
                                    <>
                                        <ShareIcon className="w-4 h-4 text-amber-500" />
                                        <span>Compartir</span>
                                    </>
                                )}
                            </button>

                            <button
                                onClick={() => generateNewText()}
                                className="flex-1 sm:flex-initial px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm"
                            >
                                <RotateCcwIcon className="w-4 h-4" />
                                <span>Intentar de nuevo</span>
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur rounded-xl p-4 border border-slate-200 dark:border-zinc-800">
                            <span className="text-xs text-slate-500 dark:text-zinc-400">Velocidad Neta</span>
                            <p className="text-3xl font-black text-amber-500 mt-1">{stats.wpm} <span className="text-xs font-normal text-slate-500">WPM</span></p>
                        </div>
                        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur rounded-xl p-4 border border-slate-200 dark:border-zinc-800">
                            <span className="text-xs text-slate-500 dark:text-zinc-400">Precisión</span>
                            <p className="text-3xl font-black text-emerald-500 mt-1">{stats.accuracy}%</p>
                        </div>
                        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur rounded-xl p-4 border border-slate-200 dark:border-zinc-800">
                            <span className="text-xs text-slate-500 dark:text-zinc-400">Pulsaciones</span>
                            <p className="text-3xl font-black text-blue-500 mt-1">{stats.cpm} <span className="text-xs font-normal text-slate-500">CPM</span></p>
                        </div>
                        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur rounded-xl p-4 border border-slate-200 dark:border-zinc-800">
                            <span className="text-xs text-slate-500 dark:text-zinc-400">Aciertos / Fallos</span>
                            <p className="text-2xl font-bold text-slate-800 dark:text-zinc-100 mt-1">
                                <span className="text-emerald-500">{stats.correctChars}</span> / <span className="text-rose-500">{stats.incorrectChars}</span>
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Guía de Referencia y Niveles WPM */}
            <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-slate-800 dark:text-zinc-200 font-semibold text-xs">
                    <InfoIcon className="w-4 h-4 text-amber-500" />
                    <span>¿Cómo se evalúa tu velocidad de mecanografía?</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-800/60 border border-slate-100 dark:border-zinc-800">
                        <span className="font-bold text-slate-700 dark:text-zinc-300">0 - 30 WPM</span>
                        <p className="text-slate-500 dark:text-zinc-400 text-[11px] mt-0.5">Nivel principiante. Buena oportunidad para practicar posición dactilar.</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-800/60 border border-slate-100 dark:border-zinc-800">
                        <span className="font-bold text-blue-600 dark:text-blue-400">31 - 50 WPM</span>
                        <p className="text-slate-500 dark:text-zinc-400 text-[11px] mt-0.5">Promedio habitual. Velocidad cómoda para trabajo de oficina y redacción.</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-800/60 border border-slate-100 dark:border-zinc-800">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">51 - 80 WPM</span>
                        <p className="text-slate-500 dark:text-zinc-400 text-[11px] mt-0.5">Avanzado. Típico de programadores experimentados y mecanógrafos.</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-zinc-800/60 border border-slate-100 dark:border-zinc-800">
                        <span className="font-bold text-amber-600 dark:text-amber-400">80+ WPM</span>
                        <p className="text-slate-500 dark:text-zinc-400 text-[11px] mt-0.5">Nivel profesional de élite. Top 5% de velocidad de teclado mundial.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
