"use client";

import { useEffect, useState } from "react";
import { useBlocorexStore } from "./blocorex-store";

/** True once the persisted store has been restored from localStorage. */
export function useStoreHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const api = useBlocorexStore.persist;
    if (api.hasHydrated()) {
      setHydrated(true);
      return;
    }
    return api.onFinishHydration(() => setHydrated(true));
  }, []);

  return hydrated;
}
