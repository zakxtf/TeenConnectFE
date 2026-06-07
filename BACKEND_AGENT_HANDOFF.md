# Backend Agent Handoff — TeenConnect API

> **Purpose:** Give this file to a Cursor agent working on the **backend** so it can complete the TeenConnect API and make the already-migrated frontend work end-to-end.
>
> **Frontend repo:** `next-gen-jobs-co-main` (TanStack Start / React) — **already integrated** against this API contract.
>
> **Your job:** Fix the live API, implement missing capabilities, seed data, and validate JWT auth so every frontend flow works without frontend changes.

---

## 1. Mission

The frontend no longer uses local mocks or `localStorage` for business data. It calls:

```
https://teenconnect-api-production.up.railway.app
```

(configured via `VITE_API_URL` in `.env`)

**Success =** A logged-in user can: browse jobs → verify identity → apply → see applications on dashboard → message employers → update profile → submit support tickets.

---

## 2. Current Backend State (as of handoff)

| Observation | Detail |
|-------------|--------|
| **Swagger** | https://teenconnect-api-production.up.railway.app/swagger/index.html |
| **Health** | `GET /health` → 200 but empty/minimal body |
| **Jobs** | `GET /api/Jobs` → **200 with empty body** (`Content-Length: 0`) |
| **Job detail** | `GET /api/Jobs/1` → **404** |
| **Stack** | .NET (paths like `/api/Jobs`, PascalCase query params in Swagger) |
| **OpenAPI reference** | User-provided contract at `openapi.yaml` (may differ from live Swagger) |

### Critical blocker

**The API returns empty JSON bodies.** The frontend handles empty responses gracefully (shows empty states) but the product is unusable until endpoints return real data in the contract below.

---

## 3. Auth — How the Frontend Authenticates

The frontend uses **Supabase Auth** (not your API) for login/signup/OAuth.

On every protected API call it sends:

```
Authorization: Bearer <supabase_session.access_token>
```

Implementation:
- `src/components/ApiAuthProvider.tsx` — injects token
- `src/hooks/use-auth.ts` — Supabase session
- `src/integrations/supabase/client.ts` — Supabase client

### Backend MUST do one of:

**Option A (recommended):** Validate Supabase JWTs directly
- Issuer: `https://ilntvwxrsedfhttihkuf.supabase.co/auth/v1`
- Use Supabase JWT secret / JWKS to validate `access_token`
- Map `sub` (user UUID) to internal user record

**Option B:** Add token exchange endpoint
```http
POST /api/auth/session
Authorization: Bearer <supabase_access_token>

→ 200
{
  "success": true,
  "data": {
    "accessToken": "<your-api-jwt>",
    "expiresAt": "2026-06-08T00:00:00Z"
  }
}
```
If you choose B, tell the frontend team — today it sends Supabase tokens directly.

### Auth error contract

```json
{
  "success": false,
  "errorCode": "UNAUTHORIZED",
  "message": "Missing or invalid auth"
}
```
HTTP **401** for missing/invalid token. **403** when authenticated but not verified (e.g. applying without approved verification).

---

## 4. Response Envelope (REQUIRED)

All success responses:

```json
{
  "success": true,
  "data": { }
}
```

All error responses:

```json
{
  "success": false,
  "errorCode": "VALIDATION_ERROR",
  "message": "Human-readable message",
  "details": { }
}
```

| HTTP | errorCode | When |
|------|-----------|------|
| 400 | `VALIDATION_ERROR` | Invalid input |
| 401 | `UNAUTHORIZED` | No/invalid JWT |
| 403 | `FORBIDDEN` | Not verified / not allowed |
| 404 | `NOT_FOUND` | Resource missing |
| 409 | `CONFLICT` | Duplicate application |
| 429 | `RATE_LIMITED` | Rate limit (support tickets) |

The frontend client (`src/api/client.ts`) unwraps `{ success, data }` automatically. **Do not return raw DTOs without the envelope** unless you coordinate a frontend change.

---

## 5. Endpoint Contract — What the Frontend Calls

Base path prefix: **`/api`**

### 5.1 Jobs (public)

#### `GET /api/Jobs`

**Auth:** None

**Query params** (frontend sends **PascalCase**):

| Param | Type | Notes |
|-------|------|-------|
| `Q` | string | Text search |
| `Category` | string | e.g. `Hospitality`, `Tutoring` |
| `Remote` | boolean | |
| `MinAge` | int | 14–19 |
| `HoursPerWeek` | string | `under10`, `10to20`, `20plus` |
| `PostedWithin` | string | `24h`, `7d` |
| `Page` | int | default 1 |
| `PageSize` | int | default 20, max 100 |
| `Sort` | string | `newest`, `pay_high`, `min_age` |

