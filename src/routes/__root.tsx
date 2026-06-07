import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";


import appCss from "../styles.css?url";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { AgeVerificationDialog } from "@/components/AgeVerificationDialog";
import { ApiAuthProvider } from "@/components/ApiAuthProvider";
import { useVerification, resetVerification } from "@/hooks/use-verification";
import { Toaster } from "@/components/ui/sonner";
import { Bell, Search, ShieldCheck, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="font-display text-[11px] uppercase tracking-[0.24em] text-muted-foreground">Error 404</p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">The page you're looking for has moved or never existed.</p>
        <Link to="/" className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Return to dashboard
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">Try again, or come back in a moment.</p>
        <button onClick={() => { router.invalidate(); reset(); }} className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          Retry
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "TeenConnect — Verified work for ages 13–17" },
      { name: "description", content: "TeenConnect connects verified teens with lawful, age-appropriate employment and a moderated community." },
      { property: "og:title", content: "TeenConnect — Verified work for ages 13–17" },
      { property: "og:description", content: "TeenConnect connects verified teens with lawful, age-appropriate employment and a moderated community." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "TeenConnect — Verified work for ages 13–17" },
      { name: "twitter:description", content: "TeenConnect connects verified teens with lawful, age-appropriate employment and a moderated community." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ab43c2d8-6317-4e61-8cbb-44668d3059a2/id-preview-6800374f--a0949071-7c08-4417-b287-0acc54d7e85b.lovable.app-1779969247196.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ab43c2d8-6317-4e61-8cbb-44668d3059a2/id-preview-6800374f--a0949071-7c08-4417-b287-0acc54d7e85b.lovable.app-1779969247196.png" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function HeaderBar() {
  const { verification, requestOpen } = useVerification();
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    const { error } = await signOut();
    if (error) return toast.error(error.message);
    resetVerification();
    toast.success("Logged out");
  };

  const showIdentity = !!user;
  const initials = showIdentity
    ? (user?.user_metadata?.full_name
        ? String(user.user_metadata.full_name).split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase()
        : user?.email?.[0]?.toUpperCase() ?? "U")
    : null;

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-3 backdrop-blur md:px-6">
      <SidebarTrigger className="text-muted-foreground" />
      <div className="hidden h-5 w-px bg-border md:block" />
      <div className="relative hidden max-w-sm flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search jobs, employers, skills" className="h-9 rounded-md border-transparent bg-muted pl-9 text-sm focus-visible:border-input focus-visible:bg-background" />
      </div>
      <div className="ml-auto flex items-center gap-2">
        {showIdentity && verification?.isVerified && (
          <span className="hidden items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success sm:inline-flex">
            <ShieldCheck className="h-3 w-3" /> Verified
          </span>
        )}

        {user ? (
          <>
            {!verification?.isVerified && (
              <Button size="sm" variant="outline" onClick={requestOpen} className="h-8 gap-1.5 px-3 text-xs">
                <ShieldCheck className="h-3.5 w-3.5" /> Verify
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={handleLogout} className="h-8 gap-1.5 px-3 text-xs">
              <LogOut className="h-3.5 w-3.5" /> Log out
            </Button>
          </>
        ) : (
          <>
            <Link to="/login" className="hidden sm:inline-flex">
              <Button size="sm" variant="ghost" className="h-8 px-3 text-xs">Log in</Button>
            </Link>
            <Link to="/signup">
              <Button size="sm" className="h-8 gap-1.5 px-3 text-xs">
                <ShieldCheck className="h-3.5 w-3.5" /> Sign up
              </Button>
            </Link>
          </>
        )}

        <Link to="/help" aria-label="Help center" className="relative flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition hover:text-foreground">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-coral" />
        </Link>
        {showIdentity && (
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
            {initials}
          </div>
        )}
      </div>
    </header>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <ApiAuthProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background">
          <AppSidebar />
          <div className="flex flex-1 flex-col">
            <HeaderBar />
            <main className="flex-1">
              <Outlet />
            </main>
          </div>
        </div>
        <AgeVerificationDialog />
        <Toaster />
      </SidebarProvider>
      </ApiAuthProvider>
    </QueryClientProvider>
  );
}
