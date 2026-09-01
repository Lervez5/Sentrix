import CodeBlock from './CodeBlock';
import Callout from './Callout';
import OnThisPage from './OnThisPage';

export interface DocSection {
    id: string;
    text: string;
    level: 2 | 3;
}

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/`/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

/**
 * Build the MDX source and the right-sidebar TOC. We do the work in plain
 * string space:
 *  - we strip fenced code blocks before scanning so `#`s inside ``` are
 *    ignored
 *  - for every h2/h3 we collect {id, text, level} for the TOC
 *  - we rewrite the heading line as raw JSX (`<h2 id="...">...</h2>`) so
 *    MDX renders it with the id we generated; this avoids needing any
 *    remark/rehype plugins.
 *
 * Implementation note: we MUST process line-by-line (split on `\n`), because
 * Node 22's `String.prototype.replace` with the `m` flag silently consumes
 * the trailing newline of every matched line, which would erase blank lines
 * around headings and produce hydration errors.
 */
export function buildDoc(md: string): { source: string; toc: DocSection[] } {
    // 1) blank out fenced code blocks so we don't pick up `# foo` comments
    //    inside shell snippets as headings. We track the line numbers we
    //    blanked so we can apply the same blanks to the rewrite pass.
    const lines = md.split('\n');
    const blanked: string[] = new Array(lines.length);
    let inFence = false;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const fenceMatch = /^\s*```/.test(line);
        if (fenceMatch) {
            inFence = !inFence;
            blanked[i] = line;
            continue;
        }
        blanked[i] = inFence ? ' '.repeat(line.length) : line;
    }

    // 2) scan for headings in the blanked view to build the TOC
    const toc: DocSection[] = [];
    const seen = new Map<string, number>();
    const HEADING_RE = /^(#{2,3})\s+(.+?)\s*$/;
    for (let i = 0; i < blanked.length; i++) {
        const m = HEADING_RE.exec(blanked[i]);
        if (!m) continue;
        const level = m[1].length as 2 | 3;
        const text = m[2].trim();
        const base = slugify(text) || 'section';
        const count = seen.get(base) ?? 0;
        seen.set(base, count + 1);
        const id = count === 0 ? base : `${base}-${count + 1}`;
        toc.push({ id, text, level });
    }

    // 3) rewrite the source: replace each heading line in-place, preserving
    //    its trailing newline.
    const seen2 = new Map<string, number>();
    const out: string[] = new Array(lines.length);
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const m = HEADING_RE.exec(line);
        if (!m) {
            out[i] = line;
            continue;
        }
        const level = m[1].length as 2 | 3;
        const text = m[2].trim();
        const base = slugify(text) || 'section';
        const count = seen2.get(base) ?? 0;
        seen2.set(base, count + 1);
        const id = count === 0 ? base : `${base}-${count + 1}`;
        out[i] = `<h${level} id="${id}">${text}</h${level}>`;
    }
    const source = out.join('\n');

    return { source, toc };
}

export { CodeBlock, Callout, OnThisPage };
