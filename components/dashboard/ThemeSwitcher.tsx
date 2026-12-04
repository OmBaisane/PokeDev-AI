"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

const themes = [
  { value: "auto", label: "Auto", color: "#A78BFA" },
  { value: "gold", label: "Obsidian Aurora Gold", color: "#D6A84B" },
  { value: "fire", label: "Fire", color: "#F97316" },
  { value: "water", label: "Water", color: "#38BDF8" },
  { value: "grass", label: "Grass", color: "#4ADE80" },
] as const;

type Theme = (typeof themes)[number]["value"];

const STORAGE_KEY = "pokedev-theme";
const THEME_EVENT = "pokedev-theme-change";

function getStoredTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);

  return themes.some((item) => item.value === saved)
    ? (saved as Theme)
    : "auto";
}

function getServerTheme(): Theme {
  return "auto";
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getAutoTheme(): string {
  return (
    document.querySelector<HTMLElement>("[data-element-theme]")?.dataset
      .elementTheme ?? "gold"
  );
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.elementTheme =
    theme === "auto" ? getAutoTheme() : theme;
}

export default function ThemeSwitcher() {
  const pathname = usePathname();
  const theme = useSyncExternalStore(subscribe, getStoredTheme, getServerTheme);

  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    applyTheme(theme);

    if (!document.body) return;

    const observer = new MutationObserver(() => {
      if (theme === "auto") applyTheme("auto");
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-element-theme"],
    });

    return () => observer.disconnect();
  }, [theme, pathname]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !pickerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleChange(value: Theme) {
    localStorage.setItem(STORAGE_KEY, value);
    window.dispatchEvent(new Event(THEME_EVENT));
    setIsOpen(false);
  }

  const activeTheme = themes.find((item) => item.value === theme) ?? themes[1];

  return (
    <div ref={pickerRef} className="relative shrink-0">
      <button
        type="button"
        aria-label={`Change theme. Current theme: ${activeTheme.label}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="dashboard-theme-menu"
        title={`Theme: ${activeTheme.label}`}
        onClick={() => setIsOpen((current) => !current)}
        className={`relative flex h-9 w-9 items-center justify-center rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BD69] ${
          isOpen
            ? "border-[#D6A84B]/40 bg-[#D6A84B]/10 text-[#E6BD69]"
            : "border-white/10 bg-white/3 text-white/65 hover:border-[#D6A84B]/30 hover:text-[#E6BD69]"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="h-4.5 w-4.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.4-3.4 1.7 1.7 0 0 1 1.2-2.9H18a3 3 0 0 0 3-3c0-4.8-4-8.7-9-8.7Z" />
          <path
            d="M7.5 10h.01M10 6.8h.01M15 7.5h.01M17 11h.01"
            strokeWidth="2.5"
          />
        </svg>

        <span
          aria-hidden="true"
          className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full border border-[#0B0B0D]"
          style={{ backgroundColor: activeTheme.color }}
        />
      </button>

      {isOpen && (
        <div
          id="dashboard-theme-menu"
          role="menu"
          aria-label="Choose dashboard theme"
          className="absolute right-0 top-full z-50 mt-3 w-56 rounded-2xl border border-[#D6A84B]/20 bg-[#111114] p-2 shadow-2xl shadow-black/40"
        >
          <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
            Appearance
          </p>

          {themes.map((item) => {
            const isActive = theme === item.value;

            return (
              <button
                key={item.value}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => handleChange(item.value)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                  isActive
                    ? "bg-[#D6A84B]/10 text-[#E6BD69]"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white/10"
                  style={{ backgroundColor: item.color }}
                />

                <span className="min-w-0 flex-1">{item.label}</span>

                {isActive && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4 shrink-0 text-[#E6BD69]"
                  >
                    <path
                      d="m4 10 4 4 8-8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
