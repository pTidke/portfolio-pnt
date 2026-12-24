"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { modalLabel } from "@/lib/graph";
import { WINDOW_LIGHTS } from "@/lib/data";
import type { ModalId } from "@/lib/types";
import { springSoft } from "./motion";
import { PageBody } from "./sections";
import { useDialog } from "./use-dialog";

export default function Modal({
  id,
  accent,
  inert,
  onClose,
}: {
  id: ModalId | null;
  accent: string;
  /** true while the console is open on top of this dialog */
  inert: boolean;
  onClose: () => void;
}) {
  // Focus lands on the scrolling body, so arrow keys and space work at once.
  const bodyRef = useRef<HTMLDivElement>(null);
  useDialog(id !== null, bodyRef);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    // Focus that arrives with the dialog needs no ring; tabbing back here does.
    if (id && bodyRef.current) bodyRef.current.dataset.arrived = "";
  }, [id]);

  return (
    <AnimatePresence>
      {id && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          inert={inert}
          className="fixed inset-0 z-[900] flex items-start justify-center px-4 pb-6 pt-[7vh] sm:px-6"
          style={{
            background: "var(--c-scrim)",
            backdropFilter: "blur(4px)",
          }}
        >
          <motion.div
            role="dialog"
            data-page={id}
            aria-modal="true"
            aria-labelledby="page-title"
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={springSoft}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[86vh] w-[760px] max-w-[96vw] flex-col overflow-hidden border border-line-mid bg-window"
            style={{ boxShadow: "var(--shadow-pop)" }}
          >
            {/* modal title bar */}
            <div className="flex flex-none items-center gap-3 border-b border-line bg-chrome px-4 py-[7px]">
              <div className="flex gap-2" aria-hidden>
                {WINDOW_LIGHTS.map((c) => (
                  <span key={c} className="dot inline-block h-3 w-3" style={{ background: c }} />
                ))}
              </div>
              <span className="font-mono text-[12px] text-ink-muted">
                {modalLabel(id)}
              </span>
              <button
                onClick={onClose}
                aria-label="close"
                className="ml-auto flex h-8 w-8 items-center justify-center border border-line-mid text-[16px] text-ink-muted transition-colors hover:text-ink"
              >
                ×
              </button>
            </div>

            {/* body */}
            <div
              ref={bodyRef}
              tabIndex={0}
              onBlur={(e) => delete e.currentTarget.dataset.arrived}
              className="overflow-y-auto focus-visible:outline-offset-[-2px] data-[arrived]:outline-none"
            >
              <PageBody id={id} accent={accent} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
