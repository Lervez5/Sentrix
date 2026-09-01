'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';

type LineKind = 'prompt' | 'info' | 'success' | 'warn' | 'error' | 'progress';

interface Line {
    id: number;
    kind: LineKind;
    text: string;
    subtext?: string;
    progress?: number;
    delay?: number;
}

interface Command {
    label: string;
    description: string;
    run: () => Line[];
}

const COMMANDS: Command[] = [
    {
        label: 'login',
        description: 'Authenticate this machine',
        run: () => [
            { id: 1, kind: 'info', text: 'Email or username:', subtext: 'dev@sentrix.io' },
            { id: 2, kind: 'info', text: 'Password:', subtext: '••••••••••••' },
            { id: 3, kind: 'progress', text: 'Authenticating with backend', progress: 92 },
            { id: 4, kind: 'success', text: '✓ Token saved to ~/.sentrix/config.json' },
        ],
    },
    {
        label: 'init',
        description: 'Link this directory to a project',
        run: () => [
            { id: 1, kind: 'info', text: 'Project ID:', subtext: '7a3f…c0e1' },
            { id: 2, kind: 'progress', text: 'Writing .sentrix.json', progress: 70 },
            { id: 3, kind: 'success', text: '✓ Project linked: payment-gateway' },
        ],
    },
    {
        label: 'set',
        description: 'Store an encrypted secret',
        run: () => [
            { id: 1, kind: 'info', text: 'key=', subtext: 'DATABASE_URL' },
            { id: 2, kind: 'progress', text: 'Encrypting with AES-256-GCM', progress: 55 },
            { id: 3, kind: 'progress', text: 'Persisting to vault', progress: 100 },
            { id: 4, kind: 'success', text: "✓ Secret 'DATABASE_URL' stored" },
        ],
    },
    {
        label: 'pull',
        description: 'Sync vault to local .env',
        run: () => [
            { id: 1, kind: 'progress', text: 'Fetching 14 secrets from Production', progress: 40 },
            { id: 2, kind: 'progress', text: 'Decrypting with master key', progress: 85 },
            { id: 3, kind: 'success', text: '✓ 14 secrets synced to .env' },
        ],
    },
    {
        label: 'run',
        description: 'Inject secrets into a process',
        run: () => [
            { id: 1, kind: 'info', text: 'cmd=', subtext: 'pnpm dev' },
            { id: 2, kind: 'progress', text: 'Resolving environment: Development', progress: 60 },
            { id: 3, kind: 'progress', text: 'Injecting 14 secrets into process', progress: 100 },
            { id: 4, kind: 'success', text: '▶ Process started (pid 4187)' },
        ],
    },
];

const lineColor: Record<LineKind, string> = {
    prompt: 'text-zinc-100',
    info: 'text-zinc-400',
    success: 'text-emerald-400',
    warn: 'text-amber-400',
    error: 'text-rose-400',
    progress: 'text-zinc-300',
};

function useId() {
    const ref = useRef(0);
    return useCallback(() => ++ref.current, []);
}

