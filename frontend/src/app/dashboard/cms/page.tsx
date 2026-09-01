'use client';

import { useState, useEffect } from 'react';
import { Save, Plus, FileText, Clock, Loader2, CheckCircle2, AlertCircle, X } from 'lucide-react';
import api from '@/lib/api';

interface ContentBlock {
    id: string;
    slug: string;
    content_type: string;
    title: string;
    content: string;
}

export default function AdminCMS() {
    const [contents, setContents] = useState<ContentBlock[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentSlug, setCurrentSlug] = useState('');
    const [title, setTitle] = useState('');
    const [contentType, setContentType] = useState('doc');
    const [content, setContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const fetchAllContent = async () => {
        try {
            setLoading(true);
            // Fetch both docs and changelogs
            const [docs, changelogs] = await Promise.all([
                api.get('/api/content/doc'),
                api.get('/api/content/changelog')
            ]);
            setContents([...docs.data, ...changelogs.data]);
        } catch (err) {
            console.error('Failed to fetch contents:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllContent();
    }, []);

    const handleSave = async () => {
        if (!currentSlug || !title || !content) {
            setMessage({ type: 'error', text: 'All fields are required.' });
            return;
        }

        setIsSaving(true);
        setMessage(null);
        try {
            const payload = { 
                slug: currentSlug, 
                title, 
                content_type: contentType, 
                content 
            };
            await api.post('/api/content', payload);
            setMessage({ type: 'success', text: 'Content published successfully!' });
            fetchAllContent();
        } catch (err) {
            console.error('Save failed:', err);
            setMessage({ type: 'error', text: 'Failed to save content. Check console for details.' });
        } finally {
            setIsSaving(false);
        }
    };

    const loadEntry = (entry: ContentBlock) => {
        setCurrentSlug(entry.slug);
        setTitle(entry.title);
        setContentType(entry.content_type || 'doc');
        setContent(entry.content);
        setMessage(null);
    };

    const resetForm = () => {
        setCurrentSlug('');
        setTitle('');
        setContentType('doc');
        setContent('');
        setMessage(null);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
            <header className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">Content Console</h1>
                    <p className="text-zinc-500 dark:text-zinc-400">Manage documentation and changelogs dynamically via the backend.</p>
                </div>
            </header>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-4 space-y-4">
                    <button 
                        onClick={resetForm}
                        className="w-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-2xl py-4 flex items-center justify-center gap-2 font-bold hover:opacity-90 transition-all shadow-md active:scale-[0.98]"
                    >
                        <Plus className="w-5 h-5" /> Create New Block
                    </button>
                    
                    <div className="bg-zinc-50 dark:bg-zinc-900/40 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden divide-y divide-zinc-200 dark:divide-zinc-800">
                        <div className="p-4 text-[10px] font-black uppercase tracking-widest text-zinc-400 bg-white dark:bg-zinc-900">Existing Content</div>
                        <div className="max-h-[600px] overflow-y-auto">
                            {loading ? (
                                <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-zinc-400" /></div>
                            ) : contents.length === 0 ? (
                                <div className="p-8 text-center text-xs text-zinc-500">No content found in database</div>
                            ) : contents.map((item: ContentBlock) => (
                                <div 
                                    key={item.id} 
                                    onClick={() => loadEntry(item)} 
                                    className={`p-4 cursor-pointer hover:bg-white dark:hover:bg-zinc-800 transition-all group ${currentSlug === item.slug ? 'bg-white dark:bg-zinc-800 border-l-4 border-l-zinc-900 dark:border-l-zinc-100' : ''}`}
                                >
                                    <div className="flex items-center gap-2 mb-1">
                                        {item.content_type === 'doc' ? <FileText size={12} className="text-blue-500" /> : <Clock size={12} className="text-purple-500" />}
                                        <span className="text-[10px] font-black uppercase tracking-tighter text-zinc-500">{item.content_type}</span>
                                    </div>
                                    <div className="font-bold text-sm truncate group-hover:text-zinc-900 dark:group-hover:text-zinc-100">{item.title}</div>
                                    <div className="text-[10px] font-mono text-zinc-400 mt-1 truncate">/{item.slug}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Editor Area */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white dark:bg-[#0c0c0c] border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 space-y-6 shadow-sm">
                        {message && (
                            <div className={`p-4 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : 'bg-red-500/10 text-red-600 border border-red-500/20'}`}>
                                {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                <span className="text-sm font-bold">{message.text}</span>
                                <button onClick={() => setMessage(null)} className="ml-auto"><X size={14} /></button>
                            </div>
                        )}

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-zinc-500 ml-1">Title</label>
                                <input 
                                    value={title} 
                                    onChange={e => setTitle(e.target.value)} 
                                    className="w-full px-4 py-3 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all font-bold" 
                                    placeholder="The Future of Security"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase tracking-widest text-zinc-500 ml-1">Slug</label>
                                <input 
                                    value={currentSlug} 
                                    onChange={e => setCurrentSlug(e.target.value)} 
                                    className="w-full px-4 py-3 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all font-mono" 
                                    placeholder="introduction"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-zinc-500 ml-1">Classification Type</label>
                            <div className="flex gap-4">
                                {['doc', 'changelog'].map(t => (
                                    <button
                                        key={t}
                                        onClick={() => setContentType(t)}
                                        className={`flex-1 py-3 rounded-xl border font-bold capitalize transition-all ${contentType === t ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-transparent shadow-md' : 'bg-transparent border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-300'}`}
                                    >
                                        {t === 'doc' ? 'Documentation' : 'Feature Update'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase tracking-widest text-zinc-500 ml-1">MDX Markdown Content</label>
                            <textarea 
                                value={content} 
                                onChange={e => setContent(e.target.value)} 
                                rows={18} 
                                className="w-full p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-2xl outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-all font-mono text-sm leading-relaxed" 
                                placeholder="# Heading\n\nWrite your content here using markdown..."
                            />
                        </div>

                        <div className="flex justify-between items-center pt-4">
                            <p className="text-xs text-zinc-400 max-w-[60%]">
                                <strong>Tip:</strong> Changes to documentation appear instantly on the /docs path once saved.
                            </p>
                            <button 
                                onClick={handleSave} 
                                disabled={isSaving}
                                className="bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-8 py-4 rounded-2xl flex items-center gap-2 font-bold hover:opacity-90 disabled:opacity-50 transition-all shadow-xl active:scale-95"
                            >
                                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />} 
                                Publish Content
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
