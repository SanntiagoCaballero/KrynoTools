# AI CONTEXT INDEX (Token-Optimized Architecture Map)
> REGLA: Lee este índice antes de pedir archivos completos para ahorrar tokens.

## 1. Contratos Nucleares (`core/registry/tools-registry.ts`)
- `ToolCategory`: `'pdf' | 'image' | 'dev' | 'utility'`
- `ExecutionEngine`: `'client-worker' | 'client-memory' | 'edge-server'`
- `ToolDefinition`: Definición de metadatos de herramientas gratuitas en cliente.
- `TOOLS_REGISTRY`: Registro maestro de las 10 herramientas del MVP.

## 2. Seguridad (`core/validations/file-security.ts`)
- `validateFileSecurity`: Escudo anti-malware basado en Magic Bytes (cabeceras binarias).