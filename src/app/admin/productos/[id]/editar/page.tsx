import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/supabase/server";
import { getAdminProductById } from "@/lib/products";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = {
  title: "Editar prenda · Admin",
  robots: { index: false, follow: false },
};

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

async function EditProductContent({ params }: EditProductPageProps) {
  await connection();
  const [user, { id }] = await Promise.all([requireAdminUser(), params]);
  const product = await getAdminProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <>
      <AdminTopBar userEmail={user.email} />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <ProductForm mode="edit" initialProduct={product} />
      </main>
    </>
  );
}

export default function EditAdminProductPage({ params }: EditProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 text-sm text-stone-500">
          Cargando prenda...
        </div>
      }
    >
      <EditProductContent params={params} />
    </Suspense>
  );
}

