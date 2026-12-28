import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/supabase/server";
import { getAdminProducts } from "@/lib/products";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { AdminProductList } from "@/components/admin/AdminProductList";

export const metadata: Metadata = {
  title: "Panel Administrador",
  robots: { index: false, follow: false },
};

async function AdminDashboardContent() {
  await connection();
  const user = await requireAdminUser();
  const products = await getAdminProducts();

  return (
    <>
      <AdminTopBar userEmail={user.email} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <AdminProductList initialProducts={products} />
      </main>
    </>
  );
}

function AdminDashboardFallback() {
  return (
    <div aria-busy="true" className="min-h-screen bg-white">
      <div className="h-16 border-b border-stone-200 bg-white" />
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
        <div className="h-10 w-56 animate-pulse rounded-lg bg-stone-200/70" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-stone-200/70" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-stone-200/70" />
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminDashboardFallback />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

