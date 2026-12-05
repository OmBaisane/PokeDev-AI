export default function Loading() {
  return (
    <main
      role="status"
      aria-label="Loading page"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0B0D] px-6 text-[#F5F2E9]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#D6A84B]/[0.07] blur-[120px]"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#D6A84B]/15 border-t-[#D6A84B]" />

          <span className="text-2xl" aria-hidden="true">
            ⚡
          </span>
        </div>

        <p className="mt-7 text-sm font-extrabold uppercase tracking-[0.25em] text-[#D6A84B]">
          PokeDev AI
        </p>

        <p className="mt-3 text-sm text-white/50">
          Preparing your next evolution...
        </p>

        <p className="mt-8 font-mono text-[10px] tracking-[0.2em] text-white/25">
          TRAIN. CODE. EVOLVE.
        </p>
      </div>
    </main>
  );
}
