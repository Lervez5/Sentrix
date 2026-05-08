'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ChevronRight, ChevronDown, CheckCircle2, ShieldCheck, Cpu, Star, Box, Zap, Lock, Terminal, Globe, BookOpen } from 'lucide-react';

import { DOCS_NAV } from '@/lib/docs-nav';

export default function DocsSidebar() {
    const pathname = usePathname();
    const [collapsedSections, setCollapsedSections] = useState<string[]>([]);

    // Auto-expand the section containing the active link
    useEffect(() => {
        const activeSection = DOCS_NAV.find(section => 
            section.items.some(item => item.href === pathname)
        );
        if (activeSection) {
            setCollapsedSections(prev => prev.filter(t => t !== activeSection.title));
        }
    }, [pathname]);

    const toggleSection = (title: string) => {
        setCollapsedSections(prev => 
            prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
        );
    };

    return (
        <aside className="w-64 hidden lg:block flex-shrink-0 bg-white dark:bg-black sticky top-16 h-[calc(100vh-64px)] overflow-y-auto px-4 py-12 border-r border-zinc-100 dark:border-zinc-900 scrollbar-none">
            <div className="space-y-10">
                {/* Global Status */}
                <div className="px-3 mb-4">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Infrastructure: Stable
                    </div>
                </div>

                {DOCS_NAV.map((section, i) => {
                    const isCollapsed = collapsedSections.includes(section.title);
                    return (
                        <div key={i} className="space-y-3">
                            <button 
                                onClick={() => toggleSection(section.title)}
                                className="w-full flex items-center justify-between px-3 text-[11px] font-black uppercase tracking-[0.18em] text-zinc-900 dark:text-zinc-100 group transition-all"
                            >
                                <span className={cn(isCollapsed && "text-zinc-500")}>{section.title}</span>
                                {isCollapsed ? <ChevronRight className="w-3 h-3 text-zinc-400 group-hover:text-zinc-900 transition-colors" /> : <ChevronDown className="w-3 h-3 text-zinc-400" />}
                            </button>
                            
                            {!isCollapsed && (
                                <ul className="space-y-0.5 border-l border-zinc-100 dark:border-zinc-900 ml-3.5">
                                    {section.items.map((item, j) => {
                                        const isActive = pathname === item.href;
                                        return (
                                            <li key={j}>
                                                <Link
                                                    href={item.href}
                                                    className={cn(
                                                        "group flex items-center px-4 py-2 text-[13px] font-bold transition-all border-l -ml-px",
                                                        isActive 
                                                            ? "text-zinc-900 dark:text-white border-zinc-900 dark:border-white bg-zinc-50 dark:bg-zinc-900/40" 
                                                            : "text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-300 border-transparent hover:border-zinc-200 dark:hover:border-zinc-800"
                                                    )}
                                                >
                                                    <span className="truncate">{item.name}</span>
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    )
                })}
            </div>
            
            {/* Sidebar Footer */}
            <div className="mt-16 pt-10 border-t border-zinc-100 dark:border-zinc-900 px-3 pb-24">
                <div className="p-5 rounded-3xl bg-zinc-900 text-white relative overflow-hidden group">
                    <Star className="w-12 h-12 absolute -right-4 -bottom-4 text-white/5 group-hover:rotate-12 transition-transform duration-700" />
                    <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500 mb-2">Pro Plan</p>
                    <p className="text-xs font-bold leading-tight mb-4">Unlimited projects and 5GB secret storage.</p>
                    <Link href="/pricing" className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1 group/btn">
                        Upgrade Now <ChevronRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
                    </Link>
                </div>
            </div>
        </aside>
    );
}
