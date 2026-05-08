'use client';

import { useState, useEffect } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { 
    LayoutDashboard, 
    Lock, 
    Settings as SettingsIcon, 
    Activity, 
    Globe, 
    ChevronRight,
    ArrowLeft,
    ShieldCheck,
    Loader2
} from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
    const params = useParams();
    const pathname = usePathname();
    const router = useRouter();
    const projectId = params.id as string;
    
    const [project, setProject] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                // In the future, we'll have a specific /api/projects/:id endpoint
                // For now, we fetch all and find the one (or just use mock name if needed)
                const res = await api.get('/api/projects');
                const found = res.data.find((p: any) => p.id === projectId);
                setProject(found || { name: 'Repository', description: 'Loading...' });
            } catch (err) {
                console.error('Failed to fetch project info:', err);
            } finally {
                setLoading(false);
            }
        };
        if (projectId) fetchProject();
    }, [projectId]);

    const tabs = [
        { name: 'Secrets', href: `/dashboard/projects/${projectId}`, icon: Lock },
        { name: 'Environments', href: `/dashboard/projects/${projectId}/environments`, icon: Globe },
        { name: 'Activity', href: `/dashboard/projects/${projectId}/activity`, icon: Activity },
        { name: 'Settings', href: `/dashboard/projects/${projectId}/settings`, icon: SettingsIcon },
    ];

    if (loading) {
        return (
            <div className="h-[60vh] flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-300" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Professional Repository Header */}
            <header className="space-y-6">
                <nav className="flex items-center gap-2 text-sm">
                    <Link href="/dashboard" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors flex items-center gap-1.5 font-medium">
                        <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-300" />
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{project?.name}</span>
                </nav>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6">
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 shadow-sm transition-transform hover:scale-105">
                                <ShieldCheck className="w-6 h-6 text-zinc-400" />
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h1 className="text-3xl font-extrabold tracking-tight">{project?.name}</h1>
                                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-700">
                                        Private Vault
                                    </span>
                                </div>
                                <p className="text-zinc-500 dark:text-zinc-400 max-w-2xl mt-1 text-sm font-medium">
                                    {project?.description || 'Managed security workspace for isolated environmental secrets.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* GitHub-style Tab Navigation */}
                <div className="border-b border-zinc-200 dark:border-zinc-800 -mx-4 px-4 overflow-x-auto scrollbar-none">
                    <div className="flex items-center gap-1">
                        {tabs.map((tab) => {
                            const isActive = pathname === tab.href;
                            const Icon = tab.icon;
                            return (
                                <Link
                                    key={tab.name}
                                    href={tab.href}
                                    className={`
                                        flex items-center gap-2 px-4 py-3 text-sm font-bold transition-all border-b-2 -mb-px hover:bg-zinc-50 dark:hover:bg-zinc-900/50 rounded-t-xl
                                        ${isActive 
                                            ? 'border-zinc-900 dark:border-zinc-100 text-zinc-900 dark:text-zinc-100 bg-zinc-50 dark:bg-zinc-900/40' 
                                            : 'border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                                        }
                                    `}
                                >
                                    <Icon className={`w-4 h-4 ${isActive ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400'}`} />
                                    {tab.name}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </header>

            <main className="min-h-[50vh]">
                {children}
            </main>
        </div>
    );
}
