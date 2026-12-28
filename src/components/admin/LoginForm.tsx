"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { storeConfig } from "@/config/store";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface LoginFormProps {
  nextPath?: string;
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Si el navegador restaura /admin/login desde bfcache, asegura que el formulario esté habilitado
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsSubmitting(false);
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const safeNext =
    nextPath && nextPath.startsWith("/admin") && nextPath !== "/admin/login"
      ? nextPath
      : "/admin";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(
          error.message === "Invalid login credentials"
            ? "Email o contraseña incorrectos."
            : error.message,
        );
        setIsSubmitting(false);
        return;
      }

      window.location.assign(safeNext);
    } catch {
      setErrorMessage(
        "No pudimos conectarnos con el servidor. Revisá tu conexión e intentá nuevamente.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="text-center">
        <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
          Panel privado
        </p>
        <h1 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#18181B]">
          {storeConfig.name}
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Ingresá con tu usuario administrador para gestionar el catálogo.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-xs font-semibold text-[#18181B]"
          >
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@tutienda.com"
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold text-[#18181B]"
          >
            Contraseña
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-stone-400 focus:border-[#18181B] focus:outline-none"
          />
        </div>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-[#18181B] px-5 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Ingresando..." : "Ingresar al panel"}
        </button>
      </form>

      <div className="mt-6 border-t border-stone-200/80 pt-4 text-center">
        <Link
          href="/"
          className="text-xs font-medium text-stone-600 underline underline-offset-4 hover:text-[#18181B]"
        >
          Volver a la tienda pública
        </Link>
      </div>
    </div>
  );
}
