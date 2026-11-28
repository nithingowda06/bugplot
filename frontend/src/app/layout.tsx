import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { ThemeProvider } from '@/providers/theme-provider';
import { Toaster } from '@/providers/toast-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AuthProvider } from '@/providers/auth-provider';
import { PublicLayout } from '@/components/layout/public-layout';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://bugpilot.ai"),
  title: {
    default: 'BugPilot AI - Ship faster. Break less.',
    template: '%s | BugPilot AI',
  },
  description: 'AI-powered autonomous website testing platform. Automatically test your websites, discover bugs, validate user journeys and generate actionable reports.',
  keywords: ['AI testing', 'autonomous testing', 'QA automation', 'bug detection', 'website testing', 'regression testing', 'visual regression', 'accessibility testing'],
  authors: [{ name: 'BugPilot AI' }],
  creator: 'BugPilot AI',
  publisher: 'BugPilot AI',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://bugpilot.ai',
    siteName: 'BugPilot AI',
    title: 'BugPilot AI - Ship faster. Break less.',
    description: 'AI-powered autonomous website testing platform. Automatically test your websites, discover bugs, validate user journeys and generate actionable reports.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'BugPilot AI - AI-powered autonomous website testing',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BugPilot AI - Ship faster. Break less.',
    description: 'AI-powered autonomous website testing platform.',
    images: ['/og-image.png'],
    creator: '@bugpilotai',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#09090b' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <TooltipProvider>
            <AuthProvider>
              <PublicLayout>{children}</PublicLayout>
              <Toaster />
            </AuthProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}