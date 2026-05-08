export const DOCS_NAV = [
    {
        title: 'Project Onboarding',
        items: [
            { name: 'Introduction', href: '/docs' },
            { name: 'Installation', href: '/docs/installation' },
            { name: 'Getting Started', href: '/docs/getting-started' },
            { name: 'Architecture Overview', href: '/docs/architecture' },
        ]
    },
    {
        title: 'The Secret Engine',
        items: [
            { name: 'Secret Vaults', href: '/docs/vaults' },
            { name: 'Environment Scoping', href: '/docs/environments' },
            { name: 'Visibility Controls', href: '/docs/visibility' },
            { name: 'Secret Isolation', href: '/docs/secrets' },
        ]
    },
    {
        title: 'Security Protocols',
        items: [
            { name: 'Zero-Trust Protocol', href: '/docs/zero-trust' },
            { name: 'Cryptographic Proofs', href: '/docs/proofs' },
            { name: 'Key Rotation', href: '/docs/rotation' },
            { name: 'Audit Logs', href: '/docs/audit' },
        ]
    },
    {
        title: 'Developer Toolkit',
        items: [
            { name: 'CLI Reference', href: '/docs/cli' },
            { name: 'CI/CD Pipelines', href: '/docs/guides/cicd' },
            { name: 'Architecture System', href: '/docs/architecture' },
            { name: 'Project Layout', href: '/docs/layouts' },
        ]
    },
    {
        title: 'API & Ecosystem',
        items: [
            { name: 'REST API v1', href: '/docs/api-reference' },
            { name: 'Authentication', href: '/docs/api-auth' },
            { name: 'SDKs & Libraries', href: '/docs/sdks' },
            { name: 'Webhooks', href: '/docs/webhooks' },
        ]
    }
];

export const ALL_DOCS = DOCS_NAV.flatMap(section => section.items);
