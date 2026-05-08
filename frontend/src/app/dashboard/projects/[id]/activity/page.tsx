'use client';

import { Activity, User, Shield, Search, Lock, Zap, ArrowUpRight } from 'lucide-react';
import { useParams } from 'next/navigation';

export default function ProjectActivity() {
    const params = useParams();
    const projectId = params.id as string;
    
    // Mock audit logs specific to this project
    const logs = [
        { id: '1', actor: 'lervez', action: 'Secret Decrypted', target: 'STRIPE_API_KEY', time: '2 mins ago', icon: <Lock />, color: 'bg-blue-500' },
        { id: '2', actor: 'lervez', action: 'Secret Added', target: 'DATABASE_URL', time: '1 hour ago', icon: <Zap />, color: 'bg-emerald-500' },
        { id: '3', actor: 'system', action: 'Key Rotated', target: 'Vault Alpha', time: '3 hours ago', icon: <Shield />, color: 'bg-purple-500' },
        { id: '4', actor: 'lervez', action: 'Env Created', target: 'Staging', time: '5 hours ago', icon: <Activity />, color: 'bg-orange-500' },
        { id: '5', actor: 'admin', action: 'Config Changed', target: 'Retention Policy', time: '1 day ago', icon: <Shield />, color: 'bg-zinc-500' },
    ];

    return (
        <div className="max-w-5xl space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                    <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Audit Trail</h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Real-time access logs and cryptographic activity scoped to this project.</p>
                </div>
                <div className="relative group">
                    <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-100 transition-colors" />
                    <input 
                        className="pl-11 pr-4 py-3 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-2xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all font-medium text-sm w-[240px]" 
                        placeholder="Search logs..."
                    />
                </div>
            </header>

            <div className="bg-white dark:bg-[#0c0c0c] border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-1 shadow-sm overflow-hidden">
                <div className="divide-y divide-zinc-50 dark:divide-zinc-900/50">
                    {logs.map((log) => (
                        <div key={log.id} className="flex items-center gap-4 p-6 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-all group cursor-default">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg ${log.color} group-hover:scale-110 transition-transform duration-500`}>
                                {log.icon}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{log.actor}</span>
                                    <span className="text-zinc-400">•</span>
                                    <span className="text-zinc-500 dark:text-zinc-400 font-medium">{log.action}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 border border-zinc-200 dark:border-zinc-800">
                                        {log.target}
                                    </span>
                                    <span className="text-xs text-zinc-400 font-medium flex items-center gap-1">
                                        {log.time}
                                    </span>
                                </div>
                            </div>

                            <button className="p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all">
                                <ArrowUpRight className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                </div>
                
                <div className="p-6 bg-zinc-50 dark:bg-zinc-900/20 text-center">
                    <button className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                        View Complete Immutable History
                    </button>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-transparent flex flex-col justify-between group overflow-hidden relative">
                    <div className="relative z-10">
                        <User className="w-5 h-5 text-zinc-400 mb-4" />
                        <h4 className="font-bold mb-1">Actor Insights</h4>
                        <p className="text-xs text-zinc-500 leading-relaxed">Most active user in this workspace is <strong>lervez</strong> with 84% of total actions this month.</p>
                    </div>
                </div>
                <div className="p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-transparent flex flex-col justify-between group overflow-hidden relative">
                    <div className="relative z-10">
                        <Shield className="w-5 h-5 text-zinc-400 mb-4" />
                        <h4 className="font-bold mb-1">Compliance Score</h4>
                        <p className="text-xs text-zinc-500 leading-relaxed">This project meets SOC2 Type II requirements for audit trail retention and secret rotation.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
