'use client';

import { useEffect, useState } from 'react';

interface TocItem {
    id: string;
    text: string;
    level: 2 | 3;
}

/**
 * Right-side "On this page" nav. Reads the headings out of the DOM at mount
 * time (the docs page renders h2/h3 with id attrs) so we don't have to pass
 * the TOC list through props. Scroll-spy via IntersectionObserver.
 */
export default function OnThisPage() {
    const [items, setItems] = useState<TocItem[]>([]);
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        const headings = Array.from(
            document.querySelectorAll<HTMLHeadingElement>('main article h2[id], main article h3[id]')
        );
        const next: TocItem[] = headings.map((el) => ({
            id: el.id,
            text: el.textContent || '',
            level: (el.tagName === 'H3' ? 3 : 2) as 2 | 3,
        }));
        setItems(next);
        if (next[0]) setActive(next[0].id);

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((e) => e.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible[0]) setActive(visible[0].target.id);
            },
            { rootMargin: '-96px 0px -70% 0px', threshold: [0, 1] }
        );
        headings.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    if (items.length === 0) return null;

    return (
        <nav aria-label="On this page" className="text-sm">
            <h5 className="text-[11px] font-black uppercase tracking-[0.15em] text-zinc-900 dark:text-zinc-100 mb-4">
                On this page
            </h5>
            <ul className="space-y-1 border-l border-zinc-200 dark:border-zinc-800">
                {items.map((item) => {
                    const isActive = active === item.id;
                    return (
                        <li key={item.id} className={item.level === 3 ? 'pl-6' : 'pl-3'}>
                            <a
                                href={`#${item.id}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    const el = document.getElementById(item.id);
                                    if (el) {
                                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                        history.replaceState(null, '', `#${item.id}`);
                                    }
                                }}
                                className={`relative -ml-px block border-l py-1 pl-3 text-[12.5px] leading-snug transition-colors ${
                                    isActive
                                        ? 'border-emerald-500 text-zinc-900 dark:text-zinc-100 font-semibold'
                                        : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700'
                                }`}
                            >
                                {item.text}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
