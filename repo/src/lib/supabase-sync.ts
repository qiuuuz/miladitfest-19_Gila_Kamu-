"use client";

import type {
  Category,
  Community,
  CommunityEvent,
  ContentReport,
  EventRegistration,
  RealtimeActivity,
  UserProfile,
} from "@/domain/types";
import {
  SEED_CATEGORIES,
  SEED_COMMUNITIES,
  SEED_EVENT_REGISTRATIONS,
  SEED_EVENTS,
  SEED_REPORTS,
} from "./seed-data";
import { getSupabaseBrowserClient } from "./supabase";

const SEED_CITY_POS = new Map(
  SEED_COMMUNITIES.filter((c) => c.cityPos).map((c) => [c.id, c.cityPos])
);

// --- Mappers: App (camelCase) <-> Supabase (snake_case) ---

function toProfileRow(u: UserProfile) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone ?? null,
    avatar_url: u.avatarUrl ?? null,
    auth_provider: u.authProvider ?? "email",
    role: u.role,
    district: u.district ?? "Pekanbaru Kota",
    created_at: u.createdAt,
  };
}

function fromProfileRow(r: Record<string, unknown>): UserProfile {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: r.phone ? String(r.phone) : undefined,
    avatarUrl: r.avatar_url ? String(r.avatar_url) : undefined,
    authProvider: r.auth_provider === "google" ? "google" : "email",
    role: String(r.role) as UserProfile["role"],
    district: r.district ? String(r.district) : undefined,
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

function toCategoryRow(c: Category) {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    icon_name: c.iconName,
    accent_hex: c.accentHex,
    tint_hex: c.tintHex,
  };
}

function fromCategoryRow(r: Record<string, unknown>): Category {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    description: String(r.description),
    iconName: String(r.icon_name || "Users"),
    accentHex: String(r.accent_hex || "#0B63F6"),
    tintHex: String(r.tint_hex || "#EFF6FF"),
  };
}

function toCommunityRow(c: Community) {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    tagline: c.tagline,
    description: c.description,
    vision: c.vision,
    missions: c.missions ?? [],
    category_id: c.categoryId,
    category_slug: c.categorySlug,
    category_name: c.categoryName,
    tags: c.tags ?? [],
    district: c.district,
    address: c.address,
    lat: c.lat,
    lng: c.lng,
    founded_date: c.foundedDate,
    founded_year: c.foundedYear,
    member_count: c.memberCount,
    is_active: c.isActive,
    status: c.status,
    review_note: c.reviewNote ?? null,
    cover_url: c.coverUrl,
    gallery_urls: c.galleryUrls ?? [],
    contact_phone: c.contactPhone,
    contact_email: c.contactEmail,
    socials: c.socials ?? {},
    verification_docs: c.verificationDocs ?? {},
    organizer_id: c.organizerId,
    organizer_name: c.organizerName,
    schedule_summary: c.scheduleSummary,
    created_at: c.createdAt,
  };
}

