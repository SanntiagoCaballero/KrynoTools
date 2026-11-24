import { z } from 'zod';

export const ToolCategorySchema = z.enum(['pdf', 'image', 'dev', 'utility']);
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
} as const;

export function getToolBySlug(slug: string): ToolDefinition | undefined {
    return TOOLS_REGISTRY[slug];
}

export function getAllTools(): ToolDefinition[] {
    return Object.values(TOOLS_REGISTRY);
}
