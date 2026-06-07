import { createFileRoute } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, ShieldCheck, Paperclip, Flag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/messages")({
  component: Messages,
  head: () => ({ meta: [{ title: "Messages — TeenConnect" }] }),
});

type Msg = { from: "me" | "them"; text: string; at: string };

const initialThreads: { name: string; role: string; last: string; unread: number; messages: Msg[] }[] = [
  {
    name: "Bloom Café", role: "Hiring manager", unread: 2,
    last: "Thanks for applying! Are you free Saturday?",
    messages: [
      { from: "them", text: "Hi! Thanks for applying to the weekend role.", at: "09:12" },
      { from: "them", text: "Are you available this Saturday around 10am for a short chat?", at: "09:12" },
      { from: "me", text: "Yes, that works for me.", at: "09:30" },
    ],
  },
  {
    name: "Indie Studio", role: "Creative lead", unread: 0,
    last: "We loved your portfolio. Quick question…",
    messages: [
      { from: "them", text: "We loved your portfolio.", at: "Yesterday" },
      { from: "them", text: "Quick question — do you have time after school on Tuesdays?", at: "Yesterday" },
    ],
  },
  {
    name: "Westside Library", role: "Programs coordinator", unread: 1,
    last: "Welcome aboard — see attached schedule.",
    messages: [{ from: "them", text: "Welcome aboard — see attached schedule.", at: "Mon" }],
  },
];

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function Messages() {
  const [threads, setThreads] = useState(initialThreads);
  const [active, setActive] = useState(0);
  const [draft, setDraft] = useState("");
  const t = threads[active];

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setThreads((prev) =>
      prev.map((th, i) =>
        i === active ? { ...th, messages: [...th.messages, { from: "me", text, at: nowTime() }], last: text } : th,
      ),
    );
    setDraft("");
  };

  const reportThread = () => {
    toast.success(`Reported ${t.name}`, { description: "Our safety team responds within 24 hours." });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-10">
      <header className="mb-6 border-b border-border pb-6">
        <p className="font-display text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Inbox</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">All conversations are moderated and screened for safety.</p>
      </header>

      <div className="grid h-[70vh] grid-cols-1 overflow-hidden rounded-lg border border-border bg-card shadow-card md:grid-cols-[300px_1fr]">
        <aside className="overflow-y-auto border-b border-border md:border-b-0 md:border-r">
          {threads.map((th, i) => (
            <button
              key={th.name}
              onClick={() => setActive(i)}
              className={`flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition ${active === i ? "bg-muted/60" : "hover:bg-muted/30"}`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
                {th.name.split(" ").map(p => p[0]).slice(0, 2).join("")}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-display text-sm font-semibold tracking-tight">{th.name}</span>
                  {th.unread > 0 && <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[10px] font-medium text-primary-foreground">{th.unread}</span>}
                </div>
                <p className="truncate text-[11px] text-muted-foreground">{th.role}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{th.last}</p>
              </div>
            </button>
          ))}
        </aside>

        <section className="flex flex-col">
          <header className="flex items-center justify-between border-b border-border px-5 py-3">
            <div>
              <h2 className="font-display text-sm font-semibold tracking-tight">{t.name}</h2>
              <p className="text-[11px] text-muted-foreground">{t.role}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                <ShieldCheck className="h-3 w-3" /> Verified employer
              </span>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={reportThread} aria-label="Report">
                <Flag className="h-4 w-4" />
              </Button>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 px-5 py-4">
            {t.messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-lg px-3.5 py-2 text-sm ${m.from === "me" ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}>
                  <p className="leading-relaxed">{m.text}</p>
                  <p className={`mt-1 text-[10px] ${m.from === "me" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{m.at}</p>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex items-center gap-2 border-t border-border bg-card px-3 py-3"
          >
            <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground" onClick={() => toast("Attachments coming soon")} aria-label="Attach">
              <Paperclip className="h-4 w-4" />
            </Button>
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a reply…"
              className="h-9 flex-1 rounded-md border-border"
              maxLength={1000}
            />
            <Button type="submit" size="sm" disabled={!draft.trim()}><Send className="h-4 w-4" /></Button>
          </form>
        </section>
      </div>
    </div>
  );
}
