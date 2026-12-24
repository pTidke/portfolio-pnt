"use client";

import { motion } from "framer-motion";
import { ROOT, MAINS } from "@/lib/graph";
import { accentColor, profile } from "@/lib/data";
import type { Place } from "@/lib/route";
import { EASE } from "./motion";
import { ResumeButton, StatusPill } from "./ui";

/* Mobile-native lineage: the desktop DAG canvas is desktop geometry, so on a
   phone the metaphor is rethought as a vertical branch — src.prajwal feeding
   the main areas — that doubles as the section nav. The résumé and email come
   first: most visitors on a phone are recruiters. */
export default function MobileLineage({
  accent,
  onJump,
}: {
  accent: string;
  onJump: (place: Place) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="border-b border-line bg-window px-[14px] py-[20px]"
    >
      {/* root */}
      <div className="flex items-center gap-[10px]">
        <span
          className="dot inline-block h-[9px] w-[9px] flex-none"
          style={{ background: accentColor[ROOT.accent] }}
        />
        <span className="truncate font-mono text-[12px] text-ink-faint">
          {ROOT.label}
        </span>
      </div>
      <h1 className="mt-[6px] text-[34px] font-semibold leading-[1.1] tracking-[-0.5px] text-ink-bright">
        {profile.name}
      </h1>
      <p className="mt-[6px] text-[15px] leading-[1.45] text-ink-muted">
        {profile.title} · {profile.location}
      </p>
      <div className="mt-[14px]">
        <StatusPill />
      </div>
      <div className="mt-[14px] flex gap-[10px]">
        <ResumeButton accent={accent} label="↓ resume.pdf" large />
        <a
          href={`mailto:${profile.email}`}
          className="inline-flex min-h-[44px] items-center border border-line-mid px-4 font-mono text-[13px] text-ink-muted no-underline"
        >
          email me
        </a>
      </div>

      {/* branches */}
      <div className="ml-[4px] mt-[20px] flex flex-col border-l border-line pl-[14px]">
        {MAINS.map((m) => (
          <button
            key={m.id}
            onClick={() =>
              onJump(
                m.id === "about"
                  ? { view: "overview", modal: "about" }
                  : { view: m.expandTo!, modal: null },
              )
            }
            className="flex items-center gap-[10px] border-b border-line-soft py-[12px] text-left last:border-b-0"
          >
            <span
              className="dot inline-block h-[8px] w-[8px] flex-none"
              style={{ background: accentColor[m.accent] }}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold text-ink">{m.title}</div>
              <div className="truncate font-mono text-[11px] text-ink-faint">
                {m.label} · {m.sub}
              </div>
            </div>
            <span aria-hidden className="font-mono text-[12px] text-ink-low">→</span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
