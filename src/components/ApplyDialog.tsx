import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { applyToJob, type Job } from "@/lib/jobs";
import { useVerification } from "@/components/AgeVerificationDialog";

export function ApplyDialog({
  job,
  open,
  onOpenChange,
}: {
  job: Job | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const { verification } = useVerification();
  const [note, setNote] = useState("");
  const [availability, setAvailability] = useState("");
  const [agreeRules, setAgreeRules] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!job) return null;

  const tooYoung = verification?.age != null && verification.age < job.minAge;
  const needsGuardian = verification?.tier === "minor-restricted";
  const canSubmit = !!verification && !tooYoung && agreeRules && availability.trim().length > 0;

  const handleSubmit = () => {
    applyToJob(job.id);
    setSubmitted(true);
    toast.success(`Application sent to ${job.company}`, {
      description: "You'll get a reply in Messages within 2 business days.",
    });
  };

  const handleClose = (o: boolean) => {
    if (!o) {
      setSubmitted(false);
      setNote("");
      setAvailability("");
      setAgreeRules(false);
    }
    onOpenChange(o);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {submitted ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <DialogTitle className="font-display text-2xl">Application sent</DialogTitle>
            <DialogDescription className="max-w-xs">
              {job.company} will reply in your Messages inbox. Average response time on this listing is under 48 hours.
            </DialogDescription>
            <Button onClick={() => handleClose(false)} className="mt-2">Done</Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-xl">Apply to {job.title}</DialogTitle>
              <DialogDescription>
                {job.company} · {job.location} · {job.pay}
              </DialogDescription>
            </DialogHeader>

            {!verification && (
              <div className="rounded-md border border-warning/40 bg-warning/10 p-3 text-xs">
                Complete identity verification first to apply.
              </div>
            )}

            {tooYoung && (
              <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive">
                This role requires age {job.minAge}+. Browse our other listings for your tier.
              </div>
            )}

            {needsGuardian && !tooYoung && (
              <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-xs">
                Because you're under 16, your guardian will be CC'd on the offer email if you're hired.
              </div>
            )}

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="avail">When can you start?</Label>
                <Input
                  id="avail"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  placeholder="e.g. Saturdays from Nov 2"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="note">Quick intro (optional)</Label>
                <Textarea
                  id="note"
                  rows={4}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="A sentence or two about why this role fits you."
                  maxLength={400}
                />
                <p className="text-[10px] text-muted-foreground">{note.length}/400</p>
              </div>

              <label className="flex items-start gap-2 text-xs text-muted-foreground">
                <Checkbox checked={agreeRules} onCheckedChange={(c) => setAgreeRules(c === true)} className="mt-0.5" />
                <span>
                  I'll keep all conversations on TeenConnect and follow the Community Guidelines.
                </span>
              </label>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => handleClose(false)}>Cancel</Button>
              <Button onClick={handleSubmit} disabled={!canSubmit}>
                <Send className="mr-2 h-4 w-4" />Send application
              </Button>
            </DialogFooter>

            <p className="flex items-center justify-center gap-1.5 pt-1 text-[10px] text-muted-foreground">
              <ShieldCheck className="h-3 w-3" /> Verified employer · screened by TeenConnect moderators
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
