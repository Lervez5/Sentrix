import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';

export default async function CatchAllDynamicPage({ params }: { params: { slug: string[] } }) {
    const slug = params.slug.join('/');
    
    try {
        const res = await fetch(`http://127.0.0.1:3000/api/content?slug=${slug}`, { cache: 'no-store' });
        if (!res.ok) {
            notFound();
        }
        const data = await res.json();
        
        return (
            <div className="container mx-auto px-4 py-24 max-w-4xl">
                <h1 className="text-4xl font-bold mb-8">{data.title}</h1>
                <div className="prose dark:prose-invert max-w-none">
                    <MDXRemote source={data.content || ''} />
                </div>
            </div>
        );
    } catch (e) {
        notFound();
    }
}
