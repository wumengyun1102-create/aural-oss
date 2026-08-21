import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";
import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
  fallback: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-heading",
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://aural-ai.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aural - AI面试平台 | 语音视频面试",
    template: "%s | Aural",
  },
  description:
    "Aural 是一个 AI 面试平台，支持结构化语音、聊天和视频面试。自动化候选人筛选、获取实时洞察、扩展你的面试流程。",
  keywords: [
    "AI interview platform",
    "voice interview",
    "AI interviews",
    "interview platform",
    "structured interviews",
    "voice interviews",
    "video interviews",
    "AI voice interview",
    "automated interviews",
    "interview automation",
    "candidate assessment",
    "interview analytics",
  ],
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Aural",
    title: "Aural - AI面试平台 | 语音视频面试",
    description:
      "Aural 是一个 AI 面试平台，支持结构化语音、聊天和视频面试。自动化候选人筛选、获取实时洞察、扩展你的面试流程。",
    url: siteUrl,
    images: [
      {
        url: `${siteUrl}/images/marketing/hero-screenshots.webp`,
        width: 1920,
        height: 960,
        alt: "Aural AI面试平台",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aural - AI面试平台 | 语音视频面试",
    description:
      "Aural 是一个 AI 面试平台，支持结构化语音、聊天和视频面试。自动化候选人筛选、获取实时洞察、扩展你的面试流程。",
    images: [`${siteUrl}/images/marketing/hero-screenshots.webp`],
  },
};

import { LanguageProvider } from '@/contexts/LanguageContext'; 

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className={inter.className}>
        <Providers>
          <LanguageProvider>   {/* 加在这里，包裹 children */}
            {children}
          </LanguageProvider>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
