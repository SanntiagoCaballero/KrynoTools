'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

// Sonidos sintéticos con Web Audio API (Cero dependencias)
function playBeep(freq = 440, type: OscillatorType = 'sine', duration = 0.08) {
    try {
        const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch {
        // Silencio seguro si el navegador bloquea audio sin interacción
    }
}

function playVictorySound() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        setTimeout(() => playBeep(freq, 'triangle', 0.2), idx * 120);
    });
}

// Plantillas de imagen SVG generadas localmente
const PRESET_IMAGES = [
    {
        name: 'Atardecer Retrowave',
        url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="%231a0b2e"/><stop offset="50%" stop-color="%237b1fa2"/><stop offset="100%" stop-color="%23ff6f00"/></linearGradient></defs><rect width="600" height="600" fill="url(%23g)"/><circle cx="300" cy="360" r="140" fill="%23ffd54f"/><path d="M0,420 L600,420 M0,460 L600,460 M0,510 L600,510 M0,570 L600,570" stroke="%23ff4081" stroke-width="4"/><polygon points="300,200 340,300 260,300" fill="%23212121" opacity="0.6"/><polygon points="420,240 480,340 360,340" fill="%23212121" opacity="0.6"/><polygon points="180,260 240,350 120,350" fill="%23212121" opacity="0.6"/></svg>',
    },
    {
        name: 'Aurora Boreal',
        url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%23051923"/><stop offset="40%" stop-color="%23006466"/><stop offset="70%" stop-color="%2306d6a0"/><stop offset="100%" stop-color="%23001219"/></linearGradient></defs><rect width="600" height="600" fill="url(%23g2)"/><circle cx="150" cy="180" r="3" fill="white"/><circle cx="450" cy="120" r="2.5" fill="white"/><circle cx="280" cy="90" r="3" fill="white"/><circle cx="500" cy="220" r="2" fill="white"/><polygon points="0,600 180,380 320,600" fill="%23001219"/><polygon points="260,600 420,340 600,600" fill="%23001219"/></svg>',
    },
];

