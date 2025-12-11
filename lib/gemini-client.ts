import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.GEMINI_API_KEY || '';

if (!API_KEY) {
    console.warn('GEMINI_API_KEY not found in environment variables');
}

const genAI = new GoogleGenerativeAI(API_KEY);

export type ReplacementMode = 'adaptive' | 'vampire' | 'exorcism' | 'interactive';

export type GenerationContext = {
    pageTitle: string;
    pageDescription: string;
    surroundingText: string;
    adDimensions: {
        width: number;
        height: number;
    };
    mode: ReplacementMode;
};

export interface TextReplacement {
    content: string;
    style: 'paragraph' | 'quote' | 'tip' | 'fact';
}

/**
 * Generate contextual text replacement for an ad
 */
export async function generateTextReplacement(
    context: GenerationContext
): Promise<TextReplacement> {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = buildTextPrompt(context);

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return parseTextResponse(text, context.mode);
    } catch (error) {
        return {
            content: getFallbackText(context.mode),
            style: 'paragraph'
        };
    }
}

/**
 * Build prompt for text generation
 */
function buildTextPrompt(context: GenerationContext): string {
    const { pageTitle, pageDescription, surroundingText, mode } = context;

    return `Generate a brief, contextual replacement text for an advertisement space.

Context:
- Page Title: ${pageTitle}
- Page Description: ${pageDescription}
- Surrounding Content: ${surroundingText}
- Mode: ${mode}

Requirements:
- Keep it concise (1-2 sentences max)
- Make it relevant to the page content
- Tone should be helpful and non-intrusive
- Do not mention ads or advertising

Generate only the replacement text, nothing else.`;
}

/**
 * Parse AI response into structured format
 */
function parseTextResponse(text: string, mode: ReplacementMode): TextReplacement {
    const cleaned = text.trim().replace(/^["']|["']$/g, '');

    let style: TextReplacement['style'] = 'paragraph';

    switch (mode) {
        case 'vampire':
            style = 'quote';
            break;
        case 'interactive':
            style = 'tip';
            break;
        case 'adaptive':
            style = cleaned.length < 100 ? 'fact' : 'paragraph';
            break;
    }

    return {
        content: cleaned,
        style
    };
}

/**
 * Get fallback text when generation fails
 */
function getFallbackText(mode: ReplacementMode): string {
    const fallbacks = {
        adaptive: [
            'This space is reserved for content that matters. Enjoy an ad-free experience.',
            'Take a moment to breathe. This ad-free zone is dedicated to your focus.',
            'Quality content lives here. No distractions, just valuable information.',
            'Welcome to an ad-free environment designed for better reading.',
            'This area promotes mindful browsing without commercial interruptions.'
        ],
        vampire: [
            'In the silence, we find clarity.',
            'Minimalism speaks louder than chaos.',
            'Less noise, more signal.',
            'Simplicity is the ultimate sophistication.',
            'Focus emerges from the absence of distraction.'
        ],
        exorcism: '',
        interactive: [
            'Did you know? Ad-free browsing improves focus and reduces cognitive load.',
            'Tip: Taking breaks from advertising can enhance your reading comprehension.',
            'Fun fact: The average person sees over 5000 ads per day. Not here!',
            'Research shows that ad-free environments reduce mental fatigue.',
            'Interesting: Your attention span increases in distraction-free zones.'
        ]
    };

    const options = fallbacks[mode];
    if (typeof options === 'string') return options;
    if (Array.isArray(options) && options.length > 0) {
        return options[Math.floor(Math.random() * options.length)];
    }
    return 'Ad free content space';
}

/**
 * Generate image replacement
 */
export async function generateImageReplacement(
    context: GenerationContext
): Promise<{ imageUrl: string; altText: string }> {
    try {
        const { adDimensions, mode } = context;
        return generatePlaceholderImage(adDimensions, mode);
    } catch (error) {
        console.error('Error generating image replacement:', error);
        return generatePlaceholderImage(context.adDimensions, context.mode);
    }
}

/**
 * Generate a placeholder image
 */
function generatePlaceholderImage(
    dimensions: { width: number; height: number },
    mode: ReplacementMode
): { imageUrl: string; altText: string } {
    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return {
            imageUrl: '',
            altText: 'Content placeholder'
        };
    }

    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, dimensions.width, dimensions.height);

    ctx.fillStyle = '#6c757d';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Ad-free space', dimensions.width / 2, dimensions.height / 2);

    return {
        imageUrl: canvas.toDataURL(),
        altText: `${mode} mode placeholder`
    };
}

/**
 * Analyze content to determine if it's promotional/ad-like
 */
export async function analyzeContentForAds(content: string): Promise<{
    isAd: boolean;
    confidence: number;
    reason: string;
}> {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `Analyze if the following content is an advertisement or promotional material.
    
Content: "${content.slice(0, 500)}"

Respond in JSON format:
{
  "isAd": true/false,
  "confidence": 0.0-1.0,
  "reason": "brief explanation"
}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Try to parse JSON response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }

        return {
            isAd: false,
            confidence: 0,
            reason: 'Could not parse response'
        };
    } catch (error) {
        console.error('Error analyzing content:', error);
        return {
            isAd: false,
            confidence: 0,
            reason: 'Analysis failed'
        };
    }
}
