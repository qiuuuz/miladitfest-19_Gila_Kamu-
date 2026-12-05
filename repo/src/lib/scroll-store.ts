import { create } from "zustand";

export type TourPhase =
  | "indonesia"
  | "sumatra"
  | "riau"
  | "dive"
  | "city"
  | "aerial";

export interface ScrollTourState {
  progress: number;
  activeStop: number;
  phase: TourPhase;
  selectedMarkerSlug: string | null;
  setProgress: (p: number) => void;
  setSelectedMarkerSlug: (slug: string | null) => void;
}

function phaseFromProgress(p: number): TourPhase {
  if (p < 0.1) return "indonesia";
  if (p < 0.2) return "sumatra";
  if (p < 0.3) return "riau";
  if (p < 0.4) return "dive";
  if (p < 0.88) return "city";
  return "aerial";
}

function stopFromProgress(p: number): number {
  return Math.max(0, Math.min(9, Math.floor(p * 10)));
}

export const useScrollStore = create<ScrollTourState>((set, get) => ({
  progress: 0,
  activeStop: 0,
  phase: "indonesia",
  selectedMarkerSlug: null,
  setProgress: (p: number) => {
    const clamped = Math.max(0, Math.min(1, p));
    const nextStop = stopFromProgress(clamped);
    const nextPhase = phaseFromProgress(clamped);
    const prev = get();
    if (prev.activeStop !== nextStop || prev.phase !== nextPhase) {
      set({ progress: clamped, activeStop: nextStop, phase: nextPhase });
    } else {
      useScrollStore.setState({ progress: clamped }, false);
    }
  },
  setSelectedMarkerSlug: (slug) => set({ selectedMarkerSlug: slug }),
}));
