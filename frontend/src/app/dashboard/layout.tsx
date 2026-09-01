'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Shield } from 'lucide-react';
import { AuthSuccess, getAccessToken, setAccessToken, clearAccessToken } from '@/lib/auth';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            // 1) If we already have an in-memory access token, we're good.
            if (getAccessToken()) {
                if (!cancelled) setReady(true);
                return;
            }
            // 2) Otherwise, try a silent refresh using the httpOnly cookie.
            try {
                const API_URL =
                    (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL) ||
                    'http://127.0.0.1:8080';
                const res = await fetch(`${API_URL}/api/auth/refresh`, {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({}),
                });
                if (!res.ok) {
                    if (!cancelled) {
                        clearAccessToken();
                        router.replace('/login');
                    }
                    return;
                }
                const data = (await res.json()) as AuthSuccess;
                setAccessToken(data.access_token, data.expires_in);
                if (!cancelled) setReady(true);
            } catch {
                if (!cancelled) router.replace('/login');
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [router]);

    if (!ready) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-[#0a0a0a]">
                <Shield className="w-10 h-10 text-zinc-900 dark:text-zinc-100 mb-4" />
                <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
            </div>
        );
    }

    return <>{children}</>;
}
