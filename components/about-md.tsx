"use client";

import { motion } from "framer-motion";
import { readme } from "@/lib/data";
import { EASE } from "./motion";
import { Block, PageShell, Prose, Tools } from "./ui";

export default function AboutMd() {
  return (
    <PageShell id="about" accent="blue">
      <Block title="Summary">
        <div className="flex flex-col gap-3">
          {readme.summary.map((para) => (
            <Prose key={para}>{para}</Prose>
          ))}
        </div>
      </Block>

      <Block title="At a glance">
        <dl>
          {readme.glance.map(([k, v]) => (
            <div key={k} className="flex items-baseline gap-4 py-[5px] font-mono text-[13px]">
              <dt className="w-[78px] flex-none text-ink-ghost">{k}</dt>
              <dd className="text-ink-soft">{v}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block title="Core stack">
        <div className="mt-[10px]">
          <Tools names={readme.stack} />
        </div>
      </Block>

      <Block title="Links">
        <div className="mt-[10px] flex flex-wrap gap-[10px]">
          {readme.links.map((l) => (
            <motion.a
              key={l.label}
              href={l.href}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.18, ease: EASE }}
              className="flex min-h-[44px] items-center gap-[9px] border border-line-mid bg-card px-[15px] py-[11px] font-mono text-[13px] no-underline transition-colors hover:border-line-hover"
            >
              <span className="text-ink-muted">{l.icon}</span>
              <span className="text-ink-soft">{l.label}</span>
            </motion.a>
          ))}
        </div>
      </Block>
    </PageShell>
  );
}
