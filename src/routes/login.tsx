import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "@/hooks/use-auth";
import { googleOAuth } from "@/api/services/auth";
import { buildGoogleAuthUrl, clearOAuthCallbackParams, parseOAuthCallback } from "@/lib/google-oauth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { ApiError } from "@/api/errors";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — TeenConnect" },
      { name: "description", content: "Log in to your TeenConnect account." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const { code } = parseOAuthCallback();
    if (!code) return;

    setLoading(true);
    googleOAuth({ code, redirectUri: window.location.origin + "/login" })
      .then(() => {
        clearOAuthCallbackParams();
        toast.success("Welcome back");
        navigate({ to: "/" });
      })
      .catch((err) => {
        clearOAuthCallbackParams();
        toast.error(err instanceof ApiError ? err.message : "Google sign-in failed");
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back");
      navigate({ to: "/" });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = () => {
    const url = buildGoogleAuthUrl(window.location.origin + "/login");
    if (!url) {
      toast.error("Google sign-in is not configured");
      return;
    }
    window.location.href = url;
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-primary" />
        <span className="font-display text-sm font-semibold tracking-tight">TeenConnect</span>
      </div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">Log in to continue to your dashboard.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wider text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> or <div className="h-px flex-1 bg-border" />
      </div>

      <Button variant="outline" onClick={onGoogle} className="w-full" disabled={loading}>
        Continue with Google
      </Button>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to TeenConnect?{" "}
        <Link to="/signup" className="font-medium text-primary hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
