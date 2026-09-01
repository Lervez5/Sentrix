import CodeBlock from './CodeBlock';
import Callout from './Callout';

/**
 * MDX components map. h1 is suppressed because the page header already
 * shows the title. h2/h3 are emitted as raw JSX in `buildDoc`, so we
 * just let them through with the right Tailwind classes.
 */
function H(level: 2 | 3) {
    return function Heading(props: React.HTMLAttributes<HTMLHeadingElement>) {
        const Tag = (`h${level}`) as 'h2' | 'h3';
        return (
            <Tag
                {...props}
                className={
                    level === 2
                        ? 'scroll-mt-28 text-2xl md:text-[1.7rem] font-bold tracking-tight mt-14 mb-4 text-zinc-900 dark:text-zinc-100'
                        : 'scroll-mt-28 text-lg md:text-xl font-semibold tracking-tight mt-10 mb-3 text-zinc-900 dark:text-zinc-100'
                }
            />
        );
    };
}

export const mdxComponents = {
    h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
        <h1
            {...props}
            className="scroll-mt-28 text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-[1.05] mt-0 mb-6"
        />
    ),
    h2: H(2),
    h3: H(3),
    h4: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
        <h4
            {...props}
            className="scroll-mt-28 text-base md:text-lg font-semibold tracking-tight mt-8 mb-2 text-zinc-900 dark:text-zinc-100"
        />
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => <p {...props} className="leading-7 text-zinc-700 dark:text-zinc-300 my-4" />,
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
        <ul
            {...props}
            className="my-4 ml-6 list-disc space-y-1.5 text-zinc-700 dark:text-zinc-300 marker:text-zinc-400"
        />
    ),
    ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
        <ol
            {...props}
            className="my-4 ml-6 list-decimal space-y-1.5 text-zinc-700 dark:text-zinc-300 marker:text-zinc-400"
        />
    ),
    li: (props: React.LiHTMLAttributes<HTMLLIElement>) => <li {...props} className="leading-7 pl-1" />,
    a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
        <a
            {...props}
            className="text-emerald-600 dark:text-emerald-400 underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-500 font-medium"
        />
    ),
    blockquote: (props: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) => {
        // Detect "> **Note:**" / "> **Tip:**" / "> **Warning:**" / "> **Danger:**"
        // and render a callout. Anything else stays a normal blockquote.
        const text = String(props.children || '');
        const m = text.match(/^\s*(?:\*\*|<strong>)(Note|Tip|Info|Important|Warning|Danger|Good to know)(?::|\.|<\/strong>|:?<\/strong>)\s*/i);
        const variant = m
            ? ({
                  note: 'note',
                  tip: 'tip',
                  info: 'info',
                  important: 'info',
                  warning: 'warn',
                  danger: 'danger',
                  'good to know': 'tip',
              } as Record<string, 'note' | 'tip' | 'info' | 'warn' | 'danger'>)[m[1].toLowerCase()]
            : null;
        if (variant) {
            return <Callout type={variant}>{props.children}</Callout>;
        }
        return (
            <blockquote
                {...props}
                className="my-5 border-l-2 border-zinc-300 dark:border-zinc-700 pl-4 italic text-zinc-600 dark:text-zinc-400"
            />
        );
    },
    hr: () => <hr className="my-10 border-zinc-200 dark:border-zinc-800" />,
    table: (props: React.TableHTMLAttributes<HTMLTableElement>) => (
        <div className="my-6 overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table {...props} className="w-full text-sm" />
        </div>
    ),
    thead: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
        <thead
            {...props}
            className="bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-200 dark:border-zinc-800"
        />
    ),
    th: (props: React.ThHTMLAttributes<HTMLTableCellElement>) => (
        <th {...props} className="px-4 py-2.5 text-left font-semibold text-zinc-900 dark:text-zinc-100" />
    ),
    td: (props: React.TdHTMLAttributes<HTMLTableCellElement>) => (
        <td
            {...props}
            className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300 border-t border-zinc-100 dark:border-zinc-900"
        />
    ),
    pre: (props: React.HTMLAttributes<HTMLPreElement>) => {
        // The default MDX rendering puts <code className="language-xxx">…</code>
        // inside the <pre>. We unwrap to render our fancy CodeBlock with
        // filename / language label / copy button.
        const child = Array.isArray(props.children) ? props.children[0] : props.children;
        if (child && typeof child === 'object' && 'props' in child) {
            const codeProps = (child as { props?: { className?: string; children?: unknown } }).props || {};
            const className: string = codeProps.className || '';
            const langMatch = className.match(/language-([\w-]+)/);
            const language = langMatch ? langMatch[1] : undefined;
            const code = String(codeProps.children ?? '').replace(/\n$/, '');
            return <CodeBlock code={code} language={language} />;
        }
        return <>{props.children}</>;
    },
    code: (props: React.HTMLAttributes<HTMLElement>) => {
        // The <pre> wrapper handles block code; inline code gets a styled chip.
        return (
            <code
                {...props}
                className="bg-zinc-200/60 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-[12.5px] font-mono text-zinc-900 dark:text-zinc-100 before:content-none after:content-none"
            />
        );
    },
    // Custom docs components that authors can drop into .mdx files:
    CodeBlock,
    Callout,
};

export { CodeBlock, Callout };
