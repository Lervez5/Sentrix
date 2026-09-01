'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Shield, Loader2, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';

export default function ResetPasswordPage() {
    const router = useRouter();
    const params = useSearchParams();
    const [token, setToken] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const t = params.get('token');
        if (t) setToken(t);
    }, [params]);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            await api.post('/api/auth/reset-password', { token, new_password: password });
            setDone(true);
            setTimeout(() => router.push('/login'), 1500);
        } catch (err: unknown) {
            const e = err as { response?: { data?: { error?: string } } };
            setError(e.response?.data?.error || 'Reset failed. The link may be expired.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-zinc-50 dark:bg-[#0a0a0a]">
            <Link href="/" className="mb-8 flex items-center gap-2 group">
                <Shield className="w-8 h-8 text-zinc-900 dark:text-zinc-100 group-hover:scale-110 transition-transform" />
                <span className="font-bold text-2xl tracking-tighter">Sentrix</span>
            </Link>

            <div className="w-full max-w-md p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl shadow-zinc-200/50 dark:shadow-none">
                <h1 className="text-2xl font-bold mb-2 tracking-tight">Set a new password</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 text-sm">
                    Choose a strong password (at least 12 characters, with a letter and a digit).
                </p>

                {done ? (
                    <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-500 text-sm flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Password updated. Redirecting to sign in…
                    </div>
                ) : (
                    <form onSubmit={onSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                                {error}
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium mb-2" htmlFor="password">New password</label>
                            <input
                                id="password"
                                type="password"
                                minLength={12}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400"
                                placeholder="At least 12 characters"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isLoading || !token}
                            className="w-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Update password'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
