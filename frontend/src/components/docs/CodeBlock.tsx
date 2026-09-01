'use client';

import { useRef, useState } from 'react';
import { Check, Copy, FileCode } from 'lucide-react';

interface CodeBlockProps {
    code: string;
    language?: string;
    filename?: string;
    showLineNumbers?: boolean;
}

function detectLanguage(filename?: string, fallback?: string): string {
    if (filename) {
        const ext = filename.split('.').pop()?.toLowerCase();
        if (ext) {
            const map: Record<string, string> = {
                ts: 'typescript', tsx: 'tsx', js: 'javascript', jsx: 'jsx',
                rs: 'rust', py: 'python', sh: 'bash', bash: 'bash',
                json: 'json', toml: 'toml', env: 'bash', yml: 'yaml', yaml: 'yaml',
                sql: 'sql', md: 'markdown', mdx: 'markdown', html: 'html', css: 'css',
                dockerfile: 'dockerfile', http: 'http',
            };
            if (map[ext]) return map[ext];
        }
        if (filename.toLowerCase() === 'dockerfile') return 'dockerfile';
    }
    return fallback || 'text';
}

function highlight(code: string, lang: string): string {
    if (lang === 'text' || !lang) return escapeHtml(code);
    const escaped = escapeHtml(code);
    // comments
    let h = escaped.replace(
        /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)/g,
        '<span class="text-zinc-500 italic">$1</span>'
    );
    // strings
    h = h.replace(
        /(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;|`[^`]*?`)/g,
        '<span class="text-emerald-300">$1</span>'
    );
    // keywords
    const kws: Record<string, string[]> = {
        typescript: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'import', 'export', 'from', 'async', 'await', 'new', 'class', 'extends', 'implements', 'interface', 'type', 'enum', 'public', 'private', 'protected', 'readonly', 'static', 'this', 'try', 'catch', 'throw', 'true', 'false', 'null', 'undefined', 'as', 'in', 'of', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue'],
        javascript: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'import', 'export', 'from', 'async', 'await', 'new', 'class', 'extends', 'this', 'try', 'catch', 'throw', 'true', 'false', 'null', 'undefined', 'as', 'in', 'of', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue'],
        rust: ['fn', 'let', 'mut', 'pub', 'use', 'mod', 'struct', 'enum', 'impl', 'trait', 'for', 'while', 'loop', 'if', 'else', 'match', 'return', 'self', 'Self', 'as', 'in', 'where', 'async', 'await', 'move', 'ref', 'const', 'static', 'true', 'false', 'None', 'Some', 'Ok', 'Err'],
        bash: ['if', 'then', 'fi', 'else', 'elif', 'for', 'do', 'done', 'while', 'case', 'esac', 'function', 'return', 'in', 'export', 'source', 'echo', 'cd', 'sudo', 'true', 'false'],
        sql: ['SELECT', 'FROM', 'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'INDEX', 'DROP', 'ALTER', 'ADD', 'COLUMN', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'NOT', 'NULL', 'DEFAULT', 'AND', 'OR', 'ON', 'AS', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'GROUP', 'BY', 'ORDER', 'LIMIT', 'OFFSET'],
        json: [],
    };
    const list = kws[lang] || [];
    if (list.length) {
        const re = new RegExp(`\\b(${list.join('|')})\\b`, 'g');
        h = h.replace(re, '<span class="text-violet-300">$1</span>');
    }
    // numbers
    h = h.replace(/\b(\d+)\b/g, '<span class="text-amber-300">$1</span>');
    return h;
}

function escapeHtml(s: string): string {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export default function CodeBlock({ code, language, filename, showLineNumbers }: CodeBlockProps) {
    const [copied, setCopied] = useState(false);
    const ref = useRef<HTMLPreElement>(null);

    const lang = detectLanguage(filename, language);
    const numbered = showLineNumbers ?? code.split('\n').length > 3;

    const onCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // fallback
            const ta = document.createElement('textarea');
            ta.value = code;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        }
    };

    return (
        <div className="group relative my-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-950 text-zinc-100 overflow-hidden shadow-sm">
            {(filename || lang) && (
                <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950 px-4 py-2">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                        <FileCode className="w-3.5 h-3.5" />
                        <span className="font-bold text-zinc-200">{filename || lang}</span>
                        {!filename && <span className="text-zinc-500">· {lang}</span>}
                    </div>
                    <button
                        onClick={onCopy}
                        aria-label="Copy code"
                        className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-widest text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition"
                    >
                        {copied ? (
                            <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                            </>
                        ) : (
                            <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                            </>
                        )}
                    </button>
                </div>
            )}
            <pre
                ref={ref}
                className="overflow-x-auto p-4 text-[13px] leading-6 font-mono scrollbar-thin"
            >
                <code
                    className="block"
                    dangerouslySetInnerHTML={{
                        __html: numbered
                            ? highlight(code, lang)
                                .split('\n')
                                .map(
                                    (line, i) =>
                                        `<span class="grid grid-cols-[3rem_1fr] gap-3"><span class="text-right text-zinc-600 select-none">${i + 1}</span><span>${line || '&nbsp;'}</span></span>`
                                )
                                .join('')
                            : highlight(code, lang),
                    }}
                />
            </pre>
        </div>
    );
}
