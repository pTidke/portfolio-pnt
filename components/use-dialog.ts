"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

const dialogOf = (el: Element | null) =>
  el?.closest<HTMLElement>('[role="dialog"]') ?? null;

/** Moves focus into a dialog when it opens and hands it back when it closes.
 *  The rest of the page is made `inert` by the caller, so Tab stays inside. */
export function useDialog(open: boolean, focusRef: RefObject<HTMLElement | null>) {
  const returnTo = useRef<HTMLElement | null>(null);

  // Read the focused element before `inert` takes focus away from it.
  useLayoutEffect(() => {
    if (!open) return;
    returnTo.current = document.activeElement as HTMLElement | null;
    const dialog = dialogOf(focusRef.current);
    if (dialog) dialog.inert = false; // reopened while still closing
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
        // What the visitor chose here may have opened a page, which has focus now.
        const at = document.activeElement;
        if (at && at !== document.body && !dialogOf(at)) return;
        if (returnTo.current?.isConnected) returnTo.current.focus({ preventScroll: true });
      });
    };
  }, [open, focusRef]);
}
