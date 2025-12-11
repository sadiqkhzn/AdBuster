'use client';

import { useEffect, useState } from 'react';

type ReplacementMode = 'adaptive' | 'vampire' | 'exorcism' | 'interactive';

export default function IframePage() {
    const [mode, setMode] = useState<ReplacementMode>('adaptive');
    const [stats, setStats] = useState({ detected: 0, replaced: 0 });

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const modeParam = params.get('mode') as ReplacementMode;
        const autoDetect = params.get('auto') === 'true';

        if (modeParam) setMode(modeParam);

        if (autoDetect) {
            detectAndReplaceAds();
        }

        window.addEventListener('message', handleParentMessage);
        return () => window.removeEventListener('message', handleParentMessage);
    }, []);

    const handleParentMessage = (event: MessageEvent) => {
        if (event.data.type === 'CONFIG_UPDATE') {
            if (event.data.mode) setMode(event.data.mode);
        }
    };

    const sendStatusUpdate = (detected: number, replaced: number) => {
        window.parent.postMessage({
            type: 'STATUS_UPDATE',
            detected,
            replaced
        }, '*');
    };

    const detectAndReplaceAds = async () => {
        const adElements = detectAds();
        setStats({ detected: adElements.length, replaced: 0 });
        sendStatusUpdate(adElements.length, 0);

        let replacedCount = 0;
        for (const ad of adElements) {
            await replaceAd(ad);
            replacedCount++;
            setStats({ detected: adElements.length, replaced: replacedCount });
            sendStatusUpdate(adElements.length, replacedCount);
        }
    };

    const detectAds = (): HTMLElement[] => {
        const ads: HTMLElement[] = [];

        document.querySelectorAll('*').forEach((element) => {
            const el = element as HTMLElement;
            const className = el.className?.toString().toLowerCase() || '';
            const id = el.id?.toLowerCase() || '';

            const adPatterns = [
                'ad-container', 'advertisement', 'google-ad', 'banner-ad',
                'sponsored', 'promo-box', 'ad-slot'
            ];

            const isAd = adPatterns.some(pattern =>
                className.includes(pattern) || id.includes(pattern)
            );

            if (isAd && !ads.includes(el)) {
                ads.push(el);
            }
        });

        return ads;
    };

    const replaceAd = async (adElement: HTMLElement) => {
        const context = {
            pageTitle: document.title,
            pageDescription: '',
            surroundingText: getSurroundingText(adElement),
            adDimensions: {
                width: adElement.offsetWidth,
                height: adElement.offsetHeight
            },
            mode
        };

        try {
            const response = await fetch('/api/generate-replacement', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(context)
            });

            const data = await response.json();

            switch (mode) {
                case 'adaptive':
                    renderAdaptiveReplacement(adElement, data.content);
                    break;
                case 'vampire':
                    renderVampireReplacement(adElement, data.content);
                    break;
                case 'exorcism':
                    renderExorcismReplacement(adElement);
                    break;
                case 'interactive':
                    renderInteractiveReplacement(adElement, data.content);
                    break;
            }
        } catch (error) {
            console.error('Failed to replace ad:', error);
            renderFallback(adElement);
        }
    };

    const getSurroundingText = (element: HTMLElement): string => {
        const parent = element.parentElement;
        if (!parent) return '';

        const siblings = Array.from(parent.children);
        const texts = siblings
            .filter(el => el !== element)
            .map(el => el.textContent?.trim())
            .filter(text => text && text.length > 0)
            .join(' ');

        return texts.slice(0, 500);
    };

    const renderAdaptiveReplacement = (element: HTMLElement, content: string) => {
        element.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        border: 2px solid #dee2e6;
        border-radius: 12px;
        padding: 20px;
        min-height: 100px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      ">
        <div style="text-align: center; max-width: 90%;">
          <div style="font-size: 16px; font-weight: 600; color: #212529; line-height: 1.4;">
            ${content || 'Quality content without interruption'}
          </div>
          <div style="font-size: 13px; color: #6c757d; opacity: 0.85; margin-top: 8px;">
            Contextual replacement
          </div>
        </div>
      </div>
    `;
    };

    const renderVampireReplacement = (element: HTMLElement, content: string) => {
        element.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 100%);
        border: 2px solid #444;
        border-radius: 12px;
        padding: 20px;
        min-height: 100px;
        font-family: 'Georgia', serif;
        filter: grayscale(100%);
      ">
        <div style="text-align: center; max-width: 90%;">
          <div style="font-size: 16px; font-weight: 400; color: #e0e0e0; line-height: 1.6; font-style: italic;">
            ${content || 'In the silence, we find clarity'}
          </div>
          <div style="font-size: 12px; color: #999; opacity: 0.7; margin-top: 8px;">
            Minimalist mode
          </div>
        </div>
      </div>
    `;
    };

    const renderExorcismReplacement = (element: HTMLElement) => {
        element.style.display = 'none';
    };

    const renderInteractiveReplacement = (element: HTMLElement, content: string) => {
        element.innerHTML = `
      <div style="
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        border: 2px solid #dee2e6;
        border-radius: 12px;
        padding: 20px;
        min-height: 100px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        cursor: pointer;
        transition: all 0.2s;
      ">
        <div style="text-align: center; max-width: 90%;">
          <div style="font-size: 16px; font-weight: 600; color: #212529; line-height: 1.4;">
            ${content || 'Click to regenerate content'}
          </div>
          <div style="font-size: 13px; color: #6c757d; opacity: 0.85; margin-top: 8px;">
            Click to refresh
          </div>
        </div>
      </div>
    `;

        element.addEventListener('click', () => replaceAd(element));
        element.addEventListener('mouseenter', () => {
            const div = element.firstElementChild as HTMLElement;
            div.style.transform = 'scale(1.02)';
            div.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
        });
        element.addEventListener('mouseleave', () => {
            const div = element.firstElementChild as HTMLElement;
            div.style.transform = 'scale(1)';
            div.style.boxShadow = 'none';
        });
    };

    const renderFallback = (element: HTMLElement) => {
        element.innerHTML = `
      <div style="
        padding: 20px;
        background: #f8f9fa;
        border: 2px solid #dee2e6;
        border-radius: 8px;
        text-align: center;
        color: #6c757d;
      ">
        Content replacement unavailable
      </div>
    `;
    };

    return (
        <div className="min-h-screen bg-white">
            <div className="container mx-auto p-8">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold mb-4 text-gray-900">
                        AdBuster Demo
                    </h1>
                    <p className="text-sm text-gray-600">
                        Mode: {mode.charAt(0).toUpperCase() + mode.slice(1)} | Detected: {stats.detected} | Replaced: {stats.replaced}
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="ad-container" data-ad="banner">
                        <div className="bg-yellow-100 border-2 border-yellow-400 p-8 text-center">
                            <p className="text-xl font-bold text-yellow-800">ADVERTISEMENT</p>
                            <p className="text-yellow-700">This is a simulated banner ad</p>
                        </div>
                    </div>

                    <div className="p-6 rounded-lg bg-gray-100 text-gray-900">
                        <h2 className="text-2xl font-bold mb-4">Sample Content</h2>
                        <p className="mb-4">
                            This is regular page content that should not be affected by ad replacement.
                            The iframe detects and replaces only the ad elements.
                        </p>
                    </div>

                    <div className="sponsored-content" data-ad="sponsored">
                        <div className="bg-blue-100 border-2 border-blue-400 p-6">
                            <p className="text-sm text-blue-600 mb-2">SPONSORED</p>
                            <p className="text-blue-800 font-semibold">Promoted Content Here</p>
                        </div>
                    </div>

                    <div className="p-6 rounded-lg bg-gray-100 text-gray-900">
                        <h3 className="text-xl font-bold mb-2">More Content</h3>
                        <p>Additional page content continues here...</p>
                    </div>

                    <div className="google-ad" data-ad="sidebar">
                        <div className="bg-red-100 border-2 border-red-400 p-6 text-center">
                            <p className="text-red-800 font-bold">AD SPACE</p>
                            <p className="text-red-600 text-sm">300x250 Advertisement</p>
                        </div>
                    </div>
                </div>

                <div className="mt-8 text-center">
                    <button
                        onClick={detectAndReplaceAds}
                        className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition"
                    >
                        Detect & Replace Ads
                    </button>
                </div>
            </div>
        </div>
    );
}
