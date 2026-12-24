"use client";

import { useRef, useSyncExternalStore } from "react";
import { play } from "./motion";

type Theme = "dark" | "light";

/* The theme lives on <html>, where the script in app/layout.tsx puts it before
   the first paint. The page has two of these buttons, one per set of bars. */
const root = () => document.documentElement;
const read = (): Theme => (root().dataset.theme === "light" ? "light" : "dark");
function watch(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(root(), { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export default function ThemeToggle({ compact }: { compact?: boolean }) {
  const theme = useSyncExternalStore(watch, read, () => "dark" as Theme);
  const other: Theme = theme === "light" ? "dark" : "light";
  const icon = useRef<HTMLSpanElement>(null);

  function toggle() {
    root().dataset.theme = other;
    try {
      localStorage.setItem("theme", other);
    } catch {
      /* private mode — ignore */
    }
    if (icon.current)
      play(
        icon.current,
        [
          { transform: "rotate(-90deg)", opacity: 0 },
          { transform: "rotate(0deg)", opacity: 1 },
        ],
        { duration: 0.25 },
      );
  }

  return (
    <button
      onClick={toggle}
      aria-label={`${theme} theme, switch to ${other}`}
      title={`theme: ${theme}`}
      className={
        "flex items-center gap-[6px] border border-line-mid font-mono text-ink-muted transition-colors hover:text-ink " +
        (compact ? "h-11 w-11 flex-none justify-center text-[15px]" : "px-[10px] py-[5px] text-[11px]")
      }
    >
      {/* CSS picks, so the button is right before the scripts arrive */}
      <span ref={icon} className="inline-block leading-none">
        <span className="in-dark">☾</span>
        <span className="in-light">☀</span>
      </span>
      {!compact && (
        <span>
          <span className="in-dark">dark</span>
          <span className="in-light">light</span>
        </span>
      )}
    </button>
  );
}
