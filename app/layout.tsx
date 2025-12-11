import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: 'AdBuster - Intelligent Ad Replacement System',
    description: 'A Next.js application that detects and replaces advertisements with contextual content',
    keywords: 'ad blocker, content replacement, privacy, web experience'
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased">
                {children}
            </body>
        </html>
    );
}
