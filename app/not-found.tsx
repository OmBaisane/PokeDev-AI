import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0B0D] px-6 py-16 text-[#F5F2E9]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#D6A84B]/10 blur-[120px]" />
        <div className="absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-[#C6A8FF]/5 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#D6A84B]">
          PokeDev AI
        </p>

        <div className="my-8">
          <p className="font-mono text-8xl font-black tracking-tighter text-[#D6A84B] sm:text-9xl">
            404
          </p>

          <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-[#D6A84B]" />
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Looks like you got lost!
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/50 sm:text-base">
          This page doesn&apos;t exist or may have been moved. Don&apos;t worry,
          every great developer takes a wrong turn sometimes.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-[#D6A84B] px-6 py-3 text-sm font-bold text-[#17130B] transition hover:bg-[#E6BD69] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6BD69]"
          >
            Back to Home
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/4 px-6 py-3 text-sm font-bold text-white transition hover:border-[#D6A84B]/40 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6BD69]"
          >
            Go to Dashboard
          </Link>
        </div>

        <p className="mt-12 font-mono text-[10px] tracking-[0.2em] text-white/25">
          TRAIN. CODE. EVOLVE.
        </p>
      </div>
    </main>
  );
}
