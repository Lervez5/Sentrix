import Link from 'next/link';
import { Shield, Home, BookOpen } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-white dark:bg-[#0a0a0a] flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-500">
                <div className="flex justify-center">
                    <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-900 rounded-3xl flex items-center justify-center">
                        <Shield className="w-10 h-10 text-zinc-900 dark:text-zinc-100" />
                    </div>
                </div>
                
                <div className="space-y-2">
                    <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">404</h1>
                    <h2 className="text-xl font-bold text-zinc-700 dark:text-zinc-300">Page Not Found</h2>
                    <p className="text-zinc-500 dark:text-zinc-400">
                        The requested vault or document could not be located. It may have been relocated or it hasn't been created yet.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Link 
                        href="/" 
                        className="flex items-center justify-center gap-2 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors group"
                    >
                        <Home className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
                        <span className="text-sm font-bold">Home</span>
                    </Link>
                    <Link 
                        href="/docs" 
                        className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:opacity-90 transition-opacity"
                    >
                        <BookOpen className="w-4 h-4" />
                        <span className="text-sm font-bold">Docs</span>
                    </Link>
                </div>

                <p className="text-xs text-zinc-400 font-medium pt-8">
                    Sentrix Secure Vault Architecture &bull; Zero Trust Infrastructure
                </p>
            </div>
        </div>
    );
}
