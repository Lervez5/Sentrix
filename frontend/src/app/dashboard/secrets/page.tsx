'use client';

import { useState, useCallback, useEffect } from 'react';
import { Lock, Plus, Trash2, Eye, EyeOff, KeyRound, RefreshCw } from 'lucide-react';
import api from '@/lib/api';
import type { DecryptedKey, Environment } from '@/types';
import ProjectSelector from '@/components/ProjectSelector';

export default function SecretsPage() {
    const [projectId, setProjectId] = useState<string | null>(null);
    const [secrets, setSecrets] = useState<DecryptedKey[]>([]);
    const [environments, setEnvironments] = useState<Environment[]>([]);
    const [loading, setLoading] = useState(false);
    const [revealed, setRevealed] = useState<Record<string, boolean>>({});

    const [name, setName] = useState('');
    const [value, setValue] = useState('');
    const [envId, setEnvId] = useState<string>('');
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadSecrets = useCallback(async () => {
        if (!projectId) return;
        setLoading(true);
        setError(null);
        try {
            const res = await api.get<DecryptedKey[]>(
                `/api/projects/${projectId}/keys/decrypted`
            );
            setSecrets(res.data);
        } catch (err) {
            console.error('Failed to load secrets', err);
            setError('Failed to load secrets for this project.');
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    const loadEnvironments = useCallback(async () => {
        if (!projectId) return;
        try {
            const res = await api.get<Environment[]>(
                `/api/projects/${projectId}/environments`
            );
            setEnvironments(res.data);
        } catch {
            /* environments are optional for secret scoping */
        }
    }, [projectId]);

    useEffect(() => {
        loadSecrets();
        loadEnvironments();
    }, [loadSecrets, loadEnvironments]);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!projectId || !name || !value) return;
        setCreating(true);
        setError(null);
        try {
            await api.post(`/api/projects/${projectId}/keys`, {
                name,
                value,
                environment_id: envId ? envId : null,
            });
            setName('');
            setValue('');
            setEnvId('');
            await loadSecrets();
        } catch (err) {
            console.error('Failed to store secret', err);
            setError('Failed to store secret.');
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this secret? This cannot be undone.')) return;
        try {
            await api.delete(`/api/keys/${id}`);
            setSecrets((prev) => prev.filter((s) => s.id !== id));
        } catch (err) {
            console.error('Failed to delete secret', err);
        }
    };

    const envName = (id?: string) =>
        environments.find((e) => e.id === id)?.name ?? 'Default';

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Secrets</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        Encrypted secrets scoped to a project. Values are decrypted on
                        demand and never persist in the browser beyond the current session.
                    </p>
                </div>
                <ProjectSelector value={projectId} onChange={setProjectId} />
            </header>

            {/* Create secret */}
            <form
                onSubmit={handleCreate}
                className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-white dark:bg-[#0c0c0c] space-y-4"
            >
                <div className="flex items-center gap-2 text-sm font-semibold">
                    <Plus className="w-4 h-4" /> Add a new secret
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                    <input
                        placeholder="Name (e.g. DATABASE_URL)"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
                    />
                    <input
                        placeholder="Value"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        required
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
                    />
                    <select
                        value={envId}
                        onChange={(e) => setEnvId(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
                    >
                        <option value="">Default (no environment)</option>
                        {environments.map((e) => (
                            <option key={e.id} value={e.id}>
                                {e.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={creating || !projectId}
                        className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 hover:opacity-90 disabled:opacity-50 transition-opacity"
                    >
                        {creating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                        Store Secret
                    </button>
                    {!projectId && (
                        <span className="text-xs text-zinc-400">Select a project first.</span>
                    )}
                </div>
                {error && <p className="text-sm text-red-500">{error}</p>}
            </form>

            {/* Secret list */}
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-[#0c0c0c]">
                <div className="grid grid-cols-12 gap-4 p-4 border-b border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    <div className="col-span-4">Name</div>
                    <div className="col-span-4">Value</div>
                    <div className="col-span-2">Environment</div>
                    <div className="col-span-2 text-right">Actions</div>
                </div>
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {loading && (
                        <div className="p-6 text-sm text-zinc-400">Loading…</div>
                    )}
                    {!loading && secrets.length === 0 && (
                        <div className="p-6 text-sm text-zinc-500">
                            No secrets yet for this project.
                        </div>
                    )}
                    {!loading &&
                        secrets.map((s) => (
                            <div
                                key={s.id}
                                className="grid grid-cols-12 gap-4 p-4 items-center group hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                            >
                                <div className="col-span-4 flex items-center gap-2 font-medium">
                                    <KeyRound className="w-4 h-4 text-zinc-400" />
                                    {s.name}
                                </div>
                                <div className="col-span-4 font-mono text-sm text-zinc-600 dark:text-zinc-300 truncate">
                                    {revealed[s.id] ? s.value : '••••••••••••••••'}
                                </div>
                                <div className="col-span-2 text-sm text-zinc-500">
                                    {envName(s.environment_id)}
                                </div>
                                <div className="col-span-2 flex justify-end gap-1">
                                    <button
                                        onClick={() =>
                                            setRevealed((r) => ({ ...r, [s.id]: !r[s.id] }))
                                        }
                                        className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                                        title={revealed[s.id] ? 'Hide' : 'Reveal'}
                                    >
                                        {revealed[s.id] ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(s.id)}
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
        </div>
    );
}
