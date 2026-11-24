'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

interface TesseractWorker {
    recognize: (image: string | HTMLCanvasElement, options?: { rotateAuto?: boolean }) => Promise<{
        data: { text: string };
    }>;
    terminate: () => Promise<void>;
}

interface TesseractGlobal {
    createWorker: (
        lang: string,
        oem: number,
        options?: {
            logger?: (arg: { status: string; progress: number }) => void;
        }
    ) => Promise<TesseractWorker>;
}

export default function OcrExtractorPage() {
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [language, setLanguage] = useState<string>('spa');
    const [preprocess, setPreprocess] = useState<'none' | 'contrast' | 'invert'>('contrast');
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [progressStatus, setProgressStatus] = useState<string>('');
    const [progressPct, setProgressPct] = useState<number>(0);
    const [extractedText, setExtractedText] = useState<string>('');
    const [copied, setCopied] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const handleFileAccept = useCallback((acceptedFile: File) => {
        setError(null);
        setExtractedText('');
        setProgressPct(0);
        setProgressStatus('');
        setFile(acceptedFile);
        setPreviewUrl(URL.createObjectURL(acceptedFile));
    }, []);

    // Carga asíncrona del motor Tesseract.js desde CDN en el cliente para no sobrecargar el bundle
    const loadTesseractEngine = async (): Promise<TesseractGlobal> => {
        const win = window as unknown as { Tesseract?: TesseractGlobal };
        if (win.Tesseract) return win.Tesseract;

        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
            script.async = true;
            script.onload = () => {
                if (win.Tesseract) resolve(win.Tesseract);
                else reject(new Error('Fallo al inicializar Tesseract.js.'));
            };
            script.onerror = () => reject(new Error('No se pudo descargar el motor OCR. Revisa tu conexión.'));
            document.head.appendChild(script);
        });
    };

    // Preprocesamiento en Canvas para mejorar la tasa de acierto del motor OCR
    const prepareCanvasImage = async (imgFile: File): Promise<HTMLCanvasElement> => {
        const img = new Image();
        const url = URL.createObjectURL(imgFile);
        img.src = url;

        await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject(new Error('No se pudo cargar la imagen para preprocesado.'));
        });

        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            URL.revokeObjectURL(url);
            throw new Error('No se pudo obtener el contexto 2D de Canvas.');
        }

        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);

        if (preprocess !== 'none') {
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const d = imgData.data;

            for (let i = 0; i < d.length; i += 4) {
                // Conversión a escala de grises ponderada
                const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

                if (preprocess === 'contrast') {
                    // Binarización simple por umbral para texto nítido
                    const val = gray > 140 ? 255 : 0;
                    d[i] = val;
                    d[i + 1] = val;
                    d[i + 2] = val;
                } else if (preprocess === 'invert') {
                    // Inversión para texto blanco sobre fondos oscuros
                    const val = 255 - gray;
                    d[i] = val;
                    d[i + 1] = val;
                    d[i + 2] = val;
                }
            }
            ctx.putImageData(imgData, 0, 0);
        }

        return canvas;
    };

    const runOcr = async () => {
        if (!file) return;
        setIsProcessing(true);
        setError(null);
        setProgressPct(5);
        setProgressStatus('Iniciando motor OCR en memoria...');

        let worker: TesseractWorker | null = null;

        try {
            const Tesseract = await loadTesseractEngine();
            setProgressStatus('Configurando trabajador WebAssembly...');
            setProgressPct(15);

            worker = await Tesseract.createWorker(language, 1, {
                logger: (m) => {
                    if (m.status === 'recognizing text') {
                        setProgressStatus('Reconociendo caracteres en la imagen...');
                        setProgressPct(Math.round(20 + m.progress * 75));
                    } else if (m.status === 'loading tesseract core') {
                        setProgressStatus('Cargando núcleo WebAssembly...');
                        setProgressPct(20);
                    }
                },
            });

            const processedCanvas = await prepareCanvasImage(file);
            const { data } = await worker.recognize(processedCanvas);

            const resultText = data.text.trim();
            if (!resultText) {
                setError('No se detectó ningún texto legible en la imagen. Prueba cambiando el filtro de contraste.');
            } else {
                setExtractedText(resultText);
                setProgressPct(100);
                setProgressStatus('¡Reconocimiento completado!');
            }
        } catch (err) {
            console.error('Error durante OCR:', err);
            setError(err instanceof Error ? err.message : 'Error inesperado durante la extracción de texto.');
        } finally {
            if (worker) {
                await worker.terminate();
            }
            setIsProcessing(false);
        }
    };

    const handleCopy = async () => {
        if (!extractedText) return;
        await navigator.clipboard.writeText(extractedText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadTxt = () => {
        if (!extractedText) return;
        const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `texto-extraido-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const cleanExtraLineBreaks = () => {
        if (!extractedText) return;
        const cleaned = extractedText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .join(' ');
        setExtractedText(cleaned);
    };

    return (
        <article className="mx-auto max-w-4xl p-6">
            <header className="mb-8 text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
                    <span>⚡ WebAssembly en Cliente</span>
                    <span>•</span>
                    <span>Tu imagen no se sube a ningún servidor</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Extractor de Texto OCR
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Convierte capturas, recibos, fotos de documentos y contratos en texto editable de forma privada en tu navegador.
                </p>
            </header>

            {!file ? (
                <section aria-label="Zona de carga de imagen para OCR" className="mb-8">
                    <Dropzone
                        onFileAccept={handleFileAccept}
                        acceptMimeTypes={['image/png', 'image/jpeg', 'image/webp', 'image/bmp']}
                        maxFileSizeMB={20}
                        title="Arrastra tu foto o documento para extraer texto"
                        description="Soporta PNG, JPEG, WebP y BMP (hasta 20 MB)"
                    />
                </section>
            ) : (
                <div className="space-y-6">
                    {/* Ficha de Imagen y Controles */}
                    <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900">
                        {/* Vista previa miniatura */}
                        <div className="flex flex-col items-center justify-center">
                            {previewUrl && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    src={previewUrl}
                                    alt="Vista previa"
                                    className="max-h-36 max-w-full rounded-xl object-contain shadow-sm ring-1 ring-slate-200 dark:ring-slate-800"
                                />
                            )}
                            <button
                                type="button"
                                onClick={() => { setFile(null); setPreviewUrl(null); setExtractedText(''); }}
                                className="mt-3 text-xs text-red-500 hover:underline"
                            >
                                Cambiar imagen
                            </button>
                        </div>

                        {/* Opciones de OCR */}
                        <div className="sm:col-span-2 space-y-4">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="lang-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                        Idioma del Texto:
                                    </label>
                                    <select
                                        id="lang-select"
                                        value={language}
                                        onChange={(e) => setLanguage(e.target.value)}
                                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="spa">Español (spa)</option>
                                        <option value="eng">Inglés (eng)</option>
                                        <option value="fra">Francés (fra)</option>
                                        <option value="por">Portugués (por)</option>
                                        <option value="deu">Alemán (deu)</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="preprocess-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                        Filtro de Contraste:
                                    </label>
                                    <select
                                        id="preprocess-select"
                                        value={preprocess}
                                        onChange={(e) => setPreprocess(e.target.value as typeof preprocess)}
                                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="contrast">Alto contraste (Recomendado)</option>
                                        <option value="none">Sin filtro (Original)</option>
                                        <option value="invert">Invertir (Texto blanco en fondo negro)</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={runOcr}
                                disabled={isProcessing}
                                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
                            >
                                {isProcessing ? 'Procesando texto...' : 'Extraer Texto de la Imagen'}
                            </button>
                        </div>
                    </div>

                    {/* Barra de Progreso */}
                    {isProcessing && (
                        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
                            <div className="mb-2 flex items-center justify-between text-xs font-bold text-indigo-900 dark:text-indigo-300">
                                <span>{progressStatus || 'Procesando...'}</span>
                                <span className="font-mono">{progressPct}%</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-200 dark:bg-indigo-900">
                                <div
                                    className="h-full bg-indigo-600 transition-all duration-300"
                                    style={{ width: `${progressPct}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {error && (
                        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                            {error}
                        </p>
                    )}

                    {/* Resultado del Texto Extraído */}
                    {extractedText && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                    Texto Reconocido ({extractedText.split(/\s+/).filter(Boolean).length} palabras)
                                </span>
                                <div className="flex flex-wrap items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={cleanExtraLineBreaks}
                                        className="text-xs font-semibold text-slate-600 hover:underline dark:text-slate-400"
                                    >
                                        Unir líneas
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleDownloadTxt}
                                        className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        Descargar .txt
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCopy}
                                        className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        {copied ? '✓ ¡Copiado!' : 'Copiar texto'}
                                    </button>
                                </div>
                            </div>

                            <textarea
                                value={extractedText}
                                onChange={(e) => setExtractedText(e.target.value)}
                                className="h-72 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-900 shadow-inner focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            />
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

