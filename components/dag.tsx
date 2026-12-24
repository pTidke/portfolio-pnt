"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { accentColor } from "@/lib/data";
import { ROOT, MAINS, SUB } from "@/lib/graph";
import type { GNode, ModalId, ViewId } from "@/lib/types";
import { EASE, springSoft } from "./motion";

/* The canvas is as wide as the space it gets, between these two widths. Below
   the minimum (a small window with a widened explorer) it scrolls sideways. */
const MAX_W = 960;
const MIN_W = 520;
const OV_H = 520;

/* overview geometry, at full width */
const ME = { x: 20, y: 218, w: 200, h: 84 };
const MAIN_X = 556;
const MAIN_W = 300;
const MAIN_H = 92;
const MAIN_TOP = [61, 214, 367]; // about, experience, projects

/* sub-view geometry, at full width */
const PARENT = { x: 20, w: 230, h: 92 };
const CHILD_W = 340;
const CHILD_H = 62;
const CHILD_GAP = 16;
const EDGE = 20; // right-hand margin

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Geom {
  H: number;
  boxes: Record<string, Box>; // me + 3 mains, always present
  active: Set<string>; // which persistent boxes are visible/clickable
  children: { node: GNode; box: Box }[];
  edges: { d: string; key: string }[];
}

function elbow(x1: number, y1: number, x2: number, y2: number) {
  const midX = x1 + (x2 - x1) / 2;
  return `M ${x1} ${y1} H ${midX} V ${y2} H ${x2}`;
}

/* Narrower canvases give up node width and gap together, so the lineage lines
   always have room to be seen. */
function geomFor(view: ViewId, W: number): Geom {
  const t = (W - MIN_W) / (MAX_W - MIN_W); // 0 at the minimum, 1 at full width
  const lerp = (min: number, max: number) => Math.round(min + (max - min) * t);
  const me: Box = { ...ME, x: lerp(4, ME.x), w: lerp(170, ME.w) };
  const mainW = lerp(260, MAIN_W);
  const mainX = lerp(MIN_W - 260 - 4, MAIN_X);
  const parentX = lerp(4, PARENT.x);
  const parentW = lerp(170, PARENT.w);
  const childW = lerp(290, CHILD_W);
  const childX = W - childW - lerp(4, EDGE);

  const overviewBoxes: Record<string, Box> = {
    me,
    about: { x: mainX, y: MAIN_TOP[0], w: mainW, h: MAIN_H },
    experience: { x: mainX, y: MAIN_TOP[1], w: mainW, h: MAIN_H },
    projects: { x: mainX, y: MAIN_TOP[2], w: mainW, h: MAIN_H },
  };

  if (view === "overview") {
    const meCy = me.y + me.h / 2;
    const edges = MAINS.map((m) => {
      const b = overviewBoxes[m.id];
      return {
        key: "ov-" + m.id,
        d: elbow(me.x + me.w, meCy, mainX, b.y + b.h / 2),
      };
    });
    return {
      H: OV_H,
      boxes: overviewBoxes,
      active: new Set(["me", "about", "experience", "projects"]),
      children: [],
      edges,
    };
  }

  const sub = SUB[view];
  const kids = sub.children;
  const n = kids.length;
  const colH = n * CHILD_H + (n - 1) * CHILD_GAP;
  const H = Math.max(OV_H, colH + 56);
  const parentY = (H - PARENT.h) / 2;
  const colTop = (H - colH) / 2;

  // parent main slides to the left-root slot; everyone else parks faded.
  const boxes: Record<string, Box> = { ...overviewBoxes };
  boxes[sub.parentId] = { x: parentX, y: parentY, w: parentW, h: PARENT.h };

  const parentRight = parentX + parentW;
  const parentCy = parentY + PARENT.h / 2;

  const children = kids.map((node, i) => {
    const y = colTop + i * (CHILD_H + CHILD_GAP);
    return { node, box: { x: childX, y, w: childW, h: CHILD_H } };
  });
  const edges = children.map((c) => ({
    key: view + "-" + c.node.id,
    d: elbow(parentRight, parentCy, childX, c.box.y + c.box.h / 2),
  }));

  return { H, boxes, active: new Set([sub.parentId]), children, edges };
}

