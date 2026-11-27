'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Dropzone } from '@/components/ui/dropzone';

const EMOJI_PRESETS = ['😂', '🔥', '💀', '🤡', '👀', '❤️', '🚀', '👏', '😱', '🗿'];

function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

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

    // Estado del audio y recortador interactivo (máx 10s oficial de WhatsApp)
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [audioName, setAudioName] = useState<string>('');
    const [audioDuration, setAudioDuration] = useState<number>(0);
    const [audioStartTime, setAudioStartTime] = useState<number>(0);
    const [audioClipDuration, setAudioClipDuration] = useState<number>(5);
    const [isPlayingClip, setIsPlayingClip] = useState<boolean>(false);
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const [recordingTime, setRecordingTime] = useState<number>(0);

    // Estado de video-sticker con audio
    const [isVideoGenerating, setIsVideoGenerating] = useState<boolean>(false);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);

    // Pestaña de ayuda interactiva para WhatsApp
    const [helpTab, setHelpTab] = useState<'mobile' | 'web' | 'sound'>('mobile');

    // Estado para interacción táctil y de arrastre directo sobre el lienzo
    const [isDraggingCanvas, setIsDraggingCanvas] = useState<boolean>(false);
    const dragStartRef = useRef<{ x: number; y: number; initialOffsetX: number; initialOffsetY: number }>({
        x: 0,
        y: 0,
        initialOffsetX: 0,
        initialOffsetY: 0,
    });

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const recordingTimerRef = useRef<NodeJS.Timeout>();
    const clipTimeoutRef = useRef<NodeJS.Timeout>();
    const previewAudioRef = useRef<HTMLAudioElement | null>(null);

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

    // Manejo de arrastre directo sobre el lienzo para encuadrar la imagen
    const handleDragStart = (clientX: number, clientY: number) => {
        if (!imageElement) return;
        setIsDraggingCanvas(true);
        dragStartRef.current = {
            x: clientX,
            y: clientY,
            initialOffsetX: offsetX,
            initialOffsetY: offsetY,
        };
    };

    const handleDragMove = (clientX: number, clientY: number) => {
        if (!isDraggingCanvas) return;
        const deltaX = clientX - dragStartRef.current.x;
        const deltaY = clientY - dragStartRef.current.y;
        const factor = 512 / 320;
        const newX = Math.round(dragStartRef.current.initialOffsetX + deltaX * factor);
        const newY = Math.round(dragStartRef.current.initialOffsetY + deltaY * factor);
        setOffsetX(Math.max(-200, Math.min(200, newX)));
        setOffsetY(Math.max(-200, Math.min(200, newY)));
    };

    const handleDragEnd = () => {
        setIsDraggingCanvas(false);
    };

    // Zoom interactivo con la rueda del ratón
    const handleWheelZoom = (e: React.WheelEvent) => {
        if (!imageElement) return;
        const delta = e.deltaY < 0 ? 0.05 : -0.05;
        setScale((prev) => Math.max(0.5, Math.min(2.0, parseFloat((prev + delta).toFixed(2)))));
    };

    // Manejo de carga de audio con detección de duración para recortador
    const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(file);
        setAudioBlob(file);
        setAudioUrl(url);
        setAudioName(file.name);
        setAudioStartTime(0);

        // Detección automática de la duración total (soporta desde 0.5s hasta canciones largas)
        const tempAudio = new Audio(url);
        tempAudio.onloadedmetadata = () => {
            const rawDur = tempAudio.duration || 1;
            const dur = Math.max(1, Math.ceil(rawDur));
            setAudioDuration(dur);
            if (dur < 5) {
                setAudioClipDuration(dur);
            } else {
                setAudioClipDuration(5);
            }
        };
    };

    // Preescucha del fragmento recortado
    const togglePlayClip = useCallback(() => {
        if (!audioUrl) return;

        if (isPlayingClip) {
            if (previewAudioRef.current) {
                previewAudioRef.current.pause();
            }
            if (clipTimeoutRef.current) clearTimeout(clipTimeoutRef.current);
            setIsPlayingClip(false);
            return;
        }

        const audio = new Audio(audioUrl);
        previewAudioRef.current = audio;
        audio.currentTime = audioStartTime;
        audio.play().catch(() => {});
        setIsPlayingClip(true);

        if (clipTimeoutRef.current) clearTimeout(clipTimeoutRef.current);
        clipTimeoutRef.current = setTimeout(() => {
            audio.pause();
            setIsPlayingClip(false);
        }, audioClipDuration * 1000);

        audio.onended = () => {
            setIsPlayingClip(false);
        };
    }, [audioUrl, isPlayingClip, audioStartTime, audioClipDuration]);

    // Grabación de audio con el micrófono (límite oficial WhatsApp 10s)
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
                const url = URL.createObjectURL(blob);
                setAudioBlob(blob);
                setAudioUrl(url);
                setAudioName('audio-grabado.webm');
                setAudioDuration(recordingTime);
                setAudioStartTime(0);
                setAudioClipDuration(Math.min(recordingTime, 10));
            };

            recorder.start();
            mediaRecorderRef.current = recorder;
            setIsRecording(true);
            setRecordingTime(0);

            recordingTimerRef.current = setInterval(() => {
                setRecordingTime((prev) => {
                    if (prev >= 10) {
                        stopRecording();
                        return 10;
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

    // Generación de Video-Sticker en bucle con la pista de audio recortada
    const generateVideoSticker = async () => {
        const canvas = canvasRef.current;
        if (!canvas || !audioUrl) return;

        setIsVideoGenerating(true);
        if (videoUrl) URL.revokeObjectURL(videoUrl);

        try {
            const audioElement = new Audio(audioUrl);
            audioElement.currentTime = audioStartTime; // Inicia exactamente en el segundo configurado
            await audioElement.play();

            const canvasStream = canvas.captureStream(30);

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

            // Grabar la duración del recorte (mínimo 1.5s para loop fluido de video y máximo 10s según WhatsApp)
            const recordDuration = Math.max(1500, Math.min(audioClipDuration * 1000, 10000));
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

    // Compartir directamente por la hoja de compartir nativa en móviles
    const shareToWhatsApp = async () => {
        if (!stickerBlob) return;
        try {
            const file = new File([stickerBlob], 'sticker-krynotools.webp', { type: 'image/webp' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'Sticker KrynoTools',
                    text: 'Sticker creado con KrynoTools',
                });
            } else {
                alert('Tu navegador no admite compartir archivos directamente. Usa el botón "Descargar Sticker" y sigue los pasos de la guía.');
            }
        } catch {
            // Cancelado por el usuario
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
                        {/* 1. Ajuste de Recorte, Encuadre y Escala */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between mb-3">
                                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                    1. Encuadre, Recorte y Forma
                                </span>
                                <button
                                    type="button"
                                    onClick={() => { setScale(1); setOffsetX(0); setOffsetY(0); }}
                                    className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                                >
                                    Restablecer posición
                                </button>
                            </div>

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
                                        Zoom / Escala ({Math.round(scale * 100)}%)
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
                                        Borde Blanco Sticker ({outlineWidth} px)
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

                            {/* Desplazamiento X e Y para encuadrar caras o detalles */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                                <div>
                                    <label htmlFor="offset-x-slider" className="text-xs text-slate-500 block mb-1">
                                        Mover Horizontal (X: {offsetX}px)
                                    </label>
                                    <input
                                        id="offset-x-slider"
                                        type="range"
                                        min="-180"
                                        max="180"
                                        step="5"
                                        value={offsetX}
                                        onChange={(e) => setOffsetX(parseInt(e.target.value, 10))}
                                        className="w-full accent-indigo-600"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="offset-y-slider" className="text-xs text-slate-500 block mb-1">
                                        Mover Vertical (Y: {offsetY}px)
                                    </label>
                                    <input
                                        id="offset-y-slider"
                                        type="range"
                                        min="-180"
                                        max="180"
                                        step="5"
                                        value={offsetY}
                                        onChange={(e) => setOffsetY(parseInt(e.target.value, 10))}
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

                        {/* 3. Módulo de Audio y Recortador Inteligente (Sound Stickers de hasta 10s) */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                    3. Pista de Sonido (Sound Sticker)
                                </span>
                                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                    Límite oficial: 10s
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <label className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 shadow-2xs">
                                    📁 Subir Canción o Audio (MP3/WAV/M4A)
                                    <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
                                </label>

                                <button
                                    type="button"
                                    onClick={isRecording ? stopRecording : startRecording}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold text-white shadow-2xs transition-colors ${isRecording ? 'bg-red-600 hover:bg-red-700 animate-pulse' : 'bg-slate-800 hover:bg-slate-900 dark:bg-slate-700'}`}
                                >
                                    {isRecording ? `⏹ Detener (${recordingTime}s / máx 10s)` : '🎙️ Grabar con Micrófono'}
                                </button>
                            </div>

                            {/* Panel Recortador de Audio si hay pista cargada */}
                            {audioUrl && (
                                <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/30 space-y-3">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-200/50 dark:border-indigo-800/50 pb-2.5">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className="text-base">🎵</span>
                                            <span className="truncate text-xs font-bold text-indigo-950 dark:text-indigo-200">
                                                {audioName}
                                            </span>
                                        </div>
                                        {audioDuration > 0 && (
                                            <span className="text-[11px] font-mono text-indigo-700 dark:text-indigo-300 font-semibold whitespace-nowrap">
                                                Duración total: {formatTime(audioDuration)}
                                            </span>
                                        )}
                                    </div>

                                    {/* Explicación de límite oficial */}
                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                                        WhatsApp permite stickers con audio de hasta <strong>10 segundos</strong>. Si subiste una canción completa, usa el slider para elegir exactamente qué parte reproducir (ejemplo: el coro o un remate).
                                    </p>

                                    {/* Controles de Selección de Fragmento */}
                                    {audioDuration > 0 && (
                                        <div className="space-y-3 pt-1">
                                            <div>
                                                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                                                    <span>Inicio del recorte: <strong className="font-mono text-indigo-600 dark:text-indigo-400">{formatTime(audioStartTime)}</strong></span>
                                                    <span>Fin: <strong className="font-mono text-indigo-600 dark:text-indigo-400">{formatTime(Math.min(audioDuration, audioStartTime + audioClipDuration))}</strong></span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max={Math.max(0, audioDuration - audioClipDuration)}
                                                    step="1"
                                                    value={audioStartTime}
                                                    onChange={(e) => setAudioStartTime(parseInt(e.target.value, 10))}
                                                    className="w-full accent-indigo-600 cursor-pointer"
                                                />
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                                {/* Selector de Duración del Clip */}
                                                <div className="flex items-center gap-1.5 text-xs">
                                                    <span className="text-slate-500 text-[11px]">Duración:</span>
                                                    {[3, 5, 10].map((dur) => (
                                                        <button
                                                            key={dur}
                                                            type="button"
                                                            onClick={() => setAudioClipDuration(Math.min(dur, audioDuration || dur))}
                                                            className={`px-2 py-1 rounded-md text-xs font-semibold transition-all ${
                                                                audioClipDuration === dur
                                                                    ? 'bg-indigo-600 text-white shadow-2xs'
                                                                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                                                            }`}
                                                        >
                                                            {dur}s {dur === 10 && '⭐'}
                                                        </button>
                                                    ))}
                                                </div>

                                                {/* Botón de Preescucha */}
                                                <button
                                                    type="button"
                                                    onClick={togglePlayClip}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                                                        isPlayingClip
                                                            ? 'bg-amber-500 text-white animate-pulse'
                                                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs'
                                                    }`}
                                                >
                                                    <span>{isPlayingClip ? '⏸️ Pausar' : '▶️ Escuchar fragmento'}</span>
                                                    <span className="font-mono text-[10px] opacity-80">({audioClipDuration}s)</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}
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

                            {/* Contenedor del Simulador de WhatsApp con Arrastre Directo y Zoom */}
                            <div
                                onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
                                onMouseMove={(e) => handleDragMove(e.clientX, e.clientY)}
                                onMouseUp={handleDragEnd}
                                onMouseLeave={handleDragEnd}
                                onTouchStart={(e) => {
                                    const touch = e.touches[0];
                                    if (touch) handleDragStart(touch.clientX, touch.clientY);
                                }}
                                onTouchMove={(e) => {
                                    const touch = e.touches[0];
                                    if (touch) handleDragMove(touch.clientX, touch.clientY);
                                }}
                                onTouchEnd={handleDragEnd}
                                onWheel={handleWheelZoom}
                                title="Arrastra para encuadrar o usa la rueda del ratón para zoom"
                                className={`relative flex items-center justify-center w-full max-w-[320px] aspect-square rounded-2xl p-4 transition-colors select-none ${isDraggingCanvas ? 'cursor-grabbing' : 'cursor-grab'} ${previewTheme === 'whatsapp-light'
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
                                {/* Indicador sutil de interacción */}
                                <span className="absolute bottom-2 left-2 right-2 text-center text-[10px] bg-black/40 text-white/90 backdrop-blur-xs py-0.5 px-2 rounded-full pointer-events-none opacity-80 sm:opacity-0 hover:opacity-100 transition-opacity">
                                    👆 Arrastra para mover • Rueda para zoom
                                </span>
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

                        {/* Botones de Descarga y Envío */}
                        <div className="space-y-3">
                            {/* Compartir directo a WhatsApp en móvil */}
                            {stickerUrl && (
                                <button
                                    type="button"
                                    onClick={shareToWhatsApp}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition-all active:scale-98"
                                >
                                    <span>📲 Compartir directo a WhatsApp</span>
                                </button>
                            )}

                            {/* Descarga Sticker Oficial WebP */}
                            {stickerUrl && (
                                <a
                                    href={stickerUrl}
                                    download="sticker-krynotools.webp"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-emerald-600 bg-white dark:bg-slate-900 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors text-center"
                                >
                                    <span>💾 Descargar Sticker (.webp)</span>
                                </a>
                            )}

                            {/* Descarga Audio Emparejado (Si existe) */}
                            {audioUrl && (
                                <a
                                    href={audioUrl}
                                    download={audioName || 'audio-sticker.webm'}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 py-3 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300 text-center"
                                >
                                    <span>🎵 Descargar Pista de Audio ({audioClipDuration}s)</span>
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
                                        {isVideoGenerating ? 'Generando video en bucle...' : '🎬 Exportar Video-Sticker (.webm con audio)'}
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

                            {/* Guía Explicativa Detallada: Cómo enviarlo como Sticker Auténtico */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
                                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        ¿Cómo enviarlo como Sticker en WhatsApp?
                                    </span>
                                </div>

                                {/* Selector de Pestaña de Ayuda */}
                                <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg text-[11px] font-semibold text-center">
                                    <button
                                        type="button"
                                        onClick={() => setHelpTab('mobile')}
                                        className={`py-1 rounded-md transition-all ${helpTab === 'mobile' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs font-bold' : 'text-slate-500'}`}
                                    >
                                        📱 En Celular
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setHelpTab('sound')}
                                        className={`py-1 rounded-md transition-all ${helpTab === 'sound' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs font-bold' : 'text-slate-500'}`}
                                    >
                                        🔊 Con Sonido
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setHelpTab('web')}
                                        className={`py-1 rounded-md transition-all ${helpTab === 'web' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-2xs font-bold' : 'text-slate-500'}`}
                                    >
                                        💻 En PC / Web
                                    </button>
                                </div>

                                {/* Contenido según Pestaña */}
                                {helpTab === 'mobile' && (
                                    <div className="space-y-2 text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed animate-in fade-in duration-150">
                                        <p className="font-semibold text-amber-600 dark:text-amber-400">
                                            ⚠️ ¡Ojo! Si lo envías desde la Galería como foto, WhatsApp lo enviará como imagen normal.
                                        </p>
                                        <p className="font-bold text-slate-800 dark:text-slate-200">
                                            Para enviarlo como STICKER troquelado:
                                        </p>
                                        <ol className="list-decimal pl-4 space-y-1">
                                            <li>Descarga el archivo <strong>.webp</strong> desde el botón superior.</li>
                                            <li>Abre cualquier chat en WhatsApp y toca el icono de <strong>Stickers</strong> (la carita en el campo de texto).</li>
                                            <li>Ve a la pestaña de stickers y toca el botón <strong>&quot;Crear&quot;</strong> (o el icono <strong>+</strong>).</li>
                                            <li>Selecciona la imagen que descargaste. ¡WhatsApp la enviará automáticamente como sticker oficial y quedará en tus favoritos!</li>
                                        </ol>
                                    </div>
                                )}

                                {helpTab === 'sound' && (
                                    <div className="space-y-2 text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed animate-in fade-in duration-150">
                                        <p className="font-bold text-slate-800 dark:text-slate-200">
                                            ¿Por qué el archivo .webp no suena solo?
                                        </p>
                                        <p>
                                            Por estándar técnico mundial, las imágenes WebP no llevan audio adentro. Los <strong>Sound Stickers</strong> oficiales de WhatsApp asocian el audio dentro de su propia app.
                                        </p>
                                        <p className="font-bold text-indigo-600 dark:text-indigo-400">
                                            Pasos para el sonido:
                                        </p>
                                        <ol className="list-decimal pl-4 space-y-1">
                                            <li>Al pulsar <strong>&quot;Crear Sticker&quot;</strong> en WhatsApp con la foto descargada, verás arriba el icono de una <strong>bocina / onda de audio (🔊)</strong>.</li>
                                            <li>Toca la bocina y selecciona la pista de audio recortada que descargaste (o graba tu voz).</li>
                                            <li>¡Envíalo! En el chat aparecerá con el icono de altavoz y sonará cuando lo toquen.</li>
                                        </ol>
                                    </div>
                                )}

                                {helpTab === 'web' && (
                                    <div className="space-y-2 text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed animate-in fade-in duration-150">
                                        <p className="font-bold text-slate-800 dark:text-slate-200">
                                            En WhatsApp Web o Escritorio:
                                        </p>
                                        <ol className="list-decimal pl-4 space-y-1">
                                            <li>Descarga el archivo <strong>.webp</strong>.</li>
                                            <li>En WhatsApp Web, haz clic en el icono del clip <strong>📎</strong> y selecciona <strong>&quot;Nuevo Sticker&quot;</strong> (o arrastra el archivo directamente a la ventana del chat).</li>
                                            <li>¡Se enviará al instante como sticker transparente! Hazle clic derecho y presiona <em>&quot;Añadir a favoritos&quot;</em>.</li>
                                        </ol>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </article>
    );
}