export default function Terminal() {
    const [activeCmd, setActiveCmd] = useState<Command>(COMMANDS[0]);
    const [lines, setLines] = useState<Line[]>([]);
    const [copied, setCopied] = useState(false);
    const [autoplay, setAutoplay] = useState(true);
    const nextId = useId();

    const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    const runCommand = useCallback(
        (cmd: Command) => {
            // cancel any in-flight timers from a previous run so lines from
            // a different command don't bleed into this one
            timersRef.current.forEach((t) => clearTimeout(t));
            timersRef.current = [];

            setActiveCmd(cmd);
            setLines([]);
            const seeded: Line[] = cmd.run().map((l) => ({ ...l, id: nextId() }));
            seeded.forEach((line, idx) => {
                const t = setTimeout(() => {
                    setLines((prev) => [...prev, line]);
                }, 280 * idx + 120);
                timersRef.current.push(t);
            });
            // schedule next in autoplay
            if (autoplay) {
                const next = COMMANDS[(COMMANDS.indexOf(cmd) + 1) % COMMANDS.length];
                const total = seeded.length * 280 + 1600;
                const t = setTimeout(() => runCommand(next), total);
                timersRef.current.push(t);
            }
        },
        [autoplay, nextId]
    );

    useEffect(() => {
        runCommand(COMMANDS[0]);
        return () => {
            timersRef.current.forEach((t) => clearTimeout(t));
            timersRef.current = [];
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const onCopy = useCallback(() => {
        const text = `$ sentrix ${activeCmd.label}\n` + lines.map((l) => l.text).join('\n');
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }, [activeCmd, lines]);

    return (
        <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 via-zinc-400/20 to-emerald-500/20 rounded-[2.5rem] blur-2xl opacity-60 group-hover:opacity-100 transition duration-1000" />
            <div className="relative rounded-[2rem] border border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden">
                {/* Title bar */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800/80 bg-zinc-950">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                        <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                        <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                        <span className="ml-3 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-1.5">
                            <TerminalIcon className="w-3 h-3" />
                            sentrix — zsh
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => setAutoplay((v) => !v)}
                            title={autoplay ? 'Pause autoplay' : 'Resume autoplay'}
                            className="text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-zinc-100 px-2 py-1 rounded transition"
                        >
                            {autoplay ? 'Pause' : 'Play'}
                        </button>
                        <button
                            onClick={() => runCommand(activeCmd)}
                            title="Re-run"
                            className="text-zinc-500 hover:text-zinc-100 p-1 rounded transition"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={onCopy}
                            title="Copy"
                            className="text-zinc-500 hover:text-zinc-100 p-1 rounded transition"
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 sm:p-8 font-mono text-[13px] leading-7 min-h-[360px]">
                    <motion.div
                        key={activeCmd.label + lines.length}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.25 }}
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-emerald-400">$</span>
                            <span className="text-zinc-100 font-bold">sentrix {activeCmd.label}</span>
                            <span className="text-zinc-500">— {activeCmd.description}</span>
                        </div>

                        <AnimatePresence initial={false}>
                            {lines.map((l) => (
                                <motion.div
                                    key={l.id}
                                    initial={{ opacity: 0, x: -6 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="space-y-1"
                                >
                                    {l.kind === 'progress' ? (
                                        <div className="space-y-1.5">
                                            <div className="flex items-center gap-2">
                                                <span className={`${lineColor[l.kind]} font-medium`}>{l.text}</span>
                                                <span className="text-zinc-600 text-[11px]">{l.progress}%</span>
                                            </div>
                                            <div className="h-[3px] w-full rounded-full bg-zinc-800 overflow-hidden">
                                                <motion.div
                                                    className="h-full bg-emerald-500"
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${l.progress}%` }}
                                                    transition={{ duration: 0.5, ease: 'easeOut' }}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className={`${lineColor[l.kind]} flex items-center gap-3 flex-wrap`}>
                                            <span>{l.text}</span>
                                            {l.subtext && (
                                                <span className="text-zinc-100 font-semibold">{l.subtext}</span>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {/* Blinking caret */}
                        {lines.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.1 }}
                                className="flex items-center gap-2 mt-1"
                            >
                                <span className="text-emerald-400">$</span>
                                <span className="inline-block w-2 h-4 bg-emerald-400 animate-pulse" />
                            </motion.div>
                        )}
                    </motion.div>
                </div>

                {/* Command chips */}
                <div className="border-t border-zinc-800/80 px-5 py-3 flex items-center gap-2 overflow-x-auto bg-zinc-950">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mr-2 shrink-0">
                        Try
                    </span>
                    {COMMANDS.map((c) => (
                        <button
                            key={c.label}
                            onClick={() => runCommand(c)}
                            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-mono font-bold transition border ${
                                activeCmd.label === c.label
                                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                                    : 'border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                            }`}
                        >
                            sentrix {c.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
