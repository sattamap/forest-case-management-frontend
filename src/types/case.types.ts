
import type { UserRole } from "./auth.types";
import type { PORDraftData } from "./por.types";

// --------------------------------------------------
// Case workflow statuses
// --------------------------------------------------

export const CASE_STATUSES = {
  DRAFT: "draft",
  SUBMITTED: "submitted",
  UNDER_REVIEW: "under_review",
  RETURNED: "returned",
  APPROVED: "approved",
  CLOSED: "closed",
} as const;

export type CaseStatus =
  (typeof CASE_STATUSES)[keyof typeof CASE_STATUSES];

// --------------------------------------------------
// Review levels
// --------------------------------------------------

export const REVIEW_LEVELS = {
  MODERATOR: "moderator",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
} as const;

export type ReviewLevel =
  (typeof REVIEW_LEVELS)[keyof typeof REVIEW_LEVELS];

// --------------------------------------------------
// Administrative review statuses
// --------------------------------------------------

export const ADMINISTRATIVE_REVIEW_STATUSES = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  RETURNED: "returned",
  COMPLETED: "completed",
} as const;

export type AdministrativeReviewStatus =
  (typeof ADMINISTRATIVE_REVIEW_STATUSES)[keyof typeof ADMINISTRATIVE_REVIEW_STATUSES];

// --------------------------------------------------
// Official approval statuses
// --------------------------------------------------

export const OFFICIAL_APPROVAL_STATUSES = {
  NOT_FORWARDED: "not_forwarded",
  FORWARDED: "forwarded",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export type OfficialApprovalStatus =
  (typeof OFFICIAL_APPROVAL_STATUSES)[keyof typeof OFFICIAL_APPROVAL_STATUSES];

// --------------------------------------------------
// User references populated by MongoDB
// --------------------------------------------------

export interface CaseUserReference {
  _id: string;
  name: string;
  email?: string;
  role: UserRole;
}

export type CaseUserAssignment =
  | CaseUserReference
  | string
  | null;

// --------------------------------------------------
// Case review history
// --------------------------------------------------

export interface CaseReviewHistory {
  reviewedBy: CaseUserAssignment;
  action: "review_started" | "returned";
  comments: string;
  reviewedAt: string;
}

// --------------------------------------------------
// Unified case activity history
// --------------------------------------------------

export type CaseHistoryAction =
  | "created"
  | "updated"
  | "submitted"
  | "review_started"
  | "returned"
  | "resubmitted"
  | "forwarded"
  | "administrative_review_completed"
  | "officially_forwarded"
  | "reopened";

export interface CaseHistory {
  performedBy: CaseUserAssignment;
  action: CaseHistoryAction;
  comments: string;
  performedAt: string;
}

// --------------------------------------------------
// Case reopening history
// --------------------------------------------------

export interface CaseReopenHistory {
  reopenedBy: CaseUserAssignment;
  reason: string;
  reopenedAt: string;
}

// --------------------------------------------------
// Main case interface
// --------------------------------------------------

export interface Case {
  _id: string;

  createdBy: CaseUserAssignment;
  assignedTo: CaseUserAssignment;

  formData: PORDraftData;
  formVersion: number;

  status: CaseStatus;
  submittedAt: string | null;

  reviewLevel: ReviewLevel | null;

  administrativeReviewStatus: AdministrativeReviewStatus;

  officialApprovalStatus: OfficialApprovalStatus;

  reviewHistory: CaseReviewHistory[];

  history: CaseHistory[];

  reopenHistory: CaseReopenHistory[];

  createdAt: string;
  updatedAt: string;
}

// --------------------------------------------------
// API response types
// --------------------------------------------------

export interface CaseResponse {
  success: boolean;
  message?: string;
  data: {
    case: Case;
  };
}

export interface CaseListResponse {
  success: boolean;
  message?: string;
  data: Case[];
}

// --------------------------------------------------
// Case list filters
// --------------------------------------------------

export interface CaseListFilters {
  page?: number;
  limit?: number;
  status?: CaseStatus;
  reviewLevel?: ReviewLevel;
  administrativeReviewStatus?: AdministrativeReviewStatus;
  officialApprovalStatus?: OfficialApprovalStatus;
}

// --------------------------------------------------
// Create and update inputs
// --------------------------------------------------

export interface CreateCaseInput {
  formData: Partial<PORFormData>;
}

export interface UpdateCaseDraftInput {
  formData: Partial<PORFormData>;
}

// --------------------------------------------------
// Workflow action inputs
// --------------------------------------------------

export interface CaseCommentInput {
  comments: string;
}

export interface ReopenCaseInput {
  reason: string;
}

export interface ForwardOfficialApprovalInput {
  comments: string;
  destination: string;
}
