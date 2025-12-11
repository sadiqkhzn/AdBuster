import { NextRequest, NextResponse } from 'next/server';
import { generateTextReplacement, type GenerationContext, type ReplacementMode } from '@/lib/gemini-client';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const {
            pageTitle,
            pageDescription,
            surroundingText,
            adDimensions,
            mode
        } = body as GenerationContext;

        // Validate required fields
        if (!pageTitle || !mode) {
            return NextResponse.json(
                { error: 'Missing required fields: pageTitle, mode' },
                { status: 400 }
            );
        }

        // Handle exorcism mode (no replacement needed)
        if (mode === 'exorcism') {
            return NextResponse.json({
                content: '',
                style: 'paragraph',
                mode: 'exorcism'
            });
        }

        // Generate replacement content
        const replacement = await generateTextReplacement({
            pageTitle,
            pageDescription: pageDescription || '',
            surroundingText: surroundingText || '',
            adDimensions: adDimensions || { width: 300, height: 250 },
            mode: mode as ReplacementMode
        });

        return NextResponse.json({
            ...replacement,
            mode
        });

    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to generate replacement content' },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json({
        message: 'Use POST method to generate ad replacements',
        supportedModes: ['adaptive', 'vampire', 'exorcism', 'interactive']
    });
}
