import type { Metadata } from 'next';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme/theme-toggle';

export const metadata: Metadata = {
    title: 'Santiago Caballero | Ingeniero de Sistemas & Líder Frontend',
    description: 'Portafolio profesional de Santiago Caballero. +4 años de experiencia en React.js, TypeScript, Next.js, Node.js, CI/CD con GitHub Actions y SonarQube.',
};

interface ExperienceItem {
    company: string;
    role: string;
    period: string;
    location: string;
    current?: boolean;
    highlights: string[];
    stack: string[];
}

interface ProjectItem {
    title: string;
    tag: string;
    description: string;
    stack: string[];
    href?: string;
    external?: boolean;
    status: string;
}

const EXPERIENCES: ExperienceItem[] = [
    {
        company: 'Nelumbo Consultores',
        role: 'Líder Frontend (Entregas & Repositorio)',
        period: 'Abril 2026 – Actualidad',
        location: 'Colombia',
        current: true,
        highlights: [
            'Asumí el liderazgo técnico Frontend tras la salida del líder anterior, tomando la responsabilidad directa de despliegues a producción con pipelines automatizados en GitHub Actions.',
            'Gestión del control de versiones del equipo en Git y GitHub: revisión de código (Code Review), aprobación de Pull Requests, resolución de conflictos en merges y limpieza de commits.',
            'Supervisión de calidad y buenas prácticas de código con SonarQube, brindando soporte técnico al equipo para desbloquear entregas en tiempo y forma.',
        ],
        stack: ['React.js', 'TypeScript', 'GitHub Actions', 'SonarQube', 'Git Flow'],
    },
    {
        company: 'Nelumbo Consultores',
        role: 'Desarrollador Frontend',
        period: 'Septiembre 2024 – Actualidad',
        location: 'Colombia',
        highlights: [
            'Desarrollo y mantenimiento de interfaces web modernas, reactivas y escalables utilizando React.js, TypeScript, JavaScript (ES6+) y Node.js.',
            'Trabajo bajo flujos continuos de CI/CD con GitHub Actions y análisis estático en SonarQube para reducir regresiones en producción.',
            'Integración de servicios y APIs RESTful con tipado estricto y manejo eficiente de estado para una experiencia de usuario fluida.',
        ],
        stack: ['React.js', 'TypeScript', 'ES6+', 'Node.js', 'APIs RESTful'],
    },
    {
        company: 'Epsilon',
        role: 'Desarrollador Frontend',
        period: 'Enero 2022 – Septiembre 2024',
        location: 'Colombia',
        highlights: [
            'Responsable de la capa visual y funcional de proyectos web con HTML5, CSS3, JavaScript, jQuery, Bootstrap 4 y React.js, asegurando diseño responsivo.',
            'Desarrollo e integración de vistas dinámicas sobre Razor Pages y ASP.NET Core, optimizando la interacción y presentación de datos.',
            'Estandarización de maquetación y componentes reutilizables para facilitar el mantenimiento y la escalabilidad.',
        ],
        stack: ['React.js', 'JavaScript', 'ASP.NET Core', 'Razor Pages', 'Bootstrap 4'],
    },
    {
        company: 'Kreabytes',
        role: 'Desarrollador Web (Práctica Profesional)',
        period: '2021 (6 Meses)',
        location: 'Cúcuta, Colombia',
        highlights: [
            'Análisis, desarrollo, pruebas funcionales y despliegue en Firebase del proyecto web "Condominios Cúcuta".',
        ],
        stack: ['JavaScript', 'HTML5 / CSS3', 'Firebase'],
    },
];

