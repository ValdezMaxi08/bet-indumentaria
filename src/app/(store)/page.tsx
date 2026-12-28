import { Suspense } from "react";
import { connection } from "next/server";
import { getFeaturedProducts } from "@/lib/products";
import { HeroSection } from "@/components/home/HeroSection";
import { BenefitsStrip } from "@/components/home/BenefitsStrip";
import { SectionCards } from "@/components/home/SectionCards";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { StoreLocation } from "@/components/home/StoreLocation";

async function FeaturedProductsLoader() {
  await connection();
  const featuredProducts = await getFeaturedProducts(8);
  return <FeaturedProducts products={featuredProducts} />;
}

function FeaturedProductsFallback() {
  return (
    <section
      aria-busy="true"
      className="border-t border-stone-200 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-stone-200/70" />
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="space-y-3">
              <div className="aspect-[3/4] w-full animate-pulse rounded-xl bg-stone-200/70" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-stone-200/70" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-stone-200/70" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <BenefitsStrip />
      <SectionCards />
      <Suspense fallback={<FeaturedProductsFallback />}>
        <FeaturedProductsLoader />
      </Suspense>
      <StoreLocation />
    </>
  );
}
