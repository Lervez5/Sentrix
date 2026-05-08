'use client';

import { useState } from 'react';
import { Trash2, AlertTriangle, Save, Fingerprint, ShieldOff, History } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';

export default function ProjectSettings() {
    const params = useParams();
    const router = useRouter();
    const projectId = params.id as string;
    
    const [isDeleting, setIsDeleting] = useState(false);
    const [confirmName, setConfirmName] = useState('');

    const handleDelete = async () => {
        if (confirmName !== 'DELETE') return;
        setIsDeleting(true);
        try {
            // Future: api.delete(`/api/projects/${projectId}`)
            // For now, mock success and redirect
            await new Promise(r => setTimeout(r, 1000));
            router.push('/dashboard');
        } catch (err) {
            console.error('Delete failed:', err);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="max-w-4xl space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <section className="space-y-4">
                <h3 className="text-xl font-bold tracking-tight">General Settings</h3>
                <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0c] space-y-6 shadow-sm">
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-zinc-500 ml-1">Project Name</label>
                        <div className="flex gap-4">
                            <input 
                                className="flex-1 px-4 py-3 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all font-bold" 
                                defaultValue="sentrix-core"
                            />
                            <button className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-2 rounded-xl font-bold text-sm flex items-center gap-2 hover:opacity-90">
                                <Save className="w-4 h-4" /> Save
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-bold tracking-tight">Access Control</h3>
                <div className="p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/10 flex items-center justify-between group">
                    <div className="flex items-start gap-4">
                        <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                            <Fingerprint className="w-6 h-6 text-zinc-400" />
                        </div>
                        <div>
                            <p className="font-bold">Encryption Key Rotation</p>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">Rotate the master encryption key for this specific project vault.</p>
                        </div>
                    </div>
                    <button className="px-6 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 font-bold text-xs uppercase tracking-widest hover:bg-white dark:hover:bg-zinc-800 transition-all">Configure</button>
                </div>
            </section>

            <section className="space-y-4">
                <h3 className="text-xl font-bold tracking-tight text-red-600">Danger Zone</h3>
                <div className="p-8 rounded-3xl border border-red-200 dark:border-red-900/30 bg-red-50/10 space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-bold text-red-600 dark:text-red-400">Delete this project</p>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400">Once you delete a project, there is no going back. Please be certain.</p>
                        </div>
                        <button 
                            onClick={() => setIsDeleting(true)}
                            className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-red-700 transition-colors shadow-lg shadow-red-500/20"
                        >
                            Delete Project
                        </button>
                    </div>
                </div>
            </section>

            {isDeleting && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="w-full max-w-md bg-white dark:bg-zinc-950 rounded-3xl border border-red-200 dark:border-red-900/50 p-8 shadow-2xl animate-in zoom-in duration-300">
                        <div className="flex items-center gap-3 text-red-600 mb-4">
                            <AlertTriangle className="w-8 h-8" />
                            <h2 className="text-2xl font-bold tracking-tight">Are you sure?</h2>
                        </div>
                        <p className="text-zinc-500 dark:text-zinc-400 mb-8 text-sm leading-relaxed">
                            This action **cannot** be undone. This will permanently delete the project and all associated encrypted secrets.
                        </p>
                        <div className="space-y-4">
                            <p className="text-xs font-black uppercase tracking-widest text-zinc-500">Type <span className="text-red-600">DELETE</span> to confirm</p>
                            <input 
                                autoFocus
                                value={confirmName}
                                onChange={e => setConfirmName(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-red-100 dark:border-red-900/20 bg-red-50/5 dark:bg-red-900/10 rounded-xl outline-none focus:border-red-500 transition-all font-mono text-center" 
                                placeholder="DELETE"
                            />
                            <div className="flex gap-4 pt-2">
                                <button onClick={() => setIsDeleting(false)} className="flex-1 py-3 rounded-xl font-bold border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors text-sm">Cancel</button>
                                <button 
                                    disabled={confirmName !== 'DELETE'}
                                    onClick={handleDelete}
                                    className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 disabled:opacity-50 transition-all shadow-lg shadow-red-500/20 text-sm"
                                >
                                    Confirm Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