const PROJECTS: ProjectItem[] = [
    {
        title: 'KrynoTools — Suite Web 100% en Cliente',
        tag: 'Proyecto Destacado',
        status: 'En Producción',
        description: 'Plataforma web con 22 herramientas de procesamiento local (PDFs, compresión/redimensionado de imágenes, OCR con WebAssembly, inspector JWT, diff checker y minijuegos PWA) sin subir archivos a servidores.',
        stack: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'WebAssembly', 'Canvas API', 'PWA'],
        href: '/herramientas',
    },
    {
        title: 'KrynoStickers — App Móvil Nativa',
        tag: 'En Desarrollo',
        status: 'Arquitectura Híbrida',
        description: 'Aplicación móvil en React Native y Expo Modules para crear paquetes de stickers WhatsApp 512×512 con integración nativa (ContentProvider en Android y UIPasteboard en iOS) y comunidad en la nube.',
        stack: ['React Native', 'Expo SDK 58', 'Kotlin', 'Swift', 'Zustand', 'Supabase / R2'],
        href: 'https://github.com/SanntiagoCaballero',
        external: true,
    },
    {
        title: 'Condominios Cúcuta',
        tag: 'Web App',
        status: 'Entregado',
        description: 'Sistema web de gestión y presentación administrativa para conjuntos residenciales, con despliegue continuo y servicios gestionados en Firebase.',
        stack: ['JavaScript', 'Firebase', 'HTML5', 'CSS3'],
    },
    {
        title: 'Proyecto Web Avícola (UFPS)',
        tag: 'Proyecto Universitario',
        status: 'Entregado',
        description: 'Plataforma web orientada al control, administración y registro de lotes y métricas en la producción de pollos de engorde.',
        stack: ['Java', 'MySQL', 'HTML5', 'CSS3'],
    },
];

const SKILL_GROUPS = [
    {
        title: 'Frontend & Ecosistema Web',
        items: ['React.js', 'Next.js', 'TypeScript', 'JavaScript (ES6+)', 'Tailwind CSS', 'HTML5 & CSS3', 'Bootstrap', 'jQuery'],
    },
    {
        title: 'Backend, Móvil & Datos',
        items: ['Node.js', 'React Native (Expo)', 'ASP.NET Core', 'Razor Pages', 'Java', 'MySQL', 'Firebase', 'RESTful APIs'],
    },
    {
        title: 'Git, CI/CD & Calidad',
        items: ['Git & GitHub', 'Code Review & Merges', 'GitHub Actions', 'SonarQube', 'Vercel', 'Liderazgo Técnico'],
    },
];

