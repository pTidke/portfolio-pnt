"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/* The last control outside any dialog that opened one. Jumping from the console
   straight into a dialog replaces the element that had focus, so this is the
   place to fall back to. */
let origin: HTMLElement | null = null;

const dialogOf = (el: Element | null) =>
  el?.closest<HTMLElement>('[role="dialog"]') ?? null;

/** Moves focus into a dialog when it opens and hands it back when it closes.
 *  The rest of the page is made `inert` by the caller, so Tab stays inside. */
export function useDialog(open: boolean, focusRef: RefObject<HTMLElement | null>) {
  const returnTo = useRef<HTMLElement | null>(null);

  // Read the focused element before `inert` takes focus away from it.
  useLayoutEffect(() => {
    if (!open) return;
    const active = document.activeElement as HTMLElement | null;
    returnTo.current = active;
    const dialog = dialogOf(focusRef.current);
    if (dialog) dialog.inert = false; // reopened while still closing
    if (active && active !== document.body && !dialogOf(active)) origin = active;
  }, [open, focusRef]);

  useEffect(() => {
    if (!open) return;
    const enter = requestAnimationFrame(() =>
      focusRef.current?.focus({ preventScroll: true }),
    );
    return () => {
      cancelAnimationFrame(enter);
      // It stays on screen while it animates out, but must not take focus back.
      const dialog = dialogOf(focusRef.current);
      if (dialog) dialog.inert = true;
      requestAnimationFrame(() => {
        for (const el of [returnTo.current, origin]) {
          if (!el?.isConnected || el === document.body) continue;
          el.focus({ preventScroll: true });
          if (document.activeElement === el) return;
        }
      });
    };
  }, [open, focusRef]);
}
