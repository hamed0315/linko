import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { TrustStrip } from "@/components/trust-strip";
import { OwnershipScene } from "@/components/ownership-scene";
import { PizzaPaz } from "@/components/pizza-paz";
import { Pricing } from "@/components/pricing";
import { HomeFaq } from "@/components/home-hub";
import { FinalCta } from "@/components/final-cta";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    url: siteConfig.url,
  },
};

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <TrustStrip />
      <OwnershipScene />
      <PizzaPaz />
      <Pricing compact />
      <HomeFaq />
      <FinalCta />
      <Footer />
    </main>
  );
}
