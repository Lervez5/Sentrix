'use client';

import { Cloud, Plus, Server, CheckCircle2 } from 'lucide-react';

export default function EnvironmentsPage() {
    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Environments</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        Manage deployment scopes and dynamically organize your secrets into separate contexts like Production, Staging, and Local.
                    </p>
                </div>
                <button className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 hover:opacity-90 transition-opacity">
                    <Plus className="w-4 h-4" /> New Environment
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                {/* Example Environment Card */}
                <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-white dark:bg-[#0c0c0c] hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center">
                            <Server className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                    </div>
                    <h3 className="text-lg font-bold">Production</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 mb-6">
                        Mission-critical secrets meant solely for the live customer-facing deployments.
                    </p>
                    <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
                        <span>42 Associated Secrets</span>
                        <span className="group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors cursor-pointer">Manage &rarr;</span>
                    </div>
                </div>

                <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-white dark:bg-[#0c0c0c] hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors group">
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center">
                            <Cloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                    <h3 className="text-lg font-bold">Staging</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 mb-6">
                        Sandbox environment secrets meant for QA instances and deployment testing.
                    </p>
                    <div className="flex items-center justify-between text-xs font-medium text-zinc-400">
                        <span>18 Associated Secrets</span>
                        <span className="group-hover:text-zinc-900 dark:group-hover:text-zinc-100 transition-colors cursor-pointer">Manage &rarr;</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
