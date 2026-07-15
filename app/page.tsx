import Link from "next/link";

export default function Home() {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#0f1f3d_0%,#050914_60%)] px-4 py-12 sm:px-8">
      {/* Diffuse blue halo, echoing the reference's light glow. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-blue-500 opacity-20 blur-3xl"
      />

      <main className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-8 text-center">
        <span className="rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-xs font-medium tracking-wide text-blue-300">
          Impulsado por Claude
        </span>

        <h1 className="text-4xl font-semibold tracking-tight text-zinc-50 [text-shadow:0_0_18px_rgba(96,165,250,0.4)] sm:text-5xl">
          Analizador de Feedback
        </h1>

        <p className="max-w-xl text-base leading-7 text-gray-400">
          Convierte un muro de feedback de usuarios en una vista filtrable y categorizada:
          errores, pedidos de funcionalidades, elogios y puntos de fricción, cada uno con su
          sentimiento y una justificación.
        </p>

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/sign-in"
            className="rounded-lg bg-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-colors hover:bg-blue-400"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/sign-up"
            className="rounded-lg border border-blue-400/30 px-6 py-3 text-sm font-semibold text-blue-200 transition-colors hover:bg-blue-500/10"
          >
            Crear cuenta
          </Link>
        </div>
      </main>
    </div>
  );
}
