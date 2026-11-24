'use client';

import { useState, useCallback } from 'react';

interface DropzoneProps {
    readonly onFileAccept: (file: File) => void;
    readonly acceptMimeTypes: readonly string[];
    readonly maxFileSizeMB: number;
    readonly isLoading?: boolean;
    readonly title?: string;
    readonly description?: string;
}

export function Dropzone({
    onFileAccept,
    acceptMimeTypes,
    maxFileSizeMB,
    isLoading = false,
    title = 'Sube tu archivo',
    description,
}: DropzoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const validateAndProcess = useCallback(
        (file: File) => {
            setError(null);
            const maxBytes = maxFileSizeMB * 1024 * 1024;

            if (file.size > maxBytes) {
                setError(`El archivo supera el límite de ${maxFileSizeMB}MB.`);
                return;
            }
            if (acceptMimeTypes.length > 0 && !acceptMimeTypes.includes(file.type)) {
                setError('Formato de archivo no soportado para esta herramienta.');
                return;
            }
            onFileAccept(file);
        },
        [maxFileSizeMB, acceptMimeTypes, onFileAccept]
    );

    const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent<HTMLLabelElement>) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(false);

            if (isLoading) return;

            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile) validateAndProcess(droppedFile);
        },
        [isLoading, validateAndProcess]
    );

    const handleChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const selectedFile = e.target.files?.[0];
            if (selectedFile) validateAndProcess(selectedFile);
        },
        [validateAndProcess]
    );

    return (
        <section aria-labelledby="dropzone-title" className="w-full">
            <label
                htmlFor="file-dropzone"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative flex flex-col items-center justify-center p-12 transition-all border-2 border-dashed rounded-2xl cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 ${isDragging
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
                        : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800'
                    } ${isLoading ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''}`}
            >
                <input
                    id="file-dropzone"
                    type="file"
                    className="sr-only" // Oculto visualmente pero accesible
                    accept={acceptMimeTypes.join(',')}
                    onChange={handleChange}
                    disabled={isLoading}
                    aria-disabled={isLoading}
                />

                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <figure aria-hidden="true" className="p-4 rounded-full bg-white dark:bg-slate-900 shadow-sm ring-1 ring-slate-900/5">
                        {isLoading ? (
                            <svg className="w-8 h-8 text-indigo-500 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                        ) : (
                            <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
                            </svg>
                        )}
                    </figure>

                    <header>
                        <h3 id="dropzone-title" className="text-lg font-semibold text-slate-900 dark:text-white">
                            {isLoading ? 'Procesando archivo...' : title}
                        </h3>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {description || `Haz clic o arrastra un archivo (Máximo ${maxFileSizeMB}MB)`}
                        </p>
                    </header>
                </div>
            </label>

            {error && (
                <p role="alert" className="mt-4 p-3 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50 flex items-start">
                    <svg aria-hidden="true" className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {error}
                </p>
            )}
        </section>
    );
}