'use client';

import { useTheme } from './theme-provider';
import { useEffect, useState } from 'react';

interface ThemeToggleProps {
    readonly showLabels?: boolean;
    readonly className?: string;
}

export function ThemeToggle({ showLabels = false, className = '' }: ThemeToggleProps) {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div className={`inline-flex h-9 items-center rounded-xl bg-slate-100 p-1 dark:bg-slate-800 ${className}`}>
                <div className="h-7 w-7 rounded-lg" />
            </div>
        );
    }

    return (
        <div
            role="group"
            aria-label="Selector de tema"
            className={`inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/80 ${className}`}
        >
            <button
                type="button"
                onClick={() => setTheme('light')}
                title="Tema Claro"
                aria-pressed={theme === 'light'}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${theme === 'light'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
            >
                <span aria-hidden="true">☀️</span>
                {showLabels && <span>Claro</span>}
            </button>

            <button
                type="button"
                onClick={() => setTheme('system')}
                title="Según el Sistema"
                aria-pressed={theme === 'system'}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${theme === 'system'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
            >
                <span aria-hidden="true">💻</span>
                {showLabels && <span>Sistema</span>}
            </button>

            <button
                type="button"
                onClick={() => setTheme('dark')}
                title="Tema Oscuro"
                aria-pressed={theme === 'dark'}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${theme === 'dark'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
            >
                <span aria-hidden="true">🌙</span>
                {showLabels && <span>Oscuro</span>}
            </button>
        </div>
    );
}

