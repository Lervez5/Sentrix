'use client';

import Link from 'next/link';
import { Shield, Github, BookOpen, Terminal, Server, FileCode } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function LandingFooter() {
    return (
        <footer className="py-20 px-6 border-t border-zinc-100 dark:border-zinc-900 bg-white dark:bg-[#0a0a0a]">
            <div className="container mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-20">
                    <div className="col-span-2 space-y-6">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center transition-transform group-hover:rotate-12">
                                <Shield className="w-5 h-5 text-white dark:text-zinc-900" />
                            </div>
                            <span className="font-bold text-xl tracking-tighter">Sentrix</span>
                        </Link>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed max-w-xs font-medium">
                            Self-hosted secrets management. Rust API, native CLI, web dashboard.
                        </p>
                        <div className="flex gap-4">
                            <Link
                                href="https://github.com"
                                aria-label="GitHub"
                                className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                            >
                                <Github className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100">Product</h5>
                        <ul className="space-y-3 text-sm font-bold text-zinc-500">
                            <li>
                                <Link href="/docs" className="hover:text-zinc-900 dark:hover:text-zinc-100 inline-flex items-center gap-2">
                                    <BookOpen className="w-3.5 h-3.5" /> Documentation
                                </Link>
                            </li>
                            <li>
                                <Link href="/docs/cli" className="hover:text-zinc-900 dark:hover:text-zinc-100 inline-flex items-center gap-2">
                                    <Terminal className="w-3.5 h-3.5" /> CLI
                                </Link>
                            </li>
                            <li>
                                <Link href="/docs/api-reference" className="hover:text-zinc-900 dark:hover:text-zinc-100 inline-flex items-center gap-2">
                                    <FileCode className="w-3.5 h-3.5" /> REST API
                                </Link>
                            </li>
                            <li>
                                <Link href="/dashboard" className="hover:text-zinc-900 dark:hover:text-zinc-100 inline-flex items-center gap-2">
                                    <Server className="w-3.5 h-3.5" /> Dashboard
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100">Get started</h5>
                        <ul className="space-y-3 text-sm font-bold text-zinc-500">
                            <li><Link href="/register" className="hover:text-zinc-900 dark:hover:text-zinc-100">Create account</Link></li>
                            <li><Link href="/login" className="hover:text-zinc-900 dark:hover:text-zinc-100">Sign in</Link></li>
                            <li><Link href="/docs/installation" className="hover:text-zinc-900 dark:hover:text-zinc-100">Install guide</Link></li>
                            <li><Link href="/docs/getting-started" className="hover:text-zinc-900 dark:hover:text-zinc-100">Quick start</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
                    <p>© 2026 Sentrix</p>
                    <div className="flex gap-6 items-center text-emerald-500">
                        <span className="flex items-center gap-1.5">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                            </span>
                            Status: Operational
                        </span>
                        <span className="text-zinc-400">AES-256-GCM · Argon2id</span>
                    </div>
                    <ThemeToggle />
                </div>
            </div>
        </footer>
    );
}
