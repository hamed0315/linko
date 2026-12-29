
import type { Metadata } from "next";
import "./globals.css";
import { siteConfig } from "@/lib/site";
import { RevealProvider } from "@/components/reveal";
import { ScrollSkate } from "@/components/scroll-skate";
import { MobileCtaBar } from "@/components/mobile-cta-bar";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "منوی دیجیتال کافه و رستوران | QRMenu — پرداخت یک‌باره، بدون اشتراک ماهانه",
    template: "%s | QRMenu",
  },
  description: siteConfig.description,
  applicationName: "QRMenu",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "منوی دیجیتال کافه و رستوران | QRMenu",
    description: siteConfig.description,
    siteName: "QRMenu",
    locale: "fa_IR",
    type: "website",
    images: [{ url: "/og.png", width: 1672, height: 941, alt: "منوی دیجیتال و منو QR برای کافه و رستوران" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "منوی دیجیتال کافه و رستوران | QRMenu",
    description: siteConfig.description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "name": "QRMenu",
                "url": "https://qr-menus.ir/"
              },
              {
                "@type": "Service",
                "name": "طراحی منوی دیجیتال و منو QR",
                "provider": { "@type": "Organization", "name": "QRMenu", "url": "https://qr-menus.ir/" },
                "areaServed": "IR",
                "description": "طراحی اختصاصی منوی دیجیتال و منو QR برای کافه و رستوران؛ پرداخت یک‌باره بدون هزینه اشتراک ماهانه."
              },
              {
                "@type": "FAQPage",
                "mainEntity": [
                  { "@type": "Question", "name": "آیا هزینه اشتراک ماهانه دارد؟", "acceptedAnswer": { "@type": "Answer", "text": "خیر؛ پرداخت یک‌باره است و هزینه ماهانه هاست و سرور ندارید." } },
                  { "@type": "Question", "name": "دامنه به نام برند خودمان است؟", "acceptedAnswer": { "@type": "Answer", "text": "بله؛ روی دامنه اختصاصی برند شما منتشر می‌شود." } },
                  { "@type": "Question", "name": "آیا پنل تغییر آنی قیمت دارد؟", "acceptedAnswer": { "@type": "Answer", "text": "بله؛ قیمت و آیتم‌ها در لحظه به‌روزرسانی می‌شوند." } }
                ]
              }
            ]
          }),
        }}
      />

        <RevealProvider />
        <ScrollSkate />
        {children}
        <MobileCtaBar />
      </body>
    </html>
  );
}
