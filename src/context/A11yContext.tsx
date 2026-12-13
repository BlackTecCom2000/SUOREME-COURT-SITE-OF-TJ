import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

interface A11yContextType {
  isHighContrast: boolean;
  toggleContrast: () => void;
  /** Screen-reader / voice mode: adds a spoken page summary, keyboard
   *  shortcuts and a live region for people who cannot see the layout. */
  isBlindMode: boolean;
  toggleBlindMode: () => void;
  /** Text pushed into the visually hidden aria-live region. */
  announcement: string;
  announce: (message: string) => void;
}

const A11yContext = createContext<A11yContextType | undefined>(undefined);

const STORAGE_KEY = "sud-a11y-contrast";
const BLIND_STORAGE_KEY = "sud-a11y-blind";

const readFlag = (key: string): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
};

export const A11yProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isHighContrast, setIsHighContrast] = useState<boolean>(() => readFlag(STORAGE_KEY));
  const [isBlindMode, setIsBlindMode] = useState<boolean>(() => readFlag(BLIND_STORAGE_KEY));
  const [announcement, setAnnouncement] = useState("");
  const clearTimer = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.dataset.a11y = isHighContrast ? "true" : "false";
    try {
      localStorage.setItem(STORAGE_KEY, isHighContrast ? "1" : "0");
    } catch {
      // ignore
    }
  }, [isHighContrast]);

  useEffect(() => {
    document.documentElement.dataset.a11yBlind = isBlindMode ? "true" : "false";
    try {
      localStorage.setItem(BLIND_STORAGE_KEY, isBlindMode ? "1" : "0");
    } catch {
      // ignore
    }
    if (!isBlindMode && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [isBlindMode]);

  const toggleContrast = useCallback(() => setIsHighContrast((prev) => !prev), []);

  /** Live-region updates need a real text change to be re-announced, so the
   *  same message twice is cleared for one frame first. */
  const announce = useCallback((message: string) => {
    setAnnouncement("");
    if (clearTimer.current) window.clearTimeout(clearTimer.current);
    clearTimer.current = window.setTimeout(() => setAnnouncement(message), 60);
  }, []);

  const toggleBlindMode = useCallback(() => {
    const next = !isBlindMode;
    setIsBlindMode(next);
    announce(
      next
        ? "Режим для незрячих включён. Alt+H — список клавиш, Alt+1…9 — разделы страницы."
        : "Режим для незрячих выключен."
    );
  }, [announce, isBlindMode]);

  useEffect(() => {
    return () => {
      if (clearTimer.current) window.clearTimeout(clearTimer.current);
    };
  }, []);

  return (
    <A11yContext.Provider
      value={{ isHighContrast, toggleContrast, isBlindMode, toggleBlindMode, announcement, announce }}
    >
      {children}
    </A11yContext.Provider>
  );
};

export const useA11y = (): A11yContextType => {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error("useA11y must be used within A11yProvider");
  return ctx;
};