function NodeInner({ n, big, back }: { n: GNode; big?: boolean; back?: boolean }) {
  return (
    <>
      <div className="flex items-center gap-[7px]">
        <span
          className="dot inline-block h-[9px] w-[9px] flex-none"
          style={{ background: accentColor[n.accent] }}
        />
        <span className="font-mono text-[11px] tracking-[1px] text-ink-muted">
          {n.kind}
        </span>
        {back && (
          <span className="ml-auto font-mono text-[11px] text-ink-muted">
            <span aria-hidden>←</span> back
          </span>
        )}
        {n.expandTo && !back && (
          <span className="ml-auto font-mono text-[11px] text-ink-muted">
            expand <span aria-hidden>→</span>
          </span>
        )}
        {n.modal && (
          <span className="ml-auto font-mono text-[11px] text-ink-muted">
            open <span aria-hidden>→</span>
          </span>
        )}
      </div>
      {/* human heading leads (sans) — the recruiter skim reads this first */}
      <div
        className={
          "mt-1 truncate font-semibold text-ink-bright " +
          (big ? "text-[15px]" : "text-[13px]")
        }
      >
        {n.title}
      </div>
      {/* dbt model path + detail, quiet mono secondary — keeps the engineering voice */}
      <div
        className={
          "truncate font-mono text-ink-faint " + (big ? "text-[12px]" : "text-[11px]")
        }
      >
        {n.label}
        {n.sub ? ` · ${n.sub}` : ""}
      </div>
    </>
  );
}

