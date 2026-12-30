'use client';

import React, { useState } from 'react';
import Link from 'next/link';

// Iconos vectoriales nativos para cero dependencias externas
function MailIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
    );
}

function GithubIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
    );
}

function LinkedinIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect width="4" height="12" x="2" y="9" />
            <circle cx="4" cy="4" r="2" />
        </svg>
    );
}

function BriefcaseIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
    );
}

function GraduationCapIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
    );
}

function ShieldCheckIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    );
}

function CloseIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    );
}

function CodeIcon({ className = 'w-4 h-4' }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
        </svg>
    );
}

export function CreatorProfile() {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <>
            {/* Sección Destacada del Autor en el Home */}
            <section
                id="creador"
                aria-label="Información del Creador"
                className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-slate-50 p-6 sm:p-10 shadow-sm transition-all dark:border-indigo-950/60 dark:from-indigo-950/20 dark:via-slate-900 dark:to-slate-950"
            >
                {/* Acento decorativo sutil de fondo */}
                <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

                <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
                    {/* Bloque Izquierdo: Avatar y Datos Principales */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                        {/* Avatar con aura de estatus */}
                        <div className="relative flex-shrink-0">
                            <div className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 font-extrabold text-white text-3xl sm:text-4xl shadow-lg ring-4 ring-indigo-500/20 select-none">
                                SC
                            </div>
                            <span
                                title="Disponible para colaborar"
                                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900"
                            >
                                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                            </span>
                        </div>

                        {/* Textos y Trayectoria */}
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-100/60 px-3 py-1 text-xs font-semibold text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/60 dark:text-indigo-300">
                                <CodeIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                <span>Creador & Arquitecto de KrynoTools</span>
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                                Santiago Caballero
                            </h2>

                            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                                Ingeniero de Sistemas • Líder Frontend (React / TypeScript / Node.js)
                            </p>

                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                                +4 años de experiencia construyendo y liderando arquitecturas web escalables y reactivas. Diseñé KrynoTools bajo el principio de soberanía de datos: procesamiento 100% en la memoria de tu navegador, sin rastreadores ni latencia de servidor.
                            </p>

                            {/* Tags de Tecnologías Clave */}
                            <div className="flex flex-wrap gap-1.5 pt-2 justify-center sm:justify-start">
                                {['React.js', 'TypeScript', 'Next.js', 'Node.js', 'GitHub Actions', 'SonarQube', 'UFPS Colombia'].map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 shadow-2xs"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Bloque Derecho: Botones de Conexión y Modal */}
                    <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 w-full sm:w-auto flex-shrink-0">
                        <Link
                            href="/"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-md transition-all hover:bg-indigo-700 hover:shadow-indigo-500/25 active:scale-98 whitespace-nowrap"
                        >
                            <BriefcaseIcon className="w-4 h-4" />
                            <span>Ver Portafolio Completo</span>
                        </Link>

                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 dark:border-indigo-900/60 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-slate-800"
                        >
                            <span>Resumen Rápido</span>
                        </button>

                        <div className="flex items-center gap-2 justify-center">
                            <a
                                href="mailto:caballerosantyago@gmail.com"
                                className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                title="Enviar correo a Santiago"
                            >
                                <MailIcon className="w-4 h-4 text-rose-500" />
                                <span>Contacto</span>
                            </a>

                            <a
                                href="https://github.com/SanntiagoCaballero"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 shadow-2xs transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                title="Ver perfil de GitHub de Santiago"
                            >
                                <GithubIcon className="w-4 h-4" />
                            </a>

                            <a
                                href="https://www.linkedin.com/in/santiago-caballero-leon-86753120a"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 shadow-2xs transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                title="Ver perfil de LinkedIn de Santiago"
                            >
                                <LinkedinIcon className="w-4 h-4 text-blue-600" />
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Modal Detallado de Perfil Profesional */}
            {isModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-author-title"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200"
                    onClick={() => setIsModalOpen(false)}
                >
                    <div
                        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl dark:border-slate-800 dark:bg-slate-900 text-slate-900 dark:text-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Botón Cerrar */}
                        <button
                            onClick={() => setIsModalOpen(false)}
                            aria-label="Cerrar modal"
                            className="absolute right-5 top-5 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                        >
                            <CloseIcon className="w-5 h-5" />
                        </button>

                        {/* Encabezado del Modal */}
                        <div className="flex items-center gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white font-black text-2xl shadow-md">
                                SC
                            </div>
                            <div>
                                <h3 id="modal-author-title" className="text-xl font-bold tracking-tight">
                                    Santiago Caballero
                                </h3>
                                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                    Ingeniero de Sistemas • Desarrollador & Líder Frontend
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                    Villa del Rosario, Norte de Santander, Colombia
                                </p>
                            </div>
                        </div>

                        {/* Contenido: Filosofía del Proyecto */}
                        <div className="mt-6 space-y-6 text-xs sm:text-sm">
                            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-950/60 dark:bg-indigo-950/30">
                                <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300 font-bold text-xs">
                                    <ShieldCheckIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                                    <span>¿Por qué nació KrynoTools?</span>
                                </div>
                                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                    La mayoría de conversores, compresores y editores web envían tus archivos personales a servidores remotos para procesarlos. KrynoTools fue concebido como una demostración de ingeniería de que los estándares modernos de la web (WebAssembly, Canvas API, Web Audio API y Web Workers) permiten realizar tareas de alto impacto <strong>directamente en la memoria del dispositivo</strong>, garantizando 100% de privacidad, velocidad instantánea y funcionamiento offline.
                                </p>
                            </div>

                            {/* Experiencia Profesional Relevante */}
                            <div>
                                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                                    <BriefcaseIcon className="w-3.5 h-3.5 text-indigo-500" />
                                    <span>Experiencia Profesional</span>
                                </h4>

                                <div className="space-y-4">
                                    <div className="border-l-2 border-indigo-500 pl-4 py-0.5">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-900 dark:text-white">Nelumbo Consultores</span>
                                            <span className="text-[11px] text-slate-500">2024 – Actualidad</span>
                                        </div>
                                        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mt-0.5">
                                            Líder Frontend & Desarrollador Frontend
                                        </p>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                                            Liderazgo del repositorio y entregas continuas a producción mediante GitHub Actions. Revisión de código (Code Review), resolución de conflictos en Git, y supervisión de calidad y cobertura con SonarQube. Arquitectura y desarrollo con React.js, TypeScript y Node.js.
                                        </p>
                                    </div>

                                    <div className="border-l-2 border-slate-300 dark:border-slate-700 pl-4 py-0.5">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-900 dark:text-white">Epsilon</span>
                                            <span className="text-[11px] text-slate-500">2022 – 2024</span>
                                        </div>
                                        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mt-0.5">
                                            Desarrollador Frontend
                                        </p>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                                            Construcción y mantenimiento de módulos visuales y funcionales en React.js, Razor Pages y ASP.NET Core, optimizando la presentación e interacción responsiva de datos.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Educación y Formación */}
                            <div>
                                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                                    <GraduationCapIcon className="w-3.5 h-3.5 text-indigo-500" />
                                    <span>Educación</span>
                                </h4>
                                <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/50 dark:bg-slate-800/40">
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        Universidad Francisco de Paula Santander (UFPS)
                                    </span>
                                    <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5">
                                        Ingeniero de Sistemas • Graduado en 2022
                                    </p>
                                </div>
                            </div>

                            {/* Habilidades Técnicas */}
                            <div>
                                <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                                    <CodeIcon className="w-3.5 h-3.5 text-indigo-500" />
                                    <span>Stack y Tecnologías</span>
                                </h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {[
                                        'React.js', 'TypeScript', 'Next.js', 'JavaScript (ES6+)', 'Node.js',
                                        'HTML5 / CSS3 / Tailwind', 'CI/CD GitHub Actions', 'SonarQube',
                                        'Git & GitHub', 'RESTful APIs', 'WebAssembly / Tesseract.js',
                                        'Web Audio API', 'Canvas API', 'Arquitectura en Cliente'
                                    ].map(tech => (
                                        <span
                                            key={tech}
                                            className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Pie del Modal */}
                        <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <span className="text-[11px] text-slate-500">
                                caballerosantyago@gmail.com • +57 312 456 4884
                            </span>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 rounded-xl transition-colors"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
