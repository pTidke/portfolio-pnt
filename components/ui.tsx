"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { accentColor as accentFill, profile, RESUME_URL, TOOL_COLORS } from "@/lib/data";
import { pageAccent, pageContext, pageFacts, pageTitle } from "@/lib/graph";
import type { AccentKey, ExternalLink, ModalId } from "@/lib/types";
import { EASE } from "./motion";

/* ── a page: title, context, numbers, content, tools, links ────────────── */
export function PageShell({
  id,
  tools,
  links,
  children,
}: {
  id: ModalId;
  tools?: string[];
  links?: ExternalLink[];
  children?: ReactNode;
}) {
  const facts = pageFacts(id);
  const accent = pageAccent(id);
  return (
    <div className="page-body mx-auto max-w-[980px] px-5 pb-14 pt-7 sm:px-9 sm:pt-10">
      <h1
        id="page-title"
        data-title
        className="w-max max-w-full origin-top-left text-balance text-[clamp(28px,3.6vw,42px)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink-bright"
      >
        {pageTitle(id)}
      </h1>
      <div data-content>
        <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.5] text-ink-muted">
          {pageContext(id)}
        </p>
        {facts.length > 0 && (
          <dl className="mt-7 flex flex-wrap gap-x-[clamp(28px,5vw,60px)] gap-y-5 border-y border-line py-5">
            {facts.map((f, i) => (
              <div key={f.label} className="flex flex-col-reverse">
                <dt className="text-[13px] text-ink-muted">{f.label}</dt>
                <dd
                  className="text-[clamp(22px,2.6vw,30px)] font-semibold leading-[1.2] tracking-[-0.015em] tabular-nums text-ink-bright"
                  style={i === 0 ? { color: `var(--c-accent-${accent})` } : undefined}
                >
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-8 flex flex-col gap-8">
          {children}
          {tools && <Tools names={tools} />}
          {links && links.length > 0 && (
            <div className="flex flex-wrap gap-[10px]">
              {links.map((l, i) => (
                <ExtLink key={l.href} link={l} accent={i === 0 ? accent : undefined} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── a titled block of a page ──────────────────────────────────────────── */
export function Block({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={className}>
      <h2 className="text-[17px] font-semibold leading-[1.3] text-ink-bright">{title}</h2>
      <div className="mt-[6px]">{children}</div>
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[68ch] text-[16px] leading-[1.6] text-ink-soft">{children}</p>
  );
}

/* ── every remaining fact, one per row ─────────────────────────────────── */
export function Details({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <Block title="Details">
      <dl className="border-t border-line">
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-[2px] border-b border-line py-[10px]"
          >
            <dt className="font-mono text-[13px] text-ink-muted">{r.label}</dt>
            <dd className="text-[15px] text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

export function Tools({ names }: { names: string[] }) {
  return (
    <div className="flex flex-wrap gap-[8px]">
      {names.map((t) => (
        <Tag key={t} color={TOOL_COLORS[t]}>
          {t}
        </Tag>
      ))}
    </div>
  );
}

/* ── external link (repo / live / data) ────────────────────────────────────
   ghost by default; the first link of a page is filled with its accent. */
const LINK_GLYPH: Record<NonNullable<ExternalLink["kind"]>, string> = {
  repo: "↗",
  live: "▸",
  data: "▦",
};

function ExtLink({ link, accent }: { link: ExternalLink; accent?: AccentKey }) {
  return (
    <motion.a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.18, ease: EASE }}
      className={
        "inline-flex min-h-[44px] items-center gap-[8px] px-[16px] font-mono text-[13px] no-underline " +
        (accent
          ? "font-bold"
          : "border border-line-mid bg-card text-ink-muted transition-colors hover:border-line-hover hover:text-ink")
      }
      style={
        accent
          ? { background: accentFill[accent], color: "var(--c-on-accent)" }
          : undefined
      }
    >
      <span aria-hidden>{LINK_GLYPH[link.kind || "repo"]}</span>
      <span>{link.label}</span>
    </motion.a>
  );
}

/* ── status pill ───────────────────────────────────────────────────────── */
export function StatusPill() {
  const open = profile.openToWork;
  // Theme var (not the bright JS accent) so the pill text clears AA on light.
  const col = `var(${open ? "--c-accent-green" : "--c-accent-amber"})`;
  return (
    <span
      className="inline-flex items-center gap-[7px] border px-3 py-[5px] font-mono text-[12px]"
      style={{
        borderColor: `color-mix(in srgb, ${col} 38%, transparent)`,
        background: `color-mix(in srgb, ${col} 12%, transparent)`,
        color: col,
      }}
    >
      <span
        className="dot inline-block h-[7px] w-[7px]"
        style={{
          background: col,
          animation: open ? "statuspulse 2s infinite" : "none",
        }}
      />
      {open ? profile.statusOpen : profile.statusClosed}
    </span>
  );
}

/* ── bordered mono tag/chip ────────────────────────────────────────────── */
export function Tag({
  children,
  small,
  color,
}: {
  children: ReactNode;
  small?: boolean;
  color?: string;
}) {
  return (
    <motion.span
      whileHover={{ y: -2, borderColor: "var(--c-line-hover)", color: "var(--c-ink-soft)" }}
      transition={{ duration: 0.18, ease: EASE }}
      className={
        small
          ? "inline-flex items-center gap-[6px] border border-line-mid px-[9px] py-[3px] font-mono text-[11px] text-ink-faint"
          : "inline-flex items-center gap-[6px] border border-line-mid bg-chrome px-[11px] py-[5px] font-mono text-[12px] text-ink-muted"
      }
    >
      {color && <span className="dot h-[6px] w-[6px] flex-none" style={{ background: color }} />}
      <span>{children}</span>
    </motion.span>
  );
}

/* ── resume button ─────────────────────────────────────────────────────── */
export function ResumeButton({
  accent,
  label = "↓ resume.pdf",
  large,
}: {
  accent: string;
  label?: string;
  /** touch-sized, for phones */
  large?: boolean;
}) {
  return (
    <motion.a
      href={RESUME_URL}
      download
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ y: -2, filter: "brightness(1.08)" }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.18, ease: EASE }}
      className="inline-flex cursor-pointer items-center font-mono text-[12.5px] font-bold"
      style={{
        background: accent,
        color: "var(--c-on-accent)",
        padding: "8px 16px",
        minHeight: large ? 44 : undefined,
      }}
    >
      {label}
    </motion.a>
  );
}
