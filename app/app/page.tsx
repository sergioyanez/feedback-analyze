import { UserButton } from "@clerk/nextjs";
import { FeedbackBoard } from "@/app/components/FeedbackBoard";

export default function AppPage() {
  return (
    <div className="relative flex flex-1 justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#0f1f3d_0%,#050914_60%)] px-4 py-12 sm:px-8">
      {/* Diffuse blue halo behind the header, echoing the reference's light glow. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-blue-500 opacity-20 blur-3xl"
      />

      <main className="relative z-10 flex w-full max-w-3xl flex-col gap-8">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 [text-shadow:0_0_14px_rgba(96,165,250,0.35)] sm:text-3xl">
              Analizador de Feedback
            </h1>
            <p className="text-sm leading-6 text-gray-400">
              Pega feedback de usuarios y convierte un muro de texto en una vista filtrable y
              categorizada: errores, pedidos de funcionalidades, elogios y puntos de fricción, cada
              uno con su sentimiento y una justificación.
            </p>
          </div>
          <UserButton />
        </header>

        <FeedbackBoard />
      </main>
    </div>
  );
}
