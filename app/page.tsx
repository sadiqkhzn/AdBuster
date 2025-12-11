export default function Home() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            <div className="container mx-auto px-4 py-16">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-6xl font-bold text-white mb-4">
                        AdBuster
                    </h1>
                    <p className="text-xl text-purple-200">
                        Replace ads with contextual content
                    </p>
                </div>

                {/* Main Card */}
                <div className="max-w-3xl mx-auto bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
                    <h2 className="text-3xl font-bold text-white mb-6">Chrome Extension Setup</h2>

                    <div className="space-y-6 text-purple-100">
                        <div className="bg-white/5 rounded-lg p-6">
                            <h3 className="text-xl font-semibold text-white mb-3">1. Install the Extension</h3>
                            <ol className="list-decimal list-inside space-y-2 ml-4">
                                <li>Open Chrome and go to <code className="bg-black/30 px-2 py-1 rounded">chrome://extensions/</code></li>
                                <li>Enable <strong>Developer mode</strong> (toggle in top-right)</li>
                                <li>Click <strong>Load unpacked</strong></li>
                                <li>Select the <code className="bg-black/30 px-2 py-1 rounded">/extension</code> folder</li>
                            </ol>
                        </div>

                        <div className="bg-white/5 rounded-lg p-6">
                            <h3 className="text-xl font-semibold text-white mb-3">2. Start the API Server</h3>
                            <p className="mb-2">Make sure this Next.js server is running:</p>
                            <code className="block bg-black/30 px-4 py-2 rounded">npm run dev</code>
                            <p className="mt-2 text-sm">Server should be on <code className="bg-black/30 px-2 py-1 rounded">http://localhost:3003</code></p>
                        </div>

                        <div className="bg-white/5 rounded-lg p-6">
                            <h3 className="text-xl font-semibold text-white mb-3">3. Test It Out</h3>
                            <p>Visit any website with ads and watch them get replaced with contextual content.</p>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="mt-8 grid grid-cols-2 gap-4">
                        <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg p-4">
                            <h4 className="font-semibold text-white mb-1">Smart Detection</h4>
                            <p className="text-sm text-purple-200">Identifies ads from major networks</p>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-lg p-4">
                            <h4 className="font-semibold text-white mb-1">Content Generation</h4>
                            <p className="text-sm text-purple-200">Contextual replacement content</p>
                        </div>
                        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-lg p-4">
                            <h4 className="font-semibold text-white mb-1">Real-time</h4>
                            <p className="text-sm text-purple-200">Automatic ad replacement</p>
                        </div>
                        <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-lg p-4">
                            <h4 className="font-semibold text-white mb-1">Privacy-First</h4>
                            <p className="text-sm text-purple-200">All processing via your API</p>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="mt-8 text-center">
                        <div className="inline-block bg-green-500/20 border border-green-500/50 rounded-full px-6 py-2">
                            <span className="text-green-300 font-semibold">Server Running on Port 3003</span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-12 text-purple-300">
                    <p>Powered by Google Gemini • Built with Next.js</p>
                </div>
            </div>
        </div>
    );
}
