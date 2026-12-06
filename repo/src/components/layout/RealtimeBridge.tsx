"use client";

import React, { useEffect } from "react";
import {
  getTabId,
  REALTIME_CHANNEL_NAME,
  useBlocorexStore,
  type BroadcastPayload,
} from "@/lib/blocorex-store";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { fetchAndEnsureSupabaseData } from "@/lib/supabase-sync";
import { useToast } from "@/components/ui/Toast";

export const RealtimeBridge: React.FC = () => {
  const hydrateTabUser = useBlocorexStore((s) => s.hydrateTabUser);
  const applySupabaseSnapshot = useBlocorexStore((s) => s.applySupabaseSnapshot);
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

    // Sinkronisasi awal & realtime lintas perangkat dari Supabase PostgreSQL
    let disposed = false;
    let syncTimer: number | null = null;

    const pullFromSupabase = async (notifyMsg?: string) => {
      const snap = await fetchAndEnsureSupabaseData();
      if (!disposed && snap) {
        applySupabaseSnapshot(snap);
        if (notifyMsg) toast(notifyMsg, "info");
      }
    };

    const scheduleSupabasePull = (notifyMsg?: string) => {
      if (syncTimer !== null) window.clearTimeout(syncTimer);
      syncTimer = window.setTimeout(() => {
        void pullFromSupabase(notifyMsg);
      }, 250);
    };

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      void pullFromSupabase();
    }

    const onVisibilityOrFocus = () => {
      if (supabase && document.visibilityState === "visible") {
        scheduleSupabasePull();
      }
    };
    window.addEventListener("focus", onVisibilityOrFocus);
    document.addEventListener("visibilitychange", onVisibilityOrFocus);

    const channel = supabase
      ? supabase
          .channel("blocorex-db-live")
          .on("postgres_changes", { event: "*", schema: "public", table: "events" }, () => {
            scheduleSupabasePull("Agenda kegiatan diperbarui secara realtime");
          })
          .on("postgres_changes", { event: "*", schema: "public", table: "communities" }, () => {
            scheduleSupabasePull("Daftar komunitas diperbarui secara realtime");
          })
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "event_registrations" },
            () => {
              scheduleSupabasePull();
            }
          )
          .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, () => {
            scheduleSupabasePull();
          })
          .on("postgres_changes", { event: "*", schema: "public", table: "reports" }, () => {
            scheduleSupabasePull();
          })
          .subscribe()
      : null;

    return () => {
      disposed = true;
      if (syncTimer !== null) window.clearTimeout(syncTimer);
      if (bc) bc.close();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onVisibilityOrFocus);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [hydrateTabUser, applySupabaseSnapshot, toast]);

  return null;
};
