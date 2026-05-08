import React from 'react';
import type { MDXComponents } from 'mdx/types';
import CodeBlock from '@/components/CodeBlock';

export function useMDXComponents(components: MDXComponents): MDXComponents {
    return {
        ...components,
        pre: ({ children }: { children?: React.ReactNode }) => {
            // Standard MDX structure: <pre><code class="...">...</code></pre>
            // We extract the raw content for our custom CodeBlock
            const codeElement = React.isValidElement(children) ? children : null;
            const codeString = (codeElement?.props as { children?: React.ReactNode })?.children || "";
            return <CodeBlock>{String(codeString)}</CodeBlock>;
        },
    };
}
