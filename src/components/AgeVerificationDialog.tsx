import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldCheck, AlertTriangle, CheckCircle2, Upload, Lock, ArrowRight, ArrowLeft, GraduationCap, Building2 } from "lucide-react";
import { COUNTRIES } from "@/lib/countries";
import { CommunityGuidelinesPanel } from "@/components/CommunityGuidelinesPanel";

const STORAGE_KEY = "teenconnect.verification.v3";

export type AccountRole = "employee" | "employer";

export type Verification = {
  role: AccountRole;
  fullName: string;
  country: string; // ISO code
  idNumber: string;
  selfiePreview: string;
  verifiedAt: string;
  // employee-only
  dob?: string;
  age?: number;
  tier?: "minor-restricted" | "minor-standard" | "young-adult";
  guardianName?: string;
  guardianEmail?: string;
  guardianConsent?: boolean;
  // employer-only
  companyName?: string;
  companyRole?: string;
  workEmail?: string;
  businessRegNumber?: string;
};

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

function validIdFormat(id: string) {
  return /^[A-Z0-9]{6,14}$/.test(id.toUpperCase().replace(/[\s-]/g, ""));
}

const DISMISS_KEY = "teenconnect.verification.dismissed";
const OPEN_EVENT = "teenconnect:open-verification";

export function openVerification() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_EVENT));
}

// Fields that are sensitive PII and MUST NOT be persisted to localStorage in this prototype.
// Without a backend we cannot encrypt these at rest, and localStorage is readable by any script
// on the origin (XSS, browser extensions). We keep them only in in-memory React state for the
// current session and drop them on reload. In production these would be handled by a server-side
// verification pipeline and never touch the browser's persistent storage.
const PII_FIELDS = [
  "idNumber",
  "selfiePreview",
  "dob",
  "guardianName",
  "guardianEmail",
  "businessRegNumber",
  "workEmail",
] as const;

function stripPII(v: Verification): Verification {
  const clone: Record<string, unknown> = { ...v };
  for (const k of PII_FIELDS) delete clone[k];
  return clone as unknown as Verification;
}

const RESET_EVENT = "teenconnect:reset-verification";

export function resetVerification() {
  if (typeof window === "undefined") return;
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  try { sessionStorage.removeItem(DISMISS_KEY); } catch {}
  window.dispatchEvent(new Event(RESET_EVENT));
}

export function useVerification() {
  const [v, setV] = useState<Verification | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setV(JSON.parse(raw));
    } catch {}
    const onReset = () => setV(null);
    window.addEventListener(RESET_EVENT, onReset);
    return () => window.removeEventListener(RESET_EVENT, onReset);
  }, []);
  return {
    verification: v,
    requestOpen: openVerification,
    save: (data: Verification) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stripPII(data)));
      setV(data);
    },
    reset: resetVerification,
  };
}



