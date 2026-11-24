import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/theme/theme-provider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
    title: 'KrynoTools | Suite de Edición Gratuita y Privada',
    description: 'Herramientas de conversión de imágenes, manipulación de PDFs y utilidades para desarrolladores. 100% gratis y procesado en tu dispositivo.',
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
