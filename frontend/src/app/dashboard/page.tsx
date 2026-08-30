'use client';

import { Key, Shield, Folder, Plus, Activity, Loader2, X, Lock, Globe } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import type { Stats } from '@/types';

export default function DashboardOverview() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<Stats | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/projects');
            setProjects(res.data);
        } catch (err) {
            console.error('Failed to fetch projects:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
        api
            .get<Stats>('/api/stats')
            .then((res) => setStats(res.data))
            .catch((err) => console.error('Failed to load stats', err));
    }, []);

    return (
        <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back to Sentrix</h1>
                    <p className="text-zinc-500 dark:text-zinc-400">Manage your isolated secret workspaces like GitHub repos.</p>
                </div>
                <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-sm"
                >
                    <Plus className="w-4 h-4" /> New Project
                </button>
            </header>

            {isCreateModalOpen && (
                <CreateProjectModal 
                    onClose={() => setIsCreateModalOpen(false)} 
                    onSuccess={() => {
                        setIsCreateModalOpen(false);
                        fetchProjects();
                    }} 
                />
            )}

            {/* GitHub-style Projects List */}
            <div className="space-y-6">
                <h3 className="text-xl font-bold tracking-tight">Your Projects</h3>
                {loading ? (
                    <div className="animate-pulse space-y-4">
                        <div className="h-32 bg-zinc-100 dark:bg-zinc-900 rounded-xl"></div>
                        <div className="h-32 bg-zinc-100 dark:bg-zinc-900 rounded-xl"></div>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                        {projects.map((project: any) => (
                            <Link href={`/dashboard/projects/${project.id}`} key={project.id} className="block group">
                                <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all h-full flex flex-col">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <Folder className="w-6 h-6 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors" />
                                            <span className="font-bold text-lg">{project.name}</span>
                                        </div>
                                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                            Active
                                        </span>
                                    </div>
                                    <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6 flex-1">
                                        {project.description || 'No description provided.'}
                                    </p>
                                    <div className="flex items-center gap-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">
                                        <div className="flex items-center gap-1.5">
                                            <Key className="w-3.5 h-3.5" /> Managed Vault
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Shield className="w-3.5 h-3.5" /> High Entropy
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            {/* Stats Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-zinc-200 dark:border-zinc-800">
                {[
                    { icon: <Key className="w-5 h-5" />, label: "Total Secrets", value: stats ? String(stats.secrets) : "—", color: "text-blue-500" },
                    { icon: <Shield className="w-5 h-5" />, label: "Active Envs", value: stats ? String(stats.environments) : "—", color: "text-green-500" },
                    { icon: <Folder className="w-5 h-5" />, label: "Projects", value: stats ? String(stats.projects) : "—", color: "text-yellow-500" },
                    { icon: <Activity className="w-5 h-5" />, label: "API Keys", value: "—", color: "text-purple-500" }
                ].map((stat, i) => (
                    <div key={i} className="p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent">
                        <div className={`${stat.color} mb-4`}>{stat.icon}</div>
                        <div className="text-2xl font-bold mb-1 tabular-nums">{stat.value}</div>
                        <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">{stat.label}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function CreateProjectModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/api/projects', { name, description });
            onSuccess();
        } catch (err) {
            console.error('Failed to create project:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-8 animate-in zoom-in duration-300 slide-in-from-bottom-8">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold tracking-tight">Create New Project</h2>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 text-sm">Organize your secrets into a new isolated workspace.</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Project Name</label>
                        <input
                            required
                            autoFocus
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400"
                            placeholder="e.g. backend-api"
                        />
                    </div>
                    <div className="space-y-3">
                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500 ml-1">Visibility</label>
                        <div className="grid grid-cols-2 gap-4">
                            <button 
                                type="button"
                                onClick={() => {/* Future visibility state */}}
                                className="flex items-center gap-3 p-4 rounded-2xl border-2 border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-900 text-left transition-all"
                            >
                                <Lock className="w-5 h-5 text-zinc-900 dark:text-zinc-100" />
                                <div>
                                    <p className="font-bold text-sm">Private</p>
                                    <p className="text-[10px] text-zinc-500">Only you can access</p>
                                </div>
                            </button>
                            <button 
                                type="button"
                                disabled
                                className="flex items-center gap-3 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-left opacity-40 cursor-not-allowed"
                            >
                                <Globe className="w-5 h-5 text-zinc-400" />
                                <div>
                                    <p className="font-bold text-sm">Public</p>
                                    <p className="text-[10px] text-zinc-500">Soon for teams</p>
                                </div>
                            </button>
                        </div>
                    </div>
                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 rounded-xl font-bold border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || !name}
                            className="flex-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-3 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg"
                        >
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Project'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
