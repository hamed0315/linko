import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { TrustStrip } from "@/components/trust-strip";
import { OwnershipScene } from "@/components/ownership-scene";
import { IndustryGateway, GoldenDifferentiators, CompactCompareAndProcess, HomeFaq } from "@/components/home-hub";
import { PizzaPaz } from "@/components/pizza-paz";
import { Pricing } from "@/components/pricing";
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
      <IndustryGateway />
      <div id="work">
        <PizzaPaz />
      </div>
      <GoldenDifferentiators />
      <CompactCompareAndProcess />
      <Pricing compact />
      <HomeFaq />
      <FinalCta />
      <Footer />
    </main>
  );
}
