import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldCheck, AlertTriangle, CheckCircle2, Upload, Lock, ArrowRight, ArrowLeft, GraduationCap, Building2 } from "lucide-react";
import { COUNTRIES } from "@/lib/countries";
import { CommunityGuidelinesPanel } from "@/components/CommunityGuidelinesPanel";
import {
  DISMISS_KEY,
  OPEN_EVENT,
  useVerification,
} from "@/hooks/use-verification";
import { uploadVerificationImage } from "@/api/services/uploads";
import { toastApiError } from "@/lib/api-errors";
import { toast } from "sonner";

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

export function AgeVerificationDialog() {
  const { verification, submitVerification, isSubmitting } = useVerification();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<"employee" | "employer" | null>(null);

  const [fullName, setFullName] = useState("");
  const [country, setCountry] = useState("US");
  const [idNumber, setIdNumber] = useState("");
  const [idDocumentFile, setIdDocumentFile] = useState<File | null>(null);
  const [idDocumentPreview, setIdDocumentPreview] = useState("");
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState("");
  const [agree, setAgree] = useState(false);
  const [agreeGuidelines, setAgreeGuidelines] = useState(false);
  const [scrolledGuidelines, setScrolledGuidelines] = useState(false);

  const [dob, setDob] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [consent, setConsent] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [companyRole, setCompanyRole] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [businessRegNumber, setBusinessRegNumber] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);
  const idFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!verification?.isVerified && verification?.status !== "pending_review") {
      try {
        if (!sessionStorage.getItem(DISMISS_KEY)) setOpen(true);
      } catch {
        setOpen(true);
      }
    }
  }, [verification?.isVerified, verification?.status]);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, handler);
    return () => window.removeEventListener(OPEN_EVENT, handler);
  }, []);

  useEffect(() => {
    return () => {
      if (idDocumentPreview) URL.revokeObjectURL(idDocumentPreview);
    };
  }, [idDocumentPreview]);

  useEffect(() => {
    return () => {
      if (selfiePreview) URL.revokeObjectURL(selfiePreview);
    };
  }, [selfiePreview]);

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  const age = calcAge(dob);
  const tooYoung = !!dob && age < 14;
  const tooOld = !!dob && age > 19;
  const needsGuardian = role === "employee" && age >= 14 && age < 16;

  const empStep1Valid = fullName.trim().length >= 2 && !!dob && !tooYoung && !tooOld;
  const empStep2Valid = validIdFormat(idNumber) && !!idDocumentFile && !!selfieFile && !!country;
  const empStep3Valid = agree && agreeGuidelines && (!needsGuardian || (consent && guardianName.trim().length >= 2 && /.+@.+\..+/.test(guardianEmail)));

  const empr1Valid = fullName.trim().length >= 2 && companyName.trim().length >= 2 && companyRole.trim().length >= 2 && /.+@.+\..+/.test(workEmail);
  const empr2Valid = validIdFormat(idNumber) && !!idDocumentFile && !!selfieFile && !!country && businessRegNumber.trim().length >= 4;
  const empr3Valid = agree && agreeGuidelines;

  const handleFile = (
    f: File | null | undefined,
    setFile: (file: File | null) => void,
    setPreview: (preview: string) => void,
    currentPreview: string,
  ) => {
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      toast.error("Image must be 4 MB or smaller.");
      return;
    }
    if (currentPreview) URL.revokeObjectURL(currentPreview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async () => {
    if (!role) return;
    if (role === "employee" && !(empStep1Valid && empStep2Valid && empStep3Valid)) return;
    if (role === "employer" && !(empr1Valid && empr2Valid && empr3Valid)) return;

    if (!idDocumentFile || !selfieFile) return;

    try {
      const [selfieUpload, idUpload] = await Promise.all([
        uploadVerificationImage(selfieFile, "selfie"),
        uploadVerificationImage(idDocumentFile, "id_document"),
      ]);

      await submitVerification({
        role,
        fullName: fullName.trim(),
        country,
        idType: role === "employer" ? "national_id" : "student_id",
        idNumber: idNumber.toUpperCase().replace(/[\s-]/g, ""),
        dob: role === "employee" ? dob : undefined,
        guardianName: needsGuardian ? guardianName.trim() : undefined,
        guardianEmail: needsGuardian ? guardianEmail : undefined,
        guardianRelationship: needsGuardian ? "parent" : undefined,
        guardianConsent: needsGuardian ? consent : undefined,
        selfieImageUrl: selfieUpload.url,
        idDocumentImageUrl: idUpload.url,
        companyName: role === "employer" ? companyName.trim() : undefined,
        companyRole: role === "employer" ? companyRole.trim() : undefined,
        workEmail: role === "employer" ? workEmail.trim() : undefined,
        businessRegNumber: role === "employer" ? businessRegNumber.trim() : undefined,
      });
      toast.success("Verification submitted", {
        description: "A moderator will review your documents within 1 business day.",
      });
      setOpen(false);
    } catch (err) {
      toastApiError(err, "Could not submit verification");
    }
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

        {verification?.status === "pending_review" && step === 0 && (
          <div className="rounded-md border border-warning/40 bg-warning/10 p-3 text-xs">
            Your verification is under review. You can browse jobs while you wait.
          </div>
        )}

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
              <Label>Photo of your ID</Label>
              <input ref={idFileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0], setIdDocumentFile, setIdDocumentPreview, idDocumentPreview)} />
              {idDocumentPreview ? (
                <div className="flex items-center gap-3 rounded-md border bg-muted/40 p-3">
                  <img src={idDocumentPreview} alt="ID document preview" className="h-20 w-28 rounded-md object-cover" />
                  <div className="flex-1 text-sm">
                    <p className="font-medium text-foreground">ID photo attached</p>
                    <p className="text-xs text-muted-foreground">Make sure the ID number and name are readable.</p>
                    <button
                      type="button"
                      onClick={() => {
                        if (idDocumentPreview) URL.revokeObjectURL(idDocumentPreview);
                        setIdDocumentFile(null);
                        setIdDocumentPreview("");
                      }}
                      className="mt-1 text-xs text-primary underline"
                    >
                      Replace
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => idFileRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-input bg-muted/30 px-4 py-8 text-sm text-muted-foreground transition hover:border-primary hover:text-foreground"
                >
                  <Upload className="h-5 w-5" />
                  <span>Tap to upload a photo of your ID</span>
                  <span className="text-xs">JPG or PNG, up to 4 MB</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              <Label>Selfie holding your ID</Label>
              <input ref={fileRef} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => handleFile(e.target.files?.[0], setSelfieFile, setSelfiePreview, selfiePreview)} />
              {selfiePreview ? (
                <div className="flex items-center gap-3 rounded-md border bg-muted/40 p-3">
                  <img src={selfiePreview} alt="Verification selfie preview" className="h-20 w-20 rounded-md object-cover" />
                  <div className="flex-1 text-sm">
                    <p className="font-medium text-foreground">Image attached</p>
                    <p className="text-xs text-muted-foreground">Make sure your face and ID are both clearly visible.</p>
                    <button
                      type="button"
                      onClick={() => {
                        if (selfiePreview) URL.revokeObjectURL(selfiePreview);
                        setSelfieFile(null);
                        setSelfiePreview("");
                      }}
                      className="mt-1 text-xs text-primary underline"
                    >
                      Replace
                    </button>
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
              <span>Your ID is encrypted and reviewed by a trained moderator. Images are sent securely to our verification service.</span>
            </div>
          </div>
        )}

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
            <Button onClick={submit} disabled={!canSubmit || isSubmitting}>
              <CheckCircle2 className="mr-2 h-4 w-4" />{isSubmitting ? "Submitting…" : "Verify & Enter"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
