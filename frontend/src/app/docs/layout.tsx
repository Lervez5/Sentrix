'use client';

import DocsSidebar from "@/components/DocsSidebar";
import DocsNavbar from "@/components/DocsNavbar";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export default function DocsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const segments = pathname.split('/').filter(Boolean);

    return (
        <div className="min-h-screen flex flex-col bg-white dark:bg-black font-sans selection:bg-zinc-900 selection:text-white dark:selection:bg-white dark:selection:text-black">
            <DocsNavbar />
            
            <div className="flex-1 flex max-w-[1400px] mx-auto w-full">
                <DocsSidebar />
                
                <main className="flex-1 min-w-0 flex flex-col">
                    {/* Breadcrumbs - Minimalist Next.js Style */}
                    <div className="h-12 flex items-center px-8 lg:px-12 gap-2 text-[11px] font-bold text-zinc-400 sticky top-16 bg-white/80 dark:bg-black/80 backdrop-blur-xl z-40 border-b border-zinc-100 dark:border-zinc-900">
                        <Link href="/docs" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
                            Docs
                        </Link>
                        {segments.length > 1 && segments.slice(1).map((segment, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <ChevronRight className="w-3 h-3 opacity-50" />
                                <span className={i === segments.length - 2 ? "text-zinc-900 dark:text-white" : ""}>
                                    {segment.replace(/-/g, ' ')}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="flex-1 flex">
                        {/* Content Container - Locked to 880px for standard readability */}
                        <div className="flex-1 px-8 lg:px-12 py-12 flex justify-center">
                            <div className="w-full max-w-[880px]">
                                <article className="prose-doc animate-in fade-in slide-in-from-bottom-4 duration-700">
                                    {children}
                                </article>
                                
                            </div>
                        </div>

                        {/* Right Sidebar - TOC Next.js Style */}
                        <aside className="w-64 hidden xl:block flex-shrink-0 border-l border-zinc-100 dark:border-zinc-900 p-12 h-[calc(100vh-112px)] sticky top-28 overflow-y-auto scrollbar-none">
                            <h5 className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-900 dark:text-white mb-6">On this page</h5>
                            <nav className="space-y-4">
                                <ul className="space-y-4 text-[12px] font-bold text-zinc-400">
                                    <li className="text-zinc-900 dark:text-white cursor-pointer hover:underline underline-offset-4">Overview</li>
                                    <li className="cursor-pointer hover:text-zinc-900 dark:hover:text-white transition-colors leading-relaxed">Core Implementation</li>
                                    <li className="cursor-pointer hover:text-zinc-900 dark:hover:text-white transition-colors leading-relaxed">Security Protocols</li>
                                    <li className="cursor-pointer hover:text-zinc-900 dark:hover:text-white transition-colors leading-relaxed">Troubleshooting</li>
                                </ul>
                            </nav>
                            
                            <div className="mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-900 space-y-4">
                                <Link href="#" className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
                                    Edit this page on GitHub
                                </Link>
                                <span className="block text-[10px] font-black uppercase tracking-widest text-zinc-300 dark:text-zinc-800 italic">
                                    Last updated yesterday
                                </span>
                            </div>
                        </aside>
                    </div>
                </main>
            </div>
        </div>
    );
}
