'use client';

import React, { useState, useEffect } from 'react';
import { Key, Plus, Lock, Eye, EyeOff, Trash2, ShieldAlert, Loader2, ArrowLeft, X, Copy, Check, Filter, Pencil } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function ProjectKeys() {
    const params = useParams();
    const router = useRouter();
    const projectId = params.id as string;
    
    const [keys, setKeys] = useState([]);
    const [environments, setEnvironments] = useState<any[]>([]);
    const [selectedEnvId, setSelectedEnvId] = useState<string>('all');
    const [loading, setLoading] = useState(true);
    const [decryptedValues, setDecryptedValues] = useState<Record<string, string>>({});
    const [decryptingIds, setDecryptingIds] = useState<Set<string>>(new Set());
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingKey, setEditingKey] = useState<any>(null);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const fetchKeys = async () => {
        try {
            setLoading(true);
            let url = `/api/projects/${projectId}/keys`;
            if (selectedEnvId !== 'all') {
                url += `?env_id=${selectedEnvId}`;
            }
            const res = await api.get(url);
            setKeys(res.data);
        } catch (err) {
            console.error('Failed to fetch keys:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchEnvironments = async () => {
        try {
            const res = await api.get(`/api/projects/${projectId}/environments`);
            setEnvironments(res.data);
        } catch (err) {
            console.error('Failed to fetch environments:', err);
        }
    };

    useEffect(() => {
        if (projectId) {
            fetchKeys();
            fetchEnvironments();
        }
    }, [projectId, selectedEnvId]);

    const toggleDecrypt = async (keyId: string) => {
        if (decryptedValues[keyId]) {
            const newValues = { ...decryptedValues };
            delete newValues[keyId];
            setDecryptedValues(newValues);
            return;
        }

        setDecryptingIds((prev: Set<string>) => new Set(Array.from(prev)).add(keyId));
        try {
            const res = await api.get(`/api/keys/${keyId}`);
            setDecryptedValues((prev: Record<string, string>) => ({ ...prev, [keyId]: res.data.decrypted_value }));
        } catch (err) {
            console.error('Failed to decrypt:', err);
        } finally {
            setDecryptingIds((prev: Set<string>) => {
                const next = new Set(Array.from(prev));
                next.delete(keyId);
                return next;
            });
        }
    };

    const handleDelete = async (keyId: string) => {
        if (!confirm('Are you sure you want to delete this secret forever?')) return;
        try {
            await api.delete(`/api/keys/${keyId}`);
            fetchKeys();
        } catch (err) {
            console.error('Failed to delete key:', err);
        }
    };

    const copyToClipboard = (id: string, text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h3 className="text-xl font-bold tracking-tight">Project Secrets</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Manage encrypted environment variables for this project.</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
                        <Filter className="w-3.5 h-3.5 text-zinc-400" />
                        <select 
                            value={selectedEnvId}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedEnvId(e.target.value)}
                            className="bg-transparent text-xs font-bold outline-none cursor-pointer"
                        >
                            <option value="all">All Environments</option>
                            {environments.map(env => (
                                <option key={env.id} value={env.id}>{env.name}</option>
                            ))}
                        </select>
                    </div>
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-5 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:opacity-90 transition-all shadow-md active:scale-95"
                    >
                        <Plus className="w-4 h-4" /> Add Secret
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-4 text-zinc-400">
                    <Loader2 className="w-10 h-10 animate-spin" />
                    <p className="font-medium">Opening secure vault...</p>
                </div>
            ) : keys.length === 0 ? (
                <div className="py-32 text-center rounded-3xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/10">
                    <Lock className="w-12 h-12 mx-auto text-zinc-300 dark:text-zinc-700 mb-4" />
                    <h3 className="text-xl font-bold mb-2">No secrets yet</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mb-8">
                        {selectedEnvId === 'all' 
                            ? 'Start by adding your first encrypted key to this project workspace.' 
                            : `No secrets found for the selected environment.`}
                    </p>
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="text-sm font-bold bg-zinc-200 dark:bg-zinc-800 px-6 py-3 rounded-xl hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
                    >
                        Create secret
                    </button>
                </div>
            ) : (
                <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-[#0c0c0c] shadow-sm">
                    <div className="grid grid-cols-12 gap-4 p-5 border-b border-zinc-200 dark:border-zinc-800 text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] bg-zinc-50/50 dark:bg-zinc-900/20">
                        <div className="col-span-4">Secret Identifier</div>
                        <div className="col-span-5">Encrypted Value</div>
                        <div className="col-span-1">Context</div>
                        <div className="col-span-2 text-right">Actions</div>
                    </div>
                    <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        {keys.map((key: any) => (
                            <div key={key.id} className="grid grid-cols-12 gap-4 p-5 items-center group hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-all">
                                <div className="col-span-4 flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 text-zinc-500 group-hover:bg-white dark:group-hover:bg-zinc-800 transition-colors border border-transparent group-hover:border-zinc-200 dark:group-hover:border-zinc-700">
                                        <Lock className="w-4 h-4" />
                                    </div>
                                    <span className="font-mono text-sm font-bold tracking-tight">{key.name}</span>
                                </div>
                                <div className="col-span-5 flex items-center gap-3">
                                    <div className={`flex-1 font-mono text-xs px-4 py-2.5 rounded-xl border transition-all overflow-hidden text-ellipsis whitespace-nowrap ${decryptedValues[key.id] ? 'bg-zinc-900 text-zinc-100 border-zinc-800 shadow-inner' : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-400 border-zinc-100 dark:border-zinc-900'}`}>
                                        {decryptedValues[key.id] || '••••••••••••••••••••••••••••••••'}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button 
                                            onClick={() => toggleDecrypt(key.id)}
                                            className="p-2.5 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 transition-colors"
                                            title={decryptedValues[key.id] ? "Hide" : "Decrypt"}
                                        >
                                            {decryptingIds.has(key.id) ? <Loader2 className="w-4 h-4 animate-spin" /> : decryptedValues[key.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                        <button 
                                            disabled={!decryptedValues[key.id]}
                                            onClick={() => copyToClipboard(key.id, decryptedValues[key.id])}
                                            className="p-2.5 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 disabled:opacity-20 transition-colors"
                                            title="Copy"
                                        >
                                            {copiedId === key.id ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="col-span-1">
                                    {key.environment_id ? (
                                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-700">
                                            {environments.find(e => e.id === key.environment_id)?.name || 'Scoped'}
                                        </span>
                                    ) : (
                                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Global</span>
                                    )}
                                </div>
                                <div className="col-span-2 flex justify-end gap-1">
                                    <button 
                                        onClick={() => setEditingKey(key)}
                                        className="p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(key.id)}
                                        className="p-2.5 rounded-xl hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 text-zinc-300 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-transparent flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900">
                    <ShieldAlert className="w-6 h-6 text-zinc-500" />
                </div>
                <div className="text-sm">
                    <p className="font-bold mb-1 ml-1 text-zinc-900 dark:text-zinc-100">Zero-Trust Environment</p>
                    <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed ml-1">This project is an isolated vault instance. Secrets stored here are never exposed to other parts of the platform and require explicitly scoped project permissions to access via API.</p>
                </div>
            </div>

            {isAddModalOpen && (
                <AddSecretModal 
                    projectId={projectId} 
                    environments={environments}
                    onClose={() => setIsAddModalOpen(false)} 
                    onSuccess={() => {
                        setIsAddModalOpen(false);
                        fetchKeys();
                    }} 
                />
            )}

            {editingKey && (
                <EditSecretModal 
                    keyData={editingKey}
                    environments={environments}
                    onClose={() => setEditingKey(null)} 
                    onSuccess={() => {
                        setEditingKey(null);
                        fetchKeys();
                    }} 
                />
            )}
        </div>
    );
}

function AddSecretModal({ projectId, environments, onClose, onSuccess }: { projectId: string, environments: any[], onClose: () => void, onSuccess: () => void }) {
    const [name, setName] = useState('');
    const [value, setValue] = useState('');
    const [environmentId, setEnvironmentId] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const body: any = { name, value };
            if (environmentId) body.environment_id = environmentId;
            await api.post(`/api/projects/${projectId}/keys`, body);
            onSuccess();
        } catch (err) {
            console.error('Failed to add secret:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-8 animate-in zoom-in duration-300 slide-in-from-bottom-8">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold tracking-tight">Add New Secret</h2>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 text-sm">Seal a new encrypted credential into this project's vault.</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Context (Env)</label>
                            <select 
                                value={environmentId}
                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEnvironmentId(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all font-bold text-sm"
                            >
                                <option value="">Global (No Env)</option>
                                {environments.map(env => (
                                    <option key={env.id} value={env.id}>{env.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Secret Key ID</label>
                            <input
                                required
                                autoFocus
                                value={name}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400 font-mono text-sm"
                                placeholder="STRIPE_KEY"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Secret Value (Sensitive)</label>
                        <textarea
                            required
                            rows={4}
                            value={value}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setValue(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400 font-mono text-sm"
                            placeholder="Paste your sensitive value here..."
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
                            disabled={isSubmitting || !name || !value}
                            className="flex-1 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-3 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg"
                        >
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Add Secret'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function EditSecretModal({ keyData, environments, onClose, onSuccess }: { keyData: any, environments: any[], onClose: () => void, onSuccess: () => void }) {
    const [name, setName] = useState(keyData.name);
    const [value, setValue] = useState('');
    const [environmentId, setEnvironmentId] = useState<string>(keyData.environment_id || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const body: any = { name };
            if (value) body.value = value;
            body.environment_id = environmentId || null;
            await api.patch(`/api/keys/${keyData.id}`, body);
            onSuccess();
        } catch (err) {
            console.error('Failed to update secret:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-8 animate-in zoom-in duration-300 slide-in-from-bottom-8">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold tracking-tight">Edit Secret</h2>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 text-sm">Update metadata or re-seal the encrypted value.</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Context (Env)</label>
                            <select 
                                value={environmentId}
                                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setEnvironmentId(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all font-bold text-sm"
                            >
                                <option value="">Global (No Env)</option>
                                {environments.map(env => (
                                    <option key={env.id} value={env.id}>{env.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Secret Key ID</label>
                            <input
                                required
                                value={name}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400 font-mono text-sm"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between ml-1">
                            <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">New Secret Value</label>
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Optional</span>
                        </div>
                        <textarea
                            rows={4}
                            value={value}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setValue(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400 font-mono text-sm"
                            placeholder="Leave empty to keep existing value..."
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
                            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update Secret'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
