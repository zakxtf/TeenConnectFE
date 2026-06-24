import { createFileRoute } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, ShieldCheck, Paperclip, Flag, AlertCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useConversations, useConversationMessages, useSendMessage } from "@/hooks/use-messages";
import { useAuth } from "@/hooks/use-auth";
import { reportMessage } from "@/api/services/reports";
import { toastApiError } from "@/lib/api-errors";
import { format } from "date-fns";

export const Route = createFileRoute("/messages")({
  component: Messages,
  head: () => ({ meta: [{ title: "Messages — TeenConnect" }] }),
});

function formatMessageTime(createdAt: string) {
  try {
    return format(new Date(createdAt), "HH:mm");
  } catch {
    return createdAt;
  }
}

function Messages() {
  const { session } = useAuth();
  const { data: conversationsData, isLoading: loadingConversations, isError, refetch } = useConversations();
  const conversations = useMemo(() => conversationsData?.items ?? [], [conversationsData?.items]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeId && conversations.length > 0) {
      setActiveId(String(conversations[0].id));
    }
  }, [conversations, activeId]);

  const { data: threadData, isLoading: loadingThread } = useConversationMessages(activeId);
  const sendMessageMutation = useSendMessage(activeId);
  const [draft, setDraft] = useState("");

  const activeConversation = conversations.find((c) => String(c.id) === activeId);
  const messages = threadData?.messages ?? [];

  const send = async () => {
    const text = draft.trim();
    if (!text || !activeId) return;
    try {
      await sendMessageMutation.mutateAsync(text);
      setDraft("");
    } catch (err) {
      toastApiError(err, "Could not send message");
    }
  };

  const reportThread = async () => {
    const lastTheirMessage = [...messages].reverse().find((m) => !m.fromMe);
    if (!lastTheirMessage) {
      toast.error("No message to report in this thread.");
      return;
    }
    try {
      await reportMessage(lastTheirMessage.id, { reason: "unsafe_behavior" });
      toast.success(`Reported ${activeConversation?.otherPartyName ?? "thread"}`, {
        description: "Our safety team responds within 24 hours.",
      });
    } catch (err) {
      toastApiError(err, "Could not submit report");
    }
  };

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-10">
        <p className="text-sm text-muted-foreground">Log in to view your messages.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8 md:py-10">
      <header className="mb-6 border-b border-border pb-6">
        <p className="font-display text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Inbox</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">Messages</h1>
        <p className="mt-1 text-sm text-muted-foreground">All conversations are moderated and screened for safety.</p>
      </header>

      {isError && (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <span>Couldn't load conversations.</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      )}

      <div className="grid h-[70vh] grid-cols-1 overflow-hidden rounded-lg border border-border bg-card shadow-card md:grid-cols-[300px_1fr]">
        <aside className="overflow-y-auto border-b border-border md:border-b-0 md:border-r">
          {loadingConversations &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="border-b border-border px-4 py-3">
                <Skeleton className="h-10 w-full" />
              </div>
            ))}

          {!loadingConversations && conversations.length === 0 && (
            <p className="p-4 text-xs text-muted-foreground">No conversations yet. Apply to a job to start messaging.</p>
          )}

          {conversations.map((th) => {
            const id = String(th.id);
            const isActive = activeId === id;
            return (
              <button
                key={id}
                onClick={() => setActiveId(id)}
                className={`flex w-full items-start gap-3 border-b border-border px-4 py-3 text-left transition ${isActive ? "bg-muted/60" : "hover:bg-muted/30"}`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary">
                  {th.otherPartyName.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-sm font-semibold tracking-tight">{th.otherPartyName}</span>
                    {th.unreadCount > 0 && (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[10px] font-medium text-primary-foreground">
                        {th.unreadCount}
                      </span>
                    )}
                  </div>
                  {th.otherPartyRole && <p className="truncate text-[11px] text-muted-foreground">{th.otherPartyRole}</p>}
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{th.lastMessage}</p>
                </div>
              </button>
            );
          })}
        </aside>

        <section className="flex flex-col">
          {activeConversation ? (
            <>
              <header className="flex items-center justify-between border-b border-border px-5 py-3">
                <div>
                  <h2 className="font-display text-sm font-semibold tracking-tight">{activeConversation.otherPartyName}</h2>
                  {activeConversation.otherPartyRole && (
                    <p className="text-[11px] text-muted-foreground">{activeConversation.otherPartyRole}</p>
                  )}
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
                {loadingThread &&
                  Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className={`h-12 ${i % 2 ? "ml-auto w-2/3" : "w-2/3"}`} />
                  ))}

                {!loadingThread &&
                  messages.map((m) => (
                    <div key={String(m.id)} className={`flex ${m.fromMe ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] rounded-lg px-3.5 py-2 text-sm ${m.fromMe ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}>
                        <p className="leading-relaxed">{m.body}</p>
                        <p className={`mt-1 text-[10px] ${m.fromMe ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                          {formatMessageTime(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>

              <form
                onSubmit={(e) => { e.preventDefault(); void send(); }}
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
                <Button type="submit" size="sm" disabled={!draft.trim() || sendMessageMutation.isPending}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
              {loadingConversations ? "Loading…" : "Select a conversation"}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
