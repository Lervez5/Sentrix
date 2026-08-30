'use client';

import { useState, useCallback, useEffect } from 'react';
import { Cloud, Plus, Server, Trash2, RefreshCw, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';
import type { Environment } from '@/types';
import ProjectSelector from '@/components/ProjectSelector';

export default function EnvironmentsPage() {
    const [projectId, setProjectId] = useState<string | null>(null);
    const [environments, setEnvironments] = useState<Environment[]>([]);
    const [loading, setLoading] = useState(false);

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        if (!projectId) return;
        setLoading(true);
        setError(null);
        try {
            const res = await api.get<Environment[]>(
                `/api/projects/${projectId}/environments`
            );
            setEnvironments(res.data);
        } catch (err) {
            console.error('Failed to load environments', err);
            setError('Failed to load environments for this project.');
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        load();
    }, [load]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!projectId || !name) return;
        setCreating(true);
        setError(null);
        try {
            await api.post(`/api/projects/${projectId}/environments`, {
                name,
                description: description || null,
            });
            setName('');
            setDescription('');
            await load();
        } catch (err) {
            console.error('Failed to create environment', err);
            setError('Failed to create environment.');
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this environment? Linked secrets will be detached.')) return;
        try {
            await api.delete(`/api/environments/${id}`);
            setEnvironments((prev) => prev.filter((e) => e.id !== id));
        } catch (err) {
            console.error('Failed to delete environment', err);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Environments</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        Organize secrets into separate contexts like Production, Staging,
                        and Local — scoped to the selected project.
                    </p>
                </div>
                <ProjectSelector value={projectId} onChange={setProjectId} />
            </header>

            <form
                onSubmit={handleCreate}
                className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-white dark:bg-[#0c0c0c] space-y-4"
            >
                <div className="flex items-center gap-2 text-sm font-semibold">
                    <Plus className="w-4 h-4" /> New environment
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                    <input
                        placeholder="Name (e.g. Production)"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
                    />
                    <input
                        placeholder="Description (optional)"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
                    />
                </div>
                <button
                    type="submit"
                    disabled={creating || !projectId}
                    className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                    {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Create Environment
                </button>
                {error && <p className="text-sm text-red-500">{error}</p>}
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {loading && <div className="text-sm text-zinc-400">Loading…</div>}
                {!loading && environments.length === 0 && (
                    <div className="text-sm text-zinc-500 md:col-span-3">
                        No environments yet for this project.
                    </div>
                )}
                {!loading &&
                    environments.map((env) => (
                        <div
                            key={env.id}
                            className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-white dark:bg-[#0c0c0c] hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors group"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                                    <Server className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-full">
                                    <CheckCircle2 className="w-3 h-3" /> Active
                                </span>
                            </div>
                            <h3 className="text-lg font-bold">{env.name}</h3>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 mb-6">
                                {env.description || 'No description provided.'}
                            </p>
                            <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
                                <span className="flex items-center gap-1.5">
                                    <Cloud className="w-3 h-3" /> Scoped context
                                </span>
                                <button
                                    onClick={() => handleDelete(env.id)}
                                    className="p-2 text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
            </div>
        </div>
    );
}
