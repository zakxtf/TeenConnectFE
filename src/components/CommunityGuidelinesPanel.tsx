import { COMMUNITY_GUIDELINES, SAFETY_POLICY } from "@/lib/community";
import { ShieldCheck, Sparkles } from "lucide-react";

export function CommunityGuidelinesPanel({ compact = false }: { compact?: boolean }) {
  return (
    <div className="space-y-4">
      <div className={`space-y-3 ${compact ? "max-h-64 overflow-y-auto pr-2" : ""}`}>
        {COMMUNITY_GUIDELINES.map((g, i) => (
          <div key={g.title} className="flex gap-3 rounded-md border border-border bg-card p-3">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-coral/15 font-display text-xs font-semibold text-coral">
              {i + 1}
            </div>
            <div>
              <p className="font-display text-sm font-semibold tracking-tight">{g.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{g.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-md border border-primary/20 bg-primary/5 p-4">
        <div className="flex items-center gap-2 text-primary">
          <ShieldCheck className="h-4 w-4" />
          <p className="font-display text-sm font-semibold tracking-tight">How we keep you safe</p>
        </div>
        <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
          {SAFETY_POLICY.map((p) => (
            <li key={p} className="flex gap-2">
              <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
