const MAGIC_BYTES_SIGNATURES: Readonly<Record<string, readonly string[]>> = {
    'image/png': ['89504e47'],
    'image/jpeg': ['ffd8ff'],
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

    if (maxSizeMB > 0 && file.size > maxSizeMB * 1024 * 1024) {
        return { valid: false, error: `El archivo supera el límite de ${maxSizeMB} MB.` };
    }

    if (allowedMimeTypes.length > 0 && !allowedMimeTypes.includes(file.type)) {
        const isSvg = allowedMimeTypes.includes('image/svg+xml') && file.name.toLowerCase().endsWith('.svg');
        const isJson = allowedMimeTypes.includes('application/json') && file.name.toLowerCase().endsWith('.json');
        if (!isSvg && !isJson) {
            return { valid: false, error: 'Formato de archivo no soportado por esta herramienta.' };
        }
    }

    try {
        const slice = file.slice(0, 12);
        const buffer = await slice.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const hex = Array.from(bytes)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');

        const signatures = MAGIC_BYTES_SIGNATURES[file.type];
        if (signatures) {
            const matchesSignature = signatures.some((sig) => hex.startsWith(sig));
            if (!matchesSignature) {
                return {
                    valid: false,
                    error: 'La cabecera binaria del archivo no coincide con su extensión.',
                };
            }
        }
    } catch {
        // Fallback en caso de que el navegador restrinja slice
    }

    return { valid: true };
}
