
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "@/components/ui/toast";
import { SWRProvider } from "@/components/providers/swr-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "QRMenu — Digital Menu for Iranian Cafes",
    template: "%s | QRMenu",
  },
  description:
    "Smart digital menu for cafes, restaurants and fast food.",
  manifest: "/manifest.json",
  applicationName: "QRMenu",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "QRMenu",
  },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#10B981",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{__html: `(function(){if(!('serviceWorker' in navigator))return;navigator.serviceWorker.getRegistrations().then(function(regs){regs.forEach(function(r){var u=r.active?r.active.scriptURL:(r.installing?r.installing.scriptURL:(r.waiting?r.waiting.scriptURL:''));if(u&&u.match(/\\/sw\\.js$/)){console.log('[SW-Kill]',u);r.unregister();}});});if('caches' in window){caches.keys().then(function(ks){ks.forEach(function(k){if(k.indexOf('serwist')>=0||k.indexOf('qrmenu')>=0){caches.delete(k);}});});}})();`}} />

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-FPYPHFBN67"
          strategy="afterInteractive"
        />
        <Script id="ga4" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-FPYPHFBN67');
          `}
        </Script>

        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SWRProvider>
            <AuthProvider>
              {children}
              <Toaster />
            </AuthProvider>
          </SWRProvider>
        </ThemeProvider>

        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(regs) {
                  regs.forEach(function(r) {
                    console.log('[SW] Unregistering:', r.scope);
                    r.unregister();
                  });
                });
                if ('caches' in window) {
                  caches.keys().then(function(keys) {
                    keys.forEach(function(k) {
                      console.log('[Cache] Deleting:', k);
                      caches.delete(k);
                    });
                  });
                }
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
