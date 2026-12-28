"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { LogOutIcon } from "@/components/ui/Icons";

export function SignOutButton() {
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      // Recarga completa intencional para limpiar estado cacheado en <Activity> y cookies
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin/login");
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleSignOut()}
      disabled={isSigningOut}
      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-stone-700 transition-[border-color,color,transform] duration-150 hover:border-[#18181B] hover:text-[#18181B] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogOutIcon className="h-3.5 w-3.5" />
      <span>{isSigningOut ? "Saliendo..." : "Salir"}</span>
    </button>
  );
}
