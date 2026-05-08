'use client';

import { Activity, Search, Filter } from 'lucide-react';

export default function AuditLogsPage() {
    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        An immutable ledger of all activity, access, and modifications executed within your Sentrix scope.
                    </p>
                </div>
            </header>

            <div className="flex gap-4">
                <div className="relative flex-1">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input 
                        type="text" 
                        placeholder="Search logs by actor, event, or metadata..." 
                        className="w-full bg-white dark:bg-[#0c0c0c] border border-zinc-200 dark:border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all"
                    />
                </div>
                <button className="px-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors bg-white dark:bg-[#0c0c0c]">
                    <Filter className="w-4 h-4" /> Filters
                </button>
            </div>

            <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-[#0c0c0c]">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                            <th className="px-6 py-4 font-medium text-zinc-500 uppercase tracking-wider text-xs">Timestamp</th>
                            <th className="px-6 py-4 font-medium text-zinc-500 uppercase tracking-wider text-xs">Event</th>
                            <th className="px-6 py-4 font-medium text-zinc-500 uppercase tracking-wider text-xs">Actor</th>
                            <th className="px-6 py-4 font-medium text-zinc-500 uppercase tracking-wider text-xs">Source IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                        <tr className="hover:bg-zinc-50 dark:hover:bg-zinc-900/20 transition-colors">
                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">2026-04-02 12:45:11</td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 text-xs font-semibold">
                                    secret.accessed
                                </span>
                            </td>
                            <td className="px-6 py-4 font-medium">CLI Main Worker</td>
                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">192.168.1.104</td>
                        </tr>
                        <tr className="hover:bg-zinc-50 dark:hover:bg-zinc-900/20 transition-colors">
                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">2026-04-02 10:12:05</td>
                            <td className="px-6 py-4">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 text-xs font-semibold">
                                    project.created
                                </span>
                            </td>
                            <td className="px-6 py-4 font-medium">lervez (Admin)</td>
                            <td className="px-6 py-4 font-mono text-xs text-zinc-500">82.14.99.1</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div className="flex items-center justify-center p-4">
                <span className="flex items-center gap-2 text-sm text-zinc-500">
                    <Activity className="w-4 h-4" /> End of logs
                </span>
            </div>
        </div>
    );
}
