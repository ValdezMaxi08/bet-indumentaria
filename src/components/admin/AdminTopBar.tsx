import Link from "next/link";
import { storeConfig } from "@/config/store";
import { ExternalLinkIcon } from "@/components/ui/Icons";
import { SignOutButton } from "@/components/admin/SignOutButton";

interface AdminTopBarProps {
  userEmail?: string | null;
}

/**
 * Barra superior liviana del panel administrador (sin backdrop-blur).
 */
export function AdminTopBar({ userEmail }: AdminTopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/admin"
            aria-label={storeConfig.name}
            className="inline-flex min-w-0 items-baseline gap-1.5 text-[#18181B]"
          >
            <span className="font-display text-lg font-bold tracking-tight sm:text-xl">
              {storeConfig.brandPrimary}
            </span>
            <span className="hidden text-[10px] font-medium tracking-[0.2em] text-stone-600 uppercase sm:inline">
              {storeConfig.brandSecondary}
            </span>
          </Link>
          <span className="shrink-0 rounded-md bg-[#18181B] px-2 py-0.5 text-[11px] font-semibold text-stone-50">
            Admin
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {userEmail && (
            <span className="hidden max-w-[200px] truncate text-xs text-stone-500 md:inline">
              {userEmail}
            </span>
          )}

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-[#18181B] transition-[border-color,background-color,transform] duration-150 hover:border-[#18181B] hover:bg-stone-50 active:scale-[0.98]"
          >
            <span>Ver tienda</span>
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </Link>

          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
