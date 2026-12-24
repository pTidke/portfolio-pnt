"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { fromHash, samePlace, stepFor, toHash, type Entry, type Place } from "@/lib/route";

const HOME: Place = { view: "overview", modal: null };

const urlFor = (place: Place) =>
  toHash(place) || window.location.pathname + window.location.search;

/** What this history step stored, if it still matches the address. A typed
 *  address, or a step from an older version of the site, stored nothing. */
function arrived(): Entry {
  const { hash } = window.location;
  const saved = (window.history.state as { entry?: Entry } | null)?.entry;
  return saved && toHash(saved.place) === hash
    ? saved
    : { place: fromHash(hash), before: [] };
}

/** Where the visitor is, kept in step with the address and the back button.
 *  `ready` turns true once the address has been read. */
export function usePlace() {
  const [place, setPlace] = useState<Place>(HOME);
  // The same, but up to date between two moves that arrive before a redraw.
  const latest = useRef<Place>(HOME);
  const [ready, setReady] = useState(false);
  const entry = useRef<Entry>({ place: HOME, before: [] });
  // history.back() finishes later. Until it does, moves are shown at once and
  // only the last one is written to the history.
  const wanted = useRef<Place | null>(null);

  const record = useCallback((next: Place) => {
    const { step, entry: after } = stepFor(entry.current, next);
    if (step === "none") return;
    if (step === "back") {
      wanted.current = next;
      window.history.back();
      return;
    }
    entry.current = after;
    const write = step === "push" ? "pushState" : "replaceState";
    window.history[write]({ entry: after }, "", urlFor(next));
  }, []);

  const show = useCallback((next: Place) => {
    latest.current = next;
    setPlace(next);
  }, []);

  /** Moves to a place, or to one worked out from where the visitor is now. */
  const go = useCallback(
    (move: Place | ((at: Place) => Place)) => {
      const next = typeof move === "function" ? move(latest.current) : move;
      show(next);
      if (wanted.current) wanted.current = next;
      else record(next);
    },
    [record, show],
  );

  // Before the first paint after loading, so a shared link opens on its place.
  useLayoutEffect(() => {
    entry.current = arrived();
    show(entry.current.place);
    setReady(true);
  }, [show]);
  useLayoutEffect(() => {
    if (ready) delete document.documentElement.dataset.first;
  }, [ready]);

  useEffect(() => {

    const onPop = () => {
      entry.current = arrived();
      const next = wanted.current;
      wanted.current = null;
      if (next && !samePlace(next, entry.current.place)) record(next);
      else show(entry.current.place);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [record, show]);

  return { place, ready, go };
}