**Response `data`:**

```json
{
  "items": [ { /* Job */ } ],
  "page": 1,
  "pageSize": 20,
  "total": 6
}
```

**Job object (all fields required unless noted):**

```ts
type Job = {
  id: number;                    // frontend converts to string
  title: string;
  company: string;
  location: string;
  pay: string;                   // display string e.g. "$14/hr + tips"
  schedule: string;
  minAge: number;
  category: string;
  tags: string[];
  postedAt: string;              // ISO date-time (frontend formats relative)
  remote: boolean;
  hoursPerWeek: number;
  description: string;
  responsibilities: string[];
  requirements: string[];
  perks: string[];
  accent?: "coral" | "mint" | "sky" | "amber";
};
```

#### `GET /api/Jobs/{id}`

**Auth:** None  
**Response `data`:** single `Job`  
**404** if not found

---

### 5.2 Applications (protected)

#### `POST /api/Applications`

**Auth:** Bearer required

**Request body:**

```json
{
  "jobId": 1,
  "availabilityText": "Saturdays from Nov 2",
  "note": "Optional intro, max 400 chars",
  "acceptedCommunityGuidelines": true
}
```

**Response `data` (201):**

```json
{
  "applicationId": "app_456",
  "jobId": 1,
  "status": "submitted",
  "submittedAt": "2026-06-07T12:00:00Z"
}
```

**Errors:**
- **403** — user not verified (`errorCode: FORBIDDEN`)
- **409** — already applied (`errorCode: CONFLICT`)

**Business rules frontend expects:**
- User must have `verification.status === "approved"` before apply succeeds
- Reject if user age < job `minAge`
- Reject if hours would exceed regional limits (optional but UI mentions this)

#### `GET /api/Applications/me`

**Auth:** Bearer required

**Query:** `status` (optional: `submitted`|`accepted`|`rejected`), `page`, `pageSize`

**Response `data`:**

