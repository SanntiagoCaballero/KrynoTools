'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// Sonidos sintéticos con Web Audio API
function playCardSound(type: 'flip' | 'match' | 'mismatch' | 'win') {
    try {
        const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        if (type === 'flip') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.05);
            gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.05);
        } else if (type === 'match') {
            [523.25, 659.25, 783.99].forEach((freq, idx) => {
                setTimeout(() => {
                    try {
                        const o = audioCtx.createOscillator();
                        const g = audioCtx.createGain();
                        o.type = 'triangle';
                        o.frequency.setValueAtTime(freq, audioCtx.currentTime);
                        g.gain.setValueAtTime(0.1, audioCtx.currentTime);
                        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
                        o.connect(g);
                        g.connect(audioCtx.destination);
                        o.start();
                        o.stop(audioCtx.currentTime + 0.12);
                    } catch { }
                }, idx * 70);
            });
        } else if (type === 'mismatch') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(220, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(140, audioCtx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.15);
        } else if (type === 'win') {
            [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
                setTimeout(() => {
                    try {
                        const o = audioCtx.createOscillator();
                        const g = audioCtx.createGain();
                        o.type = 'triangle';
                        o.frequency.setValueAtTime(freq, audioCtx.currentTime);
                        g.gain.setValueAtTime(0.12, audioCtx.currentTime);
                        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
                        o.connect(g);
                        g.connect(audioCtx.destination);
                        o.start();
                        o.stop(audioCtx.currentTime + 0.25);
                    } catch { }
                }, idx * 120);
            });
        }
    } catch {
        // Silencio seguro
    }
}

interface Card {
    id: number;
    symbol: string;
    isFlipped: boolean;
    isMatched: boolean;
}

const THEMES = {
    tech: {
        name: 'Tecnología',
        items: ['🚀', '💻', '⚡', '🛡️', '⚙️', '🔑', '📦', '🧩', '🌐', '🛰️', '💾', '🎨'],
    },
    food: {
        name: 'Comida',
        items: ['🍕', '🥑', '🍩', '🌮', '🍔', '🍓', '🍦', '🍣', '🍿', '🍉', '🍇', '🥞'],
    },
    animals: {
        name: 'Animales',
        items: ['🦁', '🦊', '🐼', '🐨', '🐯', '🐸', '🐙', '🦄', '🦉', '🐬', '🦋', '🐢'],
    },
};

