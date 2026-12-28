import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Cliente liviano sin cookies para lecturas públicas del catálogo (`SELECT` habilitado por RLS).
 * Mantiene rápidas las rutas públicas sin depender de cookies de sesión.
 */
export function createSupabasePublicClient() {
  const { url, publishableKey } = getSupabaseEnv();

  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

