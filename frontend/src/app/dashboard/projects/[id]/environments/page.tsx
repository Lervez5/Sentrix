'use client';

import { useState, useEffect } from 'react';
import { Plus, Server, CheckCircle2, Globe, Box, Shield, Trash2, Loader2, X } from 'lucide-react';
import { useParams } from 'next/navigation';
import api from '@/lib/api';

export default function ProjectEnvironments() {
    const params = useParams();
    const projectId = params.id as string;
    
    const [environments, setEnvironments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchEnvironments = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/api/projects/${projectId}/environments`);
            setEnvironments(res.data);
        } catch (err) {
            console.error('Failed to fetch environments:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (projectId) fetchEnvironments();
    }, [projectId]);

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this environment? Secrets scoped to it will be unassigned.')) return;
        try {
            await api.delete(`/api/environments/${id}`);
            fetchEnvironments();
        } catch (err) {
            console.error('Failed to delete environment:', err);
        }
    };

    const getIcon = (name: string) => {
        const n = name.toLowerCase();
        if (n.includes('prod')) return <Shield className="w-6 h-6 text-emerald-500" />;
        if (n.includes('stag') || n.includes('preview')) return <Server className="w-6 h-6 text-blue-500" />;
        return <Box className="w-6 h-6 text-yellow-500" />;
    };

    const getColors = (name: string) => {
        const n = name.toLowerCase();
        if (n.includes('prod')) return { color: 'text-emerald-500', bg: 'bg-emerald-500/10' };
        if (n.includes('stag') || n.includes('preview')) return { color: 'text-blue-500', bg: 'bg-blue-500/10' };
        return { color: 'text-yellow-500', bg: 'bg-yellow-500/10' };
    };

    return (
        <div className="max-w-6xl space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h3 className="text-xl font-bold tracking-tight">Environments</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Define deployment contexts and isolated secret overrides for this workspace.</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 hover:opacity-90 transition-all shadow-lg active:scale-95"
                >
                    <Plus className="w-4 h-4" /> Add Context
                </button>
            </header>

            {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4 text-zinc-400">
                    <Loader2 className="w-10 h-10 animate-spin" />
                    <p className="font-medium">Fetching environments...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {environments.map((env) => {
                        const { color, bg } = getColors(env.name);
                        return (
                            <div 
                                key={env.id} 
                                className="p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0c] hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group flex flex-col h-full shadow-sm"
                            >
                                <div className="flex items-center justify-between mb-6">
                                    <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center border border-zinc-100 dark:border-zinc-800 transition-transform group-hover:scale-110 duration-500`}>
                                        {getIcon(env.name)}
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${bg} ${color} border border-transparent group-hover:border-current transition-all`}>
                                        Active
                                    </span>
                                </div>

                                <h4 className="text-lg font-bold mb-2">{env.name}</h4>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed flex-1">
                                    {env.description || 'Flexible context for internal testing and CI/CD pipelines.'}
                                </p>

                                <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                        <Globe className="w-3.5 h-3.5" /> Context Scoped
                                    </div>
                                    <button 
                                        onClick={() => handleDelete(env.id)}
                                        className="p-2 rounded-xl text-zinc-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}

                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="p-8 rounded-3xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/10 hover:bg-zinc-50 dark:hover:bg-zinc-900/10 flex flex-col items-center justify-center gap-3 transition-colors group min-h-[300px]"
                    >
                        <div className="w-12 h-12 rounded-full border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:bg-zinc-900 dark:group-hover:bg-zinc-100 group-hover:text-white dark:group-hover:text-zinc-900 transition-all duration-300">
                            <Plus className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-zinc-400">Create New Context</span>
                    </button>
                </div>
            )}
            
            <div className="p-8 rounded-3xl bg-zinc-950 text-white flex items-center justify-between shadow-2xl relative overflow-hidden group">
                <div className="relative z-10">
                    <h3 className="text-xl font-bold mb-1">Scale with Environments</h3>
                    <p className="text-zinc-400 text-sm max-w-lg">
                        Define custom hierarchies and cascading secret resolution for complex microservice architectures.
                    </p>
                </div>
                <Globe className="w-24 h-24 text-zinc-900 absolute -right-4 -bottom-4 transition-transform group-hover:rotate-12 duration-1000" />
                <button className="bg-white text-zinc-950 px-6 py-3 rounded-2xl font-bold text-sm relative z-10 hover:opacity-90 active:scale-95 transition-all">
                    Upgrade Workspace
                </button>
            </div>

            {isModalOpen && (
                <AddEnvironmentModal 
                    projectId={projectId}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        setIsModalOpen(false);
                        fetchEnvironments();
                    }}
                />
            )}
        </div>
    );
}

function AddEnvironmentModal({ projectId, onClose, onSuccess }: { projectId: string, onClose: () => void, onSuccess: () => void }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post(`/api/projects/${projectId}/environments`, { name, description });
            onSuccess();
        } catch (err) {
            console.error('Failed to create environment:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-8 animate-in zoom-in duration-300 slide-in-from-bottom-8">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold tracking-tight">Add New Context</h2>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 text-sm">Create a new deployment scope for your project's secrets.</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Context Name</label>
                        <input
                            required
                            autoFocus
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400 font-bold text-sm"
                            placeholder="e.g. Production"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Description (Optional)</label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400 font-medium text-sm"
                            placeholder="What is this environment used for?"
                        />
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
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Context'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
