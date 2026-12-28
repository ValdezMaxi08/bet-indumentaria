import Link from "next/link";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main className="flex flex-1 items-center bg-white">
        <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-widest text-stone-500 uppercase">
            Error 404
          </p>
          <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
            No encontramos esa prenda o página
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600">
            Es posible que el enlace haya cambiado o que la prenda ya no figure
            en catálogo. Podés volver al inicio o explorar todas nuestras
            opciones.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/catalogo"
              className="rounded-lg bg-[#18181B] px-5 py-3 text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-stone-800 active:scale-[0.98]"
            >
              Ver catálogo
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-[#18181B] transition-[border-color,background-color,transform] duration-200 hover:border-[#18181B] hover:bg-stone-50 active:scale-[0.98]"
            >
              Volver al inicio
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
