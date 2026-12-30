import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/theme/theme-provider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const viewport: Viewport = {
    themeColor: '#4f46e5',
};

export const metadata: Metadata = {
    metadataBase: new URL('https://kryno-tools.vercel.app'),
    title: 'KrynoTools | Suite de Edición Gratuita y Privada',
    description: 'Herramientas de conversión de imágenes, manipulación de PDFs y utilidades para desarrolladores. 100% gratis y procesado en tu dispositivo.',
    manifest: '/manifest.json',
    icons: {
        icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
        shortcut: '/icon.svg',
        apple: '/icon.svg',
    },
    openGraph: {
        title: 'KrynoTools | Suite de Edición Gratuita y Privada',
        description: '22+ herramientas web de PDF, imágenes, OCR y desarrollo ejecutadas 100% en tu navegador. Creado por Santiago Caballero.',
        url: 'https://kryno-tools.vercel.app',
        siteName: 'KrynoTools',
        locale: 'es_CO',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'KrynoTools | Suite de Edición Local y Privada',
        description: 'Herramientas de PDF, imágenes, OCR y utilidades dev 100% en cliente.',
    },
    authors: [{ name: 'Santiago Caballero', url: 'https://github.com/SanntiagoCaballero' }],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="es" suppressHydrationWarning className="antialiased">
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `
                            (function() {
                                try {
                                    var stored = localStorage.getItem('kryno-theme');
                                    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                                    if (stored === 'dark' || (!stored && prefersDark) || (stored === 'system' && prefersDark)) {
                                        document.documentElement.classList.add('dark');
                                    } else {
                                        document.documentElement.classList.remove('dark');
                                    }

                                    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
                                        window.addEventListener('load', function() {
                                            navigator.serviceWorker.register('/sw.js').catch(function() {});
                                        });
                                    }
                                } catch (e) {}
                            })();
                        `,
                    }}
                />
            </head>
            <body className={`${inter.variable} font-sans bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 min-h-screen flex flex-col`}>
                <ThemeProvider>
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
