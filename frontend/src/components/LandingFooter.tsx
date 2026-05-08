'use client';

import Link from 'next/link';
import { Shield, Github } from 'lucide-react';

export default function LandingFooter() {
    return (
        <footer className="py-20 px-6 border-t border-zinc-100 dark:border-zinc-900 bg-white dark:bg-[#0a0a0a]">
            <div className="container mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
                    <div className="col-span-2 lg:col-span-2 space-y-6">
                        <Link href="/" className="flex items-center gap-2 group">
                            <Shield className="w-6 h-6 transition-transform group-hover:rotate-12" />
                            <span className="font-bold text-xl tracking-tighter">Sentrix</span>
                        </Link>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed max-w-xs font-medium">
                            The decentralized foundation for secure secrets management and modern engineering teams.
                        </p>
                        <div className="flex gap-4">
                            <Link href="https://github.com" className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                                <Github className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100">Product</h5>
                        <ul className="space-y-3 text-sm font-bold text-zinc-500">
                            <li><Link href="/docs" className="hover:text-zinc-900 dark:hover:text-zinc-100">Documentation</Link></li>
                            <li><Link href="/pricing" className="hover:text-zinc-900 dark:hover:text-zinc-100">Pricing</Link></li>
                            <li><Link href="/changelog" className="hover:text-zinc-900 dark:hover:text-zinc-100">Changelog</Link></li>
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100">Company</h5>
                        <ul className="space-y-3 text-sm font-bold text-zinc-500">
                            <li><Link href="/about" className="hover:text-zinc-900 dark:hover:text-zinc-100">About</Link></li>
                            <li><Link href="/blog" className="hover:text-zinc-900 dark:hover:text-zinc-100">Blog</Link></li>
                            <li><Link href="/careers" className="hover:text-zinc-900 dark:hover:text-zinc-100">Careers</Link></li>
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h5 className="text-[10px] font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100">Legal</h5>
                        <ul className="space-y-3 text-sm font-bold text-zinc-500">
                            <li><Link href="/privacy" className="hover:text-zinc-900 dark:hover:text-zinc-100">Privacy</Link></li>
                            <li><Link href="/terms" className="hover:text-zinc-900 dark:hover:text-zinc-100">Terms</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="pb-10 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
                    <p>© 2026 Sentrix Security Systems LLC</p>
                    <div className="flex gap-8 text-emerald-500">
                        <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Status: Operational</span>
                        <span className="text-zinc-400">Security: SOC2 Certified</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
