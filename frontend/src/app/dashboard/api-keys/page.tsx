'use client';

import { Key, Plus, Copy, RefreshCw } from 'lucide-react';

export default function ApiKeysPage() {
    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">API Keys</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        Generate and manage Sentrix API keys. These keys permit your CLI clients to interact seamlessly with your architecture.
                    </p>
                </div>
                <button className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 hover:opacity-90 transition-opacity">
                    <Plus className="w-4 h-4" /> Generate Key
                </button>
            </header>

            <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-[#0c0c0c]">
                <div className="grid grid-cols-12 gap-4 p-4 border-b border-zinc-200 dark:border-zinc-800 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    <div className="col-span-4">Identifier</div>
                    <div className="col-span-4">Permissions</div>
                    <div className="col-span-3">Last Used</div>
                    <div className="col-span-1 text-right">Actions</div>
                </div>
                
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    <div className="grid grid-cols-12 gap-4 p-4 items-center group hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                        <div className="col-span-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center shrink-0">
                                <Key className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div>
                                <h4 className="font-bold text-sm">CLI Main Worker</h4>
                                <p className="font-mono text-xs text-zinc-500">snx_live_aF9d8...X2s</p>
                            </div>
                        </div>
                        <div className="col-span-4 flex items-center gap-2">
                            <span className="px-2 py-1 text-xs rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400">Read</span>
                            <span className="px-2 py-1 text-xs rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400">Write</span>
                        </div>
                        <div className="col-span-3 text-sm text-zinc-500 flex items-center gap-2">
                            <RefreshCw className="w-3 h-3" /> Just now
                        </div>
                        <div className="col-span-1 flex justify-end">
                            <button className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors">
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
