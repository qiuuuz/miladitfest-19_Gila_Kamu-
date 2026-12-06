"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Category,
  Community,
  CommunityEvent,
  CommunityStatus,
  ContentReport,
  EventRegistration,
  EventRegistrationStatus,
  JoinRequest,
  JoinRequestStatus,
  PaymentMethod,
  RealtimeActivity,
  ReportStatus,
  UserProfile,
  UserRole,
} from "@/domain/types";
import { getRoleLabel } from "@/domain/types";
import {
  SEED_CATEGORIES,
  SEED_COMMUNITIES,
  SEED_EVENT_REGISTRATIONS,
  SEED_EVENTS,
  SEED_JOIN_REQUESTS,
  SEED_REPORTS,
  SEED_USERS,
} from "./seed-data";
import { slugify } from "./utils";
import {
  pushCategoryToSupabase,
  pushCommunityToSupabase,
  pushEventRegistrationToSupabase,
  pushEventToSupabase,
  pushProfileToSupabase,
  pushRealtimeLogToSupabase,
  pushReportToSupabase,
  removeCategoryFromSupabase,
  removeEventFromSupabase,
  type SupabaseSnapshot,
} from "./supabase-sync";

export const REALTIME_CHANNEL_NAME = "blocorex-realtime-v2";
const TAB_SESSION_KEY = "blocorex-tab-session-v2";

export interface BroadcastPayload {
  senderTabId: string;
  activity: RealtimeActivity;
}

let tabIdSingleton = "";
export function getTabId(): string {
  if (typeof window === "undefined") return "ssr";
  if (!tabIdSingleton) {
    tabIdSingleton = Math.random().toString(36).slice(2, 10);
  }
  return tabIdSingleton;
}

function readTabUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(TAB_SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

function writeTabUser(user: UserProfile | null) {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.sessionStorage.setItem(TAB_SESSION_KEY, JSON.stringify(user));
    } else {
      window.sessionStorage.removeItem(TAB_SESSION_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

function emitRealtimeBroadcast(activity: RealtimeActivity) {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
  try {
    const bc = new BroadcastChannel(REALTIME_CHANNEL_NAME);
    const payload: BroadcastPayload = {
      senderTabId: getTabId(),
      activity,
    };
    bc.postMessage(payload);
    bc.close();
  } catch {
    // ignore if BroadcastChannel unsupported
  }
}

interface BlocorexAppState {
  currentUser: UserProfile | null;
  registeredUsers: UserProfile[];
  categories: Category[];
  communities: Community[];
  events: CommunityEvent[];
  eventRegistrations: EventRegistration[];
  joinRequests: JoinRequest[];
  reports: ContentReport[];
  realtimeLogs: RealtimeActivity[];
  lastSyncedAt: string;

  hydrateTabUser: () => void;
  applySupabaseSnapshot: (snapshot: SupabaseSnapshot) => void;

  loginWithEmail: (email: string, name?: string, role?: UserRole) => UserProfile;
  loginWithGoogle: (input: {
    email: string;
    name?: string;
    avatarUrl?: string;
    requestedRole?: UserRole;
  }) => UserProfile;
  loginPlatformStaff: (email: string, password: string) => UserProfile | null;
  updateCurrentUserProfile: (patch: {
    name?: string;
    phone?: string;
    district?: string;
    avatarUrl?: string;
  }) => UserProfile | null;
  upgradeToCommunityAdmin: () => UserProfile | null;
  switchDemoRole: (role: UserRole) => void;
  logout: () => void;

  submitEventRegistration: (input: {
    eventId: string;
    participantName: string;
    contact: string;
    notes?: string;
    consentAccepted: boolean;
    paymentMethod?: PaymentMethod;
    invoiceCode?: string;
  }) => EventRegistration | null;

  updateEventRegistrationStatus: (
    registrationId: string,
    status: EventRegistrationStatus,
    organizerNote?: string
  ) => boolean;

  submitJoinRequest: (input: {
    communityId: string;
    communitySlug: string;
    communityName: string;
    applicantName: string;
    contact: string;
    reason: string;
    consentAccepted: boolean;
  }) => JoinRequest;

  submitReport: (input: {
    targetType: "community" | "event";
    targetId: string;
    targetName: string;
    reporterName: string;
    reporterContact: string;
    reason: string;
    details: string;
  }) => ContentReport | null;

  saveCommunity: (
    data: Partial<Community> & {
      name: string;
      tagline: string;
      description: string;
      categorySlug: string;
      district: string;
    }
  ) => Community;
  saveEvent: (
    data: Partial<CommunityEvent> & {
      communityId: string;
      title: string;
      description: string;
      date: string;
      timeRange: string;
      venue: string;
      district: string;
    }
  ) => CommunityEvent;
  deleteEvent: (eventId: string) => boolean;
  updateJoinRequestStatus: (
    requestId: string,
    status: JoinRequestStatus,
    organizerNote?: string
  ) => void;

  moderateCommunity: (
    communityId: string,
    status: CommunityStatus,
    reviewNote?: string
  ) => void;
  saveCategory: (data: {
    id?: string;
    name: string;
    description: string;
    iconName?: string;
    accentHex?: string;
  }) => void;
  deleteCategory: (categoryId: string) => void;
  updateReportStatus: (reportId: string, status: ReportStatus) => void;

  resetDemoData: () => void;
}

function makeActivity(
  kind: RealtimeActivity["kind"],
  message: string,
  user: UserProfile | null
): RealtimeActivity {
  return {
    id: `rt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    message,
    actorRole: getRoleLabel(user?.role),
    timestamp: new Date().toISOString(),
  };
}

export const useBlocorexStore = create<BlocorexAppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      registeredUsers: [],
      categories: SEED_CATEGORIES,
      communities: SEED_COMMUNITIES,
      events: SEED_EVENTS,
      eventRegistrations: SEED_EVENT_REGISTRATIONS,
      joinRequests: SEED_JOIN_REQUESTS,
      reports: SEED_REPORTS,
      realtimeLogs: [],
      lastSyncedAt: new Date().toISOString(),

      hydrateTabUser: () => {
        const saved = readTabUser();
        if (saved) {
          set({ currentUser: saved });
        }
      },

      applySupabaseSnapshot: (snapshot) => {
        set((s) => ({
          categories: snapshot.categories ?? s.categories,
          communities: snapshot.communities ?? s.communities,
          events: snapshot.events ?? s.events,
          eventRegistrations: snapshot.eventRegistrations ?? s.eventRegistrations,
          reports: snapshot.reports ?? s.reports,
          registeredUsers: snapshot.registeredUsers ?? s.registeredUsers,
          realtimeLogs: snapshot.realtimeLogs ?? s.realtimeLogs,
          lastSyncedAt: new Date().toISOString(),
        }));
      },

      loginWithEmail: (email, name, requestedRole = "member") => {
        const lower = email.toLowerCase().trim();
        const matchedPublic = [...get().registeredUsers, ...SEED_USERS].find(
          (u) =>
            u.email.toLowerCase() === lower &&
            u.role !== "admin" &&
            u.role !== "moderator" &&
            u.role !== "developer"
        );
        if (matchedPublic) {
          writeTabUser(matchedPublic);
          set({ currentUser: matchedPublic });
          return matchedPublic;
        }

        const managedComm = get().communities.find(
          (c) => c.contactEmail.toLowerCase() === lower
        );
        const safeRole: UserRole =
          managedComm || requestedRole === "community_admin" || requestedRole === "organizer"
            ? "community_admin"
            : "member";

        const created: UserProfile = {
          id: managedComm ? managedComm.organizerId : `u-${Date.now()}`,
          name:
            name?.trim() ||
            managedComm?.organizerName ||
            email.split("@")[0] ||
            "Pengguna BlocoreX",
          email: lower,
          authProvider: "email",
          role: safeRole,
          district: managedComm?.district || "Pekanbaru Kota",
          createdAt: new Date().toISOString(),
        };
        writeTabUser(created);
        set((s) => ({
          currentUser: created,
          registeredUsers: [...s.registeredUsers, created],
        }));
        pushProfileToSupabase(created);
        return created;
      },

      loginWithGoogle: ({ email, name, avatarUrl, requestedRole = "member" }) => {
        const lower = email.toLowerCase().trim();
        const existingPublic = [...get().registeredUsers, ...SEED_USERS].find(
          (u) =>
            u.email.toLowerCase() === lower &&
            u.role !== "admin" &&
            u.role !== "moderator" &&
            u.role !== "developer"
        );
        if (existingPublic) {
          const updatedUser: UserProfile = {
            ...existingPublic,
            name: name?.trim() || existingPublic.name,
            avatarUrl: avatarUrl || existingPublic.avatarUrl,
            authProvider: "google",
          };
          writeTabUser(updatedUser);
          set((s) => ({
            currentUser: updatedUser,
            registeredUsers: s.registeredUsers.some((u) => u.email.toLowerCase() === lower)
              ? s.registeredUsers.map((u) =>
                  u.email.toLowerCase() === lower ? updatedUser : u
                )
              : [...s.registeredUsers, updatedUser],
          }));
          pushProfileToSupabase(updatedUser);
          return updatedUser;
        }

        const managedComm = get().communities.find(
          (c) => c.contactEmail.toLowerCase() === lower
        );
        const safeRole: UserRole =
          managedComm || requestedRole === "community_admin" || requestedRole === "organizer"
            ? "community_admin"
            : "member";

        const created: UserProfile = {
          id: managedComm ? managedComm.organizerId : `u-google-${Date.now()}`,
          name:
            name?.trim() ||
            managedComm?.organizerName ||
            lower.split("@")[0].replace(/[._-]+/g, " ") ||
            "Pengguna Google",
          email: lower,
          avatarUrl,
          authProvider: "google",
          role: safeRole,
          district: managedComm?.district || "Pekanbaru Kota",
          createdAt: new Date().toISOString(),
        };
        writeTabUser(created);
        set((s) => ({
          currentUser: created,
          registeredUsers: [...s.registeredUsers, created],
        }));
        pushProfileToSupabase(created);
        return created;
      },

      loginPlatformStaff: (email, password) => {
        if (password.length < 4) return null;
        const lower = email.toLowerCase().trim();
        const staff = SEED_USERS.find(
          (u) =>
            u.email.toLowerCase() === lower &&
            (u.role === "admin" || u.role === "moderator" || u.role === "developer")
        );
        if (!staff) return null;
        writeTabUser(staff);
        set({ currentUser: staff });
        return staff;
      },

      updateCurrentUserProfile: (patch) => {
        const current = get().currentUser;
        if (!current) return null;
        const updated: UserProfile = {
          ...current,
          name: patch.name?.trim() ? patch.name.trim() : current.name,
          phone: patch.phone !== undefined ? patch.phone.trim() || undefined : current.phone,
          district:
            patch.district !== undefined ? patch.district.trim() || undefined : current.district,
          avatarUrl: patch.avatarUrl !== undefined ? patch.avatarUrl || undefined : current.avatarUrl,
        };
        writeTabUser(updated);
        const lower = updated.email.toLowerCase();
        set((s) => ({
          currentUser: updated,
          registeredUsers: s.registeredUsers.some((u) => u.email.toLowerCase() === lower)
            ? s.registeredUsers.map((u) => (u.email.toLowerCase() === lower ? updated : u))
            : [...s.registeredUsers, updated],
        }));
        pushProfileToSupabase(updated);
        return updated;
      },

      upgradeToCommunityAdmin: () => {
        const current = get().currentUser;
        if (!current) return null;
        if (
          current.role === "admin" ||
          current.role === "moderator" ||
          current.role === "developer"
        ) {
          return current;
        }
        const updated: UserProfile = {
          ...current,
          role: "community_admin",
        };
        writeTabUser(updated);
        const lower = updated.email.toLowerCase();
        set((s) => ({
          currentUser: updated,
          registeredUsers: s.registeredUsers.some((u) => u.email.toLowerCase() === lower)
            ? s.registeredUsers.map((u) => (u.email.toLowerCase() === lower ? updated : u))
            : [...s.registeredUsers, updated],
        }));
        pushProfileToSupabase(updated);
        return updated;
      },

      switchDemoRole: (role) => {
        if (role === "visitor") {
          writeTabUser(null);
          set({ currentUser: null });
          return;
        }
        if (role === "community_admin" || role === "organizer") {
          const u = SEED_USERS.find((x) => x.id === "u-organizer-edu")!;
          writeTabUser(u);
          set({ currentUser: u });
          return;
        }
        if (role === "moderator") {
          const u = SEED_USERS.find((x) => x.role === "moderator")!;
          writeTabUser(u);
          set({ currentUser: u });
          return;
        }
        if (role === "developer") {
          const u = SEED_USERS.find((x) => x.role === "developer")!;
          writeTabUser(u);
          set({ currentUser: u });
          return;
        }
        if (role === "admin") {
          const u = SEED_USERS.find((x) => x.role === "admin")!;
          writeTabUser(u);
          set({ currentUser: u });
          return;
        }
        const member = SEED_USERS.find((x) => x.role === "member")!;
        writeTabUser(member);
        set({ currentUser: member });
      },

      logout: () => {
        writeTabUser(null);
        set({ currentUser: null });
      },

      submitEventRegistration: (input) => {
        const state = get();
        const user = state.currentUser;
        if (!user) return null;
        const ev = state.events.find((e) => e.id === input.eventId);
        if (!ev || ev.status === "ended" || ev.registeredCount >= ev.capacity) return null;

        // 1 akun peserta hanya dapat mendaftarkan dirinya sendiri 1x per event
        const alreadyRegistered = state.eventRegistrations.some(
          (r) =>
            r.eventId === ev.id &&
            r.status !== "cancelled" &&
            (r.userId === user.id ||
              r.contact.toLowerCase().includes(user.email.toLowerCase()))
        );
        if (alreadyRegistered) return null;

        const now = new Date().toISOString();
        const ticketPrice = ev.price && ev.price > 0 ? ev.price : 0;
        const isPaid = ticketPrice > 0;
        const created: EventRegistration = {
          id: `er-${Date.now()}`,
          eventId: ev.id,
          eventSlug: ev.slug,
          eventTitle: ev.title,
          communityId: ev.communityId,
          communitySlug: ev.communitySlug,
          communityName: ev.communityName,
          userId: user.id,
          participantName: user.name.trim(),
          contact: input.contact.trim(),
          notes: input.notes?.trim() || undefined,
          consentAccepted: input.consentAccepted,
          // Event gratis auto-ACC (siapa cepat dia dapat), event berbayar otomatis terkonfirmasi setelah lunas
          status: "confirmed",
          paymentStatus: isPaid ? "paid" : "free",
          paymentMethod: isPaid ? input.paymentMethod || "qris" : "free",
          paidAmount: ticketPrice,
          invoiceCode: isPaid
            ? input.invoiceCode || `BLX-${Date.now().toString().slice(-8)}`
            : undefined,
          organizerNote: isPaid
            ? "Pembayaran terverifikasi otomatis · Tiket aktif."
            : "Terkonfirmasi otomatis (siapa cepat dia dapat).",
          createdAt: now,
          updatedAt: now,
        };

        const activity = makeActivity(
          "event_registered",
          isPaid
            ? `${created.participantName} melunasi tiket & terdaftar di "${ev.title}" (${ev.communityName})`
            : `${created.participantName} otomatis terkonfirmasi di event gratis "${ev.title}" (${ev.communityName})`,
          user
        );

        const updatedEvent: CommunityEvent = {
          ...ev,
          registeredCount: Math.min(ev.capacity, ev.registeredCount + 1),
        };
        set((s) => ({
          eventRegistrations: [created, ...s.eventRegistrations],
          events: s.events.map((item) => (item.id === ev.id ? updatedEvent : item)),
          realtimeLogs: [activity, ...s.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        }));
        pushEventRegistrationToSupabase(created);
        pushEventToSupabase(updatedEvent);
        pushRealtimeLogToSupabase(activity);
        emitRealtimeBroadcast(activity);
        return created;
      },

      updateEventRegistrationStatus: (registrationId, status, organizerNote) => {
        const state = get();
        const target = state.eventRegistrations.find((r) => r.id === registrationId);
        if (!target) return false;

        const targetComm = state.communities.find((c) => c.id === target.communityId);
        if (targetComm && targetComm.status !== "approved") return false;

        // Proteksi: tiket yang sudah dibayar lunas tidak boleh dibatalkan atau ditunda sepihak oleh pengurus
        if (target.paymentStatus === "paid" && status !== "confirmed") {
          return false;
        }

        const now = new Date().toISOString();
        const wasCancelled = target.status === "cancelled";
        const willCancel = status === "cancelled";

        const statusLabel =
          status === "confirmed"
            ? "dikonfirmasi"
            : status === "cancelled"
              ? "dibatalkan"
              : "menunggu";
        const activity = makeActivity(
          "event_registration_updated",
          `Pendaftaran event ${target.participantName} (${target.eventTitle}) ${statusLabel}`,
          state.currentUser
        );

        const updatedReg: EventRegistration = {
          ...target,
          status,
          organizerNote: organizerNote ?? target.organizerNote,
          updatedAt: now,
        };
        let updatedEv: CommunityEvent | undefined;
        set((s) => ({
          eventRegistrations: s.eventRegistrations.map((r) =>
            r.id === registrationId ? updatedReg : r
          ),
          events: s.events.map((ev) => {
            if (ev.id !== target.eventId) return ev;
            if (!wasCancelled && willCancel) {
              updatedEv = { ...ev, registeredCount: Math.max(0, ev.registeredCount - 1) };
              return updatedEv;
            }
            if (wasCancelled && !willCancel) {
              updatedEv = { ...ev, registeredCount: Math.min(ev.capacity, ev.registeredCount + 1) };
              return updatedEv;
            }
            return ev;
          }),
          realtimeLogs: [activity, ...s.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        }));
        pushEventRegistrationToSupabase(updatedReg);
        if (updatedEv) pushEventToSupabase(updatedEv);
        pushRealtimeLogToSupabase(activity);
        emitRealtimeBroadcast(activity);
        return true;
      },

      submitJoinRequest: (input) => {
        const now = new Date().toISOString();
        const user = get().currentUser;
        const created: JoinRequest = {
          id: `jr-${Date.now()}`,
          communityId: input.communityId,
          communitySlug: input.communitySlug,
          communityName: input.communityName,
          userId: user?.id,
          applicantName: input.applicantName,
          contact: input.contact,
          reason: input.reason,
          consentAccepted: input.consentAccepted,
          status: "pending",
          createdAt: now,
          updatedAt: now,
        };
        const activity = makeActivity(
          "join_submitted",
          `Pengajuan bergabung baru dari ${created.applicantName} ke ${created.communityName}`,
          user
        );
        set((s) => ({
          joinRequests: [created, ...s.joinRequests],
          realtimeLogs: [activity, ...s.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        }));
        emitRealtimeBroadcast(activity);
        return created;
      },

      submitReport: (input) => {
        const user = get().currentUser;
        if (!user) return null;
        const now = new Date().toISOString();
        const created: ContentReport = {
          id: `rep-${Date.now()}`,
          targetType: input.targetType,
          targetId: input.targetId,
          targetName: input.targetName,
          reporterName: input.reporterName,
          reporterContact: input.reporterContact,
          reason: input.reason,
          details: input.details,
          status: "open",
          createdAt: now,
        };
        const activity = makeActivity(
          "report_submitted",
          `Laporan informasi masuk untuk ${created.targetName}`,
          user
        );
        set((s) => ({
          reports: [created, ...s.reports],
          realtimeLogs: [activity, ...s.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        }));
        pushReportToSupabase(created);
        pushRealtimeLogToSupabase(activity);
        emitRealtimeBroadcast(activity);
        return created;
      },

      saveCommunity: (data) => {
        const state = get();
        const now = new Date().toISOString();
        const cat =
          state.categories.find((c) => c.slug === data.categorySlug) || state.categories[0];
        const existing = data.id
          ? state.communities.find((c) => c.id === data.id)
          : undefined;

        if (existing) {
          const updated: Community = {
            ...existing,
            ...data,
            categoryId: cat.id,
            categorySlug: cat.slug,
            categoryName: cat.name,
            status: existing.status === "revision" ? "pending" : existing.status,
          };
          const activity = makeActivity(
            "community_submitted",
            `Profil komunitas "${updated.name}" diperbarui`,
            state.currentUser
          );
          set({
            communities: state.communities.map((c) => (c.id === existing.id ? updated : c)),
            realtimeLogs: [activity, ...state.realtimeLogs].slice(0, 30),
            lastSyncedAt: now,
          });
          pushCommunityToSupabase(updated);
          pushRealtimeLogToSupabase(activity);
          emitRealtimeBroadcast(activity);
          return updated;
        }

        const slugBase = slugify(data.name) || `komunitas-${Date.now()}`;
        const created: Community = {
          id: `com-${Date.now()}`,
          slug: slugBase,
          name: data.name,
          tagline: data.tagline,
          description: data.description,
          vision:
            data.vision ||
            `Menjadi ruang kolaborasi ${cat.name.toLowerCase()} yang terbuka di Kota Pekanbaru.`,
          missions:
            data.missions && data.missions.length > 0
              ? data.missions
              : [
                  "Menyelenggarakan kegiatan rutin terbuka bagi anggota baru.",
                  "Membangun kolaborasi positif di lingkungan Kota Pekanbaru.",
                ],
          categoryId: cat.id,
          categorySlug: cat.slug,
          categoryName: cat.name,
          tags: data.tags && data.tags.length > 0 ? data.tags : [cat.name, "Pekanbaru"],
          district: data.district,
          address: data.address || `${data.district}, Kota Pekanbaru`,
          lat: typeof data.lat === "number" ? data.lat : 0.51,
          lng: typeof data.lng === "number" ? data.lng : 101.45,
          foundedDate: data.foundedDate || now.slice(0, 10),
          foundedYear: Number((data.foundedDate || "2026").slice(0, 4)) || 2026,
          memberCount: data.memberCount ?? 25,
          isActive: true,
          status: "pending",
          coverUrl:
            data.coverUrl ||
            "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
          galleryUrls: [],
          contactPhone: data.contactPhone || "0812-0000-0000",
          contactEmail: data.contactEmail || state.currentUser?.email || "kontak@blocorex.id",
          socials: data.socials || { instagram: "https://instagram.com" },
          organizerId: state.currentUser?.id || `u-${Date.now()}`,
          organizerName: state.currentUser?.name || "Admin Komunitas",
          scheduleSummary: data.scheduleSummary || "Akhir pekan · Kegiatan rutin",
          verificationDocs: data.verificationDocs,
          createdAt: now,
        };
        const activity = makeActivity(
          "community_submitted",
          `Pengajuan komunitas baru "${created.name}" dikirim ke antrean moderator`,
          state.currentUser
        );
        set({
          communities: [created, ...state.communities],
          realtimeLogs: [activity, ...state.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        });
        pushCommunityToSupabase(created);
        pushRealtimeLogToSupabase(activity);
        emitRealtimeBroadcast(activity);
        return created;
      },

      saveEvent: (data) => {
        const state = get();
        const now = new Date().toISOString();
        const comm =
          state.communities.find((c) => c.id === data.communityId) || state.communities[0];
        if (!comm || comm.status !== "approved") {
          throw new Error("Komunitas belum disetujui, belum dapat menerbitkan kegiatan.");
        }
        const existing = data.id ? state.events.find((e) => e.id === data.id) : undefined;

        if (existing) {
          const hasPaidBuyer =
            Boolean(existing.price && existing.price > 0) &&
            (existing.registeredCount > 0 ||
              state.eventRegistrations.some(
                (r) =>
                  r.eventId === existing.id &&
                  r.paymentStatus === "paid" &&
                  r.status !== "cancelled"
              ));
          const updated: CommunityEvent = {
            ...existing,
            ...data,
            price: hasPaidBuyer ? existing.price : data.price ?? existing.price,
            communityId: comm.id,
            communitySlug: comm.slug,
            communityName: comm.name,
          };
          const activity = makeActivity(
            "event_saved",
            `Kegiatan "${updated.title}" diperbarui oleh ${comm.name}`,
            state.currentUser
          );
          set({
            events: state.events.map((e) => (e.id === existing.id ? updated : e)),
            realtimeLogs: [activity, ...state.realtimeLogs].slice(0, 30),
            lastSyncedAt: now,
          });
          pushEventToSupabase(updated);
          pushRealtimeLogToSupabase(activity);
          emitRealtimeBroadcast(activity);
          return updated;
        }

        const created: CommunityEvent = {
          id: `evt-${Date.now()}`,
          slug: `${slugify(data.title)}-${Date.now().toString().slice(-4)}`,
          communityId: comm.id,
          communitySlug: comm.slug,
          communityName: comm.name,
          title: data.title,
          description: data.description,
          eventType: data.eventType || "Workshop",
          date: data.date,
          timeRange: data.timeRange,
          district: data.district || comm.district,
          venue: data.venue,
          lat: typeof data.lat === "number" ? data.lat : comm.lat,
          lng: typeof data.lng === "number" ? data.lng : comm.lng,
          mode: data.mode || "Luring",
          onlinePlatform: data.onlinePlatform?.trim() || undefined,
          onlineUrl: data.onlineUrl?.trim() || undefined,
          capacity: data.capacity || 100,
          registeredCount: data.registeredCount ?? 0,
          price: typeof data.price === "number" && data.price > 0 ? Math.round(data.price) : 0,
          status: data.status || "available",
          coverUrl:
            data.coverUrl ||
            "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80",
          registrationInfo:
            data.registrationInfo || "Terbuka untuk masyarakat umum dan anggota baru di Pekanbaru.",
          createdAt: now,
        };
        const activity = makeActivity(
          "event_saved",
          `Event baru dipublikasikan: "${created.title}" (${comm.name})`,
          state.currentUser
        );
        set({
          events: [created, ...state.events],
          realtimeLogs: [activity, ...state.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        });
        pushEventToSupabase(created);
        pushRealtimeLogToSupabase(activity);
        emitRealtimeBroadcast(activity);
        return created;
      },

      deleteEvent: (eventId) => {
        const state = get();
        const target = state.events.find((e) => e.id === eventId);
        if (!target) return false;

        // Proteksi: event berbayar yang sudah memiliki peserta bayar tidak dapat dihapus/dibatalkan sepihak
        const hasPaidBuyer =
          Boolean(target.price && target.price > 0) &&
          (target.registeredCount > 0 ||
            state.eventRegistrations.some(
              (r) => r.eventId === eventId && r.paymentStatus === "paid" && r.status !== "cancelled"
            ));
        if (hasPaidBuyer) {
          return false;
        }

        const now = new Date().toISOString();
        const activity = makeActivity(
          "event_deleted",
          `Kegiatan "${target.title || eventId}" dihapus`,
          state.currentUser
        );
        set({
          events: state.events.filter((e) => e.id !== eventId),
          realtimeLogs: [activity, ...state.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        });
        removeEventFromSupabase(eventId);
        pushRealtimeLogToSupabase(activity);
        emitRealtimeBroadcast(activity);
        return true;
      },

      updateJoinRequestStatus: (requestId, status, organizerNote) => {
        const state = get();
        const target = state.joinRequests.find((j) => j.id === requestId);
        const targetComm = target
          ? state.communities.find((c) => c.id === target.communityId)
          : undefined;
        if (targetComm && targetComm.status !== "approved") {
          return;
        }
        const now = new Date().toISOString();
        const statusText =
          status === "accepted" ? "diterima" : status === "rejected" ? "ditolak" : "menunggu";
        const activity = makeActivity(
          "join_updated",
          `Pengajuan ${target?.applicantName || "anggota"} di ${target?.communityName || "komunitas"} ${statusText}`,
          state.currentUser
        );
        set({
          joinRequests: state.joinRequests.map((jr) =>
            jr.id === requestId
              ? {
                  ...jr,
                  status,
                  organizerNote: organizerNote ?? jr.organizerNote,
                  updatedAt: now,
                }
              : jr
          ),
          realtimeLogs: [activity, ...state.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        });
        emitRealtimeBroadcast(activity);
      },

      moderateCommunity: (communityId, status, reviewNote) => {
        const state = get();
        const target = state.communities.find((c) => c.id === communityId);
        const now = new Date().toISOString();
        const statusLabel =
          status === "approved"
            ? "disetujui & tayang publik"
            : status === "revision"
              ? "diminta revisi"
              : "ditangguhkan";
        const activity = makeActivity(
          "community_moderated",
          `Komunitas "${target?.name || communityId}" ${statusLabel}`,
          state.currentUser
        );
        const updatedComm = target ? { ...target, status, reviewNote } : undefined;
        set({
          communities: state.communities.map((c) =>
            c.id === communityId ? { ...c, status, reviewNote } : c
          ),
          realtimeLogs: [activity, ...state.realtimeLogs].slice(0, 30),
          lastSyncedAt: now,
        });
        if (updatedComm) pushCommunityToSupabase(updatedComm);
        pushRealtimeLogToSupabase(activity);
        emitRealtimeBroadcast(activity);
      },

      saveCategory: (data) => {
        const state = get();
        if (data.id) {
          const existing = state.categories.find((c) => c.id === data.id);
          const updatedCat = existing
            ? { ...existing, name: data.name, description: data.description }
            : undefined;
          set({
            categories: state.categories.map((c) =>
              c.id === data.id ? { ...c, name: data.name, description: data.description } : c
            ),
          });
          if (updatedCat) pushCategoryToSupabase(updatedCat);
          return;
        }
        const slug = slugify(data.name) || `kategori-${Date.now()}`;
        const created: Category = {
          id: `cat-${Date.now()}`,
          slug,
          name: data.name,
          description: data.description,
          iconName: data.iconName || "Users",
          accentHex: data.accentHex || "#0B63F6",
          tintHex: "#EFF6FF",
        };
        set({ categories: [...state.categories, created] });
        pushCategoryToSupabase(created);
      },

      deleteCategory: (categoryId) => {
        set((s) => ({
          categories: s.categories.filter((c) => c.id !== categoryId),
        }));
        removeCategoryFromSupabase(categoryId);
      },

      updateReportStatus: (reportId, status) => {
        const target = get().reports.find((r) => r.id === reportId);
        set((s) => ({
          reports: s.reports.map((r) => (r.id === reportId ? { ...r, status } : r)),
        }));
        if (target) pushReportToSupabase({ ...target, status });
      },

      resetDemoData: () => {
        const now = new Date().toISOString();
        const activity = makeActivity(
          "community_moderated",
          "Data contoh dikembalikan ke kondisi awal",
          get().currentUser
        );
        set({
          registeredUsers: [],
          categories: SEED_CATEGORIES,
          communities: SEED_COMMUNITIES,
          events: SEED_EVENTS,
          eventRegistrations: SEED_EVENT_REGISTRATIONS,
          joinRequests: SEED_JOIN_REQUESTS,
          reports: SEED_REPORTS,
          realtimeLogs: [activity],
          lastSyncedAt: now,
        });
        emitRealtimeBroadcast(activity);
      },
    }),
    {
      name: "blocorex-mvp-store-v2",
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<BlocorexAppState>) || {};
        const seedPriceMap = new Map(SEED_EVENTS.map((e) => [e.id, e.price ?? 0]));
        const mergedEvents = (persisted.events ?? currentState.events).map((ev) =>
          ev.price === undefined && seedPriceMap.has(ev.id)
            ? { ...ev, price: seedPriceMap.get(ev.id) }
            : ev
        );
        return {
          ...currentState,
          ...persisted,
          events: mergedEvents,
        };
      },
      partialize: (state) => ({
        registeredUsers: state.registeredUsers,
        categories: state.categories,
        communities: state.communities,
        events: state.events,
        eventRegistrations: state.eventRegistrations,
        joinRequests: state.joinRequests,
        reports: state.reports,
        realtimeLogs: state.realtimeLogs,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);
