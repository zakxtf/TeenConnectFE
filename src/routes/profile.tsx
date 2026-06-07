import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShieldCheck, RefreshCw, Mail, IdCard, Save } from "lucide-react";
import { useVerification } from "@/components/AgeVerificationDialog";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: Profile,
  head: () => ({ meta: [{ title: "Profile — TeenConnect" }] }),
});

function maskId(id: string) {
  if (!id) return "—";
  if (id.length <= 4) return id;
  return "•".repeat(id.length - 4) + id.slice(-4);
}

function Profile() {
  const { verification, reset } = useVerification();
  const [displayName, setDisplayName] = useState(verification?.fullName ?? "");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const initials = verification?.fullName?.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase() ?? "TC";

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim().length < 2) {
      toast.error("Display name is too short.");
      return;
    }
    toast.success("Profile saved");
  };


  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 md:px-8 md:py-10">
      <header className="border-b border-border pb-6">
        <p className="font-display text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Account</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">Profile</h1>
      </header>

      <Card className="overflow-hidden rounded-lg border-border shadow-card">
        <CardContent className="flex flex-col items-start gap-5 p-6 md:flex-row md:items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-md bg-primary font-display text-xl font-semibold text-primary-foreground">
            {initials}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-semibold tracking-tight">{verification?.fullName ?? "Unverified user"}</h2>
              {verification && (
                <Badge variant="outline" className="rounded-full border-success/30 bg-success/10 px-2.5 py-0.5 font-normal text-success">
                  <ShieldCheck className="mr-1 h-3 w-3" />ID verified
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Keep your information up to date so employers can match you accurately.</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="rounded-lg border-border shadow-card">
          <CardContent className="space-y-4 p-6">
            <h3 className="font-display text-base font-semibold tracking-tight">Public details</h3>
            <form onSubmit={save} className="space-y-4">
              <div className="space-y-1.5"><Label>Display name</Label><Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Alex Rivera" /></div>
              <div className="space-y-1.5"><Label>City</Label><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Portland, OR" /></div>
              <div className="space-y-1.5"><Label>Short bio</Label><Textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A sentence or two about your interests, skills, and what you're hoping to learn." maxLength={500} /></div>
              <Button type="submit" className="w-full"><Save className="mr-2 h-4 w-4" />Save changes</Button>
            </form>
          </CardContent>
        </Card>


        <Card className="rounded-lg border-border shadow-card">
          <CardContent className="space-y-4 p-6">
            <div>
              <h3 className="font-display text-base font-semibold tracking-tight">Identity verification</h3>
              <p className="text-xs text-muted-foreground">Required to apply to jobs. Reviewed by trained moderators.</p>
            </div>

            {verification ? (
              <>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 rounded-md border border-border bg-muted/30 p-4 text-sm">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd><Badge variant="outline" className="rounded-sm border-success/30 bg-success/10 px-1.5 py-0 text-[10px] text-success">Approved</Badge></dd>

                  <dt className="text-muted-foreground">Tier</dt>
                  <dd className="font-medium">{verification.tier === "minor-restricted" ? "Tier A · 14–15" : verification.tier === "minor-standard" ? "Tier B · 16–17" : verification.tier === "young-adult" ? "Tier C · 18–19" : "Employer"}</dd>

                  <dt className="text-muted-foreground">Age</dt>
                  <dd className="font-medium">{verification.age ?? "—"}</dd>

                  <dt className="text-muted-foreground flex items-center gap-1"><IdCard className="h-3.5 w-3.5" />ID</dt>
                  <dd className="font-mono text-xs">{verification.country} · {maskId(verification.idNumber)}</dd>

                  {verification.guardianEmail && (
                    <>
                      <dt className="text-muted-foreground flex items-center gap-1"><Mail className="h-3.5 w-3.5" />Guardian</dt>
                      <dd className="text-xs">{verification.guardianEmail}</dd>
                    </>
                  )}

                  <dt className="text-muted-foreground">Verified on</dt>
                  <dd className="text-xs">{new Date(verification.verifiedAt).toLocaleDateString()}</dd>
                </dl>

                {verification.selfiePreview && (
                  <div className="flex items-center gap-3 rounded-md border border-border bg-muted/30 p-3">
                    <img src={verification.selfiePreview} alt="Verification selfie" className="h-14 w-14 rounded-md object-cover" />
                    <div className="text-xs text-muted-foreground">
                      <p className="font-medium text-foreground">Selfie on file</p>
                      <p>Only visible to moderators reviewing your account.</p>
                    </div>
                  </div>
                )}

                <Button variant="outline" onClick={reset} className="w-full">
                  <RefreshCw className="mr-2 h-4 w-4" />Re-run verification
                </Button>
              </>
            ) : (
              <p className="rounded-md border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                Not verified yet. The dialog will appear automatically.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
