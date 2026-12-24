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
} from "@/lib/data";
import type { ModalId, Photo, SectionId } from "@/lib/types";
import { EASE } from "./motion";
import { Block, Details, PageShell, Prose, ResumeButton, StatusPill, Tag } from "./ui";
import AboutMd from "./about-md";

/* ── one role ──────────────────────────────────────────────────────────── */
function RolePage({ index }: { index: number }) {
  const e = EXPERIENCE[index];
  return (
    <PageShell
      id={`exp:${index}`}
      accent="teal"
      tools={e.stack}
      links={e.link && [e.link]}
    >
      <Block title="What I did">
        <Prose>{e.body}</Prose>
      </Block>
      <Details
        rows={[
          { label: "tenure", value: e.tenure },
          { label: "product", value: e.product },
          { label: "domain", value: e.domain },
          ...e.columns,
        ]}
      />
    </PageShell>
  );
}

/* ── one project ───────────────────────────────────────────────────────── */
function ProjectPage({ index }: { index: number }) {
  const p = PROJECTS[index];
  return (
    <PageShell id={`proj:${index}`} accent="amber" tools={p.stack} links={p.links}>
      <div className="page-cols">
        <Block title="Problem">
          <Prose>{p.problem}</Prose>
        </Block>
        <Block title="Approach">
          <Prose>{p.approach}</Prose>
        </Block>
        {p.outcome && (
          <Block title="Outcome" className="page-wide">
            <Prose>{p.outcome}</Prose>
          </Block>
        )}
      </div>
    </PageShell>
  );
}

