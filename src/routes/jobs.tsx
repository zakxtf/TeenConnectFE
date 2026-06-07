import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  MapPin,
  Clock,
  Search,
  SlidersHorizontal,
  ShieldCheck,
  Building2,
  Sparkles,
  CheckCircle2,
  Briefcase,
  X,
  AlertCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { Job } from "@/lib/jobs";
import { ApplyDialog } from "@/components/ApplyDialog";
import { useJobs } from "@/hooks/use-jobs";
import { useAppliedJobIds } from "@/hooks/use-applications";
import type { JobsQueryParams } from "@/api/types";

export const Route = createFileRoute("/jobs")({
  component: Jobs,
  head: () => ({
    meta: [
      { title: "Jobs — TeenConnect" },
      { name: "description", content: "Browse identity-verified, age-appropriate jobs vetted for teen labor compliance." },
    ],
  }),
});

const categories = ["All", "Hospitality", "Tutoring", "Creative", "Outdoor"];

const accentClass: Record<Job["accent"], string> = {
  coral: "bg-coral/15 text-coral",
  mint: "bg-mint/20 text-foreground",
  sky: "bg-sky/20 text-foreground",
  amber: "bg-amber/20 text-foreground",
};

function Jobs() {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [minAgeFilter, setMinAgeFilter] = useState<string>("any");
  const [hoursFilter, setHoursFilter] = useState<string>("any");
  const [postedFilter, setPostedFilter] = useState<string>("any");
  const [openJob, setOpenJob] = useState<Job | null>(null);
  const [applyJob, setApplyJob] = useState<Job | null>(null);

  const queryParams = useMemo((): JobsQueryParams => ({
    q: q.trim() || undefined,
    category: cat !== "All" ? cat : undefined,
    remote: remoteOnly ? true : undefined,
    minAge: minAgeFilter !== "any" ? parseInt(minAgeFilter, 10) : undefined,
    hoursPerWeek: hoursFilter !== "any" ? (hoursFilter as JobsQueryParams["hoursPerWeek"]) : undefined,
    postedWithin: postedFilter !== "any" ? (postedFilter as JobsQueryParams["postedWithin"]) : undefined,
    page: 1,
    pageSize: 50,
    sort: "newest",
  }), [cat, q, remoteOnly, minAgeFilter, hoursFilter, postedFilter]);

  const { data, isLoading, isError, refetch } = useJobs(queryParams);
  const { appliedIds, refetch: refetchApplications } = useAppliedJobIds();

  const jobs = data?.jobs ?? [];
  const total = data?.total ?? jobs.length;

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (remoteOnly) count++;
    if (minAgeFilter !== "any") count++;
    if (hoursFilter !== "any") count++;
    if (postedFilter !== "any") count++;
    return count;
  }, [remoteOnly, minAgeFilter, hoursFilter, postedFilter]);

  const clearFilters = () => {
    setRemoteOnly(false);
    setMinAgeFilter("any");
    setHoursFilter("any");
    setPostedFilter("any");
  };

  const startApply = (j: Job) => {
    setOpenJob(null);
    setApplyJob(j);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 md:px-8 md:py-10">
      <header className="relative overflow-hidden rounded-xl border border-border bg-gradient-brand p-6 text-primary-foreground md:p-8">
        <div className="absolute inset-0 bg-dots opacity-50" />
        <div className="relative">
          <p className="font-display text-[11px] uppercase tracking-[0.22em] text-primary-foreground/80">Opportunities</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
            Real jobs. Real verified employers.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-primary-foreground/85">
            Every employer is background-checked. Every listing reviewed for hour limits and youth-labor compliance in your region.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1"><ShieldCheck className="h-3 w-3" />ID verified</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1"><Sparkles className="h-3 w-3" />Tier-matched</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1"><Briefcase className="h-3 w-3" />{total} active roles</span>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title, company or city"
            className="h-10 rounded-md border-border bg-card pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={remoteOnly ? "default" : "outline"}
            size="sm"
            className="h-10"
            onClick={() => setRemoteOnly((r) => !r)}
          >
            <SlidersHorizontal className="mr-2 h-4 w-4" />Remote only
          </Button>

          <Select value={minAgeFilter} onValueChange={setMinAgeFilter}>
            <SelectTrigger className="h-10 w-[140px] border-border bg-card text-xs">
              <SelectValue placeholder="Min age" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any age</SelectItem>
              <SelectItem value="14">14+</SelectItem>
              <SelectItem value="15">15+</SelectItem>
              <SelectItem value="16">16+</SelectItem>
            </SelectContent>
          </Select>

          <Select value={hoursFilter} onValueChange={setHoursFilter}>
            <SelectTrigger className="h-10 w-[150px] border-border bg-card text-xs">
              <SelectValue placeholder="Hours/wk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any hours</SelectItem>
              <SelectItem value="under10">Under 10 hrs</SelectItem>
              <SelectItem value="10to20">10-20 hrs</SelectItem>
              <SelectItem value="20plus">20+ hrs</SelectItem>
            </SelectContent>
          </Select>

          <Select value={postedFilter} onValueChange={setPostedFilter}>
            <SelectTrigger className="h-10 w-[150px] border-border bg-card text-xs">
              <SelectValue placeholder="Posted" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any time</SelectItem>
              <SelectItem value="24h">Last 24 hours</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
            </SelectContent>
          </Select>

          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" className="h-10 text-muted-foreground" onClick={clearFilters}>
              <X className="mr-1 h-4 w-4" />Clear ({activeFilterCount})
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              cat === c
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {isError && (
        <div className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <span>Couldn't load jobs.</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        {isLoading ? "Loading…" : `${jobs.length} result${jobs.length === 1 ? "" : "s"}`}
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="rounded-lg border-border p-5">
              <Skeleton className="h-10 w-10 rounded-md" />
              <Skeleton className="mt-3 h-5 w-2/3" />
              <Skeleton className="mt-2 h-4 w-full" />
              <Skeleton className="mt-4 h-16 w-full" />
            </Card>
          ))}

        {!isLoading && jobs.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No jobs match your filters. Try clearing filters or check back soon.
          </div>
        )}

        {!isLoading &&
          jobs.map((j) => {
            const isApplied = appliedIds.includes(j.id);
            return (
              <Card key={j.id} className="group flex flex-col rounded-lg border-border p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${accentClass[j.accent]}`}>
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-semibold tracking-tight">{j.title}</h3>
                      <p className="text-sm text-muted-foreground">{j.company}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="rounded-sm border-primary/30 bg-primary/5 px-1.5 py-0 text-[10px] font-medium text-primary">{j.minAge}+</Badge>
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{j.description}</p>

                <dl className="mt-4 grid grid-cols-2 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{j.location}</div>
                  <div className="flex items-center gap-1.5"><Clock className="h-3 w-3" />{j.schedule}</div>
                  <div className="font-medium text-foreground">{j.pay}</div>
                  <div className="flex items-center gap-1.5 text-success"><ShieldCheck className="h-3 w-3" />Vetted</div>
                </dl>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {j.tags.map((t) => (
                    <span key={t} className="rounded-sm bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">{t}</span>
                  ))}
                </div>
                <div className="mt-auto flex items-center justify-between pt-5">
                  <span className="text-[11px] text-muted-foreground">Posted {j.posted} ago</span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setOpenJob(j)}>Details</Button>
                    <Button size="sm" onClick={() => startApply(j)} disabled={isApplied}>
                      {isApplied ? (<><CheckCircle2 className="mr-1 h-3.5 w-3.5" />Applied</>) : "Apply"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
      </div>

      <Sheet open={!!openJob} onOpenChange={(o) => !o && setOpenJob(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {openJob && (
            <>
              <SheetHeader>
                <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-md ${accentClass[openJob.accent]}`}>
                  <Building2 className="h-4 w-4" />
                </div>
                <SheetTitle className="font-display text-2xl">{openJob.title}</SheetTitle>
                <SheetDescription>{openJob.company} · {openJob.location}</SheetDescription>
              </SheetHeader>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-md border border-border bg-muted/30 p-4 text-sm">
                <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Pay</p><p className="font-medium">{openJob.pay}</p></div>
                <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Schedule</p><p className="font-medium">{openJob.schedule}</p></div>
                <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Min age</p><p className="font-medium">{openJob.minAge}+</p></div>
                <div><p className="text-[10px] uppercase tracking-wider text-muted-foreground">Hours / week</p><p className="font-medium">{openJob.hoursPerWeek}</p></div>
              </div>

              <section className="mt-5">
                <h3 className="font-display text-sm font-semibold tracking-tight">About the role</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{openJob.description}</p>
              </section>

              <section className="mt-5">
                <h3 className="font-display text-sm font-semibold tracking-tight">What you'll do</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                  {openJob.responsibilities.map((r) => (
                    <li key={r} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />{r}</li>
                  ))}
                </ul>
              </section>

              <section className="mt-5">
                <h3 className="font-display text-sm font-semibold tracking-tight">What we're looking for</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                  {openJob.requirements.map((r) => (
                    <li key={r} className="flex gap-2"><Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />{r}</li>
                  ))}
                </ul>
              </section>

              <section className="mt-5">
                <h3 className="font-display text-sm font-semibold tracking-tight">Perks</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {openJob.perks.map((p) => (
                    <span key={p} className="rounded-sm bg-coral/10 px-2 py-1 text-[11px] font-medium text-coral">{p}</span>
                  ))}
                </div>
              </section>

              <div className="mt-6 flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setOpenJob(null)}>Close</Button>
                <Button className="flex-1" onClick={() => startApply(openJob)} disabled={appliedIds.includes(openJob.id)}>
                  {appliedIds.includes(openJob.id) ? "Applied" : "Apply now"}
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <ApplyDialog
        job={applyJob}
        open={!!applyJob}
        onOpenChange={(o) => {
          if (!o) {
            setApplyJob(null);
            void refetchApplications();
          }
        }}
      />
    </div>
  );
}
