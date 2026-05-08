'use client';

import Link from 'next/link';
import { ArrowRight, ChevronRight, Zap, Globe, Code } from 'lucide-react';
import LandingNavbar from '@/components/LandingNavbar';
import LandingFooter from '@/components/LandingFooter';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-[#0a0a0a] selection:bg-zinc-900 selection:text-white dark:selection:bg-zinc-100 dark:selection:text-zinc-900">
      <LandingNavbar />

      <main className="flex-1">
        {/* Hero Section - Aggressive Typography */}
        <section className="pt-40 pb-32 px-6">
          <div className="container mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
              The Secret Operating System
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 max-w-5xl mx-auto leading-[0.9] bg-gradient-to-b from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500 bg-clip-text text-transparent animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
              Deploy secrets with zero <span className="dark:text-zinc-700 text-zinc-300">trust</span>.
            </h1>
            <p className="text-xl md:text-2xl text-zinc-500 dark:text-zinc-400 mb-12 max-w-3xl mx-auto leading-relaxed font-medium transition-all animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-200">
              Sentrix is the foundation for modern security teams. Ditch .env files for a decentralized, cryptographically-hardened infrastructure. 
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24 animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-300">
              <Link href="/register" className="w-full sm:w-auto bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-10 py-5 rounded-2xl text-lg font-black flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-2xl active:scale-95 uppercase tracking-widest text-center">
                Start Building <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/docs" className="w-full sm:w-auto px-10 py-5 rounded-2xl text-lg font-bold border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all flex items-center justify-center gap-3 group text-center">
                Documentation <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            {/* Interactive Preview / Code Block */}
            <div className="max-w-5xl mx-auto relative group animate-in fade-in zoom-in duration-1000 delay-500">
              <div className="absolute -inset-1 bg-gradient-to-r from-zinc-200 to-zinc-100 dark:from-zinc-800 dark:to-zinc-900 rounded-[2.5rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-4 shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between mb-4 px-4 pt-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-zinc-200 dark:bg-zinc-800"></div>
                    <div className="w-3 h-3 rounded-full bg-zinc-200 dark:bg-zinc-800"></div>
                    <div className="w-3 h-3 rounded-full bg-zinc-200 dark:bg-zinc-800"></div>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                    <span className="text-zinc-900 dark:text-zinc-100">CLI</span>
                    <span>Dashboard</span>
                    <span>API</span>
                  </div>
                </div>
                <div className="bg-zinc-50 dark:bg-[#0c0c0c] rounded-[1.5rem] p-8 text-left font-mono text-sm border border-zinc-100 dark:border-zinc-900/50">
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <span className="text-zinc-400">$</span>
                      <span className="text-zinc-900 dark:text-zinc-100">sentrix secrets add <span className="text-emerald-500">DATABASE_URL</span></span>
                    </div>
                    <div className="text-zinc-400 opacity-50 ml-6">// Encrypting key with Project RSA-4096...</div>
                    <div className="text-emerald-500 ml-6">✓ Secret stored in 'sentrix-core' production vault</div>
                    <div className="pt-4 flex gap-3">
                      <span className="text-zinc-400">$</span>
                      <span className="text-zinc-900 dark:text-zinc-100 text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-500">sentrix run <span className="text-zinc-500">-- pnpm start</span></span>
                    </div>
                    <div className="text-zinc-400 opacity-50 ml-6">// Injecting 14 secrets into process environment...</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Sections - Structural Alignment with Next.js */}
        <section className="py-32 px-6 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/30 dark:bg-[#0c0c0c]/30">
          <div className="container mx-auto">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
              <div className="space-y-6 group">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-center group-hover:scale-110 transition-all duration-500">
                  <Zap className="w-6 h-6 text-yellow-500" />
                </div>
                <h3 className="text-2xl font-black tracking-tight">Real-time Sync</h3>
                <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
                  Update a secret once and see it propagate across your entire infrastructure instantly. No more stale environment variables.
                </p>
              </div>
              <div className="space-y-6 group">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-center group-hover:scale-110 transition-all duration-500">
                  <Globe className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="text-2xl font-black tracking-tight">Global Contexts</h3>
                <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
                  Define secrets for local, staging, and production. Sentrix resolves the correct value based on your execution context.
                </p>
              </div>
              <div className="space-y-6 group">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-center group-hover:scale-110 transition-all duration-500">
                  <Code className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="text-2xl font-black tracking-tight">Type-Safe Secrets</h3>
                <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed font-medium">
                  Generate TypeScript definitions for your secret vault to catch missing keys at build time, not runtime.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action - Intense Dark Mode Section */}
        <section className="py-40 px-6 bg-zinc-950 text-white overflow-hidden relative">
          <div className="container mx-auto relative z-10 text-center">
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-8 max-w-4xl mx-auto leading-none">
              Start building the future of <span className="text-zinc-600">secure infra</span>.
            </h2>
            <p className="text-lg text-zinc-400 mb-12 max-w-2xl mx-auto font-medium">
              Join thousands of developers moving beyond insecure .env files. Experience the decentralized secret platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="bg-white text-zinc-950 px-10 py-5 rounded-2xl text-lg font-black hover:scale-105 transition-all shadow-2xl active:scale-95 uppercase tracking-widest text-center">
                Create Free Account
              </Link>
              <button className="px-10 py-5 rounded-2xl text-lg font-bold border border-zinc-800 hover:bg-zinc-900 transition-all text-center">
                Contact Sales
              </button>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-zinc-500/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2"></div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