export function AgeVerificationDialog() {
  const { verification, save } = useVerification();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0); // 0 = pick role
  const [role, setRole] = useState<AccountRole | null>(null);

  // shared
  const [fullName, setFullName] = useState("");
  const [country, setCountry] = useState("US");
  const [idNumber, setIdNumber] = useState("");
  const [selfie, setSelfie] = useState<string>("");
  const [agree, setAgree] = useState(false);
  const [agreeGuidelines, setAgreeGuidelines] = useState(false);
  const [scrolledGuidelines, setScrolledGuidelines] = useState(false);

  // employee
  const [dob, setDob] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [consent, setConsent] = useState(false);

  // employer
  const [companyName, setCompanyName] = useState("");
  const [companyRole, setCompanyRole] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [businessRegNumber, setBusinessRegNumber] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!verification) {
      try {
        if (!sessionStorage.getItem(DISMISS_KEY)) setOpen(true);
      } catch { setOpen(true); }
    }
  }, [verification]);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, handler);
    return () => window.removeEventListener(OPEN_EVENT, handler);
  }, []);

  const dismiss = () => {
    try { sessionStorage.setItem(DISMISS_KEY, "1"); } catch {}
    setOpen(false);
  };


  const age = calcAge(dob);
  const tooYoung = !!dob && age < 14;
  const tooOld = !!dob && age > 19;
  const needsGuardian = role === "employee" && age >= 14 && age < 16;

  // Employee validity
  const empStep1Valid = fullName.trim().length >= 2 && !!dob && !tooYoung && !tooOld;
  const empStep2Valid = validIdFormat(idNumber) && !!selfie && !!country;
  const empStep3Valid = agree && agreeGuidelines && (!needsGuardian || (consent && guardianName.trim().length >= 2 && /.+@.+\..+/.test(guardianEmail)));

  // Employer validity
  const empr1Valid = fullName.trim().length >= 2 && companyName.trim().length >= 2 && companyRole.trim().length >= 2 && /.+@.+\..+/.test(workEmail);
  const empr2Valid = validIdFormat(idNumber) && !!selfie && !!country && businessRegNumber.trim().length >= 4;
  const empr3Valid = agree && agreeGuidelines;

  const handleFile = (f?: File | null) => {
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => setSelfie(String(reader.result));
    reader.readAsDataURL(f);
  };

  const submit = () => {
    if (!role) return;
    if (role === "employee") {
      if (!(empStep1Valid && empStep2Valid && empStep3Valid)) return;
      const tier: Verification["tier"] = age < 16 ? "minor-restricted" : age < 18 ? "minor-standard" : "young-adult";
      save({
        role: "employee",
        fullName: fullName.trim(),
        country,
        idNumber: idNumber.toUpperCase().replace(/[\s-]/g, ""),
        selfiePreview: selfie,
        verifiedAt: new Date().toISOString(),
        dob,
        age,
        tier,
        guardianName: needsGuardian ? guardianName.trim() : undefined,
        guardianEmail: needsGuardian ? guardianEmail : undefined,
        guardianConsent: needsGuardian ? consent : undefined,
      });
    } else {
      if (!(empr1Valid && empr2Valid && empr3Valid)) return;
      save({
        role: "employer",
        fullName: fullName.trim(),
        country,
        idNumber: idNumber.toUpperCase().replace(/[\s-]/g, ""),
        selfiePreview: selfie,
        verifiedAt: new Date().toISOString(),
        companyName: companyName.trim(),
        companyRole: companyRole.trim(),
        workEmail: workEmail.trim(),
        businessRegNumber: businessRegNumber.trim(),
      });
    }
    setOpen(false);
  };

  const totalSteps = 3;
  const stepLabels = role === "employer"
    ? ["Company", "Verification", "Consent"]
    : ["Personal", "Government ID", "Consent"];

  const canContinue = role === "employee"
    ? (step === 1 ? empStep1Valid : step === 2 ? empStep2Valid : false)
    : (step === 1 ? empr1Valid : step === 2 ? empr2Valid : false);

  const canSubmit = role === "employee" ? empStep3Valid : empr3Valid;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) dismiss(); else setOpen(true); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <DialogTitle className="text-center font-display text-2xl">
            {step === 0 ? "Welcome to TeenConnect" : role === "employer" ? "Employer verification" : "Identity verification"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {step === 0
              ? "Tell us how you'll use TeenConnect. Each role is verified differently."
              : "A few short steps keep TeenConnect safe and lawful."}
          </DialogDescription>
        </DialogHeader>

        {/* Step 0: role */}
        {step === 0 && (
          <div className="grid gap-3 py-2 sm:grid-cols-2">
            {[
              { id: "employee" as const, icon: GraduationCap, title: "I'm a teen looking for work", desc: "Ages 14–19. Browse vetted jobs and message employers." },
              { id: "employer" as const, icon: Building2, title: "I'm an employer", desc: "Post age-appropriate roles and hire safely." },
            ].map((opt) => {
              const active = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRole(opt.id)}
                  className={`flex flex-col items-start gap-2 rounded-md border p-4 text-left transition ${active ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                >
                  <opt.icon className="h-5 w-5 text-primary" />
                  <span className="font-display text-sm font-semibold">{opt.title}</span>
                  <span className="text-xs text-muted-foreground">{opt.desc}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Stepper */}
        {step > 0 && (
          <div className="my-2 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            {stepLabels.map((label, i) => {
              const n = i + 1;
              const active = step === n;
              const done = step > n;
              return (
                <div key={label} className="flex items-center gap-2">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold ${done ? "border-primary bg-primary text-primary-foreground" : active ? "border-primary text-primary" : "border-border"}`}>
                    {done ? "✓" : n}
                  </span>
                  <span className={active ? "text-foreground" : ""}>{label}</span>
                  {n < totalSteps && <span className="h-px w-6 bg-border" />}
                </div>
              );
            })}
          </div>
        )}

        {/* ---- EMPLOYEE FLOW ---- */}
        {role === "employee" && step === 1 && (
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Legal full name</Label>
              <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="As shown on your ID" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dob">Date of birth</Label>
              <Input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} max={new Date().toISOString().split("T")[0]} />
              {dob && !tooYoung && !tooOld && (
                <p className="text-xs text-muted-foreground">
                  Age <span className="font-semibold text-foreground">{age}</span> — tier:{" "}
                  <span className="font-semibold text-foreground">
                    {age < 16 ? "Restricted minor (14–15) · guardian consent required" : age < 18 ? "Standard minor (16–17)" : "Young adult (18–19)"}
                  </span>
                </p>
              )}
            </div>
            {tooYoung && (
              <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>You must be at least 14 to join TeenConnect as an employee.</span>
              </div>
            )}
            {tooOld && (
              <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>The employee program serves ages 14–19. If you're hiring, register as an employer instead.</span>
              </div>
            )}
          </div>
        )}

        {/* ---- EMPLOYER FLOW Step 1 ---- */}
        {role === "employer" && step === 1 && (
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="ename">Your full name</Label>
              <Input id="ename" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Hiring manager's legal name" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="company">Company name</Label>
                <Input id="company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Bloom Café Ltd." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="crole">Your role</Label>
                <Input id="crole" value={companyRole} onChange={(e) => setCompanyRole(e.target.value)} placeholder="Owner, HR Lead…" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="wemail">Work email</Label>
              <Input id="wemail" type="email" value={workEmail} onChange={(e) => setWorkEmail(e.target.value)} placeholder="you@company.com" />
              <p className="text-xs text-muted-foreground">We'll send a confirmation link to verify the company domain.</p>
            </div>
          </div>
        )}

        {/* ---- Step 2 — verification (both roles share most fields) ---- */}
        {step === 2 && role && (
          <div className="space-y-4 py-2">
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
              <Label htmlFor="idnum">{role === "employer" ? "Government ID number" : "Government ID / Student ID number"}</Label>
              <Input
                id="idnum"
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value.toUpperCase())}
                placeholder="e.g. A12345678"
                className="font-mono tracking-wider"
              />
              {idNumber && !validIdFormat(idNumber) && (
                <p className="text-xs text-destructive">Use 6–14 letters or numbers.</p>
              )}
            </div>

            {role === "employer" && (
              <div className="space-y-1.5">
                <Label htmlFor="breg">Business registration number</Label>
                <Input id="breg" value={businessRegNumber} onChange={(e) => setBusinessRegNumber(e.target.value)} placeholder="e.g. EIN, VAT, company number" />
              </div>
            )}

            <div className="space-y-2">
              <Label>Selfie holding your ID</Label>
              <input ref={fileRef} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
              {selfie ? (
                <div className="flex items-center gap-3 rounded-md border bg-muted/40 p-3">
                  <img src={selfie} alt="Verification selfie preview" className="h-20 w-20 rounded-md object-cover" />
                  <div className="flex-1 text-sm">
                    <p className="font-medium text-foreground">Image attached</p>
                    <p className="text-xs text-muted-foreground">Make sure your face and ID are both clearly visible.</p>
                    <button onClick={() => setSelfie("")} className="mt-1 text-xs text-primary underline">Replace</button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/30 px-4 py-8 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground"
                >
                  <Upload className="h-5 w-5" />
                  <span>Tap to upload a selfie holding your ID</span>
                  <span className="text-xs">JPG or PNG, up to 4 MB</span>
                </button>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-md border bg-accent/40 p-3 text-xs text-muted-foreground">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>Your ID number and selfie stay on this device for the prototype. In production they are encrypted and reviewed by a trained moderator.</span>
            </div>
          </div>
        )}

        {/* ---- Step 3 — consent ---- */}
        {step === 3 && role && (
          <div className="space-y-4 py-2">
            {needsGuardian && (
              <div className="space-y-2 rounded-md border border-warning/40 bg-warning/10 p-3">
                <p className="text-xs font-semibold text-foreground">Parental permission required (under 16)</p>
                <div className="space-y-1.5">
                  <Label htmlFor="gname" className="text-sm">Parent / guardian full name</Label>
                  <Input id="gname" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} placeholder="e.g. Maria Rivera" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="guardian" className="text-sm">Parent / guardian email</Label>
                  <Input id="guardian" type="email" placeholder="parent@example.com" value={guardianEmail} onChange={(e) => setGuardianEmail(e.target.value)} />
                </div>
                <label className="flex items-start gap-2 text-xs text-muted-foreground">
                  <Checkbox checked={consent} onCheckedChange={(c) => setConsent(c === true)} className="mt-0.5" />
                  <span>My parent/guardian permits me to work through TeenConnect and will receive a confirmation email to co-sign this account. They can withdraw consent at any time.</span>
                </label>
              </div>
            )}

            <div className="rounded-md border bg-muted/30 p-3 text-sm">
              <div className="grid grid-cols-[110px_1fr] gap-y-1">
                <span className="text-muted-foreground">Role</span><span className="font-medium capitalize">{role}</span>
                <span className="text-muted-foreground">Name</span><span className="font-medium">{fullName}</span>
                {role === "employee" && (<>
                  <span className="text-muted-foreground">Age</span><span className="font-medium">{age}</span>
                </>)}
                {role === "employer" && (<>
                  <span className="text-muted-foreground">Company</span><span className="font-medium">{companyName}</span>
                </>)}
                <span className="text-muted-foreground">Country</span>
                <span className="font-medium">{COUNTRIES.find((c) => c.code === country)?.name}</span>
                <span className="text-muted-foreground">ID</span>
                <span className="font-mono text-xs">{idNumber}</span>
              </div>
            </div>

            <div className="space-y-3 rounded-md border border-border bg-card p-4">
              <div>
                <p className="font-display text-sm font-semibold tracking-tight">Community guidelines & safety policy</p>
                <p className="text-xs text-muted-foreground">Scroll through — you'll need to agree to continue.</p>
              </div>
              <div
                className="max-h-48 overflow-y-auto rounded-md border border-border bg-background p-3"
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setScrolledGuidelines(true);
                }}
              >
                <CommunityGuidelinesPanel compact />
              </div>
              <label className="flex items-start gap-2 text-xs text-muted-foreground">
                <Checkbox
                  checked={agreeGuidelines}
                  disabled={!scrolledGuidelines}
                  onCheckedChange={(c) => setAgreeGuidelines(c === true)}
                  className="mt-0.5"
                />
                <span>I've read and agree to the Community Guidelines and Safety Policy.{!scrolledGuidelines && " (scroll to the bottom first)"}</span>
              </label>
            </div>

            <label className="flex items-start gap-2 text-xs text-muted-foreground">
              <Checkbox checked={agree} onCheckedChange={(c) => setAgree(c === true)} className="mt-0.5" />
              <span>I confirm the information above is accurate and accept that misrepresentation terminates the account.</span>
            </label>
          </div>
        )}


        <DialogFooter className="gap-2 sm:justify-between">
          {step > 0 ? (
            <Button variant="outline" onClick={() => setStep(step - 1)}>
              <ArrowLeft className="mr-2 h-4 w-4" />Back
            </Button>
          ) : (
            <Button variant="ghost" onClick={dismiss}>Browse the site first</Button>
          )}

          {step === 0 ? (
            <Button onClick={() => setStep(1)} disabled={!role}>
              Continue<ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : step < 3 ? (
            <Button onClick={() => setStep(step + 1)} disabled={!canContinue}>
              Continue<ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={submit} disabled={!canSubmit}>
              <CheckCircle2 className="mr-2 h-4 w-4" />Verify & Enter
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
