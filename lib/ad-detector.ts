// Ad Detection Patterns and Utilities
export interface AdElement {
    element: Element;
    selector: string;
    confidence: number;
    context: {
        surroundingText: string;
        dimensions: { width: number; height: number };
        position: { top: number; left: number };
    };
}

// Common ad-related patterns based on real ad blockers
const AD_PATTERNS = {
    classNames: [
        'ad', 'ads', 'advertisement', 'advert', 'banner', 'sponsored',
        'promotion', 'promo', 'commercial', 'adsbygoogle', 'ad-container',
        'ad-wrapper', 'ad-slot', 'ad-unit', 'sidebar-ad', 'header-ad',
        'footer-ad', 'inline-ad', 'native-ad', 'display-ad', 'adsense',
        'adblock', 'adservice', 'adserver', 'admanager', 'advert-box',
        'advertisement-content', 'sponsored-content', 'promoted-content',
        'aff-link', 'affiliate', 'pub-ad', 'pub-banner'
    ],
    ids: [
        'ad', 'ads', 'advertisement', 'banner', 'sponsored-content',
        'google-ads', 'sidebar-ad', 'header-ad', 'adsense', 'adnxs',
        'doubleclick', 'googleadservices', 'amazon-ad', 'facebook-ad'
    ],
    attributes: [
        'data-ad', 'data-advertisement', 'data-ad-slot', 'data-ad-client',
        'data-ad-channel', 'data-ad-format', 'data-full-width-responsive',
        'data-google-ad', 'data-amazon-ad', 'data-outbrain', 'data-taboola'
    ],
    suspiciousIframeSources: [
        'doubleclick.net', 'googlesyndication.com', 'adservice.google',
        'ads.yahoo.com', 'advertising.com', 'adnxs.com', 'adsystem.com',
        'amazon-adsystem.com', 'facebook.com/tr', 'outbrain.com', 'taboola.com',
        'criteo.com', 'adskeeper.com', 'mgid.com', 'revcontent.com'
    ],
    textContent: [
        'advertisement', 'sponsored', 'promoted', 'ad', 'ads', 'affiliate link',
        'paid content', 'sponsored content', 'promoted post'
    ]
};

/**
 * Detects ad-like elements in the DOM
 */
export function detectAds(rootElement: Document | Element = document): AdElement[] {
    const detectedAds: AdElement[] = [];
    const allElements = rootElement.querySelectorAll('*');

    allElements.forEach((element, index) => {
        // Skip AdBuster's own elements
        if (isAdBusterElement(element)) {
            return;
        }

        const confidence = calculateAdConfidence(element);

        if (confidence > 0.5) {
            const rect = element.getBoundingClientRect();
            const surroundingText = extractSurroundingText(element);

            detectedAds.push({
                element,
                selector: generateSelector(element, index),
                confidence,
                context: {
                    surroundingText,
                    dimensions: {
                        width: rect.width,
                        height: rect.height
                    },
                    position: {
                        top: rect.top,
                        left: rect.left
                    }
                }
            });
        }
    });

    console.log('[detectAds] Detection complete. Found', detectedAds.length, 'ads');
    return detectedAds;
}

/**
 * Calculate confidence score that an element is an ad
 */
