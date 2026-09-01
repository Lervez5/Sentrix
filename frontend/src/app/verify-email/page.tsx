'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Shield, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import api from '@/lib/api';

export default function VerifyEmailPage() {
    const router = useRouter();
    const params = useSearchParams();
    const [status, setStatus] = useState<'pending' | 'ok' | 'error'>('pending');
    const [message, setMessage] = useState('Verifying your email…');

    useEffect(() => {
        const token = params.get('token');
        if (!token) {
            setStatus('error');
            setMessage('Missing verification token.');
            return;
        }
        api
            .post('/api/auth/verify-email', { token })
            .then(() => {
                setStatus('ok');
                setMessage('Email verified. You can now sign in.');
                setTimeout(() => router.push('/login'), 1500);
            })
            .catch((err: unknown) => {
                const e = err as { response?: { data?: { error?: string } } };
                setStatus('error');
                setMessage(
                    e.response?.data?.error ?? 'Verification failed. The link may be expired.'
                );
            });
    }, [params, router]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-zinc-50 dark:bg-[#0a0a0a]">
            <Link href="/" className="mb-8 flex items-center gap-2 group">
                <Shield className="w-8 h-8 text-zinc-900 dark:text-zinc-100 group-hover:scale-110 transition-transform" />
                <span className="font-bold text-2xl tracking-tighter">Sentrix</span>
            </Link>
            <div className="w-full max-w-md p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl text-center space-y-4">
                {status === 'pending' && (
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-zinc-400" />
                )}
                {status === 'ok' && (
                    <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />
                )}
                {status === 'error' && (
                    <XCircle className="w-8 h-8 mx-auto text-red-500" />
                )}
                <p className="text-sm text-zinc-700 dark:text-zinc-300">{message}</p>
                <Link
                    href="/login"
                    className="inline-block text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                    Back to sign in
                </Link>
            </div>
        </div>
    );
}
