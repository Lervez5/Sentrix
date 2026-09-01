export const DOCS_NAV = [
    {
        title: 'Getting Started',
        items: [
            { name: 'Introduction', href: '/docs' },
            { name: 'Installation', href: '/docs/installation' },
            { name: 'Your first secret', href: '/docs/getting-started' },
            { name: 'Using the CLI', href: '/docs/cli' },
            { name: 'Environments', href: '/docs/environments' },
        ],
    },
    {
        title: 'Reference',
        items: [
            { name: 'REST API', href: '/docs/api-reference' },
            { name: 'API authentication', href: '/docs/api-auth' },
            { name: 'Secrets', href: '/docs/secrets' },
            { name: 'Audit log', href: '/docs/audit' },
            { name: 'Security model', href: '/docs/architecture' },
        ],
    },
];

export const ALL_DOCS = DOCS_NAV.flatMap((section) => section.items);