function calculateAdConfidence(element: Element): number {
    let score = 0;
    const className = element.className.toString().toLowerCase();
    const id = element.id.toLowerCase();
    const textContent = element.textContent?.toLowerCase() || '';

    // Check class names - weighted by pattern importance
    AD_PATTERNS.classNames.forEach(pattern => {
        if (className.includes(pattern)) {
            // Higher score for exact matches
            if (className === pattern || className.includes(`${pattern}-`) || className.includes(`-${pattern}`)) {
                score += 0.4;
            } else {
                score += 0.25;
            }
        }
    });

    // Check IDs - IDs are usually more specific
    AD_PATTERNS.ids.forEach(pattern => {
        if (id.includes(pattern)) {
            score += 0.4;
        }
    });

    // Check attributes - strong indicator
    AD_PATTERNS.attributes.forEach(attr => {
        if (element.hasAttribute(attr)) {
            score += 0.3;
        }
    });

    // Check text content for ad indicators
    AD_PATTERNS.textContent.forEach(pattern => {
        if (textContent.includes(pattern)) {
            score += 0.15;
        }
    });

    // Check for suspicious iframes
    if (element.tagName === 'IFRAME') {
        const src = element.getAttribute('src') || '';
        AD_PATTERNS.suspiciousIframeSources.forEach(pattern => {
            if (src.includes(pattern)) {
                score += 0.6;
            }
        });
    }

    // Check for common ad dimensions with tolerance
    const rect = element.getBoundingClientRect();
    const commonAdSizes = [
        { w: 728, h: 90 },   // Leaderboard
        { w: 300, h: 250 },  // Medium Rectangle
        { w: 160, h: 600 },  // Wide Skyscraper
        { w: 300, h: 600 },  // Half Page
        { w: 320, h: 50 },   // Mobile Banner
        { w: 970, h: 250 },  // Billboard
        { w: 320, h: 100 },  // Mobile large
        { w: 468, h: 60 },   // Banner
    ];

    commonAdSizes.forEach(size => {
        const tolerance = 15; // Allow for some variance
        if (Math.abs(rect.width - size.w) < tolerance && Math.abs(rect.height - size.h) < tolerance) {
            score += 0.25;
        }
    });

    // Check for suspicious styling patterns
    if (element instanceof HTMLElement) {
        const style = window.getComputedStyle(element);

        // Fixed or absolute positioning often used for ads
        if (style.position === 'fixed' || style.position === 'absolute') {
            score += 0.1;
        }

        // High z-index often used for overlay ads
        const zIndex = parseInt(style.zIndex);
        if (zIndex > 1000) {
            score += 0.1;
        }
    }

    // Penalize elements that are too small or invisible
    if (rect.width < 50 || rect.height < 20 || rect.width * rect.height < 1000) {
        score *= 0.5;
    }

    return Math.min(score, 1);
}

/**
 * Extract text content around an element for context
 */
function extractSurroundingText(element: Element): string {
    const parent = element.parentElement;
    if (!parent) return '';

    const siblings = Array.from(parent.children);
    const texts: string[] = [];

    siblings.forEach(sibling => {
        if (sibling !== element) {
            const text = sibling.textContent?.trim();
            if (text && text.length > 0) {
                texts.push(text);
            }
        }
    });

    return texts.join(' ').slice(0, 500); // Limit to 500 chars
}

/**
 * Generate a unique CSS selector for an element
 */
function generateSelector(element: Element, fallbackIndex: number): string {
    if (element.id) {
        return `#${element.id}`;
    }

    if (element.className) {
        const classes = element.className.toString().split(' ').filter(c => c.length > 0);
        if (classes.length > 0) {
            return `${element.tagName.toLowerCase()}.${classes.join('.')}`;
        }
    }

    return `[data-ad-index="${fallbackIndex}"]`;
}

/**
 * Get computed styles from an element
 */
export function getElementStyles(element: Element): CSSStyleDeclaration {
    return window.getComputedStyle(element);
}

/**
 * Extract page context for content generation
 */
export function extractPageContext(): {
    title: string;
    description: string;
    mainContent: string;
} {
    const title = document.title;
    const metaDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';

    const mainElement = document.querySelector('main') ||
        document.querySelector('article') ||
        document.querySelector('[role="main"]') ||
        document.body;

    const mainContent = mainElement?.textContent?.slice(0, 1000) || '';

    return {
        title,
        description: metaDescription,
        mainContent
    };
}

/**
 * Check if a color is light or dark
 */
function isLightColor(color: string): boolean {
    const rgb = color.match(/\d+/g);
    if (!rgb || rgb.length < 3) return true;

    const [r, g, b] = rgb.map(Number);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128;
}

/**
 * Check if an element is part of AdBuster's own UI
 */
function isAdBusterElement(element: Element): boolean {
    // Check if element or any parent has AdBuster-specific identifiers
    let current: Element | null = element;

    while (current) {
        // Check for AdBuster-specific IDs
        if (current.id && (
            current.id.includes('adbuster') ||
            current.id.includes('ad-replacement')
        )) {
            return true;
        }

        // Check for AdBuster-specific classes
        const className = current.className?.toString().toLowerCase() || '';
        if (className.includes('ad-replacement') ||
            className.includes('adbuster') ||
            className.includes('ad-replacement-root')) {
            return true;
        }

        // Check for AdBuster-specific attributes
        if (current.hasAttribute('data-adbuster') ||
            current.hasAttribute('data-ad-replacement')) {
            return true;
        }

        // Check for iframe with AdBuster source
        if (current.tagName === 'IFRAME') {
            const src = (current as HTMLIFrameElement).src;
            if (src && (src.includes('/embed') || src.includes('localhost:3003'))) {
                return true;
            }
        }

        // Check for specific AdBuster UI patterns
        if (className.includes('fixed') &&
            className.includes('purple') &&
            (className.includes('top-2') || className.includes('right-2'))) {
            return true;
        }

        // Move to parent element
        current = current.parentElement;
    }

    return false;
}
