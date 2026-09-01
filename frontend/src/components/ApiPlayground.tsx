'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Copy, Check, ChevronRight } from 'lucide-react';

interface Endpoint {
    method: 'GET' | 'POST' | 'DELETE';
    path: string;
    summary: string;
    body?: string;
    mock: (body?: string) => { status: number; body: unknown };
}

const ENDPOINTS: Endpoint[] = [
    {
        method: 'POST',
        path: '/auth/login',
        summary: 'Log in. Returns an access JWT + refresh cookie.',
        body: '{\n  "identifier": "dev@sentrix.io",\n  "password": "••••••••••••"\n}',
        mock: () => ({
            status: 200,
            body: {
                access_token: 'eyJhbGciOiJIUzI1NiIs...',
                token_type: 'Bearer',
                expires_in: 3600,
                user: { id: '7a3f…c0e1', email: 'dev@sentrix.io', role: 'admin' },
            },
        }),
    },
    {
        method: 'GET',
        path: '/projects/{id}/keys/decrypted',
        summary: 'List all keys (decrypted) for the current project + env.',
        mock: () => ({
            status: 200,
            body: [
                { id: 'k_01HX…', name: 'DATABASE_URL', value: 'postgres://…', environment_id: 'env_prod' },
                { id: 'k_01HY…', name: 'STRIPE_SECRET', value: 'sk_live_…', environment_id: 'env_prod' },
            ],
        }),
    },
    {
        method: 'POST',
        path: '/projects/{id}/keys',
        summary: 'Store or update a secret. Server encrypts with AES-256-GCM.',
        body: '{\n  "name": "STRIPE_SECRET",\n  "value": "sk_live_9f2a…",\n  "environment_id": "env_prod"\n}',
        mock: () => ({
            status: 201,
            body: { id: 'k_01HZ…', name: 'STRIPE_SECRET', created_at: '2026-09-01T12:34:56Z' },
        }),
    },
    {
        method: 'DELETE',
        path: '/keys/{id}',
        summary: 'Soft-delete a key. Survives until 30 days pass.',
        mock: () => ({
            status: 204,
            body: null,
        }),
    },
];

const methodColor: Record<Endpoint['method'], string> = {
    GET: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30',
    POST: 'text-sky-500 bg-sky-500/10 border-sky-500/30',
    DELETE: 'text-rose-500 bg-rose-500/10 border-rose-500/30',
};

export default function ApiPlayground() {
    const [selected, setSelected] = useState(0);
    const [body, setBody] = useState(ENDPOINTS[0].body || '');
    const [response, setResponse] = useState<{ status: number; body: unknown } | null>(null);
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(false);

    const ep = ENDPOINTS[selected];

    const send = () => {
        setLoading(true);
        setResponse(null);
        setTimeout(() => {
            try {
                setResponse(ep.mock(body || undefined));
            } catch {
                setResponse({ status: 400, body: { error: 'Invalid JSON' } });
            }
            setLoading(false);
        }, 320);
    };

    const copyResponse = () => {
        if (!response) return;
        navigator.clipboard?.writeText(JSON.stringify(response.body, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    const selectEp = (i: number) => {
        setSelected(i);
        setBody(ENDPOINTS[i].body || '');
        setResponse(null);
    };

    return (
        <div className="grid lg:grid-cols-[260px_1fr] gap-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-950">
            {/* Endpoint list */}
            <div className="border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30">
                <div className="px-4 py-3 text-[10px] font-black uppercase tracking-widest text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                    Endpoints
                </div>
                <ul>
                    {ENDPOINTS.map((e, i) => (
                        <li key={e.path + e.method}>
                            <button
                                onClick={() => selectEp(i)}
                                className={`w-full text-left px-4 py-2.5 flex items-center gap-2 transition border-l-2 ${
                                    i === selected
                                        ? 'bg-white dark:bg-zinc-950 border-emerald-500'
                                        : 'border-transparent hover:bg-zinc-100/60 dark:hover:bg-zinc-900/60'
                                }`}
                            >
                                <span className={`shrink-0 text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${methodColor[e.method]}`}>
                                    {e.method}
                                </span>
                                <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 truncate">{e.path}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            {/* Detail */}
            <div className="grid grid-rows-[auto_1fr]">
                <div className="px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${methodColor[ep.method]}`}>
                        {ep.method}
                    </span>
                    <code className="font-mono text-xs text-zinc-900 dark:text-zinc-100 break-all">{ep.path}</code>
                    <button
                        onClick={send}
                        disabled={loading}
                        className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 text-xs font-black uppercase tracking-widest transition"
                    >
                        {loading ? (
                            <motion.span
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                className="inline-block w-3 h-3 rounded-full border-2 border-zinc-950 border-t-transparent"
                            />
                        ) : (
                            <Play className="w-3 h-3" />
                        )}
                        Send
                    </button>
                </div>

                <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-200 dark:divide-zinc-800">
                    {/* Request */}
                    <div className="p-4 space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                            Request
                        </p>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            {ep.summary}
                        </p>
                        {ep.body !== undefined ? (
                            <textarea
                                value={body}
                                onChange={(e) => setBody(e.target.value)}
                                spellCheck={false}
                                className="w-full h-40 mt-2 p-3 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[11px] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500/50 resize-none"
                            />
                        ) : (
                            <div className="h-40 mt-2 p-3 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[11px] text-zinc-400 flex items-center justify-center">
                                No body
                            </div>
                        )}
                    </div>

                    {/* Response */}
                    <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                Response
                            </p>
                            {response && (
                                <button
                                    onClick={copyResponse}
                                    className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition"
                                    title="Copy"
                                >
                                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                            )}
                        </div>
                        {!response && !loading && (
                            <div className="h-40 mt-2 rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center text-zinc-400">
                                <ChevronRight className="w-5 h-5 mb-1 rotate-90" />
                                <p className="text-[11px] font-mono">Click <span className="text-emerald-500">Send</span> to run</p>
                            </div>
                        )}
                        {loading && (
                            <div className="h-40 mt-2 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 text-[11px] font-mono">
                                <motion.span
                                    animate={{ opacity: [0.3, 1, 0.3] }}
                                    transition={{ duration: 1.2, repeat: Infinity }}
                                >
                                    contacting server…
                                </motion.span>
                            </div>
                        )}
                        {response && !loading && (
                            <motion.div
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                                className="mt-2"
                            >
                                <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                                    response.status >= 400 ? 'text-rose-500' : 'text-emerald-500'
                                }`}>
                                    {response.status} {response.status >= 400 ? 'error' : 'ok'}
                                </p>
                                <pre className="h-32 overflow-auto p-3 rounded-lg bg-zinc-950 text-zinc-100 font-mono text-[11px] leading-relaxed">
                                    {response.body === null ? '(no body)' : JSON.stringify(response.body, null, 2)}
                                </pre>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
