'use client';

import { useEffect, useState } from 'react';
import { Loader2, Activity } from 'lucide-react';
import api from '@/lib/api';

interface Event {
    id: string;
    event: string;
    ip: string | null;
    user_agent: string | null;
    created_at: string;
}

const FRIENDLY: Record<string, string> = {
    register: 'Account created',
    register_verification_sent: 'Verification email sent',
    email_verified: 'Email verified',
    login_success: 'Login',
    login_failure: 'Failed login',
    password_reset_requested: 'Password reset requested',
    password_reset_completed: 'Password reset completed',
    password_changed: 'Password changed',
    refresh: 'Session refreshed',
    logout: 'Logout',
    account_locked: 'Account locked',
};

export default function AuditLogPage() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api
            .get<Event[]>('/api/profile/audit-log')
            .then((res) => setEvents(res.data))
            .catch(() => setEvents([]))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <header>
                <h1 className="text-3xl font-bold tracking-tight">Account activity</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                    A log of the most recent security events for your account.
                </p>
            </header>

            <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-[#0c0c0c]">
                {loading && (
                    <div className="p-6 text-sm text-zinc-400 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Loading activity…
                    </div>
                )}
                {!loading && events.length === 0 && (
                    <div className="p-6 text-sm text-zinc-500">No activity recorded yet.</div>
                )}
                {events.map((e) => (
                    <div key={e.id} className="p-4 flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-500">
                            <Activity className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm">
                                {FRIENDLY[e.event] ?? e.event}
                            </div>
                            <div className="text-xs text-zinc-500">
                                {e.ip ?? 'unknown IP'} · {new Date(e.created_at).toLocaleString()}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
