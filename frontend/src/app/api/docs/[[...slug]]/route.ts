import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

const DOCS_DIR = path.join(process.cwd(), '..', 'docs');

export const dynamic = 'force-dynamic';

function mdxToTitle(slug: string): string {
    return slug
        .split('/')
        .pop()!
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
}

function stripMdx(md: string): string {
    // Strip frontmatter
    let out = md;
    if (out.startsWith('---')) {
        const end = out.indexOf('\n---', 3);
        if (end > -1) out = out.slice(end + 4);
    }
    // Remove import statements
    out = out.replace(/^import\s+.*$/gm, '');
    // Convert fenced ```bash / ```sh to ```sh for MDXRemote
    return out.trim();
}

export async function GET(
    _req: Request,
    { params }: { params: Promise<{ slug?: string[] }> }
) {
    const { slug } = await params;
    const slugStr = (slug && slug.length > 0 ? slug : ['introduction']).join('/');
    const filePath = path.join(DOCS_DIR, `${slugStr}.mdx`);

    try {
        const raw = await fs.readFile(filePath, 'utf8');
        return NextResponse.json({
            slug: slugStr,
            title: mdxToTitle(slugStr),
            content: stripMdx(raw),
        });
    } catch {
        return NextResponse.json({ error: 'Not found', slug: slugStr }, { status: 404 });
    }
}
