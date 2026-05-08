'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, Github, Search, Command, ExternalLink, X, FileText, Zap, Globe, ChevronRight } from 'lucide-react';

export default function DocsNavbar() {
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setIsSearchOpen((open) => !open);
            }
        };
        document.addEventListener('keydown', down);
        return () => document.removeEventListener('keydown', down);
    }, []);

    const searchResults = [
        { icon: Zap, title: 'Installation Guide', category: 'Getting Started', href: '/docs/installation' },
        { icon: FileText, title: 'Secret Vaults', category: 'Core Architecture', href: '/docs/vaults' },
        { icon: Globe, title: 'Environment Scoping', category: 'Core Architecture', href: '/docs/environments' },
        { icon: Command, title: 'CLI Reference', category: 'CLI Reference', href: '/docs/cli' },
    ];

    return (
        <>
            <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl sticky top-0 z-50 px-6 flex items-center justify-between">
                <div className="flex items-center gap-10">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center transition-transform group-hover:scale-105">
                            <Shield className="w-5 h-5 text-white dark:text-zinc-900" />
                        </div>
                        <span className="font-bold text-xl tracking-tighter">Sentrix</span>
                    </Link>
                    <div className="hidden lg:flex items-center gap-8 border-l border-zinc-200 dark:border-zinc-800 pl-8">
                        <nav className="flex items-center gap-8 text-sm font-bold text-zinc-500">
                            <Link href="/dashboard" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors font-medium">Dashboard</Link>
                            <Link href="/docs" className="text-zinc-900 dark:text-zinc-100 font-bold">Docs</Link>
                            <Link href="/changelog" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors font-medium">Changelog</Link>
                            <Link href="/pricing" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1.5 opacity-60 font-medium">
                                Enterprise <ExternalLink className="w-2.5 h-2.5" />
                            </Link>
                        </nav>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setIsSearchOpen(true)}
                        className="relative group hidden sm:flex items-center w-[300px] text-left"
                    >
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors" />
                        <div className="pl-10 pr-12 py-2 bg-zinc-100/50 dark:bg-zinc-900/50 border border-transparent group-hover:border-zinc-200 dark:group-hover:border-zinc-800 rounded-xl text-xs text-zinc-400 font-medium transition-all w-full">
                            Search documentation...
                        </div>
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-[10px] font-black text-zinc-400 shadow-sm">
                            <Command className="w-2.5 h-2.5" /> K
                        </div>
                    </button>
                    <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-2 hidden sm:block" />
                    <Link href="https://github.com" className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all">
                        <Github className="w-5 h-5" />
                    </Link>
                </div>
            </header>

            {/* High-Fidelity Command Palette Modal */}
            {isSearchOpen && (
                <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4 bg-zinc-900/40 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setIsSearchOpen(false)}>
                    <div className="w-full max-w-2xl bg-white dark:bg-[#0c0c0c] rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden animate-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center px-6 py-4 border-b border-zinc-100 dark:border-zinc-900">
                            <Search className="w-5 h-5 text-zinc-400 mr-3" />
                            <input 
                                autoFocus
                                className="flex-1 bg-transparent text-lg font-medium outline-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400" 
                                placeholder="What do you need to secure?"
                            />
                            <button onClick={() => setIsSearchOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors">
                                <X className="w-4 h-4 text-zinc-400" />
                            </button>
                        </div>
                        <div className="p-4 max-h-[400px] overflow-y-auto">
                            <div className="px-3 mb-3 text-[10px] font-black uppercase tracking-widest text-zinc-400">Documentation</div>
                            <div className="space-y-1">
                                {searchResults.map((result, i) => {
                                    const Icon = result.icon;
                                    return (
                                        <Link 
                                            key={i} 
                                            href={result.href}
                                            onClick={() => setIsSearchOpen(false)}
                                            className="flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-zinc-50 dark:hover:bg-zinc-900 group transition-all"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 group-hover:bg-white dark:group-hover:bg-zinc-800 transition-colors">
                                                <Icon className="w-5 h-5 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{result.title}</p>
                                                <p className="text-[10px] uppercase font-black tracking-widest text-zinc-400">{result.category}</p>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-zinc-300 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0" />
                                        </Link>
                                    )
                                })}
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-zinc-50/50 dark:bg-zinc-900/20 border-t border-zinc-100 dark:border-zinc-900 flex justify-between items-center text-[10px] font-black tracking-widest text-zinc-400">
                            <div className="flex gap-4">
                                <span className="flex items-center gap-1"><Command className="w-2.5 h-2.5" /> F to search</span>
                                <span className="flex items-center gap-1">Esc to close</span>
                            </div>
                            <div className="flex items-center gap-1 text-zinc-900 dark:text-white">
                                <Shield className="w-3 h-3" /> Secure Search Active
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
