"use client";

import { useEffect } from "react";
import "./globals.css";

type GlobalErrorProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0B0B0D] font-sans text-[#F5F2E9] antialiased">
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-red-500/[0.07] blur-[120px]"
          />

          <div className="relative z-10 mx-auto w-full max-w-lg text-center">
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#D6A84B]">
              PokeDev AI
            </p>

            <div className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/8 text-3xl">
              !
            </div>

            <h1 className="mt-7 text-3xl font-extrabold sm:text-4xl">
              Application Error
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/50">
              Something went wrong while loading the application. Please try
              recovering the page.
            </p>

            {error.digest && (
              <p className="mt-5 font-mono text-[10px] text-white/30">
                Error reference: {error.digest}
              </p>
            )}

            <button
              type="button"
              onClick={reset}
              className="mt-9 rounded-xl bg-[#D6A84B] px-7 py-3 text-sm font-bold text-[#17130B] transition hover:bg-[#E6BD69] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6BD69]"
            >
              Try Again
            </button>

            <p className="mt-12 font-mono text-[10px] tracking-[0.2em] text-white/25">
              TRAIN. CODE. EVOLVE.
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
