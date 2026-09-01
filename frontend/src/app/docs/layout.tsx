'use client';

import DocsSidebar from '@/components/DocsSidebar';
import DocsNavbar from '@/components/DocsNavbar';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import OnThisPage from '@/components/docs/OnThisPage';
import { DOCS_NAV } from '@/lib/docs-nav';

export default function DocsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    // Look up which sidebar section the current page belongs to, so the
    // breadcrumb says "Docs / Getting Started / Installation" instead of
    // just dumping the raw slug.
    const currentHref = pathname.endsWith('/') ? pathname : pathname;
    const section = DOCS_NAV.find((s) => s.items.some((i) => i.href === currentHref));
    const sectionLabel = section?.title;
    const currentPage = section?.items.find((i) => i.href === currentHref);

    return (
        <div className="min-h-screen flex flex-col bg-white dark:bg-black font-sans selection:bg-zinc-900 selection:text-white dark:selection:bg-white dark:selection:text-black">
            <DocsNavbar />

            <div className="flex-1 flex max-w-[1500px] mx-auto w-full pt-16">
                <DocsSidebar />

                <main className="flex-1 min-w-0 flex flex-col">
                    {/* Breadcrumbs */}
                    <div className="h-12 flex items-center px-8 lg:px-12 gap-2 text-[11px] font-bold text-zinc-500 sticky top-16 bg-white/85 dark:bg-black/85 backdrop-blur-xl z-40 border-b border-zinc-100 dark:border-zinc-900">
                        <Link
                            href="/docs"
                            className="hover:text-zinc-900 dark:hover:text-white transition-colors"
                        >
                            Docs
                        </Link>
                        {sectionLabel && sectionLabel !== 'Introduction' && (
                            <>
                                <ChevronRight className="w-3 h-3 opacity-50" />
                                <span className="text-zinc-500">{sectionLabel}</span>
                            </>
                        )}
                        {currentPage && currentPage.name !== 'Introduction' && (
                            <>
                                <ChevronRight className="w-3 h-3 opacity-50" />
                                <span className="text-zinc-900 dark:text-white">
                                    {currentPage.name}
                                </span>
                            </>
                        )}
                    </div>

                    <div className="flex-1 flex">
                        {/* Content */}
                        <div className="flex-1 min-w-0 px-8 lg:px-12 py-12 flex justify-center">
                            <div className="w-full max-w-[760px]">
                                <div className="prose-doc animate-in fade-in slide-in-from-bottom-4 duration-700">
                                    {children}
                                </div>
                            </div>
                        </div>

                        {/* Right sidebar — On this page */}
                        <aside className="w-64 hidden xl:block flex-shrink-0 p-12 h-[calc(100vh-64px)] sticky top-16 overflow-y-auto scrollbar-none">
                            <OnThisPage />
                        </aside>
                    </div>
                </main>
            </div>
        </div>
    );
}
