'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Folder, FolderOpen, KeyRound, Lock, Hash } from 'lucide-react';

interface EnvNode {
    name: string;
    secrets: { key: string; value: string; scope: 'env' | 'global' }[];
}

const PROJECT: { name: string; envs: EnvNode[] } = {
    name: 'payment-gateway',
    envs: [
        {
            name: 'production',
            secrets: [
                { key: 'DATABASE_URL', value: 'postgres://prod.db/payments', scope: 'env' },
                { key: 'STRIPE_SECRET', value: 'sk_live_•••••9f2a', scope: 'env' },
                { key: 'SENTRY_DSN', value: 'https://••••@sentry.io/3', scope: 'global' },
            ],
        },
        {
            name: 'staging',
            secrets: [
                { key: 'DATABASE_URL', value: 'postgres://staging.db/payments', scope: 'env' },
                { key: 'STRIPE_SECRET', value: 'sk_test_•••••4c1e', scope: 'env' },
                { key: 'SENTRY_DSN', value: 'https://••••@sentry.io/2', scope: 'global' },
                { key: 'FEATURE_PAYMENTS_V2', value: 'true', scope: 'env' },
            ],
        },
        {
            name: 'development',
            secrets: [
                { key: 'DATABASE_URL', value: 'postgres://localhost/payments_dev', scope: 'env' },
                { key: 'STRIPE_SECRET', value: 'sk_test_•••••dev1', scope: 'env' },
                { key: 'SENTRY_DSN', value: 'https://••••@sentry.io/1', scope: 'global' },
                { key: 'FEATURE_PAYMENTS_V2', value: 'true', scope: 'env' },
                { key: 'LOG_LEVEL', value: 'debug', scope: 'env' },
            ],
        },
    ],
};

const SCOPE_RULES = [
    { rule: 'Scoped (env-specific)', color: 'text-sky-500' },
    { rule: 'Global (same in every env)', color: 'text-zinc-400' },
    { rule: 'Lookup: env → global fallback', color: 'text-emerald-500' },
];

export default function EnvTree() {
    const [open, setOpen] = useState<string | null>('production');
    const [highlight, setHighlight] = useState<string | null>(null);

    const select = (name: string) => {
        setOpen(name);
        setHighlight(null);
    };

    const showScope = (key: string) => setHighlight(key);
    const clearScope = () => setHighlight(null);

    return (
        <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
            {/* Tree */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
                <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-400">
                    <Folder className="w-3.5 h-3.5" />
                    {PROJECT.name}
                </div>
                <div className="p-2">
                    {PROJECT.envs.map((env) => {
                        const isOpen = open === env.name;
                        return (
                            <div key={env.name} className="rounded-lg">
                                <button
                                    onClick={() => select(env.name)}
                                    className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition ${
                                        isOpen
                                            ? 'bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100'
                                            : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/40 text-zinc-500'
                                    }`}
                                >
                                    <motion.div animate={{ rotate: isOpen ? 90 : 0 }} transition={{ duration: 0.15 }}>
                                        <ChevronRight className="w-3.5 h-3.5" />
                                    </motion.div>
                                    {isOpen ? <FolderOpen className="w-4 h-4 text-sky-500" /> : <Folder className="w-4 h-4" />}
                                    <span className="font-mono text-xs font-bold">{env.name}</span>
                                    <span className="ml-auto text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                        {env.secrets.length} keys
                                    </span>
                                </button>
                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.18 }}
                                            className="overflow-hidden"
                                        >
                                            <ul className="pl-9 pr-2 pb-2 space-y-1">
                                                {env.secrets.map((s) => (
                                                    <li
                                                        key={s.key}
                                                        onMouseEnter={() => showScope(s.key)}
                                                        onMouseLeave={clearScope}
                                                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md font-mono text-[11px] transition ${
                                                            highlight === s.key
                                                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                                                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900/30'
                                                        }`}
                                                    >
                                                        {s.scope === 'env' ? (
                                                            <KeyRound className="w-3 h-3 text-sky-500 shrink-0" />
                                                        ) : (
                                                            <Hash className="w-3 h-3 text-zinc-400 shrink-0" />
                                                        )}
                                                        <span className="font-bold shrink-0">{s.key}</span>
                                                        <span className="text-zinc-400 shrink-0">=</span>
                                                        <span className="truncate">{s.value}</span>
                                                        <span className={`ml-auto text-[9px] font-black uppercase tracking-widest shrink-0 ${
                                                            s.scope === 'env' ? 'text-sky-500' : 'text-zinc-400'
                                                        }`}>
                                                            {s.scope}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Resolution explainer */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30 p-5 space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500">
                    <Lock className="w-3 h-3" />
                    Resolution order
                </div>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    <code className="font-mono text-emerald-600 dark:text-emerald-400">sentrix run</code> walks the tree:
                </p>
                <ol className="space-y-2 text-[12px] font-mono">
                    {highlight ? (
                        <>
                            <li className="flex items-center gap-2 text-sky-500">
                                <span className="w-5 h-5 rounded-full border border-sky-500/40 flex items-center justify-center text-[10px] font-black">1</span>
                                <span className="text-zinc-700 dark:text-zinc-300">Look up <code className="text-sky-500">{highlight}</code> in <code className="text-sky-500">{open}</code></span>
                            </li>
                            <li className="flex items-center gap-2 text-zinc-500">
                                <span className="w-5 h-5 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-[10px] font-black">2</span>
                                <span>Fall back to global if not scoped</span>
                            </li>
                            <li className="flex items-center gap-2 text-rose-500">
                                <span className="w-5 h-5 rounded-full border border-rose-500/40 flex items-center justify-center text-[10px] font-black">3</span>
                                <span>Hard-fail if neither has the key</span>
                            </li>
                        </>
                    ) : (
                        <>
                            <li className="flex items-center gap-2 text-sky-500">
                                <span className="w-5 h-5 rounded-full border border-sky-500/40 flex items-center justify-center text-[10px] font-black">1</span>
                                <span>env: <code className="text-sky-500">{open}</code></span>
                            </li>
                            <li className="flex items-center gap-2 text-zinc-500">
                                <span className="w-5 h-5 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-[10px] font-black">2</span>
                                <span>global fallback</span>
                            </li>
                            <li className="flex items-center gap-2 text-rose-500">
                                <span className="w-5 h-5 rounded-full border border-rose-500/40 flex items-center justify-center text-[10px] font-black">3</span>
                                <span>error</span>
                            </li>
                        </>
                    )}
                </ol>
                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 space-y-1.5">
                    {SCOPE_RULES.map((r) => (
                        <p key={r.rule} className="flex items-center gap-2 text-[10px] font-mono">
                            <span className={r.color}>●</span>
                            <span className="text-zinc-600 dark:text-zinc-400">{r.rule}</span>
                        </p>
                    ))}
                </div>
            </div>
        </div>
    );
}
