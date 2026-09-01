import { AlertCircle, Info, Lightbulb, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';

type Variant = 'note' | 'tip' | 'info' | 'warn' | 'danger';

const styles: Record<Variant, { bar: string; bg: string; text: string; icon: ReactNode; label: string }> = {
    note: {
        bar: 'border-l-blue-500',
        bg: 'bg-blue-500/5',
        text: 'text-blue-500',
        icon: <Info className="w-4 h-4" />,
        label: 'Note',
    },
    tip: {
        bar: 'border-l-emerald-500',
        bg: 'bg-emerald-500/5',
        text: 'text-emerald-500',
        icon: <Lightbulb className="w-4 h-4" />,
        label: 'Tip',
    },
    info: {
        bar: 'border-l-sky-500',
        bg: 'bg-sky-500/5',
        text: 'text-sky-500',
        icon: <AlertCircle className="w-4 h-4" />,
        label: 'Info',
    },
    warn: {
        bar: 'border-l-amber-500',
        bg: 'bg-amber-500/5',
        text: 'text-amber-500',
        icon: <ShieldAlert className="w-4 h-4" />,
        label: 'Warning',
    },
    danger: {
        bar: 'border-l-rose-500',
        bg: 'bg-rose-500/5',
        text: 'text-rose-500',
        icon: <ShieldAlert className="w-4 h-4" />,
        label: 'Danger',
    },
};

interface CalloutProps {
    type?: Variant;
    title?: string;
    children: ReactNode;
}

export default function Callout({ type = 'note', title, children }: CalloutProps) {
    const s = styles[type];
    return (
        <div
            className={`my-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 ${s.bg} ${s.bar} border-l-4 pl-5 pr-5 py-4`}
        >
            <div className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-widest mb-2 ${s.text}`}>
                {s.icon}
                <span>{title || s.label}</span>
            </div>
            <div className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_a]:underline [&_a]:text-zinc-900 [&_a]:dark:text-zinc-100 [&_code]:bg-zinc-200/60 [&_code]:dark:bg-zinc-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-[12px] [&_code]:font-mono [&_strong]:text-zinc-900 [&_strong]:dark:text-zinc-100 [&_strong]:font-bold">
                {children}
            </div>
        </div>
    );
}