export default function HomePortfolioPage() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            {/* Navegación Superior */}
            <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
                <nav className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                    <Link href="/" className="flex items-center gap-2.5 font-bold flex-shrink-0">
                        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-black text-white shadow-sm">
                            SC
                        </span>
                        <span className="text-sm sm:text-base tracking-tight whitespace-nowrap">Santiago Caballero</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <a href="#experiencia" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap">Experiencia</a>
                        <a href="#proyectos" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap">Proyectos</a>
                        <a href="#stack" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap">Stack</a>
                        <a href="#educacion" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap">Formación</a>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                        <Link
                            href="/herramientas"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300 transition-colors whitespace-nowrap flex-shrink-0"
                        >
                            <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded bg-indigo-600 text-[9px] font-black text-white">KT</span>
                            <span>KrynoTools</span>
                        </Link>
                        <ThemeToggle />
                    </div>
                </nav>
            </header>

            <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 space-y-16">
                {/* Hero Profesional */}
                <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                        <div className="relative flex-shrink-0">
                            <div className="flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 text-4xl font-black text-white shadow-lg ring-4 ring-indigo-500/15 select-none">
                                SC
                            </div>
                            <span
                                title="Disponible para proyectos y liderazgo Frontend"
                                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900"
                            >
                                <span className="h-2.5 w-2.5 rounded-full bg-white animate-pulse" />
                            </span>
                        </div>

                        <div className="flex-1 text-center md:text-left space-y-4">
                            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                                <span>Ingeniero de Sistemas • Villa del Rosario, Colombia</span>
                            </div>

                            <div>
                                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                                    Santiago Caballero
                                </h1>
                                <p className="mt-2 text-base sm:text-xl font-semibold text-indigo-600 dark:text-indigo-400">
                                    Desarrollador Frontend & Líder Frontend (React / TypeScript / Node.js)
                                </p>
                            </div>

                            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-3xl">
                                Ingeniero de Sistemas con más de 4 años de experiencia construyendo aplicaciones web reactivas y escalables. Experiencia liderando equipos Frontend, gestionando entregas a producción mediante GitHub Actions, revisión de Pull Requests, resolución de merges en Git y control de calidad estática con SonarQube.
                            </p>

                            {/* Botones de Acción Directa */}
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-2">
                                <Link
                                    href="/herramientas"
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors whitespace-nowrap"
                                >
                                    <span>Explorar Suite KrynoTools &rarr;</span>
                                </Link>
                                <a
                                    href="https://www.linkedin.com/in/santiago-caballero-leon-86753120a"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition-colors whitespace-nowrap"
                                >
                                    <span>LinkedIn</span>
                                </a>
                                <a
                                    href="https://github.com/SanntiagoCaballero"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                                >
                                    <span>GitHub</span>
                                </a>
                                <a
                                    href="mailto:caballerosantyago@gmail.com"
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                                >
                                    <span>caballerosantyago@gmail.com</span>
                                </a>
                                <a
                                    href="tel:+573124564884"
                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 transition-colors whitespace-nowrap"
                                >
                                    <span>+57 312 456 4884</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Experiencia Profesional */}
                <section id="experiencia" className="space-y-6">
                    <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                        <h2 className="text-2xl font-extrabold tracking-tight">Experiencia Profesional</h2>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Trayectoria en liderazgo técnico, arquitectura Frontend y entregas continuas a producción.
                        </p>
                    </div>

                    <div className="space-y-5">
                        {EXPERIENCES.map((exp, idx) => (
                            <article
                                key={`${exp.company}-${exp.role}-${idx}`}
                                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                                {exp.role}
                                            </h3>
                                            {exp.current && (
                                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                    Actual
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                                            {exp.company} • {exp.location}
                                        </p>
                                    </div>
                                    <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                        {exp.period}
                                    </span>
                                </div>

                                <ul className="mt-4 space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                                    {exp.highlights.map((item) => (
                                        <li key={item} className="leading-relaxed">
                                            {item}
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-4 flex flex-wrap gap-1.5">
                                    {exp.stack.map((tech) => (
                                        <span
                                            key={tech}
                                            className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                        >
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Proyectos Destacados */}
                <section id="proyectos" className="space-y-6">
                    <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                        <h2 className="text-2xl font-extrabold tracking-tight">Proyectos & Productos</h2>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Soluciones web y móviles construidas con foco en rendimiento, privacidad y arquitectura limpia.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {PROJECTS.map((project) => (
                            <article
                                key={project.title}
                                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                            {project.tag}
                                        </span>
                                        <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                            {project.status}
                                        </span>
                                    </div>

                                    <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                                        {project.title}
                                    </h3>
                                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                        {project.description}
                                    </p>
                                </div>

                                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                                    <div className="flex flex-wrap gap-1.5">
                                        {project.stack.map((tech) => (
                                            <span
                                                key={tech}
                                                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </div>

                                    {project.href && (
                                        project.external ? (
                                            <a
                                                href={project.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                                            >
                                                Ver repositorio en GitHub &rarr;
                                            </a>
                                        ) : (
                                            <Link
                                                href={project.href}
                                                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                                            >
                                                Explorar proyecto en vivo &rarr;
                                            </Link>
                                        )
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Stack Técnico */}
                <section id="stack" className="space-y-6">
                    <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                        <h2 className="text-2xl font-extrabold tracking-tight">Habilidades Técnicas</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {SKILL_GROUPS.map((group) => (
                            <div
                                key={group.title}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                            >
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                                    {group.title}
                                </h3>
                                <div className="flex flex-wrap gap-1.5">
                                    {group.items.map((item) => (
                                        <span
                                            key={item}
                                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                                        >
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Educación y Habilidades Blandas */}
                <section id="educacion" className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-lg font-extrabold tracking-tight mb-3">Educación</h2>
                        <p className="font-bold text-slate-900 dark:text-white">
                            Universidad Francisco de Paula Santander (UFPS)
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                            Ingeniero de Sistemas • Graduado en 2022 (Cúcuta, Colombia)
                        </p>
                        <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            Beca-Trabajo (6 meses): Encargado del área de mantenimiento y control de los equipos de computación en la Universidad Francisco de Paula Santander.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-lg font-extrabold tracking-tight mb-3">Liderazgo & Competencias</h2>
                        <div className="flex flex-wrap gap-2">
                            {[
                                'Liderazgo de equipo',
                                'Responsabilidad operativa (Ownership)',
                                'Comunicación asertiva',
                                'Resolución de conflictos',
                                'Code Review & Mentoría',
                                'Trabajo en equipo',
                                'Adaptabilidad',
                                'Aprendizaje continuo',
                            ].map((soft) => (
                                <span
                                    key={soft}
                                    className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300"
                                >
                                    {soft}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500 dark:border-slate-800">
                <p>
                    &copy; {new Date().getFullYear()} Santiago Caballero •{' '}
                    <Link href="/herramientas" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                        Explorar Suite KrynoTools
                    </Link>
                </p>
            </footer>
        </div>
    );
}