export default function MemoryMatchPage() {
    const [themeKey, setThemeKey] = useState<keyof typeof THEMES>('tech');
    const [pairsCount, setPairsCount] = useState<number>(8); // 6, 8 o 12 parejas
    const [cards, setCards] = useState<Card[]>([]);
    const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
    const [moves, setMoves] = useState<number>(0);
    const [matches, setMatches] = useState<number>(0);
    const [timerSeconds, setTimerSeconds] = useState<number>(0);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [isWon, setIsWon] = useState<boolean>(false);
    const [bestRecord, setBestRecord] = useState<number | null>(null);

    const timerRef = useRef<NodeJS.Timeout>();

    // Inicializar y barajar el mazo
    const startNewGame = useCallback((numPairs: number, theme: keyof typeof THEMES) => {
        const selectedSymbols = THEMES[theme].items.slice(0, numPairs);
        const deckSymbols = [...selectedSymbols, ...selectedSymbols];

        // Barajado Fisher-Yates
        for (let i = deckSymbols.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deckSymbols[i], deckSymbols[j]] = [deckSymbols[j], deckSymbols[i]];
        }

        const newCards: Card[] = deckSymbols.map((symbol, idx) => ({
            id: idx,
            symbol,
            isFlipped: false,
            isMatched: false,
        }));

        setCards(newCards);
        setFlippedIndices([]);
        setMoves(0);
        setMatches(0);
        setTimerSeconds(0);
        setIsPlaying(true);
        setIsWon(false);

        const saved = localStorage.getItem(`kryno-memory-best-${numPairs}`);
        setBestRecord(saved ? parseInt(saved, 10) : null);
    }, []);

    useEffect(() => {
        startNewGame(pairsCount, themeKey);
    }, [pairsCount, themeKey, startNewGame]);

    // Temporizador
    useEffect(() => {
        if (!isPlaying || isWon) {
            clearInterval(timerRef.current);
            return;
        }

        timerRef.current = setInterval(() => {
            setTimerSeconds((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [isPlaying, isWon]);

    // Lógica de volteo y comparación de cartas
    const handleCardClick = (index: number) => {
        if (!isPlaying || isWon) return;
        if (cards[index].isFlipped || cards[index].isMatched) return;
        if (flippedIndices.length >= 2) return; // Bloqueo temporal mientras se comparan

        playCardSound('flip');

        // Voltear la carta seleccionada
        const newCards = [...cards];
        newCards[index].isFlipped = true;
        setCards(newCards);

        const newFlipped = [...flippedIndices, index];
        setFlippedIndices(newFlipped);

        if (newFlipped.length === 2) {
            setMoves((prev) => prev + 1);
            const [firstIdx, secondIdx] = newFlipped;

            if (newCards[firstIdx].symbol === newCards[secondIdx].symbol) {
                // Coincidencia acertada
                playCardSound('match');
                setTimeout(() => {
                    newCards[firstIdx].isMatched = true;
                    newCards[secondIdx].isMatched = true;
                    setCards([...newCards]);
                    setFlippedIndices([]);

                    const nextMatches = matches + 1;
                    setMatches(nextMatches);

                    // Victoria
                    if (nextMatches === pairsCount) {
                        setIsWon(true);
                        setIsPlaying(false);
                        playCardSound('win');

                        const totalMoves = moves + 1;
                        const currentBest = bestRecord;
                        if (!currentBest || totalMoves < currentBest) {
                            localStorage.setItem(`kryno-memory-best-${pairsCount}`, totalMoves.toString());
                            setBestRecord(totalMoves);
                        }
                    }
                }, 400);
            } else {
                // No coinciden
                setTimeout(() => {
                    playCardSound('mismatch');
                    newCards[firstIdx].isFlipped = false;
                    newCards[secondIdx].isFlipped = false;
                    setCards([...newCards]);
                    setFlippedIndices([]);
                }, 900);
            }
        }
    };

    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-6 text-center">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-800 dark:border-purple-900/60 dark:bg-purple-950/40 dark:text-purple-300">
                    <span>🧠 Pausa Mental</span>
                    <span>•</span>
                    <span>Memoria Visual y Concentración</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Juego de Memoria de Parejas
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Voltea las cartas y encuentra las parejas coincidentes en el menor tiempo y movimientos.
                </p>
            </header>

            {/* Marcador Superior */}
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Parejas</span>
                    <p className="font-mono text-xl font-bold text-indigo-600 dark:text-indigo-400">
                        {matches} / {pairsCount}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Intentos</span>
                    <p className="font-mono text-xl font-bold text-slate-800 dark:text-slate-200">{moves}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Tiempo</span>
                    <p className="font-mono text-xl font-bold text-slate-800 dark:text-slate-200">{formatTime(timerSeconds)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Récord</span>
                    <p className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
                        {bestRecord ? `${bestRecord} movs` : 'Sin récord'}
                    </p>
                </div>
            </div>

            {/* Configuración de Nivel y Tema */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                {/* Dificultad */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Nivel:</span>
                    {[
                        { count: 6, label: 'Fácil (12 cartas)' },
                        { count: 8, label: 'Medio (16 cartas)' },
                        { count: 12, label: 'Difícil (24 cartas)' },
                    ].map((lvl) => (
                        <button
                            key={lvl.count}
                            type="button"
                            onClick={() => setPairsCount(lvl.count)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${pairsCount === lvl.count
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                        >
                            {lvl.label}
                        </button>
                    ))}
                </div>

                {/* Tema y Reinicio */}
                <div className="flex items-center gap-3">
                    <select
                        value={themeKey}
                        onChange={(e) => setThemeKey(e.target.value as keyof typeof THEMES)}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="tech">Iconos Tech</option>
                        <option value="food">Comida</option>
                        <option value="animals">Animales</option>
                    </select>

                    <button
                        type="button"
                        onClick={() => startNewGame(pairsCount, themeKey)}
                        className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                    >
                        Reiniciar
                    </button>
                </div>
            </div>

            {/* Tablero de Cartas */}
            <div className="relative">
                <div
                    className={`grid gap-3 select-none ${pairsCount === 6
                        ? 'grid-cols-3 sm:grid-cols-4 max-w-lg mx-auto'
                        : pairsCount === 8
                            ? 'grid-cols-4 max-w-xl mx-auto'
                            : 'grid-cols-4 sm:grid-cols-6 max-w-2xl mx-auto'
                        }`}
                >
                    {cards.map((card, idx) => (
                        <button
                            key={card.id}
                            type="button"
                            onClick={() => handleCardClick(idx)}
                            disabled={card.isMatched || card.isFlipped}
                            className={`relative aspect-square rounded-2xl p-2 text-3xl sm:text-4xl flex items-center justify-center transition-all duration-300 transform shadow-sm ${card.isFlipped || card.isMatched
                                ? 'bg-white border-2 border-indigo-400 rotate-0 shadow-md dark:bg-slate-900 dark:border-indigo-600'
                                : 'bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-transparent cursor-pointer active:scale-95 shadow-md'
                                } ${card.isMatched ? 'opacity-60 ring-2 ring-emerald-500/50' : ''}`}
                            aria-label={`Carta ${idx + 1}`}
                        >
                            {card.isFlipped || card.isMatched ? (
                                <span className="animate-scale-in">{card.symbol}</span>
                            ) : (
                                <span className="text-white text-lg font-black opacity-30 select-none">K</span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Modal de Victoria */}
                {isWon && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-slate-950/85 p-6 text-center text-white backdrop-blur-sm animate-fade-in">
                        <span className="text-5xl mb-2">🏆</span>
                        <h2 className="text-2xl font-black text-amber-400">¡Memoria Prodigiosa!</h2>
                        <p className="mt-2 text-sm text-slate-300">
                            Encontraste las {pairsCount} parejas en <strong className="text-white font-mono">{moves} intentos</strong> y {formatTime(timerSeconds)}.
                        </p>
                        <button
                            type="button"
                            onClick={() => startNewGame(pairsCount, themeKey)}
                            className="mt-5 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-md hover:bg-amber-400 transition-colors"
                        >
                            Jugar Otra Partida
                        </button>
                    </div>
                )}
            </div>
        </article>
    );
}

