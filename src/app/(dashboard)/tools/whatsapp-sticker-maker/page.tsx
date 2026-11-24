'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

const EMOJI_PRESETS = ['😂', '🔥', '💀', '🤡', '👀', '❤️', '🚀', '👏', '😱', '🗿'];

export default function WhatsAppStickerMakerPage() {
    // Estado de la imagen
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);

    // Configuración visual del sticker
    const [scale, setScale] = useState<number>(1);
    const [offsetX, setOffsetX] = useState<number>(0);
    const [offsetY, setOffsetY] = useState<number>(0);
    const [shape, setShape] = useState<'free' | 'circle' | 'rounded'>('rounded');
    const [hasOutline, setHasOutline] = useState<boolean>(true);
    const [outlineWidth, setOutlineWidth] = useState<number>(10);
    const [outlineColor, setOutlineColor] = useState<string>('#ffffff');
    const [topText, setTopText] = useState<string>('');
    const [bottomText, setBottomText] = useState<string>('');
    const [fontSize, setFontSize] = useState<number>(36);
    const [selectedEmoji, setSelectedEmoji] = useState<string>('');
    const [previewTheme, setPreviewTheme] = useState<'whatsapp-dark' | 'whatsapp-light' | 'transparent'>('whatsapp-light');

    // Estado del sticker exportado
    const [stickerBlob, setStickerBlob] = useState<Blob | null>(null);
    const [stickerUrl, setStickerUrl] = useState<string | null>(null);
    const [stickerSizeKB, setStickerSizeKB] = useState<number>(0);

    // Estado del audio
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [audioName, setAudioName] = useState<string>('');
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const [recordingTime, setRecordingTime] = useState<number>(0);

    // Estado de video-sticker con audio
    const [isVideoGenerating, setIsVideoGenerating] = useState<boolean>(false);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recordingTimerRef = useRef<NodeJS.Timeout>();

    useEffect(() => {
        return () => {
            if (stickerUrl) URL.revokeObjectURL(stickerUrl);
            if (audioUrl) URL.revokeObjectURL(audioUrl);
            if (videoUrl) URL.revokeObjectURL(videoUrl);
        };
    }, [stickerUrl, audioUrl, videoUrl]);

    // Carga de archivo de imagen
    const handleImageAccept = useCallback((file: File) => {
        setImageFile(file);
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            setImageElement(img);
            setScale(1);
            setOffsetX(0);
            setOffsetY(0);
            URL.revokeObjectURL(url);
        };
        img.src = url;
    }, []);

    // Dibujo en tiempo real del Canvas 512x512
    const renderCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Limpieza de lienzo transparente
        ctx.clearRect(0, 0, 512, 512);

        if (!imageElement) return;

        ctx.save();

        // 1. Recorte de forma (Shape Masking)
        if (shape === 'circle') {
            ctx.beginPath();
            ctx.arc(256, 256, 220, 0, Math.PI * 2);
            ctx.clip();
        } else if (shape === 'rounded') {
            const r = 40;
            const x = 36;
            const y = 36;
            const w = 440;
            const h = 440;
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + w - r, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + r);
            ctx.lineTo(x + w, y + h - r);
            ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            ctx.lineTo(x + r, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - r);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
            ctx.closePath();
            ctx.clip();
        }

        // 2. Renderizado de la imagen centrada con escala y traslación
        const imgW = imageElement.naturalWidth || imageElement.width;
        const imgH = imageElement.naturalHeight || imageElement.height;
        const aspect = imgW / imgH;

        let drawW = 440;
        let drawH = 440;

        if (aspect > 1) {
            drawH = 440 / aspect;
        } else {
            drawW = 440 * aspect;
        }

        drawW *= scale;
        drawH *= scale;

        const posX = 256 - drawW / 2 + offsetX;
        const posY = 256 - drawH / 2 + offsetY;

        // Borde blanco estilo Sticker (Contorno exterior)
        if (hasOutline && outlineWidth > 0) {
            ctx.save();
            ctx.shadowColor = outlineColor;
            ctx.shadowBlur = outlineWidth;
            for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
                const ox = Math.cos(angle) * (outlineWidth / 2);
                const oy = Math.sin(angle) * (outlineWidth / 2);
                ctx.drawImage(imageElement, posX + ox, posY + oy, drawW, drawH);
            }
            ctx.restore();
        }

        ctx.drawImage(imageElement, posX, posY, drawW, drawH);
        ctx.restore();

        // 3. Superposición de Emoji
        if (selectedEmoji) {
            ctx.save();
            ctx.font = '64px sans-serif';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            ctx.fillText(selectedEmoji, 480, 480);
            ctx.restore();
        }

        // 4. Texto estilo Meme (Superior e Inferior)
        ctx.save();
        ctx.font = `900 ${fontSize}px Impact, Montserrat, Arial Black, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, fontSize / 7);
        ctx.lineJoin = 'round';

        if (topText.trim()) {
            const upper = topText.toUpperCase();
            ctx.strokeText(upper, 256, 60);
            ctx.fillText(upper, 256, 60);
        }

        if (bottomText.trim()) {
            const lower = bottomText.toUpperCase();
            ctx.strokeText(lower, 256, 480);
            ctx.fillText(lower, 256, 480);
        }

        ctx.restore();

        // 5. Exportación reactiva a Blob WebP 512x512
        canvas.toBlob(
            (blob) => {
                if (blob) {
                    if (stickerUrl) URL.revokeObjectURL(stickerUrl);
                    setStickerBlob(blob);
                    setStickerUrl(URL.createObjectURL(blob));
                    setStickerSizeKB(parseFloat((blob.size / 1024).toFixed(1)));
                }
            },
            'image/webp',
            0.85
        );
    }, [
        imageElement,
        scale,
        offsetX,
        offsetY,
        shape,
        hasOutline,
        outlineWidth,
        outlineColor,
        topText,
        bottomText,
        fontSize,
        selectedEmoji,
        stickerUrl,
    ]);

    useEffect(() => {
        renderCanvas();
    }, [renderCanvas]);

    // Manejo de carga de audio
    const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioBlob(file);
        setAudioUrl(URL.createObjectURL(file));
        setAudioName(file.name);
    };

    // Grabación de audio con el micrófono
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioChunksRef.current = [];
            const recorder = new MediaRecorder(stream);

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) audioChunksRef.current.push(event.data);
            };

            recorder.onstop = () => {
                stream.getTracks().forEach((track) => track.stop());
                const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                if (audioUrl) URL.revokeObjectURL(audioUrl);
                setAudioBlob(blob);
                setAudioUrl(URL.createObjectURL(blob));
                setAudioName('audio-grabado.webm');
            };

            recorder.start();
            mediaRecorderRef.current = recorder;
            setIsRecording(true);
            setRecordingTime(0);

            recordingTimerRef.current = setInterval(() => {
                setRecordingTime((prev) => {
                    if (prev >= 6) {
                        stopRecording();
                        return 6;
                    }
                    return prev + 1;
                });
            }, 1000);
        } catch (err) {
            console.error('Error accediendo al micrófono:', err);
            alert('No se pudo acceder al micrófono para grabar.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            clearInterval(recordingTimerRef.current);
        }
    };

    // Generación de Video-Sticker (MP4/WebM en bucle con pista de audio)
    const generateVideoSticker = async () => {
        const canvas = canvasRef.current;
        if (!canvas || !audioUrl) return;

        setIsVideoGenerating(true);
        if (videoUrl) URL.revokeObjectURL(videoUrl);

        try {
            // Reproductor de audio para sintetizar la pista
            const audioElement = new Audio(audioUrl);
            await audioElement.play();

            const canvasStream = canvas.captureStream(30);

            // AudioContext para capturar la pista de audio en el stream de video
            const audioCtx = new AudioContext();
            const source = audioCtx.createMediaElementSource(audioElement);
            const destination = audioCtx.createMediaStreamDestination();
            source.connect(destination);
            source.connect(audioCtx.destination);

            const combinedStream = new MediaStream([
                ...canvasStream.getVideoTracks(),
                ...destination.stream.getAudioTracks(),
            ]);

            const chunks: Blob[] = [];
            const recorder = new MediaRecorder(combinedStream, { mimeType: 'video/webm' });

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                setVideoUrl(URL.createObjectURL(blob));
                setIsVideoGenerating(false);
                audioElement.pause();
                audioCtx.close();
            };

            recorder.start();

            // Detener grabación a los 4 segundos o cuando termine el audio
            const recordDuration = Math.min(4500, (audioElement.duration || 4) * 1000);
            setTimeout(() => {
                if (recorder.state === 'recording') {
                    recorder.stop();
                }
            }, recordDuration);
        } catch (err) {
            console.error('Error generando video sticker:', err);
            setIsVideoGenerating(false);
        }
    };

    return (
        <article className="mx-auto max-w-6xl p-6">
            <header className="mb-8 text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <span>✨ Formato Oficial WhatsApp 512×512</span>
                    <span>•</span>
                    <span>100% en tu Navegador</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Creador de Stickers para WhatsApp
                </h1>
                <p className="mt-2 text-slate-600 dark:text-slate-400">
                    Crea stickers WebP con borde blanco, texto meme y audio opcional. Sin anuncios, sin marcas de agua y sin servidores.
                </p>
            </header>

            {!imageElement ? (
                <section aria-label="Carga de imagen para sticker" className="mb-8">
                    <Dropzone
                        onFileAccept={handleImageAccept}
                        acceptMimeTypes={['image/png', 'image/jpeg', 'image/webp']}
                        maxFileSizeMB={25}
                        title="Selecciona la foto o dibujo para tu sticker"
                        description="Soporta PNG, JPEG y WebP (hasta 25 MB)"
                    />
                </section>
            ) : (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    {/* Panel de Configuración y Edición (Izquierda) */}
                    <div className="space-y-6 lg:col-span-7">
                        {/* 1. Ajuste de Recorte y Escala */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                                1. Encuadre y Forma
                            </span>
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                {[
                                    { id: 'rounded', label: 'Borde Suave' },
                                    { id: 'circle', label: 'Círculo' },
                                    { id: 'free', label: 'Libre' },
                                ].map((s) => (
                                    <button
                                        key={s.id}
                                        type="button"
                                        onClick={() => setShape(s.id as typeof shape)}
                                        className={`rounded-lg py-2 text-xs font-semibold transition-all ${shape === s.id
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                            }`}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="scale-slider" className="text-xs text-slate-500 block mb-1">
                                        Zoom / Tamaño ({Math.round(scale * 100)}%)
                                    </label>
                                    <input
                                        id="scale-slider"
                                        type="range"
                                        min="0.5"
                                        max="1.8"
                                        step="0.05"
                                        value={scale}
                                        onChange={(e) => setScale(parseFloat(e.target.value))}
                                        className="w-full accent-indigo-600"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="outline-slider" className="text-xs text-slate-500 block mb-1">
                                        Borde Blanco de Sticker ({outlineWidth} px)
                                    </label>
                                    <input
                                        id="outline-slider"
                                        type="range"
                                        min="0"
                                        max="20"
                                        step="2"
                                        value={hasOutline ? outlineWidth : 0}
                                        onChange={(e) => {
                                            const v = parseInt(e.target.value, 10);
                                            setOutlineWidth(v);
                                            setHasOutline(v > 0);
                                        }}
                                        className="w-full accent-indigo-600"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 2. Textos Meme */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                                2. Texto Estilo Meme
                            </span>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mb-3">
                                <div>
                                    <label htmlFor="top-text" className="text-xs text-slate-500 block mb-1">Texto Superior</label>
                                    <input
                                        id="top-text"
                                        type="text"
                                        value={topText}
                                        onChange={(e) => setTopText(e.target.value)}
                                        placeholder="Ej: CUANDO POR FIN..."
                                        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-xs font-bold text-slate-900 uppercase dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="bottom-text" className="text-xs text-slate-500 block mb-1">Texto Inferior</label>
                                    <input
                                        id="bottom-text"
                                        type="text"
                                        value={bottomText}
                                        onChange={(e) => setBottomText(e.target.value)}
                                        placeholder="Ej: COMPILA A LA PRIMERA"
                                        className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 text-xs font-bold text-slate-900 uppercase dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <label htmlFor="font-size" className="text-xs text-slate-500 whitespace-nowrap">
                                    Tamaño de Letra ({fontSize} px):
                                </label>
                                <input
                                    id="font-size"
                                    type="range"
                                    min="20"
                                    max="54"
                                    value={fontSize}
                                    onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                                    className="w-full accent-indigo-600"
                                />
                            </div>

                            {/* Emojis rápidos */}
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                                <span className="text-xs text-slate-500">Emoji decorativo:</span>
                                <div className="flex flex-wrap gap-1">
                                    {EMOJI_PRESETS.map((emoji) => (
                                        <button
                                            key={emoji}
                                            type="button"
                                            onClick={() => setSelectedEmoji(selectedEmoji === emoji ? '' : emoji)}
                                            className={`rounded-md p-1 text-sm transition-all ${selectedEmoji === emoji ? 'bg-indigo-100 dark:bg-indigo-950 scale-125' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* 3. Módulo de Audio Opcional (Sticker con Sonido) */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                                3. Pista de Sonido (Opcional para Sticker con Audio)
                            </span>

                            <div className="flex flex-wrap items-center gap-3 mb-3">
                                <label className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    📁 Subir Audio (MP3/WAV)
                                    <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
                                </label>

                                <button
                                    type="button"
                                    onClick={isRecording ? stopRecording : startRecording}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors ${isRecording ? 'bg-red-600 hover:bg-red-700 animate-pulse' : 'bg-slate-800 hover:bg-slate-900 dark:bg-slate-700'}`}
                                >
                                    {isRecording ? `⏹ Detener (${recordingTime}s / máx 6s)` : '🎙️ Grabar con Micrófono'}
                                </button>
                            </div>

                            {audioUrl && (
                                <div className="mt-3 flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="text-base">🎵</span>
                                        <span className="truncate text-xs font-medium text-indigo-900 dark:text-indigo-300">
                                            {audioName}
                                        </span>
                                    </div>
                                    <audio src={audioUrl} controls className="h-8 w-44" />
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => { setImageFile(null); setImageElement(null); }}
                            className="text-xs text-red-500 hover:underline"
                        >
                            ← Cambiar imagen principal
                        </button>
                    </div>

                    {/* Previsualización del Sticker y Descargas (Derecha) */}
                    <div className="space-y-6 lg:col-span-5">
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            {/* Selector de fondo del simulador */}
                            <div className="mb-4 flex items-center justify-between w-full">
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                    Simulador de Chat WhatsApp
                                </span>
                                <div className="flex rounded-md bg-slate-100 p-0.5 text-[10px] dark:bg-slate-800 font-semibold">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewTheme('whatsapp-light')}
                                        className={`px-2 py-0.5 rounded ${previewTheme === 'whatsapp-light' ? 'bg-white shadow dark:bg-slate-700 text-emerald-700 dark:text-emerald-300' : 'text-slate-500'}`}
                                    >
                                        Claro
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewTheme('whatsapp-dark')}
                                        className={`px-2 py-0.5 rounded ${previewTheme === 'whatsapp-dark' ? 'bg-white shadow dark:bg-slate-700 text-emerald-700 dark:text-emerald-300' : 'text-slate-500'}`}
                                    >
                                        Oscuro
                                    </button>
                                </div>
                            </div>

                            {/* Canvas Real (Oculto para el renderizado nativo 512x512) */}
                            <canvas ref={canvasRef} width={512} height={512} className="hidden" />

                            {/* Contenedor del Simulador de WhatsApp */}
                            <div
                                className={`relative flex items-center justify-center w-full max-w-[320px] aspect-square rounded-2xl p-4 transition-colors ${previewTheme === 'whatsapp-light'
                                    ? 'bg-[#efeae2] border border-[#d1d7db]'
                                    : previewTheme === 'whatsapp-dark'
                                        ? 'bg-[#0b141a] border border-[#222e35]'
                                        : 'bg-transparent border border-dashed border-slate-300 dark:border-slate-700'
                                    }`}
                            >
                                {stickerUrl && (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                        src={stickerUrl}
                                        alt="Sticker generado"
                                        className="h-full w-full object-contain drop-shadow-md select-none pointer-events-none"
                                    />
                                )}
                            </div>

                            <div className="mt-3 text-center">
                                <span className={`text-xs font-mono font-bold ${stickerSizeKB > 100 ? 'text-amber-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                    {stickerSizeKB} KB / 512 × 512 px WebP
                                </span>
                                {stickerSizeKB <= 100 && (
                                    <span className="block text-[10px] text-emerald-600 dark:text-emerald-400">
                                        ✓ Cumple con el peso oficial de WhatsApp (&lt;100 KB)
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Botones de Descarga */}
                        <div className="space-y-3">
                            {/* Descarga Sticker Oficial WebP */}
                            {stickerUrl && (
                                <a
                                    href={stickerUrl}
                                    download="sticker-krynotools.webp"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors text-center"
                                >
                                    <span>Descargar Sticker (.webp)</span>
                                </a>
                            )}

                            {/* Descarga Audio Emparejado (Si existe) */}
                            {audioUrl && (
                                <a
                                    href={audioUrl}
                                    download={audioName || 'audio-sticker.webm'}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-3 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300 text-center"
                                >
                                    <span>Descargar Audio del Sticker</span>
                                </a>
                            )}

                            {/* Generar Video-Sticker en Bucle */}
                            {audioUrl && (
                                <button
                                    type="button"
                                    onClick={generateVideoSticker}
                                    disabled={isVideoGenerating}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 disabled:opacity-50"
                                >
                                    <span>
                                        {isVideoGenerating ? 'Generando video en bucle...' : '🎬 Exportar Video-Sticker con Sonido (.webm)'}
                                    </span>
                                </button>
                            )}

                            {videoUrl && (
                                <a
                                    href={videoUrl}
                                    download="video-sticker-con-audio.webm"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors dark:bg-slate-800 dark:hover:bg-slate-700"
                                >
                                    Descargar Video Listo (.webm)
                                </a>
                            )}

                            {/* Instrucción práctica para WhatsApp Web */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                                <p className="font-bold text-slate-800 dark:text-slate-200 mb-1">
                                    💡 Cómo usarlo en WhatsApp Web:
                                </p>
                                <p>
                                    1. Descarga el archivo <strong>.webp</strong>.<br />
                                    2. Arrástralo directamente a cualquier conversación en WhatsApp Web.<br />
                                    3. Se enviará instantáneamente como sticker. ¡Hazle clic derecho y selecciona <em>&quot;Añadir a favoritos&quot;</em>!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </article>
    );
}

