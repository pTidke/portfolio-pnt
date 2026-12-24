import type { Transition } from "framer-motion";

/* One easing for everything that settles: quick to start, slow to finish. */
export const EASE = [0.22, 1, 0.36, 1] as const;

export const springSoft: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 30,
};
