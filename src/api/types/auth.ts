export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: "employee" | "employer";
  emailVerified: boolean;
  city?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
};

export type RefreshResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};

export type RegisterRequest = {
  email: string;
  password: string;
  fullName: string;
  role: "employee" | "employer";
  acceptedTerms: boolean;
  dob?: string;
  country?: string;
  idType?: string;
  idNumber?: string;
  selfieImageUrl?: string;
  idDocumentImageUrl?: string;
  guardianName?: string;
  guardianEmail?: string;
  guardianPhone?: string;
  guardianRelationship?: "parent" | "legal_guardian";
  guardianConsent?: boolean;
  companyName?: string;
  companyRole?: string;
  workEmail?: string;
  businessRegNumber?: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};
