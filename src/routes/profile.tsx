import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, RefreshCw, Mail, Save } from "lucide-react";
import { useVerification, openVerification } from "@/hooks/use-verification";
import { useMyProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { toastApiError } from "@/lib/api-errors";

export const Route = createFileRoute("/profile")({
  component: Profile,
  head: () => ({ meta: [{ title: "Profile — TeenConnect" }] }),
});

function Profile() {
  const { session } = useAuth();
  const { verification, reset } = useVerification();
  const { data: profile, isLoading: loadingProfile } = useMyProfile();
  const updateProfile = useUpdateProfile();

  const [displayName, setDisplayName] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.fullName ?? "");
      setCity(profile.city ?? "");
      setBio(profile.bio ?? "");
    } else if (verification?.fullName) {
      setDisplayName(verification.fullName);
    }
  }, [profile, verification?.fullName]);

  const nameForInitials = profile?.fullName ?? verification?.fullName ?? "TC";
  const initials = nameForInitials.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim().length < 2) {
      toast.error("Display name is too short.");
      return;
    }
    if (!session) {
      toast.error("Log in to save your profile.");
      return;
    }
    try {
      await updateProfile.mutateAsync({
        fullName: displayName.trim(),
        city: city.trim() || undefined,
        bio: bio.trim() || undefined,
      });
      toast.success("Profile saved");
    } catch (err) {
      toastApiError(err, "Could not save profile");
    }
  };

  const verificationStatusLabel =
    verification?.status === "approved" ? "Approved"
    : verification?.status === "pending_review" ? "Pending review"
    : verification?.status === "rejected" ? "Rejected"
    : "Not submitted";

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
              <h2 className="font-display text-xl font-semibold tracking-tight">
                {profile?.fullName ?? verification?.fullName ?? "Unverified user"}
              </h2>
              {verification?.isVerified && (
                <Badge variant="outline" className="rounded-full border-success/30 bg-success/10 px-2.5 py-0.5 font-normal text-success">
                  <ShieldCheck className="mr-1 h-3 w-3" />ID verified
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {profile?.email ?? "Keep your information up to date so employers can match you accurately."}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="rounded-lg border-border shadow-card">
          <CardContent className="space-y-4 p-6">
            <h3 className="font-display text-base font-semibold tracking-tight">Public details</h3>
            {loadingProfile && session ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : (
              <form onSubmit={save} className="space-y-4">
                <div className="space-y-1.5"><Label>Display name</Label><Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Alex Rivera" /></div>
                <div className="space-y-1.5"><Label>City</Label><Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Portland, OR" maxLength={100} /></div>
                <div className="space-y-1.5"><Label>Short bio</Label><Textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A sentence or two about your interests, skills, and what you're hoping to learn." maxLength={500} /></div>
                <Button type="submit" className="w-full" disabled={!session || updateProfile.isPending}>
                  <Save className="mr-2 h-4 w-4" />{updateProfile.isPending ? "Saving…" : "Save changes"}
                </Button>
              </form>
            )}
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
                  <dd>
                    <Badge
                      variant="outline"
                      className={`rounded-sm px-1.5 py-0 text-[10px] ${
                        verification.isVerified
                          ? "border-success/30 bg-success/10 text-success"
                          : verification.status === "pending_review"
                            ? "border-warning/30 bg-warning/10 text-warning"
                            : "border-destructive/30 bg-destructive/10 text-destructive"
                      }`}
                    >
                      {verificationStatusLabel}
                    </Badge>
                  </dd>

                  <dt className="text-muted-foreground">Tier</dt>
                  <dd className="font-medium">
                    {verification.tier === "minor-restricted" ? "Tier A · 14–15"
                      : verification.tier === "minor-standard" ? "Tier B · 16–17"
                      : verification.tier === "young-adult" ? "Tier C · 18–19"
                      : verification.role === "employer" ? "Employer"
                      : "—"}
                  </dd>

                  <dt className="text-muted-foreground">Age</dt>
                  <dd className="font-medium">{verification.age ?? "—"}</dd>

                  <dt className="text-muted-foreground">Country</dt>
                  <dd className="font-medium">{verification.country}</dd>

                  {verification.guardianEmail && (
                    <>
                      <dt className="text-muted-foreground flex items-center gap-1"><Mail className="h-3.5 w-3.5" />Guardian</dt>
                      <dd className="text-xs">{verification.guardianEmail}</dd>
                    </>
                  )}

                  {verification.verifiedAt && (
                    <>
                      <dt className="text-muted-foreground">Verified on</dt>
                      <dd className="text-xs">{new Date(verification.verifiedAt).toLocaleDateString()}</dd>
                    </>
                  )}
                </dl>

                <Button variant="outline" onClick={() => { reset(); openVerification(); }} className="w-full">
                  <RefreshCw className="mr-2 h-4 w-4" />Re-run verification
                </Button>
              </>
            ) : (
              <p className="rounded-md border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                Not verified yet. The dialog will appear automatically, or you can start verification from the header.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