/* ── skills ────────────────────────────────────────────────────────────── */
function SkillsPage() {
  return (
    <PageShell id="skills" accent="teal">
      <div className="page-tiles">
        {SKILLS.map((d) => {
          const c = `var(--c-accent-${d.accent || "teal"})`;
          return (
            <section key={d.name} className="border border-line bg-card p-[16px]">
              <h2
                className="mb-[8px] flex items-center gap-[8px] text-[16px] font-semibold"
                style={{ color: c }}
              >
                <span className="dot inline-block h-[8px] w-[8px] flex-none" style={{ background: c }} />
                {d.name}
              </h2>
              <ul className="text-[15px] leading-[1.4]">
                {d.tools.map((t) => (
                  <li key={t} className="py-[4px] text-ink-soft">
                    {t}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </PageShell>
  );
}

function SkillPage({ index }: { index: number }) {
  const d = SKILLS[index];
  return <PageShell id={`skill:${index}`} accent={d.accent || "teal"} tools={d.tools} />;
}

/* ── education ─────────────────────────────────────────────────────────── */
function EducationPage() {
  return (
    <PageShell id="education" accent="blue">
      {EDUCATION.map((ed) => (
        <section key={ed.school} className="border-b border-line pb-8 last:border-0 last:pb-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-[20px] font-semibold leading-[1.3] text-ink-bright">{ed.degree}</h2>
            <span className="font-mono text-[13px] text-ink-muted">{ed.span}</span>
          </div>
          <p className="mt-1 text-[16px] text-ink-muted">{ed.school}</p>
          <div className="mt-3">
            <Prose>{ed.detail}</Prose>
          </div>
          {ed.coursework && (
            <>
              <h3 className="mt-5 text-[14px] font-semibold text-ink-muted">Relevant coursework</h3>
              <div className="mt-[10px] flex flex-wrap gap-[8px]">
                {ed.coursework.map((c) => (
                  <Tag key={c} color={`var(--c-accent-${ed.accent || "blue"})`}>
                    {c}
                  </Tag>
                ))}
              </div>
            </>
          )}
        </section>
      ))}
    </PageShell>
  );
}

/* ── certificates ──────────────────────────────────────────────────────── */
function CertificatesPage() {
  return (
    <PageShell id="certificates" accent="amber">
      <ul className="flex flex-col gap-3">
        {CERTIFICATES.map((c) => {
          const card = "block border border-line bg-card px-[17px] py-[15px] no-underline";
          const body = (
            <>
              <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="text-[17px] font-semibold text-ink-bright">
                  {c.title}
                  {c.href && (
                    <span aria-hidden className="ml-2 font-mono text-[12px] text-accent-amber">↗</span>
                  )}
                </span>
                <span className="font-mono text-[12px] text-ink-ghost">{c.span}</span>
              </span>
              <span className="mt-1 block text-[14px] text-accent-amber">{c.issuer}</span>
            </>
          );
          return (
            <li key={c.title}>
              {c.href ? (
                <motion.a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.18, ease: EASE }}
                  className={card + " transition-colors hover:border-line-hover"}
                >
                  {body}
                </motion.a>
              ) : (
                <div className={card}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </PageShell>
  );
}

/* ── contact ───────────────────────────────────────────────────────────── */
function ContactPage({ accent }: { accent: string }) {
  const links = [
    { tag: "@", value: profile.email, href: `mailto:${profile.email}` },
    { tag: "gh", value: profile.github, href: `https://${profile.github}` },
    { tag: "in", value: profile.linkedin, href: `https://${profile.linkedin}` },
  ];
  return (
    <PageShell id="contact" accent="green">
      <div>
        <StatusPill />
      </div>
      <div className="grid max-w-[640px] grid-cols-1 gap-[10px] sm:grid-cols-2">
        {links.map((l) => (
          <motion.a
            key={l.tag}
            href={l.href}
            {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="flex min-h-[48px] items-center gap-[10px] border border-line bg-card px-[15px] py-[13px] no-underline transition-colors hover:border-line-hover"
          >
            <span className="font-mono text-[12px] text-accent-green">{l.tag}</span>
            <span className="min-w-0 break-words font-mono text-[13px] text-ink-soft">{l.value}</span>
          </motion.a>
        ))}
      </div>
      <div>
        <ResumeButton accent={accent} label="↓ download resume.pdf" large />
      </div>
    </PageShell>
  );
}

/* ── photography ───────────────────────────────────────────────────────── */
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

function GalleryPage() {
  // Shuffled after mounting, so the first paint matches the server's.
  const [photos, setPhotos] = useState(PHOTOS);
  useEffect(() => setPhotos(shuffle(PHOTOS)), []);

  return (
    <PageShell id="gallery" accent="violet">
      <div>
        <Prose>
          What I shoot when I&apos;m away from the keyboard. Same instinct as the
          pipelines — find the signal, frame it cleanly. More on{" "}
          <a
            href="https://www.instagram.com/clickoftime/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-accent-violet underline decoration-1 underline-offset-[3px]"
          >
            Instagram&nbsp;↗
          </a>
        </Prose>
        <BentoGallery photos={photos} />
      </div>
    </PageShell>
  );
}

/* ── which page ────────────────────────────────────────────────────────── */
export function PageBody({ id, accent }: { id: ModalId; accent: string }) {
  if (id === "about") return <AboutMd />;
  if (id === "contact") return <ContactPage accent={accent} />;
  if (id === "education") return <EducationPage />;
  if (id === "skills") return <SkillsPage />;
  if (id === "certificates") return <CertificatesPage />;
  if (id === "gallery") return <GalleryPage />;
  const [kind, n] = id.split(":");
  const i = Number(n);
  if (kind === "proj") return <ProjectPage index={i} />;
  if (kind === "exp") return <RolePage index={i} />;
  return <SkillPage index={i} />;
}

/* ── the old phone page: every section, stacked ────────────────────────── */
export function Section({ id, accent }: { id: SectionId; accent: string }) {
  if (id === "experience")
    return EXPERIENCE.map((e, i) => <RolePage key={e.file} index={i} />);
  const project = PROJECTS.findIndex((p) => p.id === id);
  return <PageBody id={project < 0 ? (id as ModalId) : `proj:${project}`} accent={accent} />;
}
