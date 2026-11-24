import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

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
        <html lang="es" className="antialiased">
            <body className={`${inter.variable} font-sans bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 min-h-screen flex flex-col`}>
                {children}
            </body>
        </html>
    );
}