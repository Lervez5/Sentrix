'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

export default function CodeBlock({ children }: { children: string }) {
    const [copied, setCopied] = useState(false);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(children);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative group my-6">
            <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                    onClick={copyToClipboard}
                    className="p-2 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700 transition-all"
                >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </button>
            </div>
            <pre className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 overflow-x-auto text-sm leading-relaxed text-zinc-300 font-mono">
                <code>{children}</code>
            </pre>
        </div>
    );
}
