import { storeConfig } from "@/config/store";

export function AnnouncementBar() {
  if (!storeConfig.announcement) return null;

  return (
    <div className="bg-[#18181B] px-4 py-2 text-center text-xs font-medium tracking-wide text-stone-100">
      <p className="mx-auto max-w-6xl">{storeConfig.announcement}</p>
    </div>
  );
}

