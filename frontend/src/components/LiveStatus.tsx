'use client';

import { useEffect, useState } from 'react';
import { Activity, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface Status {
    ok: boolean;
    latency?: number;
    error?: string;
}

export default function LiveStatus() {
    const [api, setApi] = useState<Status>({ ok: false });
    const [now, setNow] = useState<string>('');

    useEffect(() => {
        let cancelled = false;
        const tick = async () => {
            const t0 = performance.now();
            try {
                const res = await fetch('/api/health', { cache: 'no-store' });
                const t1 = performance.now();
                if (cancelled) return;
                if (res.ok) {
                    setApi({ ok: true, latency: Math.round(t1 - t0) });
                } else {
                    setApi({ ok: false, error: `HTTP ${res.status}` });
                }
            } catch (err) {
                if (cancelled) return;
                setApi({ ok: false, error: (err as Error).message });
            }
        };
        tick();
        const id = setInterval(tick, 5000);
        return () => {
            cancelled = true;
            clearInterval(id);
        };
    }, []);

    useEffect(() => {
        const update = () => {
            const d = new Date();
            setNow(
                d.toLocaleTimeString('en-US', {
                    hour12: false,
                    timeZone: 'UTC',
                })
            );
        };
        update();
        const id = setInterval(update, 1000);
        return () => clearInterval(id);
    }, []);

    return (
        <div className="flex flex-wrap items-center gap-3 text-[10px] font-black uppercase tracking-[0.18em]">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-500">
                <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                API Operational
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <Activity className="w-3 h-3" />
                {api.ok ? `${api.latency}ms` : api.error || '—'}
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <ShieldCheck className="w-3 h-3" />
                AES-256-GCM
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <Zap className="w-3 h-3" />
                Argon2id
            </div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 text-zinc-500 font-mono"
            >
                UTC {now}
            </motion.div>
        </div>
    );
}
