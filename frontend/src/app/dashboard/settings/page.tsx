'use client';

import { Settings, Shield, Bell, Lock, User, Save } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                    Manage your account security, notifications, and platform preferences.
                </p>
            </header>

            <div className="space-y-8">
                {/* Profile Section */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-zinc-400 px-2">
                        <User className="w-4 h-4" />
                        <h2 className="text-xs font-black uppercase tracking-widest">Account Profile</h2>
                    </div>
                    <div className="bg-white dark:bg-[#0c0c0c] border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 space-y-6">
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-full bg-zinc-100 dark:bg-zinc-900 border-2 border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-2xl font-bold">
                                L
                            </div>
                            <button className="text-xs font-bold px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                                Change Avatar
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-zinc-500 ml-1">Username</label>
                                <input readOnly value="lervez" className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-zinc-900 outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-zinc-500 ml-1">Email</label>
                                <input readOnly value="lervez@sentrix.local" className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-zinc-900 outline-none" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Security Section */}
                <section className="space-y-4">
                    <div className="flex items-center gap-2 text-zinc-400 px-2">
                        <Lock className="w-4 h-4" />
                        <h2 className="text-xs font-black uppercase tracking-widest">Security & Authentication</h2>
                    </div>
                    <div className="bg-white dark:bg-[#0c0c0c] border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-900">
                            <div className="flex items-center gap-4">
                                <Shield className="w-5 h-5 text-emerald-600" />
                                <div>
                                    <h4 className="text-sm font-bold">Two-Factor Authentication</h4>
                                    <p className="text-xs text-zinc-500">Add an extra layer of protection to your account.</p>
                                </div>
                            </div>
                            <button className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-full">Enabled</button>
                        </div>
                        <button className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 text-sm font-bold text-zinc-500 hover:border-zinc-400 hover:text-zinc-600 transition-all">
                            Rotate Master Encryption Keys
                        </button>
                    </div>
                </section>
            </div>

            <footer className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex justify-end">
                <button className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-lg">
                    <Save className="w-4 h-4" /> Save Changes
                </button>
            </footer>
        </div>
    );
}