function fromCommunityRow(r: Record<string, unknown>): Community {
  const id = String(r.id);
  const rawDocs = (r.verification_docs as Community["verificationDocs"]) || undefined;
  const hasAnyDoc = Boolean(rawDocs && (rawDocs.pitchDeck || rawDocs.mou || rawDocs.proposal));
  return {
    id,
    slug: String(r.slug),
    name: String(r.name),
    tagline: String(r.tagline || ""),
    description: String(r.description || ""),
    vision: String(r.vision || ""),
    missions: Array.isArray(r.missions) ? (r.missions as string[]) : [],
    categoryId: String(r.category_id || "cat-pendidikan"),
    categorySlug: String(r.category_slug || "pendidikan"),
    categoryName: String(r.category_name || "Pendidikan"),
    tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
    district: String(r.district || "Pekanbaru Kota"),
    address: String(r.address || ""),
    lat: Number(r.lat ?? 0.5071),
    lng: Number(r.lng ?? 101.4478),
    cityPos: SEED_CITY_POS.get(id),
    foundedDate: String(r.founded_date || "2026-01-01"),
    foundedYear: Number(r.founded_year ?? 2026),
    memberCount: Number(r.member_count ?? 1),
    isActive: Boolean(r.is_active ?? true),
    status: String(r.status || "pending") as Community["status"],
    reviewNote: r.review_note ? String(r.review_note) : undefined,
    coverUrl: String(r.cover_url || ""),
    galleryUrls: Array.isArray(r.gallery_urls) ? (r.gallery_urls as string[]) : [],
    contactPhone: String(r.contact_phone || ""),
    contactEmail: String(r.contact_email || ""),
    socials: (r.socials as Community["socials"]) || {},
    verificationDocs: hasAnyDoc ? rawDocs : undefined,
    organizerId: String(r.organizer_id || ""),
    organizerName: String(r.organizer_name || ""),
    scheduleSummary: String(r.schedule_summary || ""),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

function toEventRow(e: CommunityEvent) {
  return {
    id: e.id,
    slug: e.slug,
    community_id: e.communityId,
    community_slug: e.communitySlug,
    community_name: e.communityName,
    title: e.title,
    description: e.description,
    event_type: e.eventType,
    date: e.date,
    time_range: e.timeRange,
    district: e.district,
    venue: e.venue,
    lat: typeof e.lat === "number" ? e.lat : null,
    lng: typeof e.lng === "number" ? e.lng : null,
    mode: e.mode,
    online_platform: e.onlinePlatform ?? null,
    online_url: e.onlineUrl ?? null,
    capacity: e.capacity,
    registered_count: e.registeredCount,
    price: e.price ?? 0,
    status: e.status,
    cover_url: e.coverUrl,
    registration_info: e.registrationInfo,
    created_at: e.createdAt,
  };
}

function fromEventRow(r: Record<string, unknown>): CommunityEvent {
  return {
    id: String(r.id),
    slug: String(r.slug),
    communityId: String(r.community_id),
    communitySlug: String(r.community_slug),
    communityName: String(r.community_name),
    title: String(r.title),
    description: String(r.description || ""),
    eventType: String(r.event_type || "Workshop") as CommunityEvent["eventType"],
    date: String(r.date),
    timeRange: String(r.time_range || ""),
    district: String(r.district || "Pekanbaru Kota"),
    venue: String(r.venue || ""),
    lat: typeof r.lat === "number" ? r.lat : undefined,
    lng: typeof r.lng === "number" ? r.lng : undefined,
    mode: String(r.mode || "Luring") as CommunityEvent["mode"],
    onlinePlatform: r.online_platform ? String(r.online_platform) : undefined,
    onlineUrl: r.online_url ? String(r.online_url) : undefined,
    capacity: Number(r.capacity ?? 100),
    registeredCount: Number(r.registered_count ?? 0),
    price: Number(r.price ?? 0),
    status: String(r.status || "available") as CommunityEvent["status"],
    coverUrl: String(r.cover_url || ""),
    registrationInfo: String(r.registration_info || ""),
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

function toEventRegRow(er: EventRegistration) {
  return {
    id: er.id,
    event_id: er.eventId,
    event_slug: er.eventSlug,
    event_title: er.eventTitle,
    community_id: er.communityId,
    community_slug: er.communitySlug,
    community_name: er.communityName,
    user_id: er.userId || er.id,
    participant_name: er.participantName,
    contact: er.contact,
    notes: er.notes ?? null,
    consent_accepted: er.consentAccepted,
    status: er.status,
    payment_status: er.paymentStatus ?? "free",
    payment_method: er.paymentMethod ?? "free",
    paid_amount: er.paidAmount ?? 0,
    invoice_code: er.invoiceCode ?? null,
    organizer_note: er.organizerNote ?? null,
    created_at: er.createdAt,
    updated_at: er.updatedAt,
  };
}

function fromEventRegRow(r: Record<string, unknown>): EventRegistration {
  return {
    id: String(r.id),
    eventId: String(r.event_id),
    eventSlug: String(r.event_slug),
    eventTitle: String(r.event_title),
    communityId: String(r.community_id),
    communitySlug: String(r.community_slug),
    communityName: String(r.community_name),
    userId: r.user_id ? String(r.user_id) : undefined,
    participantName: String(r.participant_name),
    contact: String(r.contact),
    notes: r.notes ? String(r.notes) : undefined,
    consentAccepted: Boolean(r.consent_accepted ?? true),
    status: String(r.status || "confirmed") as EventRegistration["status"],
    paymentStatus: (r.payment_status === "paid" ? "paid" : "free") as EventRegistration["paymentStatus"],
    paymentMethod: String(r.payment_method || "free") as EventRegistration["paymentMethod"],
    paidAmount: Number(r.paid_amount ?? 0),
    invoiceCode: r.invoice_code ? String(r.invoice_code) : undefined,
    organizerNote: r.organizer_note ? String(r.organizer_note) : undefined,
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

function toReportRow(rep: ContentReport) {
  return {
    id: rep.id,
    target_type: rep.targetType,
    target_id: rep.targetId,
    target_name: rep.targetName,
    reporter_name: rep.reporterName,
    reporter_contact: rep.reporterContact,
    reason: rep.reason,
    details: rep.details,
    status: rep.status,
    created_at: rep.createdAt,
  };
}

function fromReportRow(r: Record<string, unknown>): ContentReport {
  return {
    id: String(r.id),
    targetType: (r.target_type === "event" ? "event" : "community") as ContentReport["targetType"],
    targetId: String(r.target_id),
    targetName: String(r.target_name),
    reporterName: String(r.reporter_name),
    reporterContact: String(r.reporter_contact),
    reason: String(r.reason),
    details: String(r.details || ""),
    status: String(r.status || "open") as ContentReport["status"],
    createdAt: String(r.created_at || new Date().toISOString()),
  };
}

function toLogRow(log: RealtimeActivity) {
  return {
    id: log.id,
    kind: log.kind,
    message: log.message,
    actor_role: log.actorRole,
    timestamp: log.timestamp,
  };
}

function fromLogRow(r: Record<string, unknown>): RealtimeActivity {
  return {
    id: String(r.id),
    kind: String(r.kind) as RealtimeActivity["kind"],
    message: String(r.message),
    actorRole: String(r.actor_role),
    timestamp: String(r.timestamp || new Date().toISOString()),
  };
}

// --- Non-blocking Write Helpers ---
// Catatan: PostgREST builder di @supabase/supabase-js bersifat lazy (baru mengeksekusi fetch saat .then() dipanggil).

function executeSupabaseMutation(
  label: string,
  query: PromiseLike<{ error: { message: string } | null }>
) {
  void Promise.resolve(query).then(({ error }) => {
    if (error) {
      console.error(`[BlocoreX Supabase] ${label} gagal:`, error.message);
    }
  });
}

export function pushProfileToSupabase(u: UserProfile) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation(
    "upsert profiles",
    sb.from("profiles").upsert(toProfileRow(u), { onConflict: "email" })
  );
}

export function pushCategoryToSupabase(c: Category) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation(
    "upsert categories",
    sb.from("categories").upsert(toCategoryRow(c), { onConflict: "id" })
  );
}

export function removeCategoryFromSupabase(id: string) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation("delete categories", sb.from("categories").delete().eq("id", id));
}

export function pushCommunityToSupabase(c: Community) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation(
    "upsert communities",
    sb.from("communities").upsert(toCommunityRow(c), { onConflict: "id" })
  );
}

export function pushEventToSupabase(e: CommunityEvent) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation(
    "upsert events",
    sb.from("events").upsert(toEventRow(e), { onConflict: "id" })
  );
}

export function removeEventFromSupabase(id: string) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation("delete events", sb.from("events").delete().eq("id", id));
}

