'use client';

import Link from 'next/link';
import { ArrowLeft, Sparkles, Shield, ChevronRight, Mail } from 'lucide-react';

interface PremiumPlaceholderProps {
    title: string;
    description: string;
    category?: string;
    showEmail?: boolean;
}

export default function PremiumPlaceholder({ title, description, category = "Sentrix Core", showEmail = true }: PremiumPlaceholderProps) {
    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-1000">
            {/* Background Aesthetic */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-gradient-to-b from-zinc-100 dark:from-zinc-900/50 to-transparent opacity-50 blur-[120px] pointer-events-none" />
            
            <div className="relative z-10 space-y-8 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 animate-in slide-in-from-bottom-4 duration-500">
                    <Sparkles className="w-3 h-3 text-yellow-500" /> {category}
                </div>
                
                <div className="space-y-4">
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-zinc-900 dark:text-white leading-[0.9]">
                        {title}
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 text-lg md:text-xl font-medium leading-relaxed max-w-lg mx-auto">
                        {description}
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                    <Link href="/" className="flex items-center gap-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-8 py-3 rounded-full font-bold text-sm hover:opacity-90 transition-all shadow-xl shadow-zinc-500/10 dark:shadow-white/5">
                        <ArrowLeft className="w-4 h-4" /> Return Home
                    </Link>
                    {showEmail && (
                        <div className="relative group">
                            <input 
                                type="email" 
                                placeholder="Enter your email" 
                                className="pl-12 pr-4 py-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-full text-sm outline-none w-[260px] transition-all focus:ring-2 focus:ring-zinc-200 dark:focus:ring-zinc-800"
                            />
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Proof Counter */}
                <div className="pt-20 grid grid-cols-3 gap-8 opacity-20 group">
                    <div className="space-y-1">
                        <p className="text-2xl font-black tracking-tighter">99.9%</p>
                        <p className="text-[10px] font-black uppercase tracking-widest leading-none">Uptime Proof</p>
                    </div>
                    <div className="space-y-1 border-x border-zinc-200 dark:border-zinc-800 px-8">
                        <p className="text-2xl font-black tracking-tighter">SOC2</p>
                        <p className="text-[10px] font-black uppercase tracking-widest leading-none">Compliance Ready</p>
                    </div>
                    <div className="space-y-1">
                        <p className="text-2xl font-black tracking-tighter">Zero</p>
                        <p className="text-[10px] font-black uppercase tracking-widest leading-none">Trust Architecture</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
