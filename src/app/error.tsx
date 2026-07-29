"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold">Ocurrió un error inesperado</h1>
      <p className="text-muted-foreground">
        Intenta cargar la aplicación nuevamente.
      </p>
      <button
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
        onClick={reset}
      >
        Reintentar
      </button>
    </main>
  );
}
