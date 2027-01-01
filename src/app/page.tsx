import { Gabarito } from "next/font/google";
import { Demo } from "@/components/home/demo";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { StorePromises } from "@/components/home/store-promises";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });

export default function Home() {
  return (
    <div className={`${gabarito.variable} flex flex-1 flex-col`}>
      <SiteHeader />
      <main className="flex-1 bg-tomato">
        <Hero />
        <HowItWorks />
        <StorePromises />
        <Demo />
      </main>
      <SiteFooter />
    </div>
  );
}
