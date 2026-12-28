import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Ingresar al panel",
  robots: { index: false, follow: false },
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  await connection();
  const resolved = await searchParams;
  const nextPath = Array.isArray(resolved.next)
    ? resolved.next[0]
    : resolved.next;

  return <LoginForm nextPath={nextPath} />;
}

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#FAF9F6] px-4 py-12">
      <Suspense fallback={<LoginForm />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

