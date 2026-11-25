'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// Sonidos retro de 8 bits con Web Audio API
function playSound(type: 'eat' | 'die' | 'bonus' | 'turn') {
    try {
        const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        if (type === 'eat') {
            osc.type = 'square';
            osc.frequency.setValueAtTime(600, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(900, audioCtx.currentTime + 0.08);
            gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.08);
        } else if (type === 'bonus') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(523, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1046, audioCtx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.15);
        } else if (type === 'die') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(280, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(60, audioCtx.currentTime + 0.3);
            gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.3);
        }
    } catch {
        // Silencio seguro
    }
}

interface Point {
    x: number;
    y: number;
}

const GRID_SIZE = 20; // 20x20 celdas
const CANVAS_SIZE = 400; // 400x400 px
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE; // 20px

export default function RetroSnakePage() {
    const [snake, setSnake] = useState<Point[]>([
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 },
    ]);
    const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
    const [food, setFood] = useState<Point>({ x: 5, y: 5 });
    const [score, setScore] = useState<number>(0);
    const [highScore, setHighScore] = useState<number>(0);
    const [isGameOver, setIsGameOver] = useState<boolean>(false);
    const [isPaused, setIsPaused] = useState<boolean>(false);
    const [speed, setSpeed] = useState<number>(110); // ms por tick
    const [theme, setTheme] = useState<'neon' | 'nokia' | 'dark'>('neon');
    const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const gameLoopRef = useRef<NodeJS.Timeout>();
    const nextDirRef = useRef<Point>({ x: 0, y: -1 });

    // Cargar mejor puntuación
    useEffect(() => {
        const saved = localStorage.getItem('kryno-snake-highscore');
        if (saved) setHighScore(parseInt(saved, 10));
    }, []);

    // Generar comida aleatoria que no colisione con el cuerpo
    const generateFood = useCallback((currentSnake: Point[]): Point => {
        let newFood: Point;
        while (true) {
            newFood = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE),
            };
            const collides = currentSnake.some((seg) => seg.x === newFood.x && seg.y === newFood.y);
            if (!collides) break;
        }
        return newFood;
    }, []);

    // Reiniciar partida
    const resetGame = useCallback(() => {
        const initialSnake = [
            { x: 10, y: 10 },
            { x: 10, y: 11 },
            { x: 10, y: 12 },
        ];
        setSnake(initialSnake);
        setDirection({ x: 0, y: -1 });
        nextDirRef.current = { x: 0, y: -1 };
        setFood(generateFood(initialSnake));
        setScore(0);
        setIsGameOver(false);
        setIsPaused(false);
    }, [generateFood]);

    // Bucle del juego
    const updateGame = useCallback(() => {
        if (isGameOver || isPaused) return;

        setSnake((prevSnake) => {
            const head = prevSnake[0];
            const currentDir = nextDirRef.current;
            setDirection(currentDir);

            const newHead: Point = {
                x: head.x + currentDir.x,
                y: head.y + currentDir.y,
            };

            // Colisión con paredes
            if (
                newHead.x < 0 ||
                newHead.x >= GRID_SIZE ||
                newHead.y < 0 ||
                newHead.y >= GRID_SIZE
            ) {
                if (soundEnabled) playSound('die');
                setIsGameOver(true);
                return prevSnake;
            }

            // Colisión consigo misma
            for (let i = 0; i < prevSnake.length; i++) {
                if (prevSnake[i].x === newHead.x && prevSnake[i].y === newHead.y) {
                    if (soundEnabled) playSound('die');
                    setIsGameOver(true);
                    return prevSnake;
                }
            }

            const newSnake = [newHead, ...prevSnake];

            // Comprobar comida
            if (newHead.x === food.x && newHead.y === food.y) {
                if (soundEnabled) playSound('eat');
                setScore((prevScore) => {
                    const nextScore = prevScore + 10;
                    if (nextScore > highScore) {
                        setHighScore(nextScore);
                        localStorage.setItem('kryno-snake-highscore', nextScore.toString());
                    }
                    return nextScore;
                });
                setFood(generateFood(newSnake));
            } else {
                newSnake.pop(); // Quitar la cola si no comió
            }

            return newSnake;
        });
    }, [isGameOver, isPaused, food, generateFood, highScore, soundEnabled]);

    useEffect(() => {
        clearInterval(gameLoopRef.current);
        if (!isGameOver && !isPaused) {
            gameLoopRef.current = setInterval(updateGame, speed);
        }
        return () => clearInterval(gameLoopRef.current);
    }, [updateGame, speed, isGameOver, isPaused]);

    // Controles por teclado
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }

            if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
                setIsPaused((prev) => !prev);
                return;
            }

            const current = nextDirRef.current;

            if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && current.y === 0) {
                nextDirRef.current = { x: 0, y: -1 };
            } else if ((e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') && current.y === 0) {
                nextDirRef.current = { x: 0, y: 1 };
            } else if ((e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') && current.x === 0) {
                nextDirRef.current = { x: -1, y: 0 };
            } else if ((e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') && current.x === 0) {
                nextDirRef.current = { x: 1, y: 0 };
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Dibujo en Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Paletas de color por tema
        let bg = '#0f172a';
        let snakeHead = '#4ade80';
        let snakeBody = '#22c55e';
        let foodColor = '#f43f5e';
        let gridLines = 'rgba(255, 255, 255, 0.04)';

        if (theme === 'nokia') {
            bg = '#879b69';
            snakeHead = '#273318';
            snakeBody = '#3d4d29';
            foodColor = '#273318';
            gridLines = 'rgba(39, 51, 24, 0.08)';
        } else if (theme === 'dark') {
            bg = '#18181b';
            snakeHead = '#6366f1';
            snakeBody = '#4f46e5';
            foodColor = '#fbbf24';
            gridLines = 'rgba(255, 255, 255, 0.03)';
        }

        // Fondo
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

        // Cuadrícula sutil
        ctx.strokeStyle = gridLines;
        ctx.lineWidth = 1;
        for (let x = 0; x <= CANVAS_SIZE; x += CELL_SIZE) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, CANVAS_SIZE);
            ctx.stroke();
        }
        for (let y = 0; y <= CANVAS_SIZE; y += CELL_SIZE) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(CANVAS_SIZE, y);
            ctx.stroke();
        }

        // Comida
        ctx.fillStyle = foodColor;
        ctx.beginPath();
        const foodRadius = CELL_SIZE / 2 - 2;
        ctx.arc(
            food.x * CELL_SIZE + CELL_SIZE / 2,
            food.y * CELL_SIZE + CELL_SIZE / 2,
            foodRadius,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Serpiente
        snake.forEach((segment, index) => {
            ctx.fillStyle = index === 0 ? snakeHead : snakeBody;
            const radius = index === 0 ? 5 : 3;
            const px = segment.x * CELL_SIZE + 1;
            const py = segment.y * CELL_SIZE + 1;
            const sz = CELL_SIZE - 2;

            ctx.beginPath();
            ctx.roundRect(px, py, sz, sz, radius);
            ctx.fill();

            // Ojos de la cabeza
            if (index === 0) {
                ctx.fillStyle = '#ffffff';
                const eyeRadius = 2;
                ctx.beginPath();
                ctx.arc(px + 6, py + 6, eyeRadius, 0, Math.PI * 2);
                ctx.arc(px + sz - 6, py + 6, eyeRadius, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    }, [snake, food, theme]);

    const handleDpad = (dir: 'up' | 'down' | 'left' | 'right') => {
        const current = nextDirRef.current;
        if (dir === 'up' && current.y === 0) nextDirRef.current = { x: 0, y: -1 };
        else if (dir === 'down' && current.y === 0) nextDirRef.current = { x: 0, y: 1 };
        else if (dir === 'left' && current.x === 0) nextDirRef.current = { x: -1, y: 0 };
        else if (dir === 'right' && current.x === 0) nextDirRef.current = { x: 1, y: 0 };
    };

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-6 text-center">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <span>🕹️ Zona Arcade</span>
                    <span>•</span>
                    <span>Sonido 8-bit en tiempo real</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Snake Clásico Retro
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Revive el clásico juego de la serpiente con controles de teclado o cruceta táctil para móviles.
                </p>
            </header>

            {/* Marcador Superior */}
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Puntos</span>
                    <p className="font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400">{score}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Récord</span>
                    <p className="font-mono text-2xl font-black text-amber-500">{highScore}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Longitud</span>
                    <p className="font-mono text-2xl font-black text-indigo-600 dark:text-indigo-400">{snake.length}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-center dark:border-slate-800 dark:bg-slate-900">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Velocidad</span>
                    <p className="font-mono text-xs font-bold mt-2 text-slate-700 dark:text-slate-300">
                        {speed === 150 ? 'Tranquilo' : speed === 110 ? 'Normal' : 'Rápido'}
                    </p>
                </div>
            </div>

            {/* Controles de Configuración y Tema */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                {/* Estilo Visual */}
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Aspecto:</span>
                    <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold dark:bg-slate-800">
                        <button
                            type="button"
                            onClick={() => setTheme('neon')}
                            className={`px-2.5 py-1 rounded ${theme === 'neon' ? 'bg-white shadow text-emerald-600 dark:bg-slate-900' : 'text-slate-500'}`}
                        >
                            Neón
                        </button>
                        <button
                            type="button"
                            onClick={() => setTheme('nokia')}
                            className={`px-2.5 py-1 rounded ${theme === 'nokia' ? 'bg-white shadow text-emerald-800 dark:bg-slate-900' : 'text-slate-500'}`}
                        >
                            Nokia 3310
                        </button>
                        <button
                            type="button"
                            onClick={() => setTheme('dark')}
                            className={`px-2.5 py-1 rounded ${theme === 'dark' ? 'bg-white shadow text-indigo-600 dark:bg-slate-900' : 'text-slate-500'}`}
                        >
                            Índigo
                        </button>
                    </div>
                </div>

                {/* Dificultad y Sonido */}
                <div className="flex items-center gap-3">
                    <select
                        value={speed}
                        onChange={(e) => setSpeed(parseInt(e.target.value, 10))}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="150">Lento (150 ms)</option>
                        <option value="110">Normal (110 ms)</option>
                        <option value="80">Rápido (80 ms)</option>
                    </select>

                    <button
                        type="button"
                        onClick={() => setSoundEnabled((prev) => !prev)}
                        className={`rounded-lg p-1.5 text-xs font-bold border transition-colors ${soundEnabled ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-300' : 'border-slate-200 text-slate-400'}`}
                        title={soundEnabled ? 'Sonido activado' : 'Sonido silenciado'}
                    >
                        {soundEnabled ? '🔊 Sonido' : '🔇 Mudo'}
                    </button>
                </div>
            </div>

            {/* Pantalla del Juego */}
            <div className="flex flex-col items-center justify-center">
                <div className="relative rounded-2xl border-4 border-slate-700 bg-black p-2 shadow-2xl">
                    <canvas
                        ref={canvasRef}
                        width={CANVAS_SIZE}
                        height={CANVAS_SIZE}
                        className="rounded-xl aspect-square max-w-full h-auto"
                    />

                    {/* Overlay de Game Over */}
                    {isGameOver && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-black/85 text-center text-white p-6 backdrop-blur-sm animate-fade-in">
                            <span className="text-4xl mb-2">💀</span>
                            <h2 className="text-2xl font-black text-rose-500 uppercase tracking-widest">
                                ¡Fin de Partida!
                            </h2>
                            <p className="mt-2 text-sm text-slate-300">
                                Puntuación final: <strong className="text-emerald-400 font-mono text-lg">{score} pts</strong>
                            </p>
                            <button
                                type="button"
                                onClick={resetGame}
                                className="mt-5 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg hover:bg-emerald-400 transition-colors"
                            >
                                Jugar Otra Vez (Espacio)
                            </button>
                        </div>
                    )}

                    {/* Overlay de Pausa */}
                    {isPaused && !isGameOver && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-black/70 text-center text-white p-6 backdrop-blur-sm">
                            <h2 className="text-xl font-bold uppercase tracking-widest text-amber-400">
                                ⏸ Pausa
                            </h2>
                            <p className="mt-2 text-xs text-slate-300">Pulsa Espacio para reanudar</p>
                        </div>
                    )}
                </div>

                {/* Cruceta Táctil (D-Pad para móviles y pantallas táctiles) */}
                <div className="mt-6 flex flex-col items-center gap-1 sm:hidden">
                    <button
                        type="button"
                        onClick={() => handleDpad('up')}
                        className="flex h-12 w-14 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 font-bold text-slate-800 active:bg-slate-300 shadow dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        aria-label="Arriba"
                    >
                        ▲
                    </button>
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => handleDpad('left')}
                            className="flex h-12 w-14 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 font-bold text-slate-800 active:bg-slate-300 shadow dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            aria-label="Izquierda"
                        >
                            ◀
                        </button>
                        <button
                            type="button"
                            onClick={resetGame}
                            className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white shadow"
                            aria-label="Reiniciar"
                        >
                            ↺
                        </button>
                        <button
                            type="button"
                            onClick={() => handleDpad('right')}
                            className="flex h-12 w-14 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 font-bold text-slate-800 active:bg-slate-300 shadow dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            aria-label="Derecha"
                        >
                            ▶
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => handleDpad('down')}
                        className="flex h-12 w-14 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 font-bold text-slate-800 active:bg-slate-300 shadow dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        aria-label="Abajo"
                    >
                        ▼
                    </button>
                </div>

                <p className="mt-4 text-center text-xs text-slate-400">
                    💡 En teclado: Usa las <strong>Flechas</strong> o <strong>W, A, S, D</strong> para moverte, y <strong>Espacio</strong> para pausar.
                </p>
            </div>
        </article>
    );
}

