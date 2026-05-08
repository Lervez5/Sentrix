'use client';

import { Bell, Search, User, Command } from 'lucide-react';
import { usePathname } from 'next/navigation';

export default function DashboardNavbar() {
    const pathname = usePathname();
    const pageTitle = pathname.split('/').pop()?.replace(/-/g, ' ') || 'Overview';

    return (
        <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-xl flex items-center justify-between px-8 sticky top-0 z-40">
            <div className="flex items-center gap-4">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 capitalize">{pageTitle}</h2>
            </div>

            <div className="flex items-center gap-6">
                <div className="relative group hidden md:block">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-100 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search workspace..."
                        className="pl-10 pr-12 py-2 bg-zinc-100/50 dark:bg-zinc-900/50 border border-transparent focus:border-zinc-200 dark:focus:border-zinc-800 rounded-xl text-xs outline-none transition-all w-64 font-medium"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-[10px] font-black text-zinc-400">
                        <Command className="w-2.5 h-2.5" /> K
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <button className="w-10 h-10 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all flex items-center justify-center relative">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white dark:border-[#0a0a0a]"></span>
                    </button>
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity border border-zinc-800 dark:border-zinc-200 shadow-lg shadow-zinc-500/10">
                        <User className="w-5 h-5 text-white dark:text-zinc-900" />
                    </div>
                </div>
            </div>
        </header>
    );
}
