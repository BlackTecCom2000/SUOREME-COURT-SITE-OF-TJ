import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Keyboard, Square, Volume2, X } from "lucide-react";
import { useA11y } from "../context/A11yContext";
import { useLanguage } from "../context/LanguageContext";
import { speakText, speechSupported, stopSpeech } from "../lib/speech";

/**
 * Blind mode toolbar.
 *
 * A screen reader is the primary tool for a blind visitor, so the mode does
 * not restyle the page. It adds what a screen reader cannot do on its own:
 *   - a spoken summary of the page and its chapters,
 *   - layout-independent section jumps (Alt+1…9) that move focus to the
 *     heading and announce it,
 *   - a keyboard cheat-sheet (Alt+H),
 *   - instantly visible focus rings and no decorative motion (CSS).
 * Everything is driven by explicit user actions; we never start talking on
 * page load, which would fight a real screen reader.
 */
export const BlindModeBar: React.FC = () => {
  const { isBlindMode, toggleBlindMode, announce } = useA11y();
  const { language } = useLanguage();
  const [helpOpen, setHelpOpen] = useState(false);
  // The toolbar used to be a 339px strip pinned over the bottom of every
  // phone screen. It now starts as one 44px button above the safe area and
  // opens on request, so it no longer covers the menu or the first card.
  const [open, setOpen] = useState(false);
  const helpButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const copy =
    language === "tj"
      ? {
          region: "Реҷаи барои нобиноён",
          read: "Хондан",
          stop: "Қатъ",
          keys: "Калидҳо",
          exit: "Баромад",
          title: "Реҷаи барои нобиноён",
          intro:
            "Саҳифаро бо овоз хондан мумкин аст. Барои гузаштан ба бобҳо Alt+1…9-ро пахш кунед.",
          shortcuts: [
            ["Alt + 1…9", "Гузаштан ба боби 1–9 ба тартиби хониш ва шунидани сарлавҳа"],
            ["Alt + H", "Кушодани ин рӯйхат"],
            ["Alt + 0", "Бозгашт ба аввали саҳифа"],
            ["Tab / Shift+Tab", "Ҳаракат байни элементҳои интерактивӣ"],
            ["Esc", "Пӯшидани равзанаҳо"],
          ],
          close: "Пӯшидан",
          started: "Хондани саҳифа оғоз шуд.",
          stopped: "Хондан қатъ шуд.",
          unsupported: "Синтези нутқ дар ин браузер дастгирӣ намешавад.",
          chapter: "Боб",
          showBar: "Кушодани панели барои нобиноён",
          hideBar: "Ҷамъ кардани панел",
        }
      : language === "en"
        ? {
            region: "Blind mode",
            read: "Read page",
            stop: "Stop",
            keys: "Keys",
            exit: "Exit",
            title: "Blind mode",
            intro:
              "The page can be read aloud. Press Alt+1…9 to jump between sections.",
            shortcuts: [
              ["Alt + 1…9", "Jump to section 1–9 in reading order and hear its heading"],
              ["Alt + H", "Open this shortcut list"],
              ["Alt + 0", "Back to the top of the page"],
              ["Tab / Shift+Tab", "Move between interactive elements"],
              ["Esc", "Close dialogs"],
            ],
            close: "Close",
            started: "Reading the page aloud.",
            stopped: "Reading stopped.",
            unsupported: "Speech synthesis is not supported in this browser.",
            chapter: "Section",
            showBar: "Open blind mode toolbar",
            hideBar: "Collapse toolbar",
          }
        : {
            region: "Режим для незрячих",
            read: "Читать",
            stop: "Стоп",
            keys: "Клавиши",
            exit: "Выйти",
            title: "Режим для незрячих",
            intro:
              "Страницу можно прослушать. Для перехода по разделам нажмите Alt+1…9.",
            shortcuts: [
              ["Alt + 1…9", "Перейти к разделу 1–9 в порядке чтения и услышать его заголовок"],
              ["Alt + H", "Открыть этот список клавиш"],
              ["Alt + 0", "Вернуться к началу страницы"],
              ["Tab / Shift+Tab", "Перемещение между интерактивными элементами"],
              ["Esc", "Закрыть диалоговые окна"],
            ],
            close: "Закрыть",
            started: "Чтение страницы начато.",
            stopped: "Чтение остановлено.",
            unsupported: "Синтез речи не поддерживается этим браузером.",
            chapter: "Раздел",
            showBar: "Открыть панель для незрячих",
            hideBar: "Свернуть панель",
          };

  const readPage = useCallback(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const title = document.title;
    const headings = Array.from(main.querySelectorAll<HTMLElement>("h1, h2"))
      .filter((h) => h.getClientRects().length > 0)
      .map((h) => h.textContent?.replace(/\s+/g, " ").trim() || "")
      .filter(Boolean)
      .slice(0, 10);
    const text = [title, ...headings].join(". ");
    if (!speechSupported()) {
      announce(copy.unsupported);
      return;
    }
    if (speakText(text, language)) announce(copy.started);
    else announce(copy.unsupported);
  }, [announce, copy.unsupported, copy.started, language]);

  const stop = useCallback(() => {
    stopSpeech();
    announce(copy.stopped);
  }, [announce, copy.stopped]);

  const closeHelp = useCallback(() => {
    setHelpOpen(false);
    window.setTimeout(() => helpButtonRef.current?.focus(), 0);
  }, []);

  // Turning blind mode off must also forget the expanded toolbar, otherwise
  // the next visitor in this tab would land on an open panel.
  useEffect(() => {
    if (!isBlindMode) setOpen(false);
  }, [isBlindMode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !helpOpen) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [helpOpen, open]);

  useEffect(() => {
    if (!helpOpen) return;
    closeButtonRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeHelp();
        return;
      }
      // aria-modal only describes the dialog; without a trap, Tab would
      // walk into the page behind it.
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((node) => node.getClientRects().length > 0);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [helpOpen, closeHelp]);

  useEffect(() => {
    if (!isBlindMode) return;
    const onKey = (event: KeyboardEvent) => {
      if (!event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.code === "KeyH") {
        event.preventDefault();
        setHelpOpen((open) => !open);
        return;
      }
      if (event.code === "KeyQ") {
        // Alt+Q is a second way out, for layouts without a usable Alt+0.
        event.preventDefault();
        toggleBlindMode();
        return;
      }
      if (event.code === "Digit0" || event.code === "Numpad0") {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "auto" });
        const main = document.getElementById("main-content");
        main?.focus({ preventScroll: true });
        announce(language === "tj" ? "Аввали саҳифа" : language === "en" ? "Top of page" : "Начало страницы");
        return;
      }
      const digit = event.code.match(/^(?:Digit|Numpad)([1-9])$/);
      if (!digit) return;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]")).filter(
        (section) => section.getClientRects().length > 0
      );
      const section = sections[Number(digit[1]) - 1];
      if (!section) return;
      event.preventDefault();
      section.scrollIntoView({ behavior: "auto", block: "start" });
      const heading = section.querySelector<HTMLElement>("h1, h2, h3");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
      announce(`${copy.chapter} ${digit[1]}. ${heading?.textContent?.replace(/\s+/g, " ").trim() || section.id}`);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [announce, copy.chapter, isBlindMode, language, toggleBlindMode]);

  if (!isBlindMode) return null;

  return (
    <>
      <div
        className="blind-bar fixed left-3 z-[75] flex flex-col items-start gap-2"
        style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        <div
          id="blind-bar-panel"
          role="region"
          aria-label={copy.region}
          hidden={!open}
          className="max-w-[calc(100vw-1.5rem)] rounded-2xl border border-theme-gold/60 bg-theme-bg p-2 shadow-2xl"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={readPage}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-border px-3 text-2xs font-mono font-semibold uppercase tracking-wider text-theme-text transition-colors hover:border-theme-gold hover:text-theme-goldText focus-visible:outline-none"
            >
              <Volume2 size={15} aria-hidden="true" />
              {copy.read}
            </button>
            <button
              type="button"
              onClick={stop}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-border px-3 text-2xs font-mono font-semibold uppercase tracking-wider text-theme-text transition-colors hover:border-theme-gold hover:text-theme-goldText focus-visible:outline-none"
            >
              <Square size={14} aria-hidden="true" />
              {copy.stop}
            </button>
            <button
              ref={helpButtonRef}
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-haspopup="dialog"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-theme-border px-3 text-2xs font-mono font-semibold uppercase tracking-wider text-theme-text transition-colors hover:border-theme-gold hover:text-theme-goldText focus-visible:outline-none"
            >
              <Keyboard size={15} aria-hidden="true" />
              {copy.keys}
            </button>
            <button
              type="button"
              onClick={toggleBlindMode}
              aria-label={copy.exit}
              title={copy.exit}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-theme-border text-theme-textSec transition-colors hover:border-red-400 hover:text-red-400 focus-visible:outline-none"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="blind-bar-panel"
          aria-label={open ? copy.hideBar : copy.showBar}
          title={open ? copy.hideBar : copy.showBar}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-theme-gold/60 bg-theme-bg text-theme-goldText shadow-2xl transition-colors hover:border-theme-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-gold"
        >
          {open ? (
            <ChevronDown size={18} aria-hidden="true" />
          ) : (
            <Volume2 size={18} aria-hidden="true" />
          )}
        </button>
      </div>

      {helpOpen && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.72)" }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeHelp();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="blind-help-title"
            className="w-full max-w-lg rounded-2xl border border-theme-gold/40 bg-theme-bg p-5 text-theme-text shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="blind-help-title" className="font-display text-xl font-semibold text-theme-gold">
                {copy.title}
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeHelp}
                aria-label={copy.close}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-theme-border text-theme-textSec hover:text-theme-text focus-visible:outline-none"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-theme-textSec">{copy.intro}</p>
            <dl className="mt-4 space-y-2">
              {copy.shortcuts.map(([keys, description]) => (
                <div key={keys} className="flex flex-col gap-0.5 rounded-xl border border-theme-border px-3 py-2 sm:flex-row sm:items-center sm:gap-4">
                  <dt className="font-mono text-xs font-semibold text-theme-goldText sm:w-40 sm:shrink-0">{keys}</dt>
                  <dd className="text-sm text-theme-textSec">{description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </>
  );
};

export default BlindModeBar;
