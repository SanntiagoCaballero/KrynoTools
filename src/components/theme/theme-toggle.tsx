'use client';

import { useTheme } from './theme-provider';
import { useEffect, useState } from 'react';

interface ThemeToggleProps {
    readonly showLabels?: boolean;
    readonly responsiveLabels?: boolean;
    readonly className?: string;
}

export function ThemeToggle({ showLabels = false, responsiveLabels = false, className = '' }: ThemeToggleProps) {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div className={`grid grid-cols-3 gap-1 w-auto flex-shrink-0 overflow-hidden rounded-xl bg-slate-100 p-1 dark:bg-slate-800 ${className}`}>
                <div className="h-7 w-7 rounded-lg" />
                <div className="h-7 w-7 rounded-lg" />
                <div className="h-7 w-7 rounded-lg" />
            </div>
        );
    }

    const labelClass = `whitespace-nowrap text-[11px] font-medium ${responsiveLabels ? 'hidden sm:inline' : ''}`;

    return (
        <div
            role="group"
            aria-label="Selector de tema"
            className={`grid grid-cols-3 gap-1 w-auto flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100/90 p-1 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90 ${className}`}
        >
            <button
                type="button"
                onClick={() => setTheme('light')}
                title="Tema Claro"
                aria-pressed={theme === 'light'}
                className={`min-w-0 flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2.5 text-xs font-semibold whitespace-nowrap transition-all ${theme === 'light'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
            >
                <span aria-hidden="true" className="text-sm flex-shrink-0">☀️</span>
                {showLabels && <span className={labelClass}>Claro</span>}
            </button>

            <button
                type="button"
                onClick={() => setTheme('system')}
                title="Según el Sistema"
                aria-pressed={theme === 'system'}
                className={`min-w-0 flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2.5 text-xs font-semibold whitespace-nowrap transition-all ${theme === 'system'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
            >
                <span aria-hidden="true" className="text-sm flex-shrink-0">💻</span>
                {showLabels && <span className={labelClass}>Auto</span>}
            </button>

            <button
                type="button"
                onClick={() => setTheme('dark')}
                title="Tema Oscuro"
                aria-pressed={theme === 'dark'}
                className={`min-w-0 flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2.5 text-xs font-semibold whitespace-nowrap transition-all ${theme === 'dark'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
            >
                <span aria-hidden="true" className="text-sm flex-shrink-0">🌙</span>
                {showLabels && <span className={labelClass}>Oscuro</span>}
            </button>
        </div>
    );
}
