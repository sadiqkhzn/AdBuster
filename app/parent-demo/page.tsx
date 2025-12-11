'use client';

import { useState, useEffect } from 'react';

export default function ParentDemo() {
    const [mode, setMode] = useState<'adaptive' | 'vampire' | 'exorcism' | 'interactive'>('adaptive');
    const [stats, setStats] = useState({ detected: 0, replaced: 0 });

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data.type === 'STATUS_UPDATE') {
                setStats({
                    detected: event.data.detected,
                    replaced: event.data.replaced
                });
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    const updateIframeConfig = () => {
        const iframe = document.getElementById('adbuster-iframe') as HTMLIFrameElement;
        if (iframe?.contentWindow) {
            iframe.contentWindow.postMessage({
                type: 'CONFIG_UPDATE',
                mode
            }, '*');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 mb-8">
                    <h1 className="text-4xl font-bold text-white mb-4">
                        AdBuster - Iframe Demo
                    </h1>
                    <p className="text-purple-200 mb-6">
                        Embed this iframe on any webpage to detect and replace ads with contextual content.
                    </p>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                            <label className="block text-white mb-2 font-semibold">Mode</label>
                            <select
                                value={mode}
                                onChange={(e) => setMode(e.target.value as any)}
                                className="w-full px-4 py-2 rounded-lg bg-white/20 text-white border border-white/30"
                            >
                                <option value="adaptive">Adaptive</option>
                                <option value="vampire">Vampire</option>
                                <option value="exorcism">Exorcism</option>
                                <option value="interactive">Interactive</option>
                            </select>
                        </div>
                    </div>

                    <button
                        onClick={updateIframeConfig}
                        className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition"
                    >
                        Update Configuration
                    </button>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                        <div className="bg-white/5 rounded-lg p-4">
                            <div className="text-purple-200 text-sm mb-1">Ads Detected</div>
                            <div className="text-3xl font-bold text-white">{stats.detected}</div>
                        </div>
                        <div className="bg-white/5 rounded-lg p-4">
                            <div className="text-purple-200 text-sm mb-1">Ads Replaced</div>
                            <div className="text-3xl font-bold text-white">{stats.replaced}</div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-2xl">
                    <div className="mb-4">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Embedded Iframe</h2>
                        <code className="text-sm bg-gray-100 px-3 py-1 rounded text-gray-700">
                            {`<iframe src="http://localhost:3003/iframe?mode=${mode}&auto=true" />`}
                        </code>
                    </div>

                    <iframe
                        id="adbuster-iframe"
                        src={`/iframe?mode=${mode}&auto=true`}
                        className="w-full h-[800px] border-2 border-gray-200 rounded-lg"
                        title="AdBuster Iframe"
                    />
                </div>

                <div className="mt-8 bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                    <h3 className="text-xl font-bold text-white mb-4">Mode Descriptions</h3>
                    <div className="space-y-3 text-purple-200">
                        <div>
                            <strong className="text-white">Adaptive:</strong> Replaces ads with contextual content based on page topic
                        </div>
                        <div>
                            <strong className="text-white">Vampire:</strong> Applies monochrome desaturation for minimalist aesthetic
                        </div>
                        <div>
                            <strong className="text-white">Exorcism:</strong> Completely removes detected ads
                        </div>
                        <div>
                            <strong className="text-white">Interactive:</strong> Click on replacements to regenerate content
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