export function pushEventRegistrationToSupabase(er: EventRegistration) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation(
    "upsert event_registrations",
    sb.from("event_registrations").upsert(toEventRegRow(er), { onConflict: "id" })
  );
}

export function pushReportToSupabase(rep: ContentReport) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation(
    "upsert reports",
    sb.from("reports").upsert(toReportRow(rep), { onConflict: "id" })
  );
}

export function pushRealtimeLogToSupabase(log: RealtimeActivity) {
  const sb = getSupabaseBrowserClient();
  if (!sb) return;
  executeSupabaseMutation(
    "upsert realtime_logs",
    sb.from("realtime_logs").upsert(toLogRow(log), { onConflict: "id" })
  );
}

// --- Full Initial Fetch + Auto-Seed if Empty ---

export interface SupabaseSnapshot {
  categories?: Category[];
  communities?: Community[];
  events?: CommunityEvent[];
  eventRegistrations?: EventRegistration[];
  reports?: ContentReport[];
  registeredUsers?: UserProfile[];
  realtimeLogs?: RealtimeActivity[];
}

export async function fetchAndEnsureSupabaseData(): Promise<SupabaseSnapshot | null> {
  const sb = getSupabaseBrowserClient();
  if (!sb) return null;

  try {
    const [catRes, commRes, evRes, regRes, repRes, profRes, logRes] = await Promise.all([
      sb.from("categories").select("*"),
      sb.from("communities").select("*").order("created_at", { ascending: false }),
      sb.from("events").select("*").order("created_at", { ascending: false }),
      sb.from("event_registrations").select("*").order("created_at", { ascending: false }),
      sb.from("reports").select("*").order("created_at", { ascending: false }),
      sb.from("profiles").select("*"),
      sb.from("realtime_logs").select("*").order("timestamp", { ascending: false }).limit(30),
    ]);

    if (catRes.error || commRes.error || evRes.error) {
      return null;
    }

    // Jika tabel Supabase masih kosong pada kunjungan pertama, seed otomatis dari data awal BlocoreX
    if ((catRes.data?.length ?? 0) === 0) {
      await sb.from("categories").upsert(SEED_CATEGORIES.map(toCategoryRow), { onConflict: "id" });
    }
    if ((commRes.data?.length ?? 0) === 0) {
      await sb
        .from("communities")
        .upsert(SEED_COMMUNITIES.map(toCommunityRow), { onConflict: "id" });
    }
    if ((evRes.data?.length ?? 0) === 0) {
      await sb.from("events").upsert(SEED_EVENTS.map(toEventRow), { onConflict: "id" });
    }
    if ((regRes.data?.length ?? 0) === 0) {
      await sb
        .from("event_registrations")
        .upsert(SEED_EVENT_REGISTRATIONS.map(toEventRegRow), { onConflict: "id" });
    }
    if ((repRes.data?.length ?? 0) === 0) {
      await sb.from("reports").upsert(SEED_REPORTS.map(toReportRow), { onConflict: "id" });
    }

    const categories =
      catRes.data && catRes.data.length > 0 ? catRes.data.map(fromCategoryRow) : SEED_CATEGORIES;
    const communities =
      commRes.data && commRes.data.length > 0
        ? commRes.data.map(fromCommunityRow)
        : SEED_COMMUNITIES;
    const events =
      evRes.data && evRes.data.length > 0 ? evRes.data.map(fromEventRow) : SEED_EVENTS;
    const eventRegistrations =
      regRes.data && regRes.data.length > 0
        ? regRes.data.map(fromEventRegRow)
        : SEED_EVENT_REGISTRATIONS;
    const reports =
      repRes.data && repRes.data.length > 0 ? repRes.data.map(fromReportRow) : SEED_REPORTS;
    const registeredUsers =
      profRes.data && profRes.data.length > 0 ? profRes.data.map(fromProfileRow) : undefined;
    const realtimeLogs =
      logRes.data && logRes.data.length > 0 ? logRes.data.map(fromLogRow) : undefined;

    return {
      categories,
      communities,
      events,
      eventRegistrations,
      reports,
      registeredUsers,
      realtimeLogs,
    };
  } catch {
    return null;
  }
}
