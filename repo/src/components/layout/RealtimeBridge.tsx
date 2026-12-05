"use client";

import React, { useEffect } from "react";
import {
  getTabId,
  REALTIME_CHANNEL_NAME,
  useBlocorexStore,
  type BroadcastPayload,
} from "@/lib/blocorex-store";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { useToast } from "@/components/ui/Toast";

export const RealtimeBridge: React.FC = () => {
  const hydrateTabUser = useBlocorexStore((s) => s.hydrateTabUser);
  const { toast } = useToast();

  useEffect(() => {
    hydrateTabUser();

    const myTabId = getTabId();

    const handleCrossTabRehydrate = (payload?: BroadcastPayload) => {
      if (payload && payload.senderTabId === myTabId) return;
      void useBlocorexStore.persist.rehydrate();

      if (payload?.activity) {
        const { kind, message } = payload.activity;
        if (
          kind === "event_saved" ||
          kind === "community_moderated" ||
          kind === "event_registered"
        ) {
          toast(message, "info");
        }
      }
    };

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel(REALTIME_CHANNEL_NAME);
        bc.onmessage = (ev: MessageEvent<BroadcastPayload>) => {
          handleCrossTabRehydrate(ev.data);
        };
      } catch {
        bc = null;
      }
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === "blocorex-mvp-store-v2") {
        void useBlocorexStore.persist.rehydrate();
      }
    };
    window.addEventListener("storage", onStorage);

    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      ? supabase
          .channel("blocorex-db-live")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "events" },
            () => {
              toast("Agenda kegiatan diperbarui secara realtime", "info");
            }
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "communities" },
            () => {
              toast("Daftar komunitas diperbarui secara realtime", "info");
            }
          )
          .subscribe()
      : null;

    return () => {
      if (bc) bc.close();
      window.removeEventListener("storage", onStorage);
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [hydrateTabUser, toast]);

  return null;
};
