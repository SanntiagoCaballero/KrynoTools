import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'KrynoTools — Suite de Edición Local y Privada';
export const size = {
    width: 1200,
    height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '72px',
                    background: 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)',
                    color: '#ffffff',
                    fontFamily: 'sans-serif',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                    <div
                        style={{
                            width: '96px',
                            height: '96px',
                            borderRadius: '24px',
                            background: 'linear-gradient(135deg, #4f46e5 0%, #312e81 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '46px',
                            fontWeight: 900,
                            letterSpacing: '-2px',
                            border: '2px solid rgba(129, 140, 248, 0.45)',
                        }}
                    >
                        KT
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '40px', fontWeight: 800 }}>KrynoTools</span>
                        <span style={{ fontSize: '20px', color: '#a5b4fc' }}>
                            Procesamiento 100% en Cliente • Cero Servidores
                        </span>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ fontSize: '56px', fontWeight: 900, lineHeight: 1.15 }}>
                        Tu navaja suiza web, sin límites ni rastreadores.
                    </div>
                    <div style={{ fontSize: '26px', color: '#cbd5e1', maxWidth: '920px' }}>
                        22+ herramientas de PDF, imágenes, OCR WebAssembly, utilidades dev y minijuegos ejecutándose en la memoria de tu navegador.
                    </div>
                </div>

                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderTop: '1px solid rgba(148, 163, 184, 0.2)',
                        paddingTop: '24px',
                        fontSize: '22px',
                        color: '#94a3b8',
                    }}
                >
                    <span>Creado por Santiago Caballero • Ingeniero de Sistemas</span>
                    <span style={{ color: '#34d399', fontWeight: 700 }}>kryno-tools.vercel.app</span>
                </div>
            </div>
        ),
        { ...size }
    );
}
