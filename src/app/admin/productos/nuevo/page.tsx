import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/supabase/server";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = {
  title: "Nueva prenda · Admin",
  robots: { index: false, follow: false },
};

async function NewProductContent() {
  await connection();
  const user = await requireAdminUser();

  return (
    <>
      <AdminTopBar userEmail={user.email} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <ProductForm mode="create" />
      </main>
    </>
  );
}

export default function NewAdminProductPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-stone-500">
          Cargando formulario...
        </div>
      }
    >
      <NewProductContent />
    </Suspense>
  );
}

