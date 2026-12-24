"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  profile,
  EXPERIENCE,
  SKILLS,
  PROJECTS,
  EDUCATION,
  CERTIFICATES,
  PHOTOS,
  TOOL_COLORS,
  accentColor,
  employer,
  skillFile,
} from "@/lib/data";
import type { ModalId, SectionId, ExternalLink, Photo } from "@/lib/types";
import { EASE, Item } from "./motion";
import {
  SectionShell,
  StatusPill,
  Tag,
  ResumeButton,
  type CodeLine,
} from "./ui";
import AboutMd from "./about-md";

/* ── external link (repo / live / data) ────────────────────────────────────
   ghost by default; `primary` fills with the accent for the one hero link. */
const LINK_GLYPH: Record<NonNullable<ExternalLink["kind"]>, string> = {
  repo: "↗",
  live: "▸",
  data: "▦",
};

function ExtLink({
  link,
  primary,
  accent,
}: {
  link: ExternalLink;
  primary?: boolean;
  accent?: string;
}) {
  return (
    <motion.a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={
        primary
          ? { y: -2, filter: "brightness(1.08)" }
          : { y: -2, borderColor: "var(--c-line-hover)" }
      }
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.18, ease: EASE }}
      className={
        "inline-flex items-center gap-[7px] font-mono text-[12px] no-underline max-[879px]:min-h-[44px] " +
        (primary
          ? "font-bold px-[14px] py-[7px]"
          : "border border-line-mid bg-card px-[11px] py-[6px] text-ink-muted hover:text-ink")
      }
      style={primary ? { background: accent, color: "var(--c-on-accent)" } : undefined}
    >
      <span aria-hidden>{LINK_GLYPH[link.kind || "repo"]}</span>
      <span>{link.label}</span>
    </motion.a>
  );
}

/* ── EXPERIENCE ────────────────────────────────────────────────────────── */
const expCode: CodeLine[] = [
  [["{{ config(materialized=", "jinja"], ["'table'", "str"], [") }}", "jinja"]],
  [["select", "kw"], [" company, role, span, impact, stack"]],
  [["from", "kw"], [" "], ["{{ ref(", "jinja"], ["'career_history'", "str"], [") }}", "jinja"], [" "], ["order by", "kw"], [" span "], ["desc", "kw"]],
];

function Experience() {
  return (
    <SectionShell
      accent="teal"
      path="models / experience.sql"
      layer="staging"
      code={expCode}
      compiled={`COMPILED · ${EXPERIENCE.length} rows`}
      title="Experience"
    >
      <div className="mt-4 flex flex-col gap-3">
        {EXPERIENCE.map((e, i) => (
          <Item key={e.file}>
            <motion.div
              id={`m-exp${i}`}
              tabIndex={-1}
              whileHover={i === 0 ? { y: -2 } : { y: -2, borderColor: "var(--c-line-hover)" }}
              transition={{ duration: 0.18, ease: EASE }}
              className={
                "scroll-mt-[72px] border bg-card px-[17px] py-[15px] outline-none " +
                (i === 0 ? "border-accent-teal" : "border-line")
              }
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-[17px] font-semibold text-ink-bright">
                  {e.role}{" "}
                  <span className="font-normal text-ink-muted">· {employer(e)}</span>
                </h3>
                <div className="flex items-center gap-2 font-mono text-[12px] text-ink-ghost">
                  {i === 0 && (
                    <span className="text-accent-teal">● latest</span>
                  )}
                  {e.span}
                </div>
              </div>
              <p className="mt-[7px] text-[14.5px] leading-[1.5] text-ink-dim">
                {e.body}
              </p>
              <div className="mt-[11px] flex flex-wrap gap-[6px]">
                {e.stack.map((s) => (
                  <Tag key={s} small color={TOOL_COLORS[s]}>
                    {s}
                  </Tag>
                ))}
              </div>
              {e.link && (
                <div className="mt-[13px]">
                  <ExtLink link={e.link} primary accent={accentColor.teal} />
                </div>
              )}
            </motion.div>
          </Item>
        ))}
      </div>
    </SectionShell>
  );
}

