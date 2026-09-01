import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';
import {
    Cpu,
    ChevronLeft,
    ChevronRight,
    Terminal,
    ShieldAlert,
    Github,
    Clock,
    FileText,
} from 'lucide-react';
import { ALL_DOCS } from '@/lib/docs-nav';
import { buildDoc } from '@/components/docs/mdx';
import { mdxComponents } from '@/components/docs/mdx-components';
import fs from 'fs/promises';
import path from 'path';

const DOCS_DIR = path.join(process.cwd(), '..', 'docs');

function mdxToTitle(slug: string): string {
    return slug
        .split('/')
        .pop()!
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
}

function stripMdx(md: string): string {
    let out = md;
    if (out.startsWith('---')) {
        const end = out.indexOf('\n---', 3);
        if (end > -1) out = out.slice(end + 4);
    }
    out = out.replace(/^import\s+.*$/gm, '');
    return out.trim();
}

async function readDoc(slugStr: string) {
    const filePath = path.join(DOCS_DIR, `${slugStr}.mdx`);
    try {
        const raw = await fs.readFile(filePath, 'utf8');
        const body = stripMdx(raw);
        const { source, toc } = buildDoc(body);
        return {
            title: mdxToTitle(slugStr),
            content: source,
            toc,
            raw: body,
        };
    } catch {
        return null;
    }
}

function estimateReadingMinutes(md: string): number {
    const words = md
        .replace(/```[\s\S]*?```/g, '')
        .replace(/[#*_`>\[\]()|]/g, ' ')
        .split(/\s+/)
        .filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
}

function pageDescription(_slugStr: string, raw: string): string {
    const lines = raw.split('\n');
    for (const line of lines) {
        const t = line.trim();
        if (!t) continue;
        if (t.startsWith('#')) continue;
        if (t.startsWith('```')) continue;
        if (t.startsWith('|')) continue;
        if (t.startsWith('>')) continue;
        if (t.length < 20) continue;
        return t.length > 200 ? t.slice(0, 197) + '…' : t;
    }
    return 'Sentrix developer documentation.';
}

export default async function DocsPage({ params }: { params: Promise<{ slug?: string[] }> }) {
    const { slug } = await params;
    // When no slug is provided, serve the "introduction" page as the
    // Getting Started hub. This mirrors the Next.js docs pattern where
    // /docs/app/getting-started is itself an mdx page, not a separate
    // hand-rolled index.
    const slugStr = slug?.join('/') || 'introduction';
    const currentPath = `/docs${slug && slug.length > 0 ? `/${slugStr}` : ''}`;

    const data = await readDoc(slugStr);
    const titleCase = mdxToTitle(slugStr);
    const currentIndex = ALL_DOCS.findIndex((doc) => doc.href === currentPath);
    const prevDoc = currentIndex > 0 ? ALL_DOCS[currentIndex - 1] : null;
    const nextDoc = currentIndex !== -1 && currentIndex < ALL_DOCS.length - 1 ? ALL_DOCS[currentIndex + 1] : null;

    if (!data) {
        return (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="mb-10">
                    <div className="flex items-center gap-2 text-emerald-500 mb-4 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 w-fit text-[10px] font-black uppercase tracking-widest">
                        <Cpu className="w-3 h-3" /> System Status: Online
                    </div>
                    <h1 className="text-5xl font-extrabold tracking-tight mb-4">{titleCase}</h1>
                    <p className="text-xl text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed max-w-2xl">
                        We&apos;re currently documenting this feature. Sentrix core architecture is expanding rapidly.
                    </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-6 mb-12">
                    <div className="p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 space-y-4">
                        <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-fit shadow-sm">
                            <Terminal className="w-6 h-6 text-zinc-400" />
                        </div>
                        <h3 className="font-bold text-lg">CLI Documentation</h3>
                        <p className="text-sm text-zinc-500">Learn how to manage your project vaults directly from your terminal using our Rust-based CLI.</p>
                        <Link href="/docs/cli" className="text-xs font-black uppercase tracking-widest hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1">
                            Explore CLI &rarr;
                        </Link>
                    </div>
                    <div className="p-8 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 space-y-4">
                        <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-fit shadow-sm">
                            <ShieldAlert className="w-6 h-6 text-zinc-400" />
                        </div>
                        <h3 className="font-bold text-lg">Security Architecture</h3>
                        <p className="text-sm text-zinc-500">Deep dive into how Sentrix protects secrets at rest and in transit, and what it does not protect.</p>
                        <Link href="/docs/architecture" className="text-xs font-black uppercase tracking-widest hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1">
                            Read Architecture &rarr;
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const description = pageDescription(slugStr, data.raw);
    const readingMinutes = estimateReadingMinutes(data.raw);
    const isHub = currentPath === '/docs' || currentPath === '/docs/';

    return (
        <article className="animate-in fade-in duration-500">
            {!isHub && (
                <header className="mb-10 pb-8 border-b border-zinc-100 dark:border-zinc-900">
                    <div className="flex flex-wrap items-center gap-2 mb-4 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                        <FileText className="w-3 h-3" />
                        <span>Documentation</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-[1.05]">
                        {data.title}
                    </h1>
                    <p className="mt-4 text-lg text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-2xl">
                        {description}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold uppercase tracking-widest text-zinc-400">
                        <span className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            {readingMinutes} min read
                        </span>
                        <a
                            href={`https://github.com/sentrix/sentrix/edit/main/docs/${slugStr}.mdx`}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                        >
                            <Github className="w-3 h-3" /> Edit on GitHub
                        </a>
                    </div>
                </header>
            )}

            <div>
                <MDXRemote source={data.content} components={mdxComponents} />
            </div>

            <footer className="mt-20 pt-10 border-t border-zinc-100 dark:border-zinc-900 pb-20">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {prevDoc && currentIndex > 0 && currentPath !== '/docs' && currentPath !== '/docs/' ? (
                        <Link
                            href={prevDoc.href}
                            className="group flex flex-col items-start gap-2 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all"
                        >
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1">
                                <ChevronLeft className="w-3 h-3 transition-transform group-hover:-translate-x-1" />
                                Previous
                            </p>
                            <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                {prevDoc.name}
                            </p>
                        </Link>
                    ) : (
                        <div />
                    )}

                    {nextDoc ? (
                        <Link
                            href={nextDoc.href}
                            className="group flex flex-col items-end gap-2 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all text-right"
                        >
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1">
                                Next
                                <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                            </p>
                            <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                {nextDoc.name}
                            </p>
                        </Link>
                    ) : (
                        <div />
                    )}
                </div>
            </footer>
        </article>
    );
}
