import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Cliente de Supabase para Server Components y Server Actions con manejo de cookies de sesión.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseEnv();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // En Server Components de solo lectura Next.js impide escribir cookies;
          // el refresco de sesión lo maneja `src/proxy.ts`.
        }
      },
    },
  });
}

/**
 * Verifica la sesión del usuario autenticado del lado del servidor mediante Supabase Auth.
 */
export async function getAuthenticatedUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

/**
 * Protege rutas y acciones de `/admin`: redirige a `/admin/login` si no hay sesión válida.
 */
export async function requireAdminUser() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/admin/login");
  }
  return user;
}

