import { z } from 'zod';

export const ToolCategorySchema = z.enum(['pdf', 'image', 'dev', 'utility', 'game']);
export type ToolCategory = z.infer<typeof ToolCategorySchema>;

export const ExecutionEngineSchema = z.enum([
    'client-worker',
    'client-memory',
    'edge-server',
]);
export type ExecutionEngine = z.infer<typeof ExecutionEngineSchema>;

export interface ToolDefinition {
    readonly id: string;
    readonly slug: string;
    readonly name: string;
    readonly description: string;
    readonly category: ToolCategory;
    readonly engine: ExecutionEngine;
    readonly maxFileSizeMB: number;
    readonly allowedMimeTypes: readonly string[];
}

export const TOOLS_REGISTRY: Readonly<Record<string, ToolDefinition>> = {
    'image-compressor': {
        id: 'tool-01',
        slug: 'image-compressor',
        name: 'Compresor WebP',
        description: 'Reduce el peso de tus imágenes localmente convirtiéndolas a WebP optimizado.',
        category: 'image',
        engine: 'client-memory',
        maxFileSizeMB: 25,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    },
    'exif-cleaner': {
        id: 'tool-02',
        slug: 'exif-cleaner',
        name: 'Limpiador EXIF y GPS',
        description: 'Elimina metadatos ocultos, marcas de cámara y coordenadas GPS de tus fotos.',
        category: 'image',
        engine: 'client-memory',
        maxFileSizeMB: 30,
        allowedMimeTypes: ['image/png', 'image/jpeg'],
    },
    'svg-converter': {
        id: 'tool-03',
        slug: 'svg-converter',
        name: 'Conversor SVG a PNG',
        description: 'Transforma gráficos vectoriales SVG en imágenes rasterizadas de alta resolución.',
        category: 'image',
        engine: 'client-memory',
        maxFileSizeMB: 10,
        allowedMimeTypes: ['image/svg+xml'],
    },
    'pdf-merger': {
        id: 'tool-04',
        slug: 'pdf-merger',
        name: 'Unir Documentos PDF',
        description: 'Combina múltiples archivos PDF en un único documento sin enviarlo a la red.',
        category: 'pdf',
        engine: 'client-memory',
        maxFileSizeMB: 50,
        allowedMimeTypes: ['application/pdf'],
    },
    'pdf-splitter': {
        id: 'tool-05',
        slug: 'pdf-splitter',
        name: 'Dividir y Extraer PDF',
        description: 'Separa páginas específicas o extrae rangos de un archivo PDF de manera instantánea.',
        category: 'pdf',
        engine: 'client-memory',
        maxFileSizeMB: 50,
        allowedMimeTypes: ['application/pdf'],
    },
    'json-formatter': {
        id: 'tool-06',
        slug: 'json-formatter',
        name: 'Formateador y Validador JSON',
        description: 'Valida, indenta y minifica estructuras JSON con detección de errores.',
        category: 'dev',
        engine: 'client-memory',
        maxFileSizeMB: 10,
        allowedMimeTypes: ['application/json', 'text/plain'],
    },
    'base64-converter': {
        id: 'tool-07',
        slug: 'base64-converter',
        name: 'Codificador Base64 y URL',
        description: 'Codifica y decodifica cadenas de texto o archivos binarios en Base64 y URL encode.',
        category: 'dev',
        engine: 'client-memory',
        maxFileSizeMB: 10,
        allowedMimeTypes: ['text/plain', 'application/octet-stream'],
    },
    'hash-generator': {
        id: 'tool-08',
        slug: 'hash-generator',
        name: 'Generador de Hashes',
        description: 'Calcula huellas digitales criptográficas SHA-256, SHA-512 y SHA-1 en tiempo real.',
        category: 'dev',
        engine: 'client-memory',
        maxFileSizeMB: 100,
        allowedMimeTypes: [],
    },
    'qr-generator': {
        id: 'tool-09',
        slug: 'qr-generator',
        name: 'Generador de Códigos QR',
        description: 'Genera códigos QR de alta resolución con colores personalizables y descarga PNG.',
        category: 'utility',
        engine: 'client-memory',
        maxFileSizeMB: 0,
        allowedMimeTypes: [],
    },
    'uuid-generator': {
        id: 'tool-10',
        slug: 'uuid-generator',
        name: 'Generador de UUID y Claves',
        description: 'Crea identificadores UUID v4 universales y contraseñas criptográficamente seguras.',
        category: 'utility',
        engine: 'client-memory',
        maxFileSizeMB: 0,
        allowedMimeTypes: [],
    },
    'word-counter': {
        id: 'tool-11',
        slug: 'word-counter',
        name: 'Contador de Palabras y Texto',
        description: 'Calcula palabras, caracteres, tiempo de lectura, párrafos y densidad de términos en tiempo real.',
        category: 'utility',
        engine: 'client-memory',
        maxFileSizeMB: 5,
        allowedMimeTypes: ['text/plain'],
    },
    'images-to-pdf': {
        id: 'tool-12',
        slug: 'images-to-pdf',
        name: 'Convertir Imágenes a PDF',
        description: 'Agrupa y convierte múltiples fotos JPG o PNG en un documento PDF ordenado y ajustable.',
        category: 'pdf',
        engine: 'client-memory',
        maxFileSizeMB: 50,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    },
    'image-resizer': {
        id: 'tool-13',
        slug: 'image-resizer',
        name: 'Redimensionar y Recortar Imagen',
        description: 'Ajusta píxeles, proporciones y recorta imágenes para redes sociales o diseño web sin pérdidas.',
        category: 'image',
        engine: 'client-memory',
        maxFileSizeMB: 30,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    },
    'jwt-decoder': {
        id: 'tool-14',
        slug: 'jwt-decoder',
        name: 'Decodificador e Inspector de JWT',
        description: 'Inspecciona tokens JWT de forma 100% segura y privada en tu navegador con validación de expiración.',
        category: 'dev',
        engine: 'client-memory',
        maxFileSizeMB: 0,
        allowedMimeTypes: [],
    },
    'whatsapp-link-generator': {
        id: 'tool-15',
        slug: 'whatsapp-link-generator',
        name: 'Generador de Enlaces de WhatsApp',
        description: 'Genera enlaces directos y códigos QR a chats de WhatsApp con mensaje personalizado listo.',
        category: 'utility',
        engine: 'client-memory',
        maxFileSizeMB: 0,
        allowedMimeTypes: [],
    },
    'ocr-extractor': {
        id: 'tool-16',
        slug: 'ocr-extractor',
        name: 'Extractor de Texto OCR',
        description: 'Reconoce y extrae texto de imágenes y fotos mediante WebAssembly 100% en tu navegador.',
        category: 'image',
        engine: 'client-worker',
        maxFileSizeMB: 20,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/bmp'],
    },
    'diff-checker': {
        id: 'tool-17',
        slug: 'diff-checker',
        name: 'Comparador de Textos (Diff)',
        description: 'Compara dos versiones de texto o código línea por línea y resalta diferencias visualmente.',
        category: 'dev',
        engine: 'client-memory',
        maxFileSizeMB: 10,
        allowedMimeTypes: ['text/plain'],
    },
    'favicon-generator': {
        id: 'tool-18',
        slug: 'favicon-generator',
        name: 'Generador de Favicons y PWA',
        description: 'Convierte cualquier logo en paquete de iconos .ico, PNGs para iOS/Android y manifest web.',
        category: 'image',
        engine: 'client-memory',
        maxFileSizeMB: 15,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'],
    },
    // Oculto temporalmente hasta integrar distribución nativa (Android/iOS)
    // 'whatsapp-sticker-maker': {
    //     id: 'tool-19',
    //     slug: 'whatsapp-sticker-maker',
    //     name: 'Creador de Stickers WhatsApp',
    //     description: 'Diseña stickers oficiales WebP 512x512 con borde blanco, texto meme y pistas de audio opcionales.',
    //     category: 'image',
    //     engine: 'client-memory',
    //     maxFileSizeMB: 25,
    //     allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    // },
    'sliding-puzzle': {
        id: 'tool-20',
        slug: 'sliding-puzzle',
        name: 'Rompecabezas con Fotos',
        description: 'Arma rompecabezas deslizantes con tus propias fotos o plantillas en niveles 3x3, 4x4 y 5x5.',
        category: 'game',
        engine: 'client-memory',
        maxFileSizeMB: 20,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    },
    'retro-snake': {
        id: 'tool-21',
        slug: 'retro-snake',
        name: 'Snake Clásico Retro',
        description: 'El legendario juego de la serpiente estilo arcade de 8 bits con sonido sintetizado y récord.',
        category: 'game',
        engine: 'client-memory',
        maxFileSizeMB: 0,
        allowedMimeTypes: [],
    },
    'memory-match': {
        id: 'tool-22',
        slug: 'memory-match',
        name: 'Juego de Memoria Visual',
        description: 'Encuentra las parejas de cartas en el menor tiempo y movimientos con efectos 3D.',
        category: 'game',
        engine: 'client-memory',
        maxFileSizeMB: 0,
        allowedMimeTypes: [],
    },
    'typing-test': {
        id: 'tool-23',
        slug: 'typing-test',
        name: 'Test de Mecanografía y Velocidad',
        description: 'Mide tu velocidad de escritura (WPM), precisión y pulsaciones en tiempo real con modos de palabras o código.',
        category: 'game',
        engine: 'client-memory',
        maxFileSizeMB: 0,
        allowedMimeTypes: [],
    },
} as const;

export function getToolBySlug(slug: string): ToolDefinition | undefined {
    return TOOLS_REGISTRY[slug];
}

export function getAllTools(): ToolDefinition[] {
    return Object.values(TOOLS_REGISTRY);
}
