'use client';

import Link from 'next/link';
import { ArrowRight, ChevronRight, Globe, Code, Lock, KeyRound, ScrollText, Github, Terminal as TerminalIcon, ShieldCheck } from 'lucide-react';
import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';
import Terminal from '@/components/Terminal';
import LiveStatus from '@/components/LiveStatus';
import SecretStrengthMeter from '@/components/SecretStrengthMeter';
import EnvTree from '@/components/EnvTree';
import ApiPlayground from '@/components/ApiPlayground';

const FEATURES = [
    {
        icon: Lock,
        title: 'AES-256-GCM at rest',
        body: 'Every secret is encrypted with a fresh nonce from the OS CSPRNG. Two identical values produce different ciphertexts.',
        accent: 'emerald',
    },
    {
        icon: KeyRound,
        title: 'Argon2id password hashing',
        body: 'm=19456 KiB, t=2, p=1. Constant-time compare on every login, with 5-strike lockout per account.',
        accent: 'amber',
    },
    {
        icon: Globe,
        title: 'Multi-environment scoping',
        body: 'Same key, different values per environment. Global fallback, deterministic resolution, soft-delete safe.',
        accent: 'sky',
    },
    {
        icon: TerminalIcon,
        title: 'Inject, don\'t write',
        body: '`sentrix run -- pnpm dev` decrypts in memory and sets env vars on the child process. Nothing on disk.',
        accent: 'violet',
    },
    {
        icon: ScrollText,
        title: 'Immutable audit trail',
        body: 'Every register, login, failure, and rotation is captured with IP, UA, and metadata. Per-user, queryable.',
        accent: 'rose',
    },
    {
        icon: Code,
        title: 'Open REST + Rust CLI',
        body: 'Single Actix-Web service. Bearer + refresh cookies. No SDK lock-in, no proprietary format.',
        accent: 'zinc',
    },
];

const accentMap: Record<string, string> = {
    emerald: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    sky: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
    violet: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
    rose: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    zinc: 'text-zinc-500 bg-zinc-500/10 border-zinc-500/20',
};

