import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Link from 'next/link';
import { AlertCircle, Terminal, BookOpen, ShieldAlert, Cpu, ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_DOCS } from '@/lib/docs-nav';

export default async function DocsPage({ params }: { params: Promise<{ slug?: string[] }> }) {
    const { slug } = await params;
    const slugStr = slug?.join('/') || 'introduction';
    const currentPath = `/docs${slug && slug.length > 0 ? `/${slugStr}` : ''}`;
    
    let data = null;
    try {
        const res = await fetch(`http://127.0.0.1:8080/api/content/doc/${slugStr}`, { cache: 'no-store' });
        if (res.ok) {
            data = await res.json();
        }
    } catch (err) {
        console.error('Backend fetch failed for doc:', slugStr, err);
    }

    const titleCase = slugStr.split('/').pop()?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

    // Calculate dynamic navigation
    const currentIndex = ALL_DOCS.findIndex(doc => doc.href === currentPath);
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
                        We're currently documenting this feature. Sentrix core architecture is expanding rapidly.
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
                        <h3 className="font-bold text-lg">Zero-Trust Model</h3>
                        <p className="text-sm text-zinc-500">Deep dive into our cryptographic proof system and how we ensure your secrets never leak.</p>
                        <Link href="/docs/zero-trust" className="text-xs font-black uppercase tracking-widest hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1">
                            Read Architecture &rarr;
                        </Link>
                    </div>
                </div>

                <div className="p-8 rounded-3xl bg-zinc-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative group">
                    <div className="relative z-10">
                        <h4 className="text-xl font-bold mb-2">Want to contribute?</h4>
                        <p className="text-zinc-400 text-sm max-w-md">Sentrix documentation is powered by MDX files in the <code>/docs</code> directory. Feel free to submit a PR!</p>
                    </div>
                    <button className="bg-white text-zinc-950 px-8 py-4 rounded-2xl font-bold text-sm hover:scale-105 transition-all active:scale-95 shadow-xl shrink-0">
                        Edit on GitHub
                    </button>
                    <BookOpen className="w-32 h-32 text-zinc-800 absolute -right-8 -bottom-8 group-hover:rotate-12 transition-transform duration-1000" />
                </div>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-500 max-w-4xl">
            <header className="mb-16">
                <div className="flex items-center gap-2 text-emerald-500 mb-6 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 w-fit text-[9px] font-black uppercase tracking-[0.2em]">
                    <BookOpen className="w-3 h-3" /> Technical Documentation
                </div>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white leading-[1.1]">
                    {data.title || titleCase}
                </h1>
            </header>

            <div className="prose dark:prose-invert max-w-none prose-headings:scroll-mt-28 prose-headings:font-bold prose-headings:tracking-tight prose-a:text-emerald-500 prose-pre:bg-zinc-950 dark:prose-pre:bg-black prose-pre:border prose-pre:border-zinc-200 dark:prose-pre:border-zinc-800 prose-pre:rounded-2xl prose-p:text-zinc-600 dark:prose-p:text-zinc-400 prose-p:leading-relaxed prose-li:text-zinc-600 dark:prose-li:text-zinc-400">
                <MDXRemote source={data.content || ''} />
            </div>

            <footer className="mt-24 pt-12 border-t border-zinc-100 dark:border-zinc-900 pb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {prevDoc ? (
                        <Link href={prevDoc.href} className="flex flex-col items-start gap-2 p-8 rounded-[2rem] border border-zinc-100 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/20 hover:bg-zinc-100 dark:hover:bg-zinc-900/40 transition-all group">
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1">
                                <ChevronLeft className="w-3 h-3 transition-transform group-hover:-translate-x-1" /> Previous
                            </p>
                            <h4 className="text-lg font-bold group-hover:text-emerald-500 transition-colors">{prevDoc.name}</h4>
                        </Link>
                    ) : <div />}

                    {nextDoc ? (
                        <Link href={nextDoc.href} className="flex flex-col items-end gap-2 p-8 rounded-[2rem] border border-zinc-100 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/20 hover:bg-zinc-100 dark:hover:bg-zinc-900/40 transition-all group text-right">
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 flex items-center gap-1">
                                Next <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                            </p>
                            <h4 className="text-lg font-bold group-hover:text-emerald-500 transition-colors">{nextDoc.name}</h4>
                        </Link>
                    ) : <div />}
                </div>
            </footer>
        </div>
    );
}