export default function SlidingPuzzlePage() {
    const [gridSize, setGridSize] = useState<number>(3); // 3x3 o 4x4
    const [selectedImage, setSelectedImage] = useState<string>(PRESET_IMAGES[0].url);
    const [customImage, setCustomImage] = useState<string | null>(null);
    const [tiles, setTiles] = useState<number[]>([]);
    const [moves, setMoves] = useState<number>(0);
    const [timerSeconds, setTimerSeconds] = useState<number>(0);
    const [isPlaying, setIsPlaying] = useState<boolean>(false);
    const [isWon, setIsWon] = useState<boolean>(false);
    const [showNumbers, setShowNumbers] = useState<boolean>(true);
    const [bestMoves, setBestMoves] = useState<number | null>(null);

    const timerRef = useRef<NodeJS.Timeout>();

    const totalTiles = gridSize * gridSize;
    const emptyTileValue = totalTiles - 1;

    // Comprobación de estado resuelto
    const checkWin = useCallback((currentTiles: number[]) => {
        for (let i = 0; i < currentTiles.length; i++) {
            if (currentTiles[i] !== i) return false;
        }
        return true;
    }, []);

    // Mezcla garantizada para ser 100% resoluble (caminata aleatoria desde estado resuelto)
    const startNewGame = useCallback((size: number) => {
        const total = size * size;
        const initial = Array.from({ length: total }, (_, i) => i);
        let emptyPos = total - 1;

        // 80 movimientos válidos para desordenar
        const shuffleSteps = size === 3 ? 80 : 140;
        for (let s = 0; s < shuffleSteps; s++) {
            const row = Math.floor(emptyPos / size);
            const col = emptyPos % size;
            const neighbors: number[] = [];

            if (row > 0) neighbors.push(emptyPos - size);
            if (row < size - 1) neighbors.push(emptyPos + size);
            if (col > 0) neighbors.push(emptyPos - 1);
            if (col < size - 1) neighbors.push(emptyPos + 1);

            const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
            initial[emptyPos] = initial[randomNeighbor];
            initial[randomNeighbor] = emptyTileValue;
            emptyPos = randomNeighbor;
        }

        setTiles(initial);
        setMoves(0);
        setTimerSeconds(0);
        setIsPlaying(true);
        setIsWon(false);

        // Cargar récord
        const saved = localStorage.getItem(`kryno-puzzle-best-${size}`);
        setBestMoves(saved ? parseInt(saved, 10) : null);
    }, [emptyTileValue]);

    useEffect(() => {
        startNewGame(gridSize);
    }, [gridSize, startNewGame]);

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

    // Movimiento de fichas adyacentes al espacio vacío
    const handleTileClick = (index: number) => {
        if (!isPlaying || isWon) return;

        const emptyIndex = tiles.indexOf(emptyTileValue);
        const row = Math.floor(index / gridSize);
        const col = index % gridSize;
        const emptyRow = Math.floor(emptyIndex / gridSize);
        const emptyCol = emptyIndex % gridSize;

        const isAdjacent =
            (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
            (Math.abs(col - emptyCol) === 1 && row === emptyRow);

        if (!isAdjacent) {
            playBeep(220, 'sine', 0.05); // Sonido de bloqueo
            return;
        }

        // Intercambiar ficha con espacio vacío
        playBeep(520, 'sine', 0.05);
        const nextTiles = [...tiles];
        nextTiles[emptyIndex] = nextTiles[index];
        nextTiles[index] = emptyTileValue;

        setTiles(nextTiles);
        const nextMoves = moves + 1;
        setMoves(nextMoves);

        // Verificar victoria
        if (checkWin(nextTiles)) {
            setIsWon(true);
            setIsPlaying(false);
            playVictorySound();

            const currentBest = bestMoves;
            if (!currentBest || nextMoves < currentBest) {
                localStorage.setItem(`kryno-puzzle-best-${gridSize}`, nextMoves.toString());
                setBestMoves(nextMoves);
            }
        }
    };

    const handleCustomImage = (file: File) => {
        const url = URL.createObjectURL(file);
        setCustomImage(url);
        setSelectedImage(url);
        startNewGame(gridSize);
    };

    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const activeImage = customImage || selectedImage;

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-6 text-center">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                    <span>🎮 Pausa Activa</span>
                    <span>•</span>
                    <span>100% en tu Navegador</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Rompecabezas Deslizante
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Desliza las piezas para ordenar la imagen. Puedes usar imágenes prediseñadas o subir tus propias fotos.
                </p>
            </header>

            {/* Marcador de Estadísticas */}
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Movimientos</span>
                    <p className="font-mono text-xl font-bold text-indigo-600 dark:text-indigo-400">{moves}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Tiempo</span>
                    <p className="font-mono text-xl font-bold text-slate-800 dark:text-slate-200">{formatTime(timerSeconds)}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Dificultad</span>
                    <p className="font-mono text-xl font-bold text-slate-800 dark:text-slate-200">{gridSize} × {gridSize}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Mejor Récord</span>
                    <p className="font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
                        {bestMoves ? `${bestMoves} movs` : 'Sin récord'}
                    </p>
                </div>
            </div>

            {/* Controles de Juego */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Nivel:</span>
                    {[3, 4, 5].map((size) => (
                        <button
                            key={size}
                            type="button"
                            onClick={() => setGridSize(size)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${gridSize === size
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                        >
                            {size}×{size} {size === 3 ? '(Fácil)' : size === 4 ? '(Medio)' : '(Pro)'}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                            type="checkbox"
                            checked={showNumbers}
                            onChange={(e) => setShowNumbers(e.target.checked)}
                            className="accent-indigo-600"
                        />
                        Mostrar números
                    </label>

                    <button
                        type="button"
                        onClick={() => startNewGame(gridSize)}
                        className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                    >
                        Reiniciar
                    </button>
                </div>
            </div>

            {/* Tablero de Juego Principal */}
            <div className="flex flex-col items-center justify-center">
                <div
                    className="relative w-full max-w-[420px] aspect-square rounded-2xl border-4 border-slate-300 bg-slate-200 p-2 shadow-xl dark:border-slate-700 dark:bg-slate-800 select-none overflow-hidden"
                    style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                        gap: '6px',
                    }}
                >
                    {tiles.map((val, idx) => {
                        const isEmpty = val === emptyTileValue;
                        if (isEmpty) {
                            return (
                                <div
                                    key="empty"
                                    className="rounded-xl border border-dashed border-slate-300 bg-slate-100/40 dark:border-slate-700 dark:bg-slate-900/40"
                                />
                            );
                        }

                        // Coordenadas UV del recorte de imagen
                        const origRow = Math.floor(val / gridSize);
                        const origCol = val % gridSize;
                        const pctX = (origCol / (gridSize - 1)) * 100;
                        const pctY = (origRow / (gridSize - 1)) * 100;

                        return (
                            <button
                                key={val}
                                type="button"
                                onClick={() => handleTileClick(idx)}
                                className="group relative rounded-xl overflow-hidden shadow-sm hover:scale-[0.98] active:scale-95 transition-transform focus:outline-none ring-1 ring-black/10"
                                style={{
                                    backgroundImage: `url(${activeImage})`,
                                    backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                                    backgroundPosition: `${pctX}% ${pctY}%`,
                                }}
                            >
                                {showNumbers && (
                                    <span className="absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-md bg-black/60 font-mono text-xs font-bold text-white shadow">
                                        {val + 1}
                                    </span>
                                )}
                            </button>
                        );
                    })}

                    {/* Modal de Victoria */}
                    {isWon && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/80 p-6 text-center text-white backdrop-blur-sm animate-fade-in">
                            <span className="text-5xl mb-2">🎉</span>
                            <h2 className="text-2xl font-black">¡Completado con Éxito!</h2>
                            <p className="mt-2 text-sm text-slate-300">
                                Lo lograste en <strong className="text-amber-400">{moves} movimientos</strong> y {formatTime(timerSeconds)}.
                            </p>
                            <button
                                type="button"
                                onClick={() => startNewGame(gridSize)}
                                className="mt-5 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-md hover:bg-amber-400 transition-colors"
                            >
                                Jugar Otra Vez
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Selector de Imagen y Personalización */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                    Cambiar Imagen del Rompecabezas:
                </span>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Plantillas prediseñadas */}
                    <div>
                        <span className="text-xs text-slate-500 block mb-2">Plantillas artísticas:</span>
                        <div className="flex gap-3">
                            {PRESET_IMAGES.map((preset) => (
                                <button
                                    key={preset.name}
                                    type="button"
                                    onClick={() => {
                                        setCustomImage(null);
                                        setSelectedImage(preset.url);
                                        startNewGame(gridSize);
                                    }}
                                    className={`relative h-16 w-24 rounded-xl border-2 overflow-hidden transition-all ${activeImage === preset.url && !customImage
                                        ? 'border-indigo-600 ring-2 ring-indigo-500/30'
                                        : 'border-slate-200 opacity-70 hover:opacity-100'
                                        }`}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={preset.url} alt={preset.name} className="h-full w-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Subir foto propia */}
                    <div>
                        <span className="text-xs text-slate-500 block mb-2">O sube cualquier foto tuya:</span>
                        <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            📁 Seleccionar foto desde tu equipo
                            <input
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleCustomImage(f);
                                }}
                                className="hidden"
                            />
                        </label>
                    </div>
                </div>
            </div>
        </article>
    );
}