export default function Dag({
  view,
  onExpand,
  onModal,
  onHome,
}: {
  view: ViewId;
  onExpand: (v: Exclude<ViewId, "overview">) => void;
  onModal: (m: ModalId) => void;
  onHome: () => void;
}) {
  // Null until measured. The first draw sets where every node starts from, so
  // drawing at a guessed width would slide nodes in from outside a narrow window.
  const [width, setWidth] = useState<number | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const fit = (w: number) =>
      setWidth(Math.min(MAX_W, Math.max(MIN_W, Math.floor(w))));
    fit(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => fit(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const g = useMemo(() => geomFor(view, width ?? MAX_W), [view, width]);
  const [hover, setHover] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const persistent: GNode[] = [ROOT, ...MAINS];

  function clickPersistent(id: string) {
    if (view !== "overview" && id === SUB[view].parentId) {
      onHome();
      return;
    }
    const node = persistent.find((m) => m.id === id);
    if (!node) return;
    if (node.expandTo) onExpand(node.expandTo as Exclude<ViewId, "overview">);
    else if (node.modal) onModal(node.modal);
  }

  return (
    <div className="px-[22px] pb-8 pt-[18px]">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="mb-3 flex flex-wrap items-baseline gap-3"
      >
        <span className="font-mono text-[11px] tracking-[1.5px] text-accent-blue">
          LINEAGE
        </span>
        <span className="text-[13px] text-ink-low">
          {view === "overview"
            ? "About, experience, and projects branch from Prajwal. Open any node."
            : "Open a node, or select the parent to go back."}
        </span>
      </motion.div>

      <div ref={frameRef} className="overflow-x-auto">
        {width !== null && (
          <motion.div
            className="relative mx-auto"
            animate={{ height: g.H }}
            transition={springSoft}
            style={{ width }}
          >
            {/* edges */}
            <svg
              className="pointer-events-none absolute inset-0 overflow-visible"
              width={width}
              aria-hidden
              height={g.H}
            >
              <defs>
                <filter
                  id="edge-glow"
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                >
                  <feGaussianBlur stdDeviation="2.6" />
                </filter>
              </defs>
              <AnimatePresence mode="popLayout">
                {g.edges.map((e, i) => (
                  <motion.g
                    key={e.key}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: EASE, delay: i * 0.04 }}
                  >
                    {/* structural lineage line — always visible, draws in */}
                    <motion.path
                      d={e.d}
                      fill="none"
                      stroke={accentColor.blue}
                      strokeOpacity={0.28}
                      strokeWidth={1.4}
                      strokeDasharray="5 5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.6, ease: EASE, delay: i * 0.04 }}
                    />
                    {/* flowing pulse: a glow halo + crisp core travel source→target,
                        linearly and continuously — data moving through the lineage.
                        pathLength=1 normalizes speed across edges of any length. */}
                    {!prefersReduced && (
                      <>
                        <motion.path
                          d={e.d}
                          fill="none"
                          stroke={accentColor.blue}
                          strokeWidth={4}
                          strokeLinecap="round"
                          pathLength={1}
                          strokeDasharray="0.16 0.84"
                          filter="url(#edge-glow)"
                          initial={{ strokeDashoffset: 1 }}
                          animate={{ strokeDashoffset: 0 }}
                          transition={{
                            duration: 2.2,
                            ease: "linear",
                            repeat: Infinity,
                            delay: 0.5 + i * 0.16,
                          }}
                        />
                        <motion.path
                          d={e.d}
                          fill="none"
                          stroke={accentColor.blue}
                          strokeWidth={1.8}
                          strokeLinecap="round"
                          pathLength={1}
                          strokeDasharray="0.1 0.9"
                          initial={{ strokeDashoffset: 1 }}
                          animate={{ strokeDashoffset: 0 }}
                          transition={{
                            duration: 2.2,
                            ease: "linear",
                            repeat: Infinity,
                            delay: 0.5 + i * 0.16,
                          }}
                        />
                      </>
                    )}
                  </motion.g>
                ))}
              </AnimatePresence>
            </svg>

            {/* persistent nodes: root + 3 mains (morph between views) */}
            {persistent.map((n) => {
              const box = g.boxes[n.id];
              if (!box) return null;
              const isActive = g.active.has(n.id);
              const isParentInSub =
                view !== "overview" && n.id === SUB[view].parentId;
              const on = hover === n.id && isActive;
              const big = view === "overview" && n.id !== "me";
              const col = accentColor[n.accent];
              return (
                <motion.button
                  key={n.id}
                  data-box={isActive ? n.id : undefined}
                  disabled={!isActive}
                  onClick={() => clickPersistent(n.id)}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover(null)}
                  aria-hidden={!isActive || undefined}
                  className="absolute left-0 top-0 flex flex-col items-stretch justify-center border px-[14px] text-left"
                  animate={{
                    x: box.x,
                    y: box.y,
                    width: box.w,
                    height: box.h,
                    opacity: isActive ? 1 : 0,
                    scale: isActive ? 1 : 0.92,
                  }}
                  transition={springSoft}
                  whileHover={isActive ? { scale: 1.025 } : {}}
                  whileTap={isActive ? { scale: 0.985 } : {}}
                  style={{
                    pointerEvents: isActive ? "auto" : "none",
                    borderColor: on ? col : "var(--c-line-mid)",
                    background: on ? "var(--c-node-hover)" : "var(--c-chrome)",
                    boxShadow: on
                      ? `0 0 0 3px ${col}30, var(--shadow-node-hover)`
                      : "var(--shadow-node)",
                    cursor: isParentInSub ? "zoom-out" : "pointer",
                    zIndex: on ? 6 : 3,
                  }}
                >
                  <NodeInner n={n} big={big} back={isParentInSub} />
                </motion.button>
              );
            })}

            {/* children of the current sub-view */}
            <AnimatePresence mode="popLayout">
              {g.children.map((c, i) => {
                const on = hover === c.node.id;
                const col = accentColor[c.node.accent];
                return (
                  <motion.button
                    key={view + "-" + c.node.id}
                    data-box={c.node.modal}
                    onClick={() => c.node.modal && onModal(c.node.modal)}
                    onMouseEnter={() => setHover(c.node.id)}
                    onMouseLeave={() => setHover(null)}
                    className="absolute left-0 top-0 flex flex-col items-stretch justify-center border px-[14px] text-left"
                    initial={{ opacity: 0, x: c.box.x - 24, y: c.box.y, width: c.box.w, scale: 0.9 }}
                    animate={{ opacity: 1, x: c.box.x, y: c.box.y, width: c.box.w, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ ...springSoft, delay: 0.05 + i * 0.04 }}
                    whileHover={{ scale: 1.025 }}
                    whileTap={{ scale: 0.985 }}
                    style={{
                      height: c.box.h,
                      borderColor: on ? col : "var(--c-line-mid)",
                      background: on ? "var(--c-node-hover)" : "var(--c-chrome)",
                      boxShadow: on
                        ? `0 0 0 3px ${col}30, var(--shadow-node-hover)`
                        : "var(--shadow-node)",
                      zIndex: on ? 6 : 4,
                    }}
                  >
                    <NodeInner n={c.node} />
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
