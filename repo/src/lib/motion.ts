import type { Transition } from "motion/react";

export const springSnappy: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 34,
};

export const springSoft: Transition = {
  type: "spring",
  stiffness: 180,
  damping: 26,
};
