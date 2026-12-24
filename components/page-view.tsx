"use client";

import { useLayoutEffect, useRef } from "react";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { accentColor } from "@/lib/data";
import { modalLabel, pageAccent } from "@/lib/graph";
import { boxOf, type Place } from "@/lib/route";
import type { ModalId } from "@/lib/types";
import { PageBody } from "./sections";

/* One page over the graph. The navigation and file list around it stay usable,
   so it is a region of the site, not a dialog. */
export default function PageView({
  place,
  accent,
  onClose,
}: {
  place: Place;
  accent: string;
  onClose: () => void;
}) {
  const { modal } = place;
  const shown = useRef<ModalId | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Runs before the page underneath takes focus.
  useLayoutEffect(() => {
    const was = shown.current;
    shown.current = modal;
    if (!was || modal) return;
    // Closed. If the visitor has already moved on to another control, leave it.
    const at = document.activeElement;
    if (at && at !== document.body && !at.closest("[data-page]")) return;
    const id = boxOf(was);
    const box = id && document.querySelector<HTMLElement>(`[data-box="${id}"]`);
    const back = box || (opener.current?.isConnected ? opener.current : null);
    (back ?? document.querySelector<HTMLElement>("[data-graph] button"))?.focus({
      preventScroll: true,
    });
  }, [modal]);

  return (
    <AnimatePresence initial={false}>
      {modal && (
        <Page
          key={modal}
          id={modal}
          accent={accent}
          onClose={onClose}
          onOpen={(from) => (opener.current = from)}
        />
      )}
    </AnimatePresence>
  );
}

function Page({
  id,
  accent,
  onClose,
  onOpen,
}: {
  id: ModalId;
  accent: string;
  onClose: () => void;
  onOpen: (from: HTMLElement | null) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const present = useIsPresent();

  useLayoutEffect(() => {
    const from = document.activeElement as HTMLElement | null;
    if (from && !from.closest("[data-page], [role=dialog]")) onOpen(from);
    ref.current?.focus({ preventScroll: true });
    // Only on arrival: the opener is whatever had focus at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.section
      ref={ref}
      data-page={id}
      aria-labelledby={present ? "page-title" : undefined}
      tabIndex={-1}
      inert={!present}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="absolute inset-0 z-[10] overflow-y-auto bg-window outline-none"
    >
      <div className="sticky top-0 z-[1] flex items-center gap-[10px] border-b border-line bg-chrome pl-5 pr-2 font-mono text-[12px] text-ink-muted">
        <span
          className="dot inline-block h-[9px] w-[9px] flex-none"
          style={{ background: accentColor[pageAccent(id)] }}
        />
        {modalLabel(id)}
        <button
          onClick={onClose}
          className="ml-auto flex min-h-[44px] items-center px-3 text-ink-soft transition-colors hover:text-ink-bright"
        >
          close&nbsp;<span aria-hidden>×</span>
        </button>
      </div>
      <PageBody id={id} accent={accent} />
    </motion.section>
  );
}
