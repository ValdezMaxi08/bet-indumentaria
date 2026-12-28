export default function CatalogLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Cargando catálogo"
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="space-y-2 border-b border-stone-200 pb-6">
        <div className="h-3.5 w-28 animate-pulse rounded bg-stone-200/70" />
        <div className="h-8 w-56 animate-pulse rounded-lg bg-stone-200/70" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-stone-200/70" />
      </div>

      <div className="mt-6 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-9 w-20 animate-pulse rounded-lg bg-stone-200/70"
            />
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="h-10 animate-pulse rounded-lg bg-stone-200/70 sm:col-span-2 lg:col-span-5" />
          <div className="h-10 animate-pulse rounded-lg bg-stone-200/70 lg:col-span-3" />
          <div className="h-10 animate-pulse rounded-lg bg-stone-200/70 lg:col-span-2" />
          <div className="h-10 animate-pulse rounded-lg bg-stone-200/70 lg:col-span-2" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="space-y-3">
            <div className="aspect-[3/4] w-full animate-pulse rounded-xl bg-stone-200/70" />
            <div className="h-3 w-24 animate-pulse rounded bg-stone-200/70" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-stone-200/70" />
            <div className="h-5 w-1/3 animate-pulse rounded bg-stone-200/70" />
          </div>
        ))}
      </div>
    </section>
  );
}

