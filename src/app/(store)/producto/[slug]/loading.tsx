export default function ProductDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando detalle de prenda"
      className="bg-white"
    >
      <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10 md:pb-10">
        <div className="mb-6 h-4 w-52 animate-pulse rounded bg-stone-200/70" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-3 lg:col-span-6">
            <div className="aspect-[3/4] w-full animate-pulse rounded-2xl bg-stone-200/70" />
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[3/4] animate-pulse rounded-lg bg-stone-200/70"
                />
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="h-3.5 w-36 animate-pulse rounded bg-stone-200/70" />
            <div className="h-9 w-4/5 animate-pulse rounded-lg bg-stone-200/70" />
            <div className="border-b border-stone-200 pb-5">
              <div className="h-9 w-36 animate-pulse rounded-lg bg-stone-200/70" />
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-4 w-full animate-pulse rounded bg-stone-200/70" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-stone-200/70" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-stone-200/70" />
            </div>
            <div className="flex flex-wrap gap-2.5 pt-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-11 w-14 animate-pulse rounded-lg bg-stone-200/70"
                />
              ))}
            </div>
            <div className="h-14 w-full animate-pulse rounded-xl bg-stone-200/70" />
            <div className="h-40 w-full animate-pulse rounded-2xl bg-stone-200/70" />
          </div>
        </div>
      </div>
    </div>
  );
}

