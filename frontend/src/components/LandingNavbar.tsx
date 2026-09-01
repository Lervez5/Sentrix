'use client';

import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function LandingNavbar() {
    return (
        <header className="fixed top-0 w-full z-50 bg-white/70 dark:bg-[#0a0a0a]/70 backdrop-blur-xl border-b border-zinc-100 dark:border-zinc-900">
            <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-10">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center transition-transform group-hover:rotate-12">
                            <Shield className="w-5 h-5 text-white dark:text-zinc-900" />
                        </div>
                        <span className="font-bold text-xl tracking-tighter">Sentrix</span>
                    </Link>
                    <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-zinc-500">
                        <Link href="/docs" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Docs</Link>
                        <Link href="/docs/cli" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">CLI</Link>
                        <Link href="/docs/api-reference" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">API</Link>
                        <Link href="/docs/architecture" className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">Security</Link>
                    </nav>
                </div>
                <div className="flex items-center gap-4">
                    <Link
                        href="/login"
                        className="text-sm font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors hidden sm:block"
                    >
                        Log in
                    </Link>
                    <Link
                        href="/register"
                        className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-2.5 rounded-full text-sm font-black hover:scale-105 transition-all active:scale-95 shadow-lg shadow-zinc-500/10 uppercase tracking-widest text-center"
                    >
                        Get Started
                    </Link>
                </div>
            </div>
        </header>
    );
}
