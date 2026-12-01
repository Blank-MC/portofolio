"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type ExperienceMode = "full" | "performance";

interface ExperienceContextValue {
  mode: ExperienceMode;
  isFull: boolean;
  canUseFull: boolean;
  ready: boolean;
  setMode: (mode: ExperienceMode) => void;
  toggle: () => void;
}

const STORAGE_KEY = "rezya-portfolio-mode";

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ExperienceMode>("full");
  const [canUseFull, setCanUseFull] = useState(true);
  const [ready, setReady] = useState(false);

  const effectiveFull = mode === "full" && canUseFull;
  const effectiveMode: ExperienceMode = effectiveFull ? "full" : "performance";

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    // Touch devices, narrow viewports, and low-power hardware skip heavy
    // effects entirely. Full mode is only available where it stays smooth.
    const mobile =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const slowNetwork = ["slow-2g", "2g"].includes(
      connection?.effectiveType ?? ""
    );
    const lowPower =
      mobile ||
      reduced ||
      (navigator.hardwareConcurrency ?? 8) <= 6 ||
      (deviceMemory !== undefined && deviceMemory <= 4) ||
      Boolean(connection?.saveData) ||
      slowNetwork;
    const capable = !lowPower;
    const initial: ExperienceMode =
      capable && stored !== "performance" ? "full" : "performance";

    setCanUseFull(capable);
    setMode(initial);
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.mode = effectiveMode;
    if (ready) window.localStorage.setItem(STORAGE_KEY, effectiveMode);
  }, [effectiveMode, ready]);

  const selectMode = useCallback(
    (next: ExperienceMode) => {
      if (next === "full" && !canUseFull) return;
      setMode(next);
    },
    [canUseFull]
  );

  const toggle = useCallback(() => {
    if (!canUseFull) return;
    setMode((current) => (current === "full" ? "performance" : "full"));
  }, [canUseFull]);

  const value = useMemo(
    () => ({
      mode: effectiveMode,
      isFull: effectiveFull,
      canUseFull,
      ready,
      setMode: selectMode,
      toggle,
    }),
    [effectiveFull, canUseFull, ready, selectMode, toggle]
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const context = useContext(ExperienceContext);
  if (!context) {
    throw new Error("useExperience must be used inside ExperienceProvider");
  }
  return context;
}
