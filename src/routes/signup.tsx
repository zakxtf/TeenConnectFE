import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { googleOAuth } from "@/api/services/auth";
import { uploadVerificationImage } from "@/api/services/uploads";
import { buildGoogleAuthUrl, clearOAuthCallbackParams, parseOAuthCallback } from "@/lib/google-oauth";
import { ApiError } from "@/api/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ShieldCheck, GraduationCap, Building2, AlertTriangle, ArrowLeft, Upload, IdCard, Users, Lock } from "lucide-react";
import { COUNTRIES } from "@/lib/countries";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign up — TeenConnect" },
      { name: "description", content: "Create your verified TeenConnect account as a teen worker or employer." },
    ],
  }),
  component: SignupPage,
});

type Role = "employee" | "employer";

function calcAge(dob: string): number {
  if (!dob) return 0;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return 0;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

const validIdFormat = (id: string) => /^[A-Z0-9]{6,14}$/.test(id.toUpperCase().replace(/[\s-]/g, ""));

function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [role, setRole] = useState<Role | null>(null);

  // shared
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [agree, setAgree] = useState(false);

  // ID verification (shared)
  const [country, setCountry] = useState("US");
  const [idType, setIdType] = useState<"passport" | "national_id" | "student_id" | "drivers_license">("national_id");
  const [idNumber, setIdNumber] = useState("");
  const [idDocument, setIdDocument] = useState<string>("");
  const [idDocumentFile, setIdDocumentFile] = useState<File | null>(null);
  const [selfie, setSelfie] = useState<string>("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const idFileRef = useRef<HTMLInputElement>(null);
  const selfieFileRef = useRef<HTMLInputElement>(null);

  // employee
  const [dob, setDob] = useState("");

  // parent/guardian verification (under 16)
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelationship, setGuardianRelationship] = useState<"parent" | "legal_guardian" | "">("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [guardianConsent, setGuardianConsent] = useState(false);

  // employer
  const [companyName, setCompanyName] = useState("");
  const [companyRole, setCompanyRole] = useState("");
  const [businessRegNumber, setBusinessRegNumber] = useState("");

  const age = useMemo(() => calcAge(dob), [dob]);
  const tooYoung = !!dob && age < 14;
  const tooOld = !!dob && age > 19;
  const needsGuardian = !!dob && age >= 14 && age < 16;

  const idValid = validIdFormat(idNumber) && !!idDocument && !!selfie && !!country;

  const guardianValid =
    !needsGuardian ||
    (guardianName.trim().length >= 2 &&
      !!guardianRelationship &&
      /.+@.+\..+/.test(guardianEmail) &&
      guardianPhone.replace(/\D/g, "").length >= 7 &&
      guardianConsent);

  const employeeValid =
    fullName.trim().length >= 2 &&
    !!dob && !tooYoung && !tooOld &&
    idValid &&
    guardianValid;

  const employerValid =
    fullName.trim().length >= 2 &&
    companyName.trim().length >= 2 &&
    companyRole.trim().length >= 2 &&
    businessRegNumber.trim().length >= 4 &&
    idValid;

  const formValid =
    /.+@.+\..+/.test(email) &&
    password.length >= 8 &&
    agree &&
    (role === "employee" ? employeeValid : role === "employer" ? employerValid : false);

  const handleFile =
    (previewSetter: (s: string) => void, fileSetter: (f: File | null) => void) =>
    (f?: File | null) => {
      if (!f) return;
      if (f.size > 4 * 1024 * 1024) return toast.error("File must be under 4 MB");
      fileSetter(f);
      const reader = new FileReader();
      reader.onload = () => previewSetter(String(reader.result));
      reader.readAsDataURL(f);
    };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!role || !formValid || !idDocumentFile || !selfieFile) return;
    setLoading(true);
    try {
      await register({
        email,
        password,
        fullName: fullName.trim(),
        role,
        acceptedTerms: agree,
        dob: role === "employee" ? dob : undefined,
        country,
        idType,
        idNumber: idNumber.toUpperCase().replace(/[\s-]/g, ""),
        guardianName: needsGuardian ? guardianName : undefined,
        guardianEmail: needsGuardian ? guardianEmail : undefined,
        guardianPhone: needsGuardian ? guardianPhone : undefined,
        guardianRelationship: needsGuardian && guardianRelationship ? guardianRelationship : undefined,
        guardianConsent: needsGuardian ? guardianConsent : undefined,
        companyName: role === "employer" ? companyName : undefined,
        companyRole: role === "employer" ? companyRole : undefined,
        workEmail: role === "employer" ? email : undefined,
        businessRegNumber: role === "employer" ? businessRegNumber : undefined,
      });

      const [selfieUpload, idUpload] = await Promise.all([
        uploadVerificationImage(selfieFile, "selfie"),
        uploadVerificationImage(idDocumentFile, "id_document"),
      ]);

      const { submitVerificationRequest } = await import("@/api/services/verification");
      await submitVerificationRequest({
        role,
        fullName: fullName.trim(),
        country,
        idType,
        idNumber: idNumber.toUpperCase().replace(/[\s-]/g, ""),
        dob: role === "employee" ? dob : undefined,
        selfieImageUrl: selfieUpload.url,
        idDocumentImageUrl: idUpload.url,
        guardianName: needsGuardian ? guardianName : undefined,
        guardianEmail: needsGuardian ? guardianEmail : undefined,
        guardianPhone: needsGuardian ? guardianPhone : undefined,
        guardianRelationship: needsGuardian && guardianRelationship ? guardianRelationship : undefined,
        guardianConsent: needsGuardian ? guardianConsent : undefined,
        companyName: role === "employer" ? companyName : undefined,
        companyRole: role === "employer" ? companyRole : undefined,
        workEmail: role === "employer" ? email : undefined,
        businessRegNumber: role === "employer" ? businessRegNumber : undefined,
      });

      toast.success(
        role === "employee" && needsGuardian
          ? "Account created. We've emailed your parent/guardian to confirm consent before you can apply."
          : "Account created. Your ID is queued for review — most are approved within 24 hours."
      );
      navigate({ to: "/" });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = () => {
    if (!role) return toast.error("Pick an account type first");
    const url = buildGoogleAuthUrl(
      window.location.origin + "/signup",
      role,
    );
    if (!url) return toast.error("Google sign-in is not configured");
    window.location.href = url;
  };

  useEffect(() => {
    const { code, state } = parseOAuthCallback();
    if (!code) return;

    const oauthRole = state === "employee" || state === "employer" ? state : role ?? undefined;
    if (!oauthRole) {
      toast.error("Pick an account type before continuing with Google");
      clearOAuthCallbackParams();
      return;
    }

    setLoading(true);
    googleOAuth({ code, redirectUri: window.location.origin + "/signup", role: oauthRole })
      .then(() => {
        clearOAuthCallbackParams();
        toast.success("Account created with Google");
        navigate({ to: "/" });
      })
      .catch((err) => {
        clearOAuthCallbackParams();
        toast.error(err instanceof ApiError ? err.message : "Google sign-up failed");
      })
      .finally(() => setLoading(false));
  }, [navigate, role]);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-lg flex-col justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <span className="font-display text-sm font-semibold tracking-tight">TeenConnect</span>
      </div>

      {!role ? (
        <>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Pick how you'll use TeenConnect. Each path has its own verification.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => setRole("employee")}
              className="group rounded-xl border border-border bg-card p-5 text-left transition hover:border-primary hover:shadow-md"
            >
              <GraduationCap className="h-6 w-6 text-primary" />
              <h2 className="mt-3 font-display text-base font-semibold">I'm a teen worker</h2>
              <p className="mt-1 text-xs text-muted-foreground">Ages 14–19. Under 16 needs parent/guardian consent.</p>
            </button>
            <button
              onClick={() => setRole("employer")}
              className="group rounded-xl border border-border bg-card p-5 text-left transition hover:border-primary hover:shadow-md"
            >
              <Building2 className="h-6 w-6 text-primary" />
              <h2 className="mt-3 font-display text-base font-semibold">I'm hiring teens</h2>
              <p className="mt-1 text-xs text-muted-foreground">Verified employers list lawful, age-appropriate roles.</p>
            </button>
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">Log in</Link>
          </p>
        </>
      ) : (
        <>
          <button
            onClick={() => setRole(null)}
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Change account type
          </button>
          <div className="mb-1 inline-flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
            {role === "employee" ? <GraduationCap className="h-3.5 w-3.5" /> : <Building2 className="h-3.5 w-3.5" />}
            {role === "employee" ? "Teen worker" : "Employer"}
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {role === "employee"
              ? "We verify age, identity, and consent before you can apply."
              : "We verify your business and identity before your jobs go live."}
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-5">
            {/* Basic */}
            <section className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full legal name</Label>
                <Input id="name" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>

              {role === "employee" ? (
                <div className="space-y-1.5">
                  <Label htmlFor="dob">Date of birth</Label>
                  <Input id="dob" type="date" required value={dob} onChange={(e) => setDob(e.target.value)} max={new Date().toISOString().split("T")[0]} />
                  {tooYoung && (
                    <p className="flex items-center gap-1 text-[11px] text-destructive">
                      <AlertTriangle className="h-3 w-3" /> You must be at least 14 to join.
                    </p>
                  )}
                  {tooOld && (
                    <p className="flex items-center gap-1 text-[11px] text-destructive">
                      <AlertTriangle className="h-3 w-3" /> TeenConnect is for ages 14–19.
                    </p>
                  )}
                  {needsGuardian && (
                    <p className="flex items-center gap-1 text-[11px] text-amber">
                      <AlertTriangle className="h-3 w-3" /> Under 16 — parent/guardian verification required below.
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="company">Company name</Label>
                      <Input id="company" required value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="crole">Your role</Label>
                      <Input id="crole" required value={companyRole} onChange={(e) => setCompanyRole(e.target.value)} placeholder="e.g. Hiring manager" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="breg">Business registration number</Label>
                    <Input id="breg" required value={businessRegNumber} onChange={(e) => setBusinessRegNumber(e.target.value)} placeholder="EIN, VAT, company number" />
                  </div>
                </>
              )}
            </section>

            {/* ID verification */}
            <section className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
              <div className="flex items-center gap-2">
                <IdCard className="h-4 w-4 text-primary" />
                <h3 className="font-display text-sm font-semibold">Identity verification</h3>
              </div>
              <p className="text-[11px] text-muted-foreground">Reviewed by trained moderators. You can browse without this, but you can't apply or hire until it's approved.</p>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="country">Country</Label>
                  <select
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="idtype">ID type</Label>
                  <select
                    id="idtype"
                    value={idType}
                    onChange={(e) => setIdType(e.target.value as typeof idType)}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="national_id">National ID</option>
                    <option value="passport">Passport</option>
                    <option value="drivers_license">Driver's license</option>
                    {role === "employee" && <option value="student_id">Student ID</option>}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="idnum">ID number</Label>
                <Input
                  id="idnum"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. A12345678"
                  className="font-mono tracking-wider"
                />
                {idNumber && !validIdFormat(idNumber) && (
                  <p className="text-[11px] text-destructive">Use 6–14 letters or numbers.</p>
                )}
              </div>

              {/* ID document upload */}
              <div className="space-y-1.5">
                <Label>Photo of your ID</Label>
                <input ref={idFileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(setIdDocument, setIdDocumentFile)(e.target.files?.[0])} />
                {idDocument ? (
                  <div className="flex items-center gap-3 rounded-md border bg-background p-2">
                    <img src={idDocument} alt="ID preview" className="h-14 w-20 rounded object-cover" />
                    <button type="button" onClick={() => { setIdDocument(""); setIdDocumentFile(null); }} className="text-xs text-primary underline">Replace</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => idFileRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-input bg-background px-3 py-4 text-xs text-muted-foreground hover:border-primary hover:text-foreground">
                    <Upload className="h-4 w-4" /> Upload front of your ID (JPG/PNG, ≤4MB)
                  </button>
                )}
              </div>

              {/* Selfie */}
              <div className="space-y-1.5">
                <Label>Selfie holding your ID</Label>
                <input ref={selfieFileRef} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => handleFile(setSelfie, setSelfieFile)(e.target.files?.[0])} />
                {selfie ? (
                  <div className="flex items-center gap-3 rounded-md border bg-background p-2">
                    <img src={selfie} alt="Selfie preview" className="h-14 w-14 rounded object-cover" />
                    <button type="button" onClick={() => { setSelfie(""); setSelfieFile(null); }} className="text-xs text-primary underline">Replace</button>
                  </div>
                ) : (
                  <button type="button" onClick={() => selfieFileRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-input bg-background px-3 py-4 text-xs text-muted-foreground hover:border-primary hover:text-foreground">
                    <Upload className="h-4 w-4" /> Upload selfie with ID visible
                  </button>
                )}
              </div>

              <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                <Lock className="mt-0.5 h-3 w-3 shrink-0" />
                Documents are encrypted, viewed only by moderators, and deleted after verification.
              </p>
            </section>

            {/* Parent / guardian verification */}
            {needsGuardian && (
              <section className="space-y-3 rounded-lg border border-amber/40 bg-amber/10 p-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-amber" />
                  <h3 className="font-display text-sm font-semibold">Parent / guardian verification</h3>
                </div>
                <p className="text-[11px] text-muted-foreground">Required by law for workers under 16. We'll email your guardian to co-sign and confirm.</p>

                <div className="space-y-1.5">
                  <Label htmlFor="gname">Guardian's full name</Label>
                  <Input id="gname" required value={guardianName} onChange={(e) => setGuardianName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="grel">Relationship</Label>
                  <select
                    id="grel"
                    value={guardianRelationship}
                    onChange={(e) => setGuardianRelationship(e.target.value as typeof guardianRelationship)}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Select…</option>
                    <option value="parent">Parent</option>
                    <option value="legal_guardian">Legal guardian</option>
                  </select>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="gemail">Guardian email</Label>
                    <Input id="gemail" type="email" required value={guardianEmail} onChange={(e) => setGuardianEmail(e.target.value)} placeholder="parent@example.com" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="gphone">Guardian phone</Label>
                    <Input id="gphone" type="tel" required value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value)} placeholder="+1 555 123 4567" />
                  </div>
                </div>
                <label className="flex items-start gap-2 text-[11px] text-foreground">
                  <Checkbox checked={guardianConsent} onCheckedChange={(v) => setGuardianConsent(v === true)} className="mt-0.5" />
                  <span>I confirm the person above is my parent or legal guardian and consents to me using TeenConnect. They will receive an email to verify.</span>
                </label>
              </section>
            )}

            {/* Account */}
            <section className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">{role === "employer" ? "Work email" : "Email"}</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
                <p className="text-[11px] text-muted-foreground">At least 8 characters.</p>
              </div>

              <label className="flex items-start gap-2 rounded-md border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                <Checkbox checked={agree} onCheckedChange={(v) => setAgree(v === true)} className="mt-0.5" />
                <span>
                  I agree to the community guidelines, privacy policy, and confirm the information and ID I'm submitting are truthful.
                </span>
              </label>

              <Button type="submit" className="w-full" disabled={loading || !formValid}>
                {loading ? "Creating account…" : "Submit for verification"}
              </Button>
            </section>
          </form>

          <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wider text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> or <div className="h-px flex-1 bg-border" />
          </div>
          <Button variant="outline" onClick={onGoogle} className="w-full">Continue with Google</Button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">Log in</Link>
          </p>
        </>
      )}
    </div>
  );
}
