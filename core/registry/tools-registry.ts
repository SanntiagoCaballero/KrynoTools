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
        name: 'Compresor y Conversor WebP/AVIF',
        description: 'Reduce el peso de tus imágenes localmente sin perder calidad visual.',
        category: 'image',
        engine: 'client-worker',
        maxFileSizeMB: 30,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
    },
    'pdf-merger': {
        id: 'tool-03',
        slug: 'pdf-merger',
        name: 'Unir y Dividir PDFs',
        description: 'Combina o extrae páginas de documentos PDF directo en tu navegador.',
        category: 'pdf',
        engine: 'client-worker',
        maxFileSizeMB: 50,
        allowedMimeTypes: ['application/pdf'],
    },
    'json-formatter': {
        id: 'tool-05',
        slug: 'json-formatter',
        name: 'Formateador y Validador JSON',
        description: 'Valida, minifica y detecta errores de sintaxis en estructuras JSON masivas.',
        category: 'dev',
        engine: 'client-memory',
        maxFileSizeMB: 10,
        allowedMimeTypes: ['application/json', 'text/plain'],
    },
} as const;

export function getToolBySlug(slug: string): ToolDefinition | undefined {
    return TOOLS_REGISTRY[slug];
}

export function getAllTools(): ToolDefinition[] {
    return Object.values(TOOLS_REGISTRY);
}