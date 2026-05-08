import { Lock, LayoutDashboard, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function SecretsPage() {
    return (
        <div className="max-w-4xl mx-auto space-y-12 py-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-zinc-100 dark:bg-zinc-900 rounded-3xl flex items-center justify-center">
                    <Lock className="w-8 h-8 text-zinc-900 dark:text-zinc-100" />
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">Secrets Isolation</h1>
                <p className="text-xl text-zinc-500 dark:text-zinc-400 max-w-lg mx-auto">
                    In Sentrix, secrets are no longer stored in a global list. They are strictly isolated into **Projects** to prevent environmental cross-contamination.
                </p>
            </header>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-[#0c0c0c] border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 space-y-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all group">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <LayoutDashboard className="w-5 h-5 text-zinc-400" />
                        Go to Dashboard
                    </h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed">
                        Access your repository list to view secrets scoped specifically to your individual applications and environments.
                    </p>
                    <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-3 rounded-2xl hover:opacity-90 transition-opacity">
                        View Projects <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="border border-dashed border-zinc-300 dark:border-zinc-700 rounded-3xl p-8 space-y-4 flex flex-col justify-center">
                    <h3 className="text-xl font-bold text-zinc-400">Why Isolation?</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm italic">
                        "GitHub doesn't show all your code in one flat list; it separates them into repos. Sentrix does the same for your credentials. This ensures a local leak never compromises production."
                    </p>
                </div>
            </div>
        </div>
    );
}
