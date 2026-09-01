'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Loader2, ArrowRight, CheckCircle2, Eye, EyeOff, Check, X } from 'lucide-react';
import api from '@/lib/api';

interface Rule {
    label: string;
    pass: (s: string) => boolean;
    weight: number;
}

const RULES: Rule[] = [
    { label: '12+ characters', pass: (s) => s.length >= 12, weight: 1 },
    { label: 'A lowercase letter', pass: (s) => /[a-z]/.test(s), weight: 1 },
    { label: 'An uppercase letter', pass: (s) => /[A-Z]/.test(s), weight: 1 },
    { label: 'A digit', pass: (s) => /\d/.test(s), weight: 1 },
    { label: 'A symbol', pass: (s) => /[^A-Za-z0-9]/.test(s), weight: 1 },
    { label: 'No 4+ repeats', pass: (s) => !/(.)\1{3,}/.test(s), weight: 1 },
];

const COMMON_BAD = new Set([
    'password', 'password1', 'password12', 'password123', '123456', '12345678', '1234567890',
    'qwerty', 'qwerty123', 'letmein', 'welcome', 'admin', 'admin123', 'root', 'ilovein',
    'iloveyou', 'monkey', 'dragon', 'sunshine', 'princess', 'football', 'baseball',
]);

function score(s: string) {
    if (!s) return 0;
    let earned = 0;
    let possible = 0;
    for (const r of RULES) {
        possible += r.weight;
        if (r.pass(s)) earned += r.weight;
    }
    if (s && COMMON_BAD.has(s.toLowerCase())) earned = Math.min(earned, Math.floor(possible / 2));
    return Math.round((earned / possible) * 100);
}

function verdict(score: number): { label: string; color: string; bar: string } {
    if (score >= 100) return { label: 'Strong', color: 'text-emerald-500', bar: 'bg-emerald-500' };
    if (score >= 70) return { label: 'Good', color: 'text-emerald-500', bar: 'bg-emerald-500' };
    if (score >= 50) return { label: 'OK', color: 'text-amber-500', bar: 'bg-amber-500' };
    if (score >= 25) return { label: 'Weak', color: 'text-orange-500', bar: 'bg-orange-500' };
    return { label: 'Too weak', color: 'text-rose-500', bar: 'bg-rose-500' };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USER_RE = /^[a-zA-Z0-9_]{3,50}$/;

export default function RegisterPage() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [touched, setTouched] = useState<{ username?: boolean; email?: boolean }>({});
    const [form, setForm] = useState({ username: '', email: '', password: '' });

    const usernameValid = USER_RE.test(form.username);
    const emailValid = EMAIL_RE.test(form.email);
    const pw = useMemo(() => score(form.password), [form.password]);
    const pwVerdict = useMemo(() => verdict(pw), [pw]);
    const passwordValid = pw >= 70;
    const allValid = usernameValid && emailValid && passwordValid;

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setTouched({ username: true, email: true });
        if (!allValid) {
            setError('Please fix the highlighted fields.');
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            await api.post('/api/auth/register', form);
            setSuccess(true);
            setTimeout(() => router.push('/login?registered=true'), 1500);
        } catch (err: unknown) {
            const e = err as { response?: { data?: { error?: string } } };
            setError(e.response?.data?.error || 'Registration failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const FieldCheck = ({ ok }: { ok: boolean }) =>
        ok ? (
            <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
        ) : null;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-zinc-50 dark:bg-[#0a0a0a]">
            <Link href="/" className="mb-8 flex items-center gap-2 group">
                <Shield className="w-8 h-8 text-zinc-900 dark:text-zinc-100 group-hover:scale-110 transition-transform" />
                <span className="font-bold text-2xl tracking-tighter">Sentrix</span>
            </Link>

            <div className="w-full max-w-md p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl shadow-zinc-200/50 dark:shadow-none">
                <h1 className="text-2xl font-bold mb-2 tracking-tight">Create an account</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mb-8 text-sm">Join the zero-trust secrets revolution.</p>

                <form onSubmit={onSubmit} className="space-y-5">
                    {error && (
                        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" /> Account created. Redirecting to log in…
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium mb-2" htmlFor="username">Username</label>
                        <div className="relative">
                            <input
                                id="username"
                                required
                                minLength={3}
                                maxLength={50}
                                value={form.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                                className={`w-full px-4 py-3 pr-10 rounded-xl border bg-zinc-50 dark:bg-zinc-950 outline-none transition-all placeholder:text-zinc-400 ${
                                    touched.username && form.username && !usernameValid
                                        ? 'border-rose-500/60 focus:ring-2 focus:ring-rose-500/30'
                                        : 'border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100'
                                }`}
                                placeholder="Your Name"
                                autoComplete="username"
                            />
                            {form.username && <FieldCheck ok={usernameValid} />}
                        </div>
                        {touched.username && form.username && !usernameValid && (
                            <p className="text-xs text-rose-500 mt-1">3-50 characters, letters, digits, underscore.</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2" htmlFor="email">Email address</label>
                        <div className="relative">
                            <input
                                id="email"
                                type="email"
                                required
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                                className={`w-full px-4 py-3 pr-10 rounded-xl border bg-zinc-50 dark:bg-zinc-950 outline-none transition-all placeholder:text-zinc-400 ${
                                    touched.email && form.email && !emailValid
                                        ? 'border-rose-500/60 focus:ring-2 focus:ring-rose-500/30'
                                        : 'border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100'
                                }`}
                                placeholder="name@company.com"
                                autoComplete="email"
                            />
                            {form.email && <FieldCheck ok={emailValid} />}
                        </div>
                        {touched.email && form.email && !emailValid && (
                            <p className="text-xs text-rose-500 mt-1">That doesn&apos;t look like a valid email.</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2" htmlFor="password">Password</label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                required
                                minLength={12}
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                className="w-full px-4 py-3 pr-20 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400"
                                placeholder="At least 12 chars, with a letter and digit"
                                autoComplete="new-password"
                            />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                {form.password && <FieldCheck ok={passwordValid} />}
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        {form.password && (
                            <div className="mt-2 space-y-2">
                                <div className="flex items-center gap-2">
                                    <div className="h-1.5 flex-1 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                                        <div
                                            className={`h-full ${pwVerdict.bar} transition-all duration-300`}
                                            style={{ width: `${Math.max(2, pw)}%` }}
                                        />
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${pwVerdict.color}`}>
                                        {pwVerdict.label}
                                    </span>
                                </div>
                                <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
                                    {RULES.map((r) => {
                                        const ok = r.pass(form.password);
                                        return (
                                            <li
                                                key={r.label}
                                                className={`flex items-center gap-1.5 text-[10px] font-mono ${ok ? 'text-emerald-500' : 'text-zinc-400'}`}
                                            >
                                                {ok ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                                                <span>{r.label}</span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                        {!form.password && (
                            <p className="text-xs text-zinc-500 mt-1">At least 12 characters, including a letter and a digit.</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all active:scale-[0.98]"
                    >
                        {isLoading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Create account
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>
                </form>

                <p className="mt-8 text-center text-sm text-zinc-500">
                    Already have an account?{' '}
                    <Link href="/login" className="text-zinc-900 dark:text-zinc-100 font-bold hover:underline underline-offset-4">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}
