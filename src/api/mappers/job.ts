import type { ApiJob } from "@/api/types";
import type { Job } from "@/lib/jobs";
import { formatDistanceToNowStrict } from "date-fns";

function formatPosted(apiJob: ApiJob): string {
  if (apiJob.posted) return apiJob.posted;
  if (!apiJob.postedAt) return "recently";
  try {
    return formatDistanceToNowStrict(new Date(apiJob.postedAt), { addSuffix: false });
  } catch {
    return "recently";
  }
}

export function mapApiJobToJob(apiJob: ApiJob): Job {
  return {
    id: String(apiJob.id),
    title: apiJob.title,
    company: apiJob.company,
    location: apiJob.location,
    pay: apiJob.pay,
    schedule: apiJob.schedule,
    minAge: apiJob.minAge,
    category: apiJob.category,
    tags: apiJob.tags ?? [],
    posted: formatPosted(apiJob),
    remote: apiJob.remote,
    hoursPerWeek: apiJob.hoursPerWeek,
    description: apiJob.description,
    responsibilities: apiJob.responsibilities ?? [],
    requirements: apiJob.requirements ?? [],
    perks: apiJob.perks ?? [],
    accent: apiJob.accent ?? "coral",
  };
}

export function mapApiJobsToJobs(items: ApiJob[]): Job[] {
  return items.map(mapApiJobToJob);
}
