import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Briefcase, MessagesSquare, UserCircle2, ShieldCheck, LifeBuoy } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useVerification } from "@/hooks/use-verification";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Jobs", url: "/jobs", icon: Briefcase },
  { title: "Messages", url: "/messages", icon: MessagesSquare },
  { title: "Profile", url: "/profile", icon: UserCircle2 },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { verification } = useVerification();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <span className="font-display text-sm font-bold">TC</span>
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-display text-[15px] font-semibold tracking-tight text-sidebar-foreground">TeenConnect</div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-sidebar-foreground/55">est. 2026</div>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="px-2 text-[10px] uppercase tracking-[0.16em] text-sidebar-foreground/50">Workspace</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                      className="h-10 rounded-md text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-foreground data-[active=true]:before:absolute data-[active=true]:before:left-0 data-[active=true]:before:top-2 data-[active=true]:before:bottom-2 data-[active=true]:before:w-[3px] data-[active=true]:before:rounded-full data-[active=true]:before:bg-sidebar-primary relative"
                    >
                      <Link to={item.url} className="flex items-center gap-3">
                        <item.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                        {!collapsed && <span className="text-sm font-medium">{item.title}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-6">
          {!collapsed && <SidebarGroupLabel className="px-2 text-[10px] uppercase tracking-[0.16em] text-sidebar-foreground/50">Support</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Help center" isActive={pathname === "/help"} className="h-10 rounded-md text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-foreground">
                  <Link to="/help" className="flex items-center gap-3">
                    <LifeBuoy className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    {!collapsed && <span className="text-sm font-medium">Help center</span>}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        {!collapsed && (
          <div className="rounded-md border border-sidebar-border bg-sidebar-accent/40 p-3">
            <div className="flex items-center gap-2 text-sidebar-foreground">
              <ShieldCheck className="h-4 w-4 text-sidebar-primary" />
              <span className="text-xs font-semibold">
                {verification?.isVerified
                  ? (verification.role === "employer" ? "Employer verified" : "ID verified")
                  : verification?.status === "pending_review"
                    ? "Verification pending"
                    : "Verification required"}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-snug text-sidebar-foreground/65">
              {verification
                ? verification.role === "employer"
                  ? `${verification.country}`
                  : `${verification.tier === "minor-restricted" ? "Tier A · 14–15" : verification.tier === "minor-standard" ? "Tier B · 16–17" : verification.tier === "young-adult" ? "Tier C · 18–19" : "Employee"} · ${verification.country}`
                : "Complete identity check to unlock applications."}
            </p>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
