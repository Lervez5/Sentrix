'use client';

import { useEffect, useState } from 'react';
import { Folder } from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/api';
import type { Project } from '@/types';

interface ProjectSelectorProps {
    value: string | null;
    onChange: (projectId: string) => void;
}

export default function ProjectSelector({ value, onChange }: ProjectSelectorProps) {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        api
            .get<Project[]>('/api/projects')
            .then((res) => {
                if (!active) return;
                setProjects(res.data);
                if (res.data.length > 0 && !value) {
                    onChange(res.data[0].id);
                }
            })
            .catch((err) => console.error('Failed to load projects', err))
            .finally(() => active && setLoading(false));
        return () => {
            active = false;
        };
    }, [value, onChange]);

    if (loading) {
        return <div className="text-sm text-zinc-400">Loading projects…</div>;
    }

    if (projects.length === 0) {
        return (
            <div className="text-sm text-zinc-500">
                No projects yet. Create one from the{' '}
                <Link href="/dashboard" className="underline font-medium">
                    Dashboard
                </Link>{' '}
                to manage secrets.
            </div>
        );
    }

    return (
        <label className="flex items-center gap-2 text-sm">
            <Folder className="w-4 h-4 text-zinc-400" />
            <select
                value={value ?? ''}
                onChange={(e) => onChange(e.target.value)}
                className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            >
                {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                        {p.name}
                    </option>
                ))}
            </select>
        </label>
    );
}
