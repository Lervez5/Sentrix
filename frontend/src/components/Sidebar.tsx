'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Shield,
    LayoutDashboard,
    Cloud,
    Key,
    Activity,
    BookOpen,
    LogOut,
    Settings,
    Edit
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { logout } from '@/lib/auth';

const NAV_ITEMS = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Environments', href: '/dashboard/environments', icon: Cloud },
    { name: 'API Keys', href: '/dashboard/api-keys', icon: Key },
    { name: 'Sessions', href: '/dashboard/sessions', icon: Activity },
    { name: 'Audit Log', href: '/dashboard/logs', icon: Activity },
    { name: 'Content Admin', href: '/dashboard/cms', icon: Edit },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0c0c0c] flex flex-col h-full sticky top-0">
            <div className="p-6">
                <Link href="/" className="flex items-center gap-2 mb-2">
                    <Shield className="w-6 h-6 text-zinc-900 dark:text-zinc-100" />
                    <span className="font-bold text-xl tracking-tighter">Sentrix</span>
                </Link>
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest pl-8">Console</span>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all group",
                                isActive
                                    ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm border border-zinc-200 dark:border-zinc-800"
                                    : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                            )}
                        >
                            <Icon className={cn("w-4 h-4", isActive ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-400 dark:text-zinc-600 group-hover:text-zinc-900 dark:group-hover:text-zinc-100")} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 space-y-1 mt-auto border-t border-zinc-200 dark:border-zinc-800">
                <Link href="/docs" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                    <BookOpen className="w-4 h-4" /> Documentation
                </Link>
                <Link href="/dashboard/settings" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                    <Settings className="w-4 h-4" /> Settings
                </Link>
                <button
                    onClick={() => logout()}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors mt-2"
                >
                    <LogOut className="w-4 h-4" /> Log out
                </button>
            </div>
        </aside>
    );
}
