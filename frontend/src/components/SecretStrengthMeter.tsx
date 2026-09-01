'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';

interface Rule {
    label: string;
    pass: (s: string) => boolean;
    weight: number;
}

const RULES: Rule[] = [
    { label: 'At least 12 characters', pass: (s) => s.length >= 12, weight: 1 },
    { label: 'At least 16 characters', pass: (s) => s.length >= 16, weight: 1 },
    { label: 'Contains a lowercase letter', pass: (s) => /[a-z]/.test(s), weight: 1 },
    { label: 'Contains an uppercase letter', pass: (s) => /[A-Z]/.test(s), weight: 1 },
    { label: 'Contains a digit', pass: (s) => /\d/.test(s), weight: 1 },
    { label: 'Contains a symbol', pass: (s) => /[^A-Za-z0-9]/.test(s), weight: 1 },
    {
        label: 'Not on the 25-word known-bad list',
        pass: (s) => !COMMON_BAD.has(s.toLowerCase()),
        weight: 2,
    },
    {
        label: 'No 4+ character repeats (aaaa, 1111)',
        pass: (s) => !/(.)\1{3,}/.test(s),
        weight: 1,
    },
];

const COMMON_BAD = new Set([
    'password', 'password1', 'password12', 'password123', '123456', '12345678', '1234567890',
    'qwerty', 'qwerty123', 'letmein', 'welcome', 'admin', 'admin123', 'root', 'toor',
    'iloveyou', 'monkey', 'dragon', 'sunshine', 'princess', 'football', 'baseball',
    'master', 'shadow', 'ashley', 'michael', 'ninja',
]);

function score(s: string) {
    if (!s) return 0;
    let earned = 0;
    let possible = 0;
    for (const r of RULES) {
        possible += r.weight;
        if (r.pass(s)) earned += r.weight;
    }
    return Math.round((earned / possible) * 100);
}

function verdict(score: number): { label: string; color: string; bar: string } {
    if (score >= 100) return { label: 'Accepted', color: 'text-emerald-500', bar: 'bg-emerald-500' };
    if (score >= 70) return { label: 'Strong', color: 'text-emerald-500', bar: 'bg-emerald-500' };
    if (score >= 50) return { label: 'OK', color: 'text-amber-500', bar: 'bg-amber-500' };
    if (score >= 25) return { label: 'Weak', color: 'text-orange-500', bar: 'bg-orange-500' };
    return { label: 'Rejected', color: 'text-rose-500', bar: 'bg-rose-500' };
}

const PLACEHOLDERS = [
    'mypassword',
    'P@ssw0rd123',
    'correct horse battery staple',
    'kx9!Vm2#pQ8&rL4$',
];

export default function SecretStrengthMeter() {
    const [value, setValue] = useState('');
    const [hovered, setHovered] = useState(false);

    // Auto-cycle through example secrets on first paint so the widget reads
    // as "alive" even before the user interacts.
    useEffect(() => {
        if (hovered) return;
        let cancelled = false;
        let i = 0;
        const tick = () => {
            if (cancelled) return;
            const ph = PLACEHOLDERS[i % PLACEHOLDERS.length];
            let pos = 0;
            const typeNext = () => {
                if (cancelled) return;
                if (pos <= ph.length) {
                    setValue(ph.slice(0, pos));
                    pos += 1;
                    setTimeout(typeNext, 60);
                } else {
                setTimeout(() => {
                    if (cancelled) return;
                    let del = ph.length;
                    const delNext = () => {
                        if (cancelled) return;
                        if (del > 0) {
                            setValue(ph.slice(0, del));
                            del -= 1;
                            setTimeout(delNext, 18);
                        } else {
                            i += 1;
                            setTimeout(tick, 350);
                        }
                    };
                    delNext();
                }, 1400);
                }
            };
            typeNext();
        };
        const startId = setTimeout(tick, 700);
        return () => { cancelled = true; clearTimeout(startId); };
    }, [hovered]);

    const s = useMemo(() => score(value), [value]);
    const v = useMemo(() => verdict(s), [s]);

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="mx-auto max-w-md p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-left"
        >
            <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                    Policy check
                </span>
                <span className={`text-[10px] font-black uppercase tracking-widest ${v.color}`}>
                    {v.label}
                </span>
            </div>
            <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Type a candidate secret…"
                className="w-full px-3 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500/50"
                spellCheck={false}
                autoComplete="off"
            />
            <div className="mt-2 h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                <div
                    className={`h-full ${v.bar} transition-all duration-300`}
                    style={{ width: `${Math.max(2, s)}%` }}
                />
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
                {RULES.map((r) => {
                    const ok = r.pass(value);
                    return (
                        <li
                            key={r.label}
                            className={`flex items-center gap-1.5 text-[10px] font-mono ${ok ? 'text-emerald-500' : 'text-zinc-400'}`}
                        >
                            {ok ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                            <span className="truncate">{r.label}</span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
