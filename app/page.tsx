import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { TrustStrip } from "@/components/trust-strip";
import { Benefits } from "@/components/benefits";
import { Templates } from "@/components/templates";
import { PizzaPaz } from "@/components/pizza-paz";
import { Comparison } from "@/components/comparison";
import { Process } from "@/components/process";
import { Pricing } from "@/components/pricing";
import { FAQ } from "@/components/faq";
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
      <Benefits />
      <Templates />
      <PizzaPaz />
      <Comparison />
      <Process />
      <Pricing />
      <FAQ />
      <FinalCta />
      <Footer />
    </main>
  );
}