```json
{
  "items": [
    {
      "id": 1,
      "jobId": 1,
      "jobTitle": "Weekend barista assistant",
      "company": "Bloom Café",
      "status": "submitted",
      "submittedAt": "2026-06-07T12:00:00Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

Frontend uses this list to show **Applied** state on job cards (`jobId` match).

---

### 5.3 Verification (protected)

#### `POST /api/Verification/requests`

**Auth:** Bearer required

**Request body:**

```ts
type SubmitVerificationRequest = {
  role: "employee" | "employer";
  fullName: string;              // min 2 chars
  country: string;               // ISO code e.g. "US"
  idType: string;                // e.g. "national_id", "student_id"
  idNumber: string;              // pattern: ^[A-Z0-9]{6,14}$
  dob?: string;                  // ISO date — required for employees
  guardianName?: string;
  guardianEmail?: string;
  guardianPhone?: string;
  guardianRelationship?: "parent" | "legal_guardian";
  guardianConsent?: boolean;
  selfieImageUrl?: string;       // see §7 Upload gap
  idDocumentImageUrl?: string;
};
```

**Response `data` (201):**

```json
{
  "requestId": "req_123",
  "status": "pending_review",
  "submittedAt": "2026-06-07T12:00:00Z"
}
```

**Employee rules:**
- Age 14–19 (computed from `dob`)
- If age < 16: `guardianName`, `guardianEmail`, `guardianConsent: true` required

**Employer gap:** Frontend UI also collects `companyName`, `companyRole`, `workEmail`, `businessRegNumber` but **API has no fields for these yet**. Add them to request DTO (see §6).

#### `GET /api/Verification/me`

**Auth:** Bearer required

**Response `data`:**

```ts
type VerificationState = {
  status: "pending_review" | "approved" | "rejected";
  role: "employee" | "employer";
  tier?: "minor-restricted" | "minor-standard" | "young-adult";
  age?: number | null;
  country: string;
  verifiedAt?: string | null;
  guardianEmail?: string | null;
};
```

**Tier mapping (employee):**
- age 14–15 → `minor-restricted`
- age 16–17 → `minor-standard`
- age 18–19 → `young-adult`

Frontend gates **Apply** on `status === "approved"` (`isVerified` in UI).

Return **404** or `{ status: ... }` with no record if user never submitted — frontend handles both.

---

### 5.4 Profile (protected)

#### `GET /api/me/profile`

**Auth:** Bearer required

**Response `data`:**

```ts
type Profile = {
  id: string;           // user id
  email: string;
  fullName: string;
  role: "employee" | "employer";
  city?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
};
```

Create profile on first login if missing (from Supabase user metadata).

#### `PUT /api/me/profile`

**Auth:** Bearer required

**Request body** (all optional):

```json
{
  "fullName": "Alex Rivera",
  "city": "Portland, OR",
  "bio": "Short bio max 500 chars"
}
```

**Response `data`:** updated `Profile`

---

### 5.5 Messages (protected)

Frontend polls conversations every **30s** and active thread every **15s**.

#### `GET /api/Messages`

**Auth:** Bearer required

**Query:** `page`, `pageSize`

**Response `data`:**

```json
{
  "items": [
    {
      "id": 1,
      "otherPartyName": "Bloom Café",
      "otherPartyRole": "Hiring manager",
      "lastMessage": "Thanks for applying!",
      "unreadCount": 2,
      "updatedAt": "2026-06-07T12:00:00Z"
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

#### `GET /api/Messages/{conversationId}`

**Auth:** Bearer required

**Response `data`:**

```json
{
  "conversationId": 1,
  "otherPartyName": "Bloom Café",
  "messages": [
    {
      "id": 1,
      "senderId": "user-uuid",
      "body": "Hello",
      "createdAt": "2026-06-07T12:00:00Z",
      "fromMe": false
    }
  ]
}
```

`fromMe` = message was sent by the authenticated user.

#### `POST /api/Messages/{conversationId}/messages`

**Auth:** Bearer required

**Request:**

```json
{ "body": "Yes, that works for me." }
```

Max 1000 chars.

**Response `data` (201):**

```json
{
  "messageId": 2,
  "body": "Yes, that works for me.",
  "createdAt": "2026-06-07T12:05:00Z"
}
```

**Suggested flow:** When application is accepted, auto-create conversation between teen and employer.

---

### 5.6 Reports (protected)

#### `POST /api/reports/messages/{messageId}`

**Auth:** Bearer required

**Request:**

```json
{
  "reason": "off_platform_contact"
}
```

Enum: `off_platform_contact` | `scam` | `harassment` | `unsafe_behavior`

**Response `data` (201):**

```json
{
  "reportId": "rep_1",
  "status": "received"
}
```

---

### 5.7 Support (public)

#### `POST /api/support/tickets`

**Auth:** None

**Request:**

```json
{
  "topic": "General",
  "email": "user@example.com",
  "message": "Help message max 1000 chars"
}
```

**Response `data` (201):**

```json
{
  "ticketId": "sup_1",
  "status": "new"
}
```

**429** if rate limited.

---

## 6. Missing Backend Capabilities (implement these)

### 6.1 Fix empty responses + seed data — **CRITICAL**

Seed at least **6 jobs** matching categories: Hospitality, Tutoring, Creative, Outdoor. Example titles the UI was built around:

1. Weekend barista assistant — Bloom Café
2. Junior social media helper — Indie Studio (remote)
3. Library reading buddy — Westside Library
4. Neighborhood dog walker — Happy Tails
5. Online math tutor — BrightMinds (remote)
6. Summer camp counselor helper — Summer Days

Without seeded jobs, `/jobs` and dashboard show empty states.

---

### 6.2 Supabase JWT validation — **CRITICAL**

See §3. Without this, all protected endpoints fail for real users.

---

### 6.3 File upload for verification images — **HIGH**

Frontend currently sends **base64 data URLs** in `selfieImageUrl` / `idDocumentImageUrl`. This is fragile (payload size, 413 errors).

**Add:**

```http
POST /api/uploads/verification
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <image>
type: "selfie" | "id_document"
```

**Response:**

```json
{
  "success": true,
  "data": {
    "url": "https://cdn.example.com/verification/abc.jpg"
  }
}
```

Then `POST /api/Verification/requests` accepts HTTPS URLs only.

---

### 6.4 Employer verification fields — **HIGH**

Extend `SubmitVerificationRequest`:

```ts
type SubmitVerificationRequest = {
  // ...existing fields...
  companyName?: string;
  companyRole?: string;
  workEmail?: string;
  businessRegNumber?: string;
};
```

Required when `role === "employer"`.

---

### 6.5 Message thread creation — **MEDIUM**

No endpoint exists to start a conversation. Suggested:

- Auto-create on first application to a job, OR
- `POST /api/Messages` with `{ employerId, jobId, initialBody }`

---

### 6.6 Message history pagination — **MEDIUM**

`GET /api/Messages/{id}` returns full history. Add `page` / `pageSize` before threads grow large.

---

### 6.7 Dashboard stats — **LOW**

```http
GET /api/me/dashboard
```

```ts
type DashboardStats = {
  openMatches: number;
  applicationCount: number;
  pendingApplications: number;
  unreadMessages: number;
  hoursThisMonth: number;
  maxHoursAllowed: number;
};
```

Frontend currently derives stats from other endpoints; this is optional.

---

### 6.8 Avatar upload — **LOW**

`PUT /api/me/profile` has no `avatarUrl` upload. Add `POST /api/me/profile/avatar` if needed.

---

## 7. Frontend Files to Read (for contract verification)

| Purpose | Path |
|---------|------|
| DTO types | `src/api/types.ts` |
| HTTP client + envelope unwrap | `src/api/client.ts` |
| Job service + query param casing | `src/api/services/jobs.ts` |
| All services | `src/api/services/*.ts` |
| React Query hooks | `src/hooks/use-*.ts` |
| Auth token injection | `src/components/ApiAuthProvider.tsx` |
| Apply flow | `src/components/ApplyDialog.tsx` |
| Verification wizard | `src/components/AgeVerificationDialog.tsx` |

---

## 8. Implementation Priority

```
P0 — Unblock product
  [ ] Return non-empty JSON from all existing endpoints
  [ ] Seed jobs + at least 1 test user flow worth of data
  [ ] Validate Supabase JWT on protected routes
  [ ] Implement GET /api/Verification/me + POST /api/Verification/requests properly
  [ ] Implement POST /api/Applications with 403/409 rules
  [ ] Implement GET/PUT /api/me/profile

P1 — Core flows
  [ ] Messages: list, history, send (create conversation on application)
  [ ] GET /api/Applications/me
  [ ] POST /api/support/tickets
  [ ] POST /api/reports/messages/{messageId}

P2 — Production hardening
  [ ] File upload endpoint (replace data-URL hack)
  [ ] Employer fields on verification
  [ ] Message pagination
  [ ] Rate limiting on support tickets
  [ ] CORS for frontend origin
```

---

## 9. Acceptance Tests (run against Railway deployment)

Use a real Supabase test user token.

```bash
# Public — must return jobs
curl -H "Accept: application/json" \
  "https://teenconnect-api-production.up.railway.app/api/Jobs?Page=1&PageSize=5"

# Protected — must 401 without token
curl -H "Accept: application/json" \
  "https://teenconnect-api-production.up.railway.app/api/Applications/me"

# Protected — must return profile with valid token
curl -H "Accept: application/json" \
  -H "Authorization: Bearer <SUPABASE_ACCESS_TOKEN>" \
  "https://teenconnect-api-production.up.railway.app/api/me/profile"
```

### End-to-end checklist

- [ ] `GET /api/Jobs` returns ≥1 job with all required fields
- [ ] `GET /api/Jobs/{id}` returns job detail
- [ ] `POST /api/Verification/requests` creates pending request
- [ ] Admin/moderator can approve → `GET /api/Verification/me` returns `approved` + `tier`
- [ ] `POST /api/Applications` works when verified; 403 when not; 409 on duplicate
- [ ] `GET /api/Applications/me` lists user's applications
- [ ] `GET /api/Messages` returns conversations after application
- [ ] `POST /api/Messages/{id}/messages` sends message
- [ ] `PUT /api/me/profile` persists name/city/bio
- [ ] `POST /api/support/tickets` creates ticket (no auth)

---

## 10. Swagger / Contract Drift

| Topic | `openapi.yaml` (user file) | Live .NET Swagger | Frontend uses |
|-------|---------------------------|-------------------|---------------|
| Path prefix | `/jobs` | `/api/Jobs` | **`/api/Jobs`** |
| Query casing | `q`, `page` | `Q`, `Page` | **PascalCase** |
| Job ID type | string | integer | **integer** (stringified in UI) |
| Response envelope | `{ success, data }` | undocumented | **`{ success, data }`** |

**Recommendation:** Update Swagger to match the envelope contract and regenerate docs. Keep `/api` prefix and PascalCase query params for .NET consistency, OR accept camelCase aliases — frontend currently sends PascalCase for jobs only.

---

## 11. Environment Reference

| Variable | Value |
|----------|-------|
| API URL | `https://teenconnect-api-production.up.railway.app` |
| Supabase URL | `https://ilntvwxrsedfhttihkuf.supabase.co` |
| Frontend env | `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` |

---

## 12. Agent Instructions (copy into your prompt)

```
You are completing the TeenConnect backend API (.NET on Railway).

Read BACKEND_AGENT_HANDOFF.md in full. The React frontend is already migrated
and calls /api/* endpoints with Supabase Bearer tokens.

Your priorities:
1. Fix empty API responses
2. Seed job data
3. Wire Supabase JWT auth on protected endpoints
4. Implement verification, applications, profile, messages per the contract
5. Add file upload + employer verification fields
6. Verify with the acceptance tests in §9

Do NOT change frontend code unless you discover a contract mismatch — document
any mismatch in your PR description.
```

---

*Generated from frontend API migration audit. Frontend integration layer: `src/api/`.*
