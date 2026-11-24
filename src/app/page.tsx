import Link from 'next/link';

export default function HomePage() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-6 lg:p-24 bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
            <header className="max-w-4xl text-center">
                <div className="mb-6 inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-700 dark:border-indigo-900/50 dark:bg-indigo-900/30 dark:text-indigo-300">
                    🚀 Procesamiento 100% Local y Privado
                </div>
                <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 sm:text-7xl dark:text-white text-balance">
                    Tus herramientas web, <span className="text-indigo-600 dark:text-indigo-400">sin límites.</span>
                </h1>
                <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-400 text-balance">
                    Comprime imágenes, une documentos PDF y formatea código JSON al instante. Tus archivos nunca abandonan tu dispositivo. Cero servidores, cero costos, máxima privacidad.
                </p>
            </header>

            <section aria-label="Navegación principal de herramientas" className="mt-12 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 w-full">
                <article className="group relative flex flex-col items-start justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-4">
                        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-2xl dark:bg-emerald-900/30">🖼️</span>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Imágenes</h2>
                    </div>
                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                        Convierte a WebP, comprime peso y elimina metadatos EXIF.
                    </p>
                    <Link href="/tools/image-compressor" className="mt-6 inline-flex font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                        Abrir herramienta <span aria-hidden="true" className="ml-1">&rarr;</span>
                    </Link>
                </article>

                <article className="group relative flex flex-col items-start justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-4">
                        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 text-2xl dark:bg-red-900/30">📄</span>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">PDF Forge</h2>
                    </div>
                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                        Une, divide y organiza tus documentos PDF en la memoria de tu navegador.
                    </p>
                    <Link href="/tools/pdf-merger" className="mt-6 inline-flex font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                        Abrir herramienta <span aria-hidden="true" className="ml-1">&rarr;</span>
                    </Link>
                </article>

                <article className="group relative flex flex-col items-start justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-4">
                        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-2xl dark:bg-blue-900/30">💻</span>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Desarrollo</h2>
                    </div>
                    <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
                        Valida, formatea y minifica estructuras JSON complejas al instante.
                    </p>
                    <Link href="/tools/json-formatter" className="mt-6 inline-flex font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
                        Abrir herramienta <span aria-hidden="true" className="ml-1">&rarr;</span>
                    </Link>
                </article>
            </section>

            <footer className="mt-20 text-center text-sm text-slate-500 dark:text-slate-500">
                <p>&copy; {new Date().getFullYear()} KrynoTools. Ejecución Local Garantizada.</p>
            </footer>
        </main>
    );
}