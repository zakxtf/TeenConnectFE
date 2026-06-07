/** API DTOs aligned with OpenAPI + live .NET backend */

export type JobAccent = "coral" | "mint" | "sky" | "amber";

export type ApiJob = {
  id: number | string;
  title: string;
  company: string;
  location: string;
  pay: string;
  schedule: string;
  minAge: number;
  category: string;
  tags: string[];
  postedAt?: string;
  posted?: string;
  remote: boolean;
  hoursPerWeek: number;
  description: string;
  responsibilities: string[];
  requirements: string[];
  perks: string[];
  accent?: JobAccent;
};

export type ApiApplication = {
  id: number | string;
  jobId: number | string;
  jobTitle?: string;
  company?: string;
  status: "submitted" | "accepted" | "rejected";
  submittedAt: string;
};

export type ApiVerificationState = {
  status: "pending_review" | "approved" | "rejected";
  role: "employee" | "employer";
  tier?: "minor-restricted" | "minor-standard" | "young-adult";
  age?: number | null;
  country: string;
  verifiedAt?: string | null;
  guardianEmail?: string | null;
};

export type ApiProfile = {
  id: string;
  email: string;
  fullName: string;
  role: "employee" | "employer";
  city?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
};

export type ApiConversation = {
  id: number | string;
  otherPartyName: string;
  otherPartyRole?: string;
  lastMessage: string;
  unreadCount: number;
  updatedAt: string;
};

export type ApiMessage = {
  id: number | string;
  senderId?: string;
  body: string;
  createdAt: string;
  fromMe: boolean;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

export type ApiSuccessEnvelope<T> = {
  success: boolean;
  data: T;
};

export type ApiErrorBody = {
  success: false;
  errorCode?: string;
  message?: string;
  details?: Record<string, unknown>;
};

export type JobsQueryParams = {
  q?: string;
  category?: string;
  remote?: boolean;
  minAge?: number;
  hoursPerWeek?: "under10" | "10to20" | "20plus";
  postedWithin?: "24h" | "7d";
  page?: number;
  pageSize?: number;
  sort?: "newest" | "pay_high" | "min_age";
};

export type ApplicationsQueryParams = {
  status?: "submitted" | "accepted" | "rejected";
  page?: number;
  pageSize?: number;
};

export type SubmitApplicationRequest = {
  jobId: number | string;
  availabilityText: string;
  note?: string;
  acceptedCommunityGuidelines: boolean;
};

export type SubmitVerificationRequest = {
  role: "employee" | "employer";
  fullName: string;
  country: string;
  idType: string;
  idNumber: string;
  dob?: string;
  guardianName?: string;
  guardianEmail?: string;
  guardianPhone?: string;
  guardianRelationship?: "parent" | "legal_guardian";
  guardianConsent?: boolean;
  selfieImageUrl?: string;
  idDocumentImageUrl?: string;
  companyName?: string;
  companyRole?: string;
  workEmail?: string;
  businessRegNumber?: string;
};

export type ProfileUpdateRequest = {
  fullName?: string;
  city?: string;
  bio?: string;
};

export type CreateSupportTicketRequest = {
  topic: string;
  email: string;
  message: string;
};

export type ReportMessageRequest = {
  reason: "off_platform_contact" | "scam" | "harassment" | "unsafe_behavior";
};
