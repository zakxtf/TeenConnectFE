import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LifeBuoy, Mail, MessageCircle, ShieldAlert, BookOpen, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CommunityGuidelinesPanel } from "@/components/CommunityGuidelinesPanel";
import { createSupportTicket } from "@/api/services/support";
import { toastApiError } from "@/lib/api-errors";

export const Route = createFileRoute("/help")({
  component: Help,
  head: () => ({
    meta: [
      { title: "Help Center — TeenConnect" },
      { name: "description", content: "FAQ, safety reporting, and direct contact with the TeenConnect support team." },
    ],
  }),
});

const FAQ = [
  {
    q: "How does ID verification work?",
    a: "We collect your full name, date of birth, country, a Government or Student ID number, and a selfie holding your ID. A trained moderator reviews each submission — usually within 1 business day.",
  },
  {
    q: "I'm under 16. What does my parent need to do?",
    a: "During sign-up you'll enter your guardian's name and email. They get a one-click confirmation link, plus a weekly activity digest. They can withdraw consent any time from that email.",
  },
  {
    q: "How do you stop unsafe employers?",
    a: "Every employer passes business registration + identity verification before posting. Messages are scanned for off-platform contact requests, location pressure, and payment scams. Repeat flags = permanent ban.",
  },
  {
    q: "What if an employer asks me to message them off TeenConnect?",
    a: "Don't. Tap the flag icon on the message — we respond within 24 hours and pause the employer's account during review.",
  },
  {
    q: "Why was my application blocked?",
    a: "Most blocks are because the role would push you over your region's legal weekly hour limit, or the role requires an age tier above yours. The block screen shows the reason.",
  },
  {
    q: "How do I delete my account and data?",
    a: "Profile → Identity verification → Re-run / Delete. Your ID image and number are wiped within 7 days; an anonymized record of the deletion is kept for legal compliance.",
  },
];

function Help() {
  const [topic, setTopic] = useState("General");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [sending, setSending] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !message.trim()) {
      toast.error("Add an email and a short message.");
      return;
    }
    setSending(true);
    try {
      await createSupportTicket({ topic, email, message: message.trim() });
      toast.success("Message sent", { description: "Our team replies within 1 business day." });
      setMessage("");
    } catch (err) {
      toastApiError(err, "Could not send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 md:px-8 md:py-10">
      <header className="overflow-hidden rounded-xl border border-border bg-gradient-to-br from-primary via-primary to-accent-blue p-6 text-primary-foreground md:p-10">
        <div className="flex items-center gap-2 text-primary-foreground/80">
          <LifeBuoy className="h-4 w-4" />
          <p className="font-display text-[11px] uppercase tracking-[0.22em]">Help center</p>
        </div>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
          We've got your back.
        </h1>
        <p className="mt-2 max-w-xl text-sm text-primary-foreground/80">
          Real humans, fast replies. Search common questions, review safety rules, or message our team directly.
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-3">
        {[
          { icon: BookOpen, label: "Guides & FAQ", desc: "Sign-up, applications, payouts" },
          { icon: ShieldAlert, label: "Report unsafe behavior", desc: "Reviewed within 24 hours" },
          { icon: MessageCircle, label: "Message support", desc: "Avg. reply: 6 business hours" },
        ].map((c) => (
          <Card key={c.label} className="rounded-lg border-border shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
            <CardContent className="flex items-start gap-3 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-coral/15 text-coral">
                <c.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold tracking-tight">{c.label}</p>
                <p className="text-xs text-muted-foreground">{c.desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="rounded-lg border-border shadow-card">
          <CardContent className="p-5">
            <h2 className="font-display text-lg font-semibold tracking-tight">Frequently asked</h2>
            <p className="text-xs text-muted-foreground">Tap any question.</p>
            <Accordion type="single" collapsible className="mt-3">
              {FAQ.map((f, i) => (
                <AccordionItem key={i} value={`q-${i}`}>
                  <AccordionTrigger className="text-left text-sm font-medium">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <Card className="rounded-lg border-border shadow-card">
          <CardContent className="p-5">
            <h2 className="font-display text-lg font-semibold tracking-tight">Message the team</h2>
            <p className="text-xs text-muted-foreground">Average reply in 6 business hours.</p>
            <form onSubmit={send} className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="topic">Topic</Label>
                <select
                  id="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option>General</option>
                  <option>Verification trouble</option>
                  <option>Report an employer</option>
                  <option>Guardian / parent question</option>
                  <option>Payment / hours</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Your email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="msg">Message</Label>
                <Textarea id="msg" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What's going on?" maxLength={1000} />
              </div>
              <Button type="submit" className="w-full" disabled={sending}><Send className="mr-2 h-4 w-4" />{sending ? "Sending…" : "Send"}</Button>
              <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
                <Mail className="h-3 w-3" /> Or email safety@teenconnect.app
              </p>
            </form>
          </CardContent>
        </Card>
      </div>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold tracking-tight">Community guidelines</h2>
        <CommunityGuidelinesPanel />
      </section>
    </div>
  );
}