/* ── SKILLS ────────────────────────────────────────────────────────────── */
const skillsCode: CodeLine[] = [
  [["version:", "kw"], [" 2"]],
  [["models:", "kw"]],
  [["  - "], ["name:", "kw"], [" skills"]],
  [["    "], ["domains:", "kw"], [" [languages, orchestration, lakehouse, cloud, modeling, ai]"]],
];

function Skills() {
  return (
    <SectionShell
      accent="teal"
      path="models / skills.yml"
      layer="staging"
      code={skillsCode}
      compiled={`COMPILED · ${SKILLS.length} domains`}
      title="Skills"
    >
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map((d, i) => (
          <Item key={d.name}>
            <motion.div
              id={`m-skill${i}`}
              tabIndex={-1}
              whileHover={{ y: -3, borderColor: "var(--c-line-hover)" }}
              transition={{ duration: 0.2, ease: EASE }}
              className="flex h-full scroll-mt-[72px] flex-col border border-line bg-card p-[15px] outline-none"
            >
              {(() => {
                const c = `var(--c-accent-${d.accent || "teal"})`;
                return (
                  <>
                    <div className="mb-[12px] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-[7px]">
                        <span
                          className="inline-block h-[7px] w-[7px] flex-none"
                          style={{ background: c }}
                        />
                        <h3 className="font-mono text-[12px]" style={{ color: c }}>
                          {d.name}
                        </h3>
                      </div>
                      <span className="font-mono text-[11px] text-ink-ghost">
                        {d.tools.length}
                      </span>
                    </div>
                    <ul className="flex-grow font-mono text-[12.5px]">
                      {d.tools.map((t) => (
                        <li
                          key={t}
                          className="flex items-baseline gap-[9px] py-[4px] text-ink-soft"
                        >
                          <span style={{ color: c }} className="flex-none">
                            -
                          </span>
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                );
              })()}
            </motion.div>
          </Item>
        ))}
      </div>
    </SectionShell>
  );
}

/* ── EDUCATION ─────────────────────────────────────────────────────────── */
const eduCode: CodeLine[] = [
  [["select", "kw"], [" school, degree, span, detail, coursework"]],
  [["from", "kw"], [" "], ["{{ ref(", "jinja"], ["'history'", "str"], [") }}", "jinja"], [" "], ["where", "kw"], [" kind = "], ["'education'", "str"]],
];

function EducationSection() {
  return (
    <SectionShell
      accent="blue"
      path="models / education.sql"
      layer="source"
      code={eduCode}
      compiled={`COMPILED · ${EDUCATION.length} rows`}
      title="Education"
    >
      <div className="mt-4 flex flex-col gap-3">
        {EDUCATION.map((ed) => (
          <Item key={ed.school}>
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.18, ease: EASE }}
              className="border bg-card px-[17px] py-[15px]"
              style={{ borderColor: `var(--c-accent-${ed.accent || "blue"})` }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-[17px] font-semibold text-ink-bright">
                  {ed.degree}
                </h3>
                <div className="font-mono text-[12px] text-ink-ghost">
                  {ed.span}
                </div>
              </div>
              <div className="mt-1 text-[14.5px] text-ink-muted">{ed.school}</div>
              <p className="mt-[7px] text-[14.5px] leading-[1.5] text-ink-dim">
                {ed.detail}
              </p>
              {ed.coursework && ed.coursework.length > 0 && (
                <div className="mt-[13px]">
                  <div className="mb-[8px] font-mono text-[11px] tracking-[1px] text-ink-ghost">
                    // relevant_coursework
                  </div>
                  <div className="flex flex-wrap gap-[6px]">
                    {ed.coursework.map((c) => (
                      <Tag key={c} small color={`var(--c-accent-${ed.accent || "blue"})`}>
                        {c}
                      </Tag>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </Item>
        ))}
      </div>
    </SectionShell>
  );
}

/* ── PROJECT (one per id) ──────────────────────────────────────────────── */
function ProjectSection({ id }: { id: SectionId }) {
  const p = PROJECTS.find((x) => x.id === id)!;
  const projCode: CodeLine[] = [
    [["select", "kw"], [" problem, approach, outcome"]],
    [["from", "kw"], [" "], ["{{ ref(", "jinja"], ["'experience'", "str"], [") }}", "jinja"], [" "], ["where", "kw"], [" project = "], ["'" + p.slug + "'", "str"]],
  ];
  return (
    <SectionShell
      accent="amber"
      path={`models / projects / ${p.file}`}
      layer="mart"
      code={projCode}
      compiled="COMPILED · case study"
      title={p.name}
      aside={p.status}
    >
      <div className="mt-[18px] flex flex-wrap gap-[14px]">
        {[
          { label: "problem" as const, text: p.problem },
          { label: "approach" as const, text: p.approach },
          ...(p.outcome ? [{ label: "outcome" as const, text: p.outcome }] : []),
        ].map((b) => (
          <Item
            key={b.label}
            className={
              "min-w-[200px] " +
              // the approach is the longest text, the outcome closes the story
              { problem: "flex-1", approach: "flex-[2]", outcome: "basis-full" }[b.label]
            }
          >
            <div className="h-full border border-line bg-card p-[14px]">
              <h3 className="font-mono text-[11px] text-accent-amber">
                {b.label}
              </h3>
              <div className="mt-[6px] text-[14.5px] leading-[1.5] text-ink-dim">
                {b.text}
              </div>
            </div>
          </Item>
        ))}
      </div>
      <Item>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4 border border-line-mid bg-inset sm:gap-x-4 px-[18px] py-4">
          {p.metrics.map((m, i) => (
            <div key={m.label} className="flex items-center gap-4">
              {i > 0 && <span className="hidden h-9 w-px bg-line-mid sm:block" />}
              <div>
                <div className="font-mono text-[11px] text-ink-ghost">
                  {m.label}
                </div>
                <div
                  className="text-[24px] font-semibold"
                  style={{ color: m.accent ? "var(--c-accent-amber)" : "var(--c-ink-bright)" }}
                >
                  {m.value}
                </div>
              </div>
            </div>
          ))}
          <div className="flex flex-wrap gap-[6px] sm:ml-auto">
            {p.stack.map((s) => (
              <Tag key={s} small color={TOOL_COLORS[s]}>
                {s}
              </Tag>
            ))}
          </div>
        </div>
      </Item>
      {p.links && p.links.length > 0 && (
        <Item>
          <div className="mt-4 flex flex-wrap gap-[8px]">
            {p.links.map((l) => (
              <ExtLink key={l.href} link={l} />
            ))}
          </div>
        </Item>
      )}
      <Item>
        <div className="mt-3 font-mono text-[11px] text-ink-low">
          depends_on: stg.experience, stg.skills
        </div>
      </Item>
    </SectionShell>
  );
}

/* ── CONTACT ───────────────────────────────────────────────────────────── */
const contactCode: CodeLine[] = [
  [["exposures:", "kw"]],
  [["  - "], ["name:", "kw"], [" contact"]],
  [["    "], ["type:", "kw"], [" application"]],
  [["    "], ["maturity:", "kw"], [" "], ["high", "str"]],
];

function Contact({ accent }: { accent: string }) {
  const links = [
    { tag: "@", value: profile.email, href: `mailto:${profile.email}` },
    { tag: "gh", value: profile.github, href: `https://${profile.github}` },
    { tag: "in", value: profile.linkedin, href: `https://${profile.linkedin}` },
  ];
  return (
    <SectionShell
      accent="green"
      path="models / contact.md"
      layer="exposure"
      code={contactCode}
      compiled="COMPILED · exposure"
      title="Contact"
    >
      <Item>
        <div className="mt-4 flex flex-wrap items-center gap-[10px]">
          <StatusPill />
          <span className="text-[16px] text-ink-soft">
            Let&apos;s build something you can trust.
          </span>
        </div>
      </Item>
      <div className="mt-[18px] grid max-w-[640px] grid-cols-1 gap-[10px] sm:grid-cols-2">
        {links.map((l) => (
          <Item key={l.tag}>
            <motion.a
              href={l.href}
              {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
              whileHover={{ y: -2, borderColor: "var(--c-line-hover)" }}
              transition={{ duration: 0.18, ease: EASE }}
              className="flex min-h-[44px] items-center gap-[10px] border border-line bg-card px-[15px] py-[13px] no-underline"
            >
              <span className="font-mono text-[12px] text-accent-green">
                {l.tag}
              </span>
              <span className="min-w-0 break-words font-mono text-[13px] text-ink-soft">
                {l.value}
              </span>
            </motion.a>
          </Item>
        ))}
      </div>
      <Item>
        <div className="mt-[18px]">
          <ResumeButton accent={accent} label="↓ download resume.pdf" large />
        </div>
      </Item>
    </SectionShell>
  );
}

/* ── single-role modal view ────────────────────────────────────────────── */
function ExperienceModal({ index }: { index: number }) {
  const e = EXPERIENCE[index];
  const code: CodeLine[] = [
    [["select", "kw"], [" role, company, span, impact, stack"]],
    [["from", "kw"], [" "], ["{{ ref(", "jinja"], ["'career_history'", "str"], [") }}", "jinja"], [" "], ["where", "kw"], [" id = "], [String(index), "bool"]],
  ];
  return (
    <SectionShell
      accent="teal"
      path={`models / experience / ${e.file}`}
      layer="staging"
      code={code}
      compiled="COMPILED · 1 row"
      title={e.role}
      aside={e.span}
    >
      <Item>
        <p className="mt-1 text-[16px] text-ink-muted">{employer(e)}</p>
      </Item>
      <Item>
        <p className="mt-3 max-w-[640px] text-[14.5px] leading-[1.6] text-ink-soft">
          {e.body}
        </p>
      </Item>

      {e.link && (
        <Item>
          <div className="mt-4">
            <ExtLink link={e.link} primary accent={accentColor.teal} />
          </div>
        </Item>
      )}

      <Item>
        <div className="mt-8 mb-4 flex items-center gap-4">
          <h3 className="font-mono text-[11px] uppercase tracking-widest text-ink-ghost">Details</h3>
          <div className="h-px flex-1 bg-line-mid" />
        </div>
        <div className="flex flex-col gap-[10px] font-mono text-[13px]">
          <div className="flex items-start justify-between gap-4">
            <span className="text-ink-low">tenure</span>
            <span className="text-right text-ink-bright">{e.tenure}</span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-ink-low">product</span>
            <span className="text-right text-ink-bright">{e.product}</span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="text-ink-low">domain</span>
            <span className="text-right text-ink-bright">{e.domain}</span>
          </div>
        </div>
      </Item>

      <Item>
        <div className="mt-8 mb-4 flex items-center gap-4">
          <h3 className="font-mono text-[11px] uppercase tracking-widest text-ink-ghost">Columns</h3>
          <div className="h-px flex-1 bg-line-mid" />
        </div>
        <div className="flex flex-col border border-line bg-card">
          {e.columns?.map((col, i) => (
            <div
              key={col.label}
              className={`flex items-center justify-between gap-4 p-[12px] px-[16px] font-mono text-[12.5px] ${i > 0 ? "border-t border-line" : ""
                }`}
            >
              <span className="font-semibold text-ink-bright">{col.label}</span>
              <span className="text-right text-ink-ghost">{col.value}</span>
            </div>
          ))}
        </div>
      </Item>

      <Item>
        <div className="mt-6 flex flex-wrap gap-[6px]">
          {e.stack.map((s) => (
            <Tag key={s} small color={TOOL_COLORS[s]}>
              {s}
            </Tag>
          ))}
        </div>
      </Item>
    </SectionShell>
  );
}

/* ── single skill-domain modal view ────────────────────────────────────── */
function SkillModal({ index }: { index: number }) {
  const d = SKILLS[index];
  const file = skillFile(d);
  const code: CodeLine[] = [
    [["models:", "kw"]],
    [["  - "], ["name:", "kw"], [` ${file.replace(".yml", "")}`]],
    [["    "], ["tools:", "kw"], [` [${d.tools.join(", ")}]`]],
  ];
  return (
    <SectionShell
      accent="teal"
      path={`models / skills / ${file}`}
      layer="staging"
      code={code}
      compiled={`COMPILED · ${d.tools.length} tools`}
      title={d.name}
    >
      <Item>
        <div className="mt-4 flex flex-wrap gap-[10px]">
          {d.tools.map((t) => (
            <Tag key={t} small color={TOOL_COLORS[t]}>{t}</Tag>
          ))}
        </div>
      </Item>
    </SectionShell>
  );
}

/* ── CERTIFICATES ──────────────────────────────────────────────────────── */
const certCode: CodeLine[] = [
  [["select", "kw"], [" title, issuer, span, href"]],
  [["from", "kw"], [" "], ["{{ ref(", "jinja"], ["'history'", "str"], [") }}", "jinja"], [" "], ["where", "kw"], [" kind = "], ["'certificate'", "str"]],
];

function CertificatesSection() {
  return (
    <SectionShell
      accent="amber"
      path="models / certificates.sql"
      layer="source"
      code={certCode}
      compiled={`COMPILED · ${CERTIFICATES.length} rows`}
      title="Certificates & awards"
    >
      <div className="mt-4 flex flex-col gap-3">
        {CERTIFICATES.map((c) => {
          const card = "block border border-line bg-card px-[17px] py-[15px] no-underline";
          const body = (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 className="text-[17px] font-semibold text-ink-bright">
                  {c.title}
                  {c.href && (
                    <span aria-hidden className="ml-2 font-mono text-[11px] text-accent-amber">↗</span>
                  )}
                </h3>
                <div className="font-mono text-[12px] text-ink-ghost">{c.span}</div>
              </div>
              <div className="mt-1 font-mono text-[13px] text-accent-amber">{c.issuer}</div>
            </>
          );
          return (
            <Item key={c.title}>
              {c.href ? (
                <motion.a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2, borderColor: "var(--c-line-hover)" }}
                  transition={{ duration: 0.18, ease: EASE }}
                  className={card}
                >
                  {body}
                </motion.a>
              ) : (
                <div className={card}>{body}</div>
              )}
            </Item>
          );
        })}
      </div>
    </SectionShell>
  );
}

/* ── PHOTOGRAPHY ───────────────────────────────────────────────────────── */
const galleryCode: CodeLine[] = [
  [["{{ config(materialized=", "jinja"], ["'external'", "str"], [", file_format="], ["'parquet'", "str"], [") }}", "jinja"]],
  [["select", "kw"], [" frame, location, shot_on, settings, captured_at"]],
  [["from", "kw"], [" "], ["{{ source(", "jinja"], ["'life'", "str"], [", "], ["'photography'", "str"], [") }}", "jinja"]],
];

/* Card is sized in px by the justified-row layout. Box ratio == photo ratio,
   so object-cover fills with no crop and no aspect-ratio change. */
function PhotoCard({ p, className, style }: { p: Photo; className?: string; style?: React.CSSProperties }) {
  const exif = p.settings || p.camera;
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: EASE }}
      style={style}
      className={`group relative overflow-hidden border border-line bg-inset ${className || ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={p.thumb}
        alt={p.alt ?? ""}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
      />
      {/* metadata — slides up on hover */}
      {(exif || p.title || p.location) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-[9px] pt-8 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          {p.title && (
            <div className="truncate text-[12.5px] font-semibold text-white">
              {p.title}
            </div>
          )}
          {p.settings && (
            <div className="font-mono text-[11px] font-medium text-white">
              {p.settings}
            </div>
          )}
          {(p.camera || p.location || p.year) && (
            <div className="mt-[1px] truncate font-mono text-[11px] text-white/80">
              {[p.location, p.camera, p.year].filter(Boolean).join(" · ")}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

/* Justified Gallery (Flickr / Google-Photos style): each row is scaled to a target
   height, then stretched to fill the container width. Every photo keeps its exact
   aspect ratio — no crop — and landscapes stay wide because width = height × ratio.
   Rows fill edge-to-edge, so blank space is minimal. */
const GAP = 10;

type JustifiedRow = { photos: Photo[]; height: number };

function buildRows(photos: Photo[], width: number, target: number, maxPerRow: number): JustifiedRow[] {
  if (!width) return [];
  const rows: JustifiedRow[] = [];
  let row: Photo[] = [];
  let ratioSum = 0;

  for (const p of photos) {
    row.push(p);
    ratioSum += p.width / p.height;
    // height needed for this row to span the full width, accounting for inter-photo gaps
    const rowHeight = (width - (row.length - 1) * GAP) / ratioSum;
    // close the row once it would span full width at target height, OR it hits the
    // per-row cap — the cap keeps portraits from being crammed thin into one row
    if (rowHeight <= target || row.length >= maxPerRow) {
      rows.push({ photos: row, height: rowHeight });
      row = [];
      ratioSum = 0;
    }
  }
  // trailing partial row: keep photos at target height (left-aligned) rather than
  // blowing up a lone landscape to fill the whole width
  if (row.length) {
    const fill = (width - (row.length - 1) * GAP) / ratioSum;
    rows.push({ photos: row, height: Math.min(target, fill) });
  }
  return rows;
}

function BentoGallery({ photos }: { photos: Photo[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const small = Boolean(width) && width < 640;
  const target = small ? 220 : 300;
  const maxPerRow = small ? 3 : 4;
  const rows = useMemo(
    () => buildRows(photos, width, target, maxPerRow),
    [photos, width, target, maxPerRow],
  );

  return (
    <div ref={containerRef} className="mt-[18px] flex flex-col" style={{ gap: GAP }}>
      {rows.map((row, i) => (
        <div key={i} className="flex" style={{ gap: GAP }}>
          {row.photos.map((p) => (
            <PhotoCard
              key={p.src}
              p={p}
              style={{ width: row.height * (p.width / p.height), height: row.height }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* Fisher–Yates shuffle — returns a new array, leaves the source untouched */
function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* On a phone the gallery sits in the middle of the page rather than in its own
   dialog, so it opens with a few frames and leaves the rest to the visitor. */
const PREVIEW = 8;

function GallerySection({ preview }: { preview?: boolean }) {
  // Shuffle after mount only — keeps SSR/first paint deterministic (no hydration
  // mismatch); reshuffles every time the gallery opens, since it remounts.
  const [photos, setPhotos] = useState(PHOTOS);
  const [all, setAll] = useState(!preview);
  useEffect(() => setPhotos(shuffle(PHOTOS)), []);

  return (
    <SectionShell
      accent="violet"
      path="models / gallery.parquet"
      layer="exposure"
      code={galleryCode}
      compiled={`COMPILED · ${PHOTOS.length} frames`}
      title="Photography"
    >
      <Item>
        <p className="mt-3 max-w-[560px] text-[14.5px] leading-[1.5] text-ink-dim">
          What I shoot when I&apos;m away from the keyboard. Same instinct as the
          pipelines — find the signal, frame it cleanly. More on{" "}
          <motion.a
            href="https://www.instagram.com/clickoftime/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ filter: "brightness(1.12)" }}
            className="font-medium underline decoration-1 underline-offset-[3px] transition-[filter]"
            style={{ color: "var(--c-accent-violet)" }}
          >
            Instagram&nbsp;↗
          </motion.a>
        </p>
      </Item>
      <BentoGallery photos={all ? photos : photos.slice(0, PREVIEW)} />
      {!all && (
        <button
          onClick={() => setAll(true)}
          className="mt-4 min-h-[44px] w-full border border-line-mid font-mono text-[13px] text-ink-muted"
        >
          show all {PHOTOS.length} photos
        </button>
      )}
    </SectionShell>
  );
}

/* ── modal content dispatcher ──────────────────────────────────────────── */
export function ModalBody({ id, accent }: { id: ModalId; accent: string }) {
  if (id === "about") return <AboutMd />;
  if (id === "contact") return <Contact accent={accent} />;
  if (id === "education") return <EducationSection />;
  if (id === "skills") return <Skills />;
  if (id === "certificates") return <CertificatesSection />;
  if (id === "gallery") return <GallerySection />;
  const [kind, nStr] = id.split(":");
  const i = Number(nStr);
  if (kind === "proj") return <ProjectSection id={PROJECTS[i].id} />;
  if (kind === "exp") return <ExperienceModal index={i} />;
  if (kind === "skill") return <SkillModal index={i} />;
  return null;
}

/* ── dispatcher (mobile stacked sections) ──────────────────────────────── */
export function Section({
  id,
  accent,
}: {
  id: SectionId;
  accent: string;
}) {
  if (id === "about") return <AboutMd title="About" />;
  if (id === "experience") return <Experience />;
  if (id === "skills") return <Skills />;
  if (id === "education") return <EducationSection />;
  if (id === "certificates") return <CertificatesSection />;
  if (id === "gallery") return <GallerySection preview />;
  if (id === "contact") return <Contact accent={accent} />;
  if (id.startsWith("p")) return <ProjectSection id={id} />;
  return null;
}