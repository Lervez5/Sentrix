'use client';

import { useCallback, useEffect, useState } from 'react';
import { Monitor, Smartphone, Globe, Trash2, RefreshCw } from 'lucide-react';
import api from '@/lib/api';

interface Session {
    id: string;
    user_agent: string | null;
    ip: string | null;
    issued_at: string;
    expires_at: string;
}

function iconFor(ua: string | null) {
    if (!ua) return <Globe className="w-4 h-4" />;
    if (/Mobile|Android|iPhone/i.test(ua)) return <Smartphone className="w-4 h-4" />;
    return <Monitor className="w-4 h-4" />;
}

export default function SessionsPage() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get<Session[]>('/api/sessions');
            setSessions(res.data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const revoke = async (id: string) => {
        if (!confirm('Revoke this session? The device will be signed out.')) return;
        try {
            await api.delete(`/api/sessions/${id}`);
            await load();
        } catch {
            /* noop */
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Active sessions</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        Devices and browsers that are currently signed in to your account.
                    </p>
                </div>
                <button
                    onClick={load}
                    className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                    title="Refresh"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </header>

            <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-[#0c0c0c]">
                {sessions.length === 0 && !loading && (
                    <div className="p-6 text-sm text-zinc-500">No active sessions.</div>
                )}
                {sessions.map((s) => (
                    <div key={s.id} className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-500">
                            {iconFor(s.user_agent)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{s.user_agent ?? 'Unknown device'}</div>
                            <div className="text-xs text-zinc-500">
                                {s.ip ?? 'unknown IP'} · expires {new Date(s.expires_at).toLocaleDateString()}
                            </div>
                        </div>
                        <button
                            onClick={() => revoke(s.id)}
                            className="p-2 text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                            title="Revoke session"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
