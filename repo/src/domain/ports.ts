import type {
  Category,
  Community,
  CommunityEvent,
  CommunityStatus,
  ContentReport,
  JoinRequest,
  JoinRequestStatus,
  ReportStatus,
} from "./types";

export interface CommunityRepository {
  listApprovedCommunities(): Promise<Community[]>;
  listAllCommunities(): Promise<Community[]>;
  getCommunityBySlug(slug: string): Promise<Community | null>;
  upsertCommunity(community: Community): Promise<Community>;
  updateCommunityStatus(id: string, status: CommunityStatus, reviewNote?: string): Promise<void>;
}

export interface EventRepository {
  listEvents(): Promise<CommunityEvent[]>;
  getEventById(idOrSlug: string): Promise<CommunityEvent | null>;
  upsertEvent(event: CommunityEvent): Promise<CommunityEvent>;
  deleteEvent(id: string): Promise<void>;
}

export interface JoinRequestRepository {
  listJoinRequests(communityId?: string): Promise<JoinRequest[]>;
  createJoinRequest(
    input: Omit<JoinRequest, "id" | "status" | "createdAt" | "updatedAt">
  ): Promise<JoinRequest>;
  updateJoinRequestStatus(
    id: string,
    status: JoinRequestStatus,
    organizerNote?: string
  ): Promise<void>;
}

export interface AdminModerationRepository {
  listCategories(): Promise<Category[]>;
  upsertCategory(category: Category): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  listReports(): Promise<ContentReport[]>;
  createReport(
    report: Omit<ContentReport, "id" | "status" | "createdAt">
  ): Promise<ContentReport>;
  updateReportStatus(id: string, status: ReportStatus): Promise<void>;
}
