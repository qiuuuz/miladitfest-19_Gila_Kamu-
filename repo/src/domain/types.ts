export type UserRole =
  | "visitor"
  | "member"
  | "community_admin"
  | "organizer"
  | "moderator"
  | "admin"
  | "developer";

export function isCommunityAdminRole(role?: UserRole | null): boolean {
  return role === "community_admin" || role === "organizer";
}

export function isPlatformStaffRole(role?: UserRole | null): boolean {
  return role === "admin" || role === "moderator" || role === "developer";
}

export function getRoleLabel(role?: UserRole | null): string {
  switch (role) {
    case "community_admin":
    case "organizer":
      return "Admin Komunitas";
    case "moderator":
      return "Moderator Platform";
    case "admin":
      return "Admin Platform";
    case "developer":
      return "Developer Web";
    case "member":
      return "Anggota / Pencari Komunitas";
    default:
      return "Pengunjung";
  }
}

export type CommunityStatus = "approved" | "pending" | "revision" | "suspended";

export type EventStatus = "available" | "upcoming" | "ended";

export type EventType =
  | "Seminar"
  | "Workshop"
  | "Aksi Sosial"
  | "Kompetisi"
  | "Acara Budaya"
  | "Lainnya";

export type JoinRequestStatus = "pending" | "accepted" | "rejected";

export type EventRegistrationStatus = "pending" | "confirmed" | "cancelled";

export type ReportStatus = "open" | "resolved" | "dismissed";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  authProvider?: "email" | "google";
  role: UserRole;
  district?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  accentHex: string;
  tintHex: string;
  communityCount?: number;
}

export interface CommunitySocials {
  instagram?: string;
  youtube?: string;
  website?: string;
  whatsapp?: string;
}

export interface CommunityDocument {
  fileName: string;
  fileSizeKb?: number;
  url?: string;
  uploadedAt: string;
}

export interface CommunityVerificationDocs {
  pitchDeck?: CommunityDocument;
  mou?: CommunityDocument;
  proposal?: CommunityDocument;
}

export interface Community {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  vision: string;
  missions: string[];
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  tags: string[];
  district: string;
  address: string;
  lat: number;
  lng: number;
  cityPos?: [number, number, number];
  foundedDate: string;
  foundedYear: number;
  memberCount: number;
  isActive: boolean;
  status: CommunityStatus;
  reviewNote?: string;
  coverUrl: string;
  galleryUrls: string[];
  contactPhone: string;
  contactEmail: string;
  socials: CommunitySocials;
  organizerId: string;
  organizerName: string;
  scheduleSummary: string;
  verificationDocs?: CommunityVerificationDocs;
  createdAt: string;
}

export type PaymentMethod = "free" | "qris" | "va_bca" | "va_bri" | "va_bsi";
export type PaymentStatus = "free" | "paid";

export interface CommunityEvent {
  id: string;
  slug: string;
  communityId: string;
  communitySlug: string;
  communityName: string;
  title: string;
  description: string;
  eventType: EventType;
  date: string;
  timeRange: string;
  district: string;
  venue: string;
  lat?: number;
  lng?: number;
  mode: "Luring" | "Daring" | "Hibrida";
  onlinePlatform?: string;
  onlineUrl?: string;
  capacity: number;
  registeredCount: number;
  price?: number;
  status: EventStatus;
  coverUrl: string;
  registrationInfo: string;
  createdAt: string;
}

export interface JoinRequest {
  id: string;
  communityId: string;
  communitySlug: string;
  communityName: string;
  userId?: string;
  applicantName: string;
  contact: string;
  reason: string;
  consentAccepted: boolean;
  status: JoinRequestStatus;
  organizerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  communityId: string;
  communitySlug: string;
  communityName: string;
  userId?: string;
  participantName: string;
  contact: string;
  notes?: string;
  consentAccepted: boolean;
  status: EventRegistrationStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paidAmount?: number;
  invoiceCode?: string;
  organizerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentReport {
  id: string;
  targetType: "community" | "event";
  targetId: string;
  targetName: string;
  reporterName: string;
  reporterContact: string;
  reason: string;
  details: string;
  status: ReportStatus;
  createdAt: string;
}

export interface RealtimeActivity {
  id: string;
  kind:
    | "event_saved"
    | "event_deleted"
    | "community_submitted"
    | "community_moderated"
    | "join_submitted"
    | "join_updated"
    | "event_registered"
    | "event_registration_updated"
    | "report_submitted";
  message: string;
  actorRole: string;
  timestamp: string;
}
