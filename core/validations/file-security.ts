const MAGIC_BYTES_SIGNATURES: Readonly<Record<string, readonly string[]>> = {
    'image/png': ['89504e47'],
    'image/jpeg': ['ffd8ffe0', 'ffd8ffe1', 'ffd8ffe2', 'ffd8ffe3', 'ffd8ffe8'],
    'image/webp': ['52494646'],
    'application/pdf': ['25504446'],
};

export async function validateFileSecurity(
    file: File,
    maxSizeMB: number,
    allowedMimeTypes: readonly string[]
): Promise<{ valid: boolean; error?: string }> {
    if (!file || file.size === 0) {
        return { valid: false, error: 'El archivo está vacío o no es válido.' };
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
        return { valid: false, error: `El archivo supera el límite de ${maxSizeMB} MB.` };
    }

    if (allowedMimeTypes.length > 0 && !allowedMimeTypes.includes(file.type)) {
        return { valid: false, error: 'Formato de archivo no permitido.' };
    }

    return { valid: true };
}