export default function LandingPage() {
    return (
        <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a] selection:bg-zinc-900 selection:text-white dark:selection:bg-zinc-100 dark:selection:text-zinc-900">
            <LandingNavbar />

            <main className="flex-1">
                {/* Hero */}
                <section className="relative pt-32 pb-24 px-6 overflow-hidden">
                    <div className="absolute inset-0 -z-10">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-emerald-500/5 dark:bg-emerald-500/10 blur-3xl" />
                    </div>
                    <div className="container mx-auto max-w-6xl">
                        <div className="text-center mb-12">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                                <span className="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                The Secret Operating System
                            </div>
                            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 max-w-5xl mx-auto leading-[0.9] bg-gradient-to-b from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500 bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                                Deploy secrets with zero <span className="text-zinc-300 dark:text-zinc-700">trust</span>.
                            </h1>
                            <p className="text-xl md:text-2xl text-zinc-500 dark:text-zinc-400 mb-12 max-w-3xl mx-auto leading-relaxed font-medium animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-200">
                                Sentrix is the foundation for modern security teams. Ditch .env files for a self-hosted, cryptographically-hardened vault — encrypted at rest with AES-256-GCM, authenticated with Argon2id, and audited end to end.
                            </p>

                            <div className="mb-8 grid md:grid-cols-2 gap-4 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-250">
                                <div className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 font-mono text-sm">
                                    <span className="text-emerald-500 select-none">$</span>
                                    <code className="flex-1 text-zinc-900 dark:text-zinc-100 text-left break-all">curl -fsSL https://sentrix.dev/install.sh | sh</code>
                                </div>
                                <SecretStrengthMeter />
                            </div>

                            <div className="mb-8 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-250">
                                <LiveStatus />
                            </div>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-24 animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-300">
                                <Link
                                    href="/register"
                                    className="w-full sm:w-auto bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2 hover:scale-105 transition-all shadow-2xl active:scale-95 uppercase tracking-widest text-center"
                                >
                                    Start Building <ArrowRight className="w-4 h-4" />
                                </Link>
                                <Link
                                    href="/docs/installation"
                                    className="w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all flex items-center justify-center gap-2 group text-center"
                                >
                                    Documentation <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>

                        {/* Interactive terminal */}
                        <div className="mt-4 animate-in fade-in zoom-in duration-1000 delay-500">
                            <Terminal />
                        </div>
                    </div>
                </section>

                {/* Logos / "What it is" strip */}
                <section className="py-16 px-6 border-y border-zinc-100 dark:border-zinc-900">
                    <div className="container mx-auto max-w-6xl">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                            {[
                                { label: 'Written in', value: 'Rust + Next.js' },
                                { label: 'Storage', value: 'PostgreSQL + Redis' },
                                { label: 'Crypto', value: 'AES-256-GCM' },
                                { label: 'Auth', value: 'JWT + Argon2id' },
                            ].map((s) => (
                                <div key={s.label} className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{s.label}</p>
                                    <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 font-mono">{s.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Features grid */}
                <section className="py-32 px-6">
                    <div className="container mx-auto max-w-6xl">
                        <div className="max-w-2xl mb-16">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-4">What you actually get</p>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">Production-grade security, no SDK required.</h2>
                            <p className="text-zinc-500 dark:text-zinc-400 text-lg leading-relaxed">
                                No agent to install on every host, no opaque binary blobs. One Rust binary for the server, one for the CLI, one Next.js app for the dashboard.
                            </p>
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {FEATURES.map((f) => {
                                const Icon = f.icon;
                                return (
                                    <div
                                        key={f.title}
                                        className="group p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
                                    >
                                        <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${accentMap[f.accent]} group-hover:scale-110 transition-all duration-500`}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <h3 className="text-lg font-black tracking-tight mb-2">{f.title}</h3>
                                        <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">{f.body}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Env tree */}
                <section className="py-32 px-6 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/30 dark:bg-zinc-900/20">
                    <div className="container mx-auto max-w-6xl">
                        <div className="max-w-2xl mb-12">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-4">Environments, scoped</p>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">One project, three environments, no copy-paste.</h2>
                            <p className="text-zinc-500 dark:text-zinc-400 text-lg leading-relaxed">
                                Each environment can override any secret. Hover a key to see the resolution order — env first, then global fallback, then hard-fail.
                            </p>
                        </div>
                        <EnvTree />
                    </div>
                </section>

                {/* Workflow strip */}
                <section className="py-32 px-6 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/30 dark:bg-zinc-900/20">
                    <div className="container mx-auto max-w-6xl">
                        <div className="max-w-2xl mb-16">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-4">The whole loop</p>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tighter">From install to a shipped build in three rows.</h2>
                            <p className="text-zinc-500 dark:text-zinc-400 text-lg mt-4 max-w-2xl">
                                Setup happens once. Dev is what you do every day. Ship is what your CI does. Same CLI, same binary, different subcommands.
                            </p>
                        </div>

                        <div className="space-y-10">
                            {/* Setup — one time per machine + per project */}
                            <div>
                                <div className="flex items-baseline justify-between mb-4">
                                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-900 dark:text-zinc-100">Setup · once per machine and per project</h3>
                                    <span className="text-[10px] font-mono text-zinc-400">5 commands</span>
                                </div>
                                <ol className="grid md:grid-cols-5 gap-3">
                                    {[
                                        { cmd: 'curl … | sh', desc: 'Install the CLI' },
                                        { cmd: 'sentrix login', desc: 'Authenticate this machine' },
                                        { cmd: 'sentrix init', desc: 'Link this folder to a project' },
                                        { cmd: 'sentrix list', desc: 'Verify you can see the vault' },
                                        { cmd: 'sentrix set FOO bar', desc: 'Encrypt and store your first secret' },
                                    ].map((s, i) => (
                                        <li key={s.cmd} className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 space-y-2">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{i + 1}</p>
                                            <code className="block text-[13px] font-mono font-bold text-zinc-900 dark:text-zinc-100 break-all leading-tight">{s.cmd}</code>
                                            <p className="text-xs text-zinc-500 leading-relaxed">{s.desc}</p>
                                        </li>
                                    ))}
                                </ol>
                            </div>

                            {/* Dev — every day */}
                            <div>
                                <div className="flex items-baseline justify-between mb-4">
                                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-900 dark:text-zinc-100">Dev · every day, on every machine</h3>
                                    <span className="text-[10px] font-mono text-zinc-400">4 commands</span>
                                </div>
                                <ol className="grid md:grid-cols-4 gap-3">
                                    {[
                                        { cmd: 'sentrix pull', desc: 'Sync the team\'s secrets into .env' },
                                        { cmd: 'sentrix list', desc: 'See what is in this project' },
                                        { cmd: 'sentrix set NEW_KEY …', desc: 'Add or rotate a secret' },
                                        { cmd: 'sentrix run -- pnpm dev', desc: 'Inject into a child process, never the disk' },
                                    ].map((s, i) => (
                                        <li key={s.cmd} className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 space-y-2">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{i + 1}</p>
                                            <code className="block text-[13px] font-mono font-bold text-zinc-900 dark:text-zinc-100 break-all leading-tight">{s.cmd}</code>
                                            <p className="text-xs text-zinc-500 leading-relaxed">{s.desc}</p>
                                        </li>
                                    ))}
                                </ol>
                            </div>

                            {/* Ship — CI / prod */}
                            <div>
                                <div className="flex items-baseline justify-between mb-4">
                                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-900 dark:text-zinc-100">Ship · CI, build servers, prod</h3>
                                    <span className="text-[10px] font-mono text-zinc-400">1 command, one machine token</span>
                                </div>
                                <ol className="grid md:grid-cols-1 gap-3">
                                    <li className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 space-y-3">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">CI</span>
                                            <code className="text-sm font-mono font-bold text-zinc-900 dark:text-zinc-100 break-all">SENTRIX_API_TOKEN=$&#123;&#123; secrets.SENTRIX_TOKEN &#125;&#125; sentrix run --env production -- npm run build</code>
                                        </div>
                                        <p className="text-xs text-zinc-500 leading-relaxed">
                                            Mint a machine-scoped token on the dashboard, store it in your CI&apos;s secret store, and use <code className="font-mono">run</code> to inject the right environment into any step. No .env file ever lives on the build server. Pair it with <code className="font-mono">pull --env production</code> to materialise a file in ephemeral jobs (GitHub Actions, Vercel, Fly).
                                        </p>
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            {['GitHub Actions', 'GitLab CI', 'CircleCI', 'Buildkite', 'Vercel', 'Fly.io', 'Docker', 'systemd'].map((t) => (
                                                <span key={t} className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400">{t}</span>
                                            ))}
                                        </div>
                                    </li>
                                </ol>
                            </div>
                        </div>

                        {/* What sits in the middle */}
                        <div className="mt-12 grid md:grid-cols-3 gap-4">
                            {[
                                { k: 'Environments', v: '`--env production | staging | development` on set, pull, list, remove, run. Same key, different value per env. Global fallback.' },
                                { k: 'Audit', v: 'Every login, set, pull, and remove is recorded on the server with IP, user-agent, and timestamp. Queryable in the dashboard.' },
                                { k: 'Clean up', v: '`sentrix uninstall` removes the binary and `~/.sentrix/`. Project membership is revoked server-side from the dashboard.' },
                            ].map((b) => (
                                <div key={b.k} className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-950/60">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-2">{b.k}</p>
                                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-mono">{b.v}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* API playground */}
                <section className="py-32 px-6">
                    <div className="container mx-auto max-w-6xl">
                        <div className="max-w-2xl mb-12">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-4">Try the API</p>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">Four endpoints. One bearer token. That&apos;s the whole surface.</h2>
                            <p className="text-zinc-500 dark:text-zinc-400 text-lg leading-relaxed">
                                Click an endpoint, edit the JSON, hit <span className="font-mono text-zinc-900 dark:text-zinc-100">Send</span>. The response panel reflects the real wire format — same shapes your code will see.
                            </p>
                        </div>
                        <ApiPlayground />
                    </div>
                </section>

                {/* CTA */}
                <section className="py-40 px-6 bg-zinc-950 text-white overflow-hidden relative">
                    <div className="container mx-auto max-w-4xl relative z-10 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-8">
                            <ShieldCheck className="w-3 h-3" /> Free while in self-hosted beta
                        </div>
                        <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-8 max-w-3xl mx-auto leading-none">
                            One command to install.
                        </h2>
                        <p className="text-lg text-zinc-400 mb-12 max-w-2xl mx-auto font-medium">
                            <code className="text-zinc-100 font-mono">curl -fsSL https://sentrix.dev/install.sh | sh</code> drops a single static binary into your <code className="text-zinc-100 font-mono">$PATH</code>. The CLI talks to a Sentrix server — hosted at sentrix.dev, or one you self-host — over HTTPS.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <Link
                                href="/register"
                                className="bg-white text-zinc-950 px-6 py-3 rounded-xl text-sm font-black hover:scale-105 transition-all shadow-2xl active:scale-95 uppercase tracking-widest"
                            >
                                Create account
                            </Link>
                            <Link
                                href="/docs/installation"
                                className="px-6 py-3 rounded-xl text-sm font-bold border border-zinc-800 hover:bg-zinc-900 transition-all flex items-center gap-2"
                            >
                                <Github className="w-4 h-4" /> Install guide
                            </Link>
                        </div>
                    </div>
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2" />
                </section>
            </main>

            <LandingFooter />
        </div>
    );
}
