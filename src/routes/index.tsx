import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Briefcase,
  MessagesSquare,
  TrendingUp,
  Clock,
  MapPin,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  Calendar,
  Sparkles,
  LifeBuoy,
} from "lucide-react";
import { useState } from "react";
import { useVerification } from "@/hooks/use-verification";
import type { Job } from "@/lib/jobs";
import { ApplyDialog } from "@/components/ApplyDialog";
import { useAuth } from "@/hooks/use-auth";
import { useJobs } from "@/hooks/use-jobs";
import { useMyApplications } from "@/hooks/use-applications";
import { useConversations } from "@/hooks/use-messages";
import { useMyProfile } from "@/hooks/use-profile";

export const Route = createFileRoute("/")({
  component: Dashboard,
  head: () => ({ meta: [{ title: "Dashboard — TeenConnect" }] }),
});

function Dashboard() {
  const { verification } = useVerification();
  const { user } = useAuth();
  const [applyJob, setApplyJob] = useState<Job | null>(null);

  const { data: jobsData, isLoading: loadingJobs } = useJobs({ page: 1, pageSize: 3, sort: "newest" });
  const { data: applicationsData } = useMyApplications({ page: 1, pageSize: 50 });
  const { data: conversationsData } = useConversations(1);
  const { data: profile } = useMyProfile();

  const signedIn = !!user;
  const tierLabel =
    verification?.tier === "minor-restricted" ? "Tier A · ages 14–15"
    : verification?.tier === "minor-standard" ? "Tier B · ages 16–17"
    : verification?.tier === "young-adult" ? "Tier C · ages 18–19"
    : verification?.role === "employer" ? "Employer · verified"
    : "Verification pending";

  const displayName = signedIn
    ? (user?.user_metadata?.full_name?.split(" ")[0] ?? profile?.fullName?.split(" ")[0] ?? verification?.fullName?.split(" ")[0])
    : null;

  const featured = jobsData?.jobs ?? [];
  const applicationCount = applicationsData?.total ?? applicationsData?.items.length ?? 0;
  const pendingApplications = (applicationsData?.items ?? []).filter((a) => a.status === "submitted").length;
  const unreadMessages = (conversationsData?.items ?? []).reduce((sum, c) => sum + c.unreadCount, 0);
  const openMatches = jobsData?.total ?? featured.length;

  const profileStrength = profile?.bio && profile?.city ? 85 : profile?.fullName ? 70 : 50;

  const stats = [
    { label: "Open matches", value: String(openMatches), delta: "Updated live", icon: Briefcase, tint: "text-coral" },
    { label: "Applications", value: String(applicationCount), delta: `${pendingApplications} awaiting reply`, icon: TrendingUp, tint: "text-primary" },
    { label: "Unread messages", value: String(unreadMessages), delta: unreadMessages > 0 ? "Check your inbox" : "All caught up", icon: MessagesSquare, tint: "text-success" },
    { label: "Hours this month", value: "18", delta: "of 24 max allowed", icon: Calendar, tint: "text-amber" },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 md:px-8 md:py-10">
      <header className="relative overflow-hidden rounded-xl border border-border bg-gradient-brand p-6 text-primary-foreground md:p-8">
        <div className="absolute inset-0 bg-dots opacity-50" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-[11px] uppercase tracking-[0.22em] text-primary-foreground/80">Dashboard</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
              {signedIn ? (displayName ? `Welcome back, ${displayName}.` : "Welcome back.") : "Verified work for teens."}
            </h1>
            <p className="mt-1 max-w-lg text-sm text-primary-foreground/85">
              Your verified workspace — opportunities matched to your age tier, with employer and parental oversight built in.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="rounded-full border-white/30 bg-white/10 px-3 py-1 font-normal text-primary-foreground">
              <ShieldCheck className="mr-1.5 h-3 w-3" />{tierLabel}
            </Badge>
            <Button asChild size="sm" variant="secondary">
              <Link to="/jobs">Browse jobs<ArrowRight className="ml-1.5 h-3.5 w-3.5" /></Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{s.label}</span>
              <s.icon className={`h-4 w-4 ${s.tint}`} strokeWidth={1.75} />
            </div>
            <div className="mt-3 font-display text-3xl font-semibold tracking-tight">{s.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{s.delta}</div>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Card className="rounded-lg border-border shadow-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight">Picked for you</h2>
              <p className="text-xs text-muted-foreground">Filtered by tier, schedule limits and proximity</p>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-xs">
              <Link to="/jobs">View all<ArrowUpRight className="ml-1 h-3 w-3" /></Link>
            </Button>
          </div>
          <CardContent className="divide-y divide-border p-0">
            {loadingJobs &&
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-5 py-4">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="mt-2 h-4 w-full" />
                </div>
              ))}

            {!loadingJobs && featured.length === 0 && (
              <p className="px-5 py-8 text-sm text-muted-foreground">No jobs available right now. Check back soon.</p>
            )}

            {featured.map((j) => (
              <div key={j.id} className="group grid grid-cols-[1fr_auto] gap-4 px-5 py-4 transition hover:bg-muted/40">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-semibold tracking-tight">{j.title}</h3>
                    <Badge variant="secondary" className="rounded-sm px-1.5 py-0 text-[10px] font-medium">{j.minAge}+</Badge>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">{j.company}</div>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{j.description}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{j.location}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{j.schedule}</span>
                    <span className="font-medium text-foreground">{j.pay}</span>
                  </div>
                </div>
                <div className="flex items-center">
                  <Button size="sm" onClick={() => setApplyJob(j)}>Apply</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="rounded-lg border-border shadow-card">
            <CardContent className="p-5">
              <h3 className="font-display text-base font-semibold tracking-tight">Profile strength</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Profiles above 80% reply 3× faster.</p>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="font-display text-3xl font-semibold">{profileStrength}<span className="text-base text-muted-foreground">%</span></span>
                <span className="inline-flex items-center gap-1 text-xs text-coral"><Sparkles className="h-3 w-3" />Live score</span>
              </div>
              <Progress value={profileStrength} className="mt-3 h-1.5" />
              <ul className="mt-4 space-y-2 text-sm">
                {!profile?.city && <li className="flex items-center justify-between text-muted-foreground"><span>Add your city</span><span>+8%</span></li>}
                {!profile?.bio && <li className="flex items-center justify-between text-muted-foreground"><span>Write a short bio</span><span>+4%</span></li>}
              </ul>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full"><Link to="/profile">Edit profile</Link></Button>
            </CardContent>
          </Card>

          <Card className="rounded-lg border-border shadow-card">
            <CardContent className="p-5">
              <h3 className="font-display text-base font-semibold tracking-tight">Safety this week</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Automatic checks across your activity</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Identity</dt><dd className="font-medium text-success">{verification?.isVerified ? "Verified" : "Pending"}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Working hours</dt><dd className="font-medium">18 / 24</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Guardian sync</dt><dd className="font-medium">{verification?.guardianEmail ? "On" : "Not required"}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Unread messages</dt><dd className="font-medium">{unreadMessages}</dd></div>
              </dl>
              <Button asChild variant="ghost" size="sm" className="mt-3 w-full text-xs">
                <Link to="/help"><LifeBuoy className="mr-1.5 h-3 w-3" />Visit Help center</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <ApplyDialog job={applyJob} open={!!applyJob} onOpenChange={(o) => !o && setApplyJob(null)} />
    </div>
  );
}
