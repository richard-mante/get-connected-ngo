"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { usePathname } from "next/navigation";
import { PWAControls } from "./PWAControls";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  FolderLibraryIcon,
  BookOpen01Icon,
  Calendar03Icon,
  Image01Icon,
  Mail01Icon,
  TeamWorkIcon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";

type NavigationItem = { label: string; href: string; icon: ComponentProps<typeof HugeiconsIcon>["icon"]; group?: string; type?: "program" | "event" };
type StaffRole = "owner" | "admin" | "editor";
const API = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8787").replace(/\/$/, "");
const editorNavigation = new Set(["Overview", "Content library", "Programs", "Events", "Media gallery"]);

const navigation: NavigationItem[] = [
  { label: "Overview", href: "/", icon: Home01Icon, group: "WORKSPACE" },
  { label: "Content library", href: "/content", icon: FolderLibraryIcon },
  { label: "Programs", href: "/content?type=program", icon: BookOpen01Icon, type: "program" },
  { label: "Opportunities", href: "/opportunities", icon: BookOpen01Icon },
  { label: "Events", href: "/content?type=event", icon: Calendar03Icon, type: "event" },
  { label: "Media gallery", href: "/media", icon: Image01Icon, group: "LIBRARY" },
  { label: "Contact inbox", href: "/enquiries", icon: Mail01Icon },
  { label: "Community", href: "/community-registrations", icon: TeamWorkIcon },
  { label: "Mentorship", href: "/mentorship-submissions", icon: BookOpen01Icon },
  { label: "Session registrations", href: "/mentorship-session-registrations", icon: BookOpen01Icon },
  { label: "Organization settings", href: "/settings", icon: Settings01Icon, group: "SETTINGS" },
  { label: "Staff access", href: "/staff", icon: TeamWorkIcon },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [contentType, setContentType] = useState("");
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  const [staffRoleLoaded, setStaffRoleLoaded] = useState(false);\n  const [staffEmail, setStaffEmail] = useState("");\n  const isPublicAuthPage = ["/login", "/invite", "/setup"].includes(pathname);
  useEffect(() => {
    let active = true;
    fetch(`${API}/api/v1/auth/session`, { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load staff session.");
        return response.json() as Promise<{ user?: { role: StaffRole; email: string } }>;
      })
      .then((data) => { if (active) setStaffRole(data.user?.role ?? null); })
      .catch(() => { if (active) setStaffRole(null); })
      .finally(() => { if (active) setStaffRoleLoaded(true); });
    return () => { active = false; };
  }, [isPublicAuthPage]);
  useEffect(() => {
    const syncContentType = () => setContentType(new URLSearchParams(window.location.search).get("type") ?? "");
    syncContentType();
    window.addEventListener("popstate", syncContentType);
    return () => window.removeEventListener("popstate", syncContentType);
  }, [pathname]);
  const visibleNavigation = navigation.filter((item) => {
    if (!staffRoleLoaded || staffRole === null || staffRole === "editor") return editorNavigation.has(item.label);
    if (staffRole === "admin") return item.label !== "Staff access";
    return true;
  });
  const currentSection = pathname === "/" ? "Overview"
    : pathname.startsWith("/content") ? (contentType === "program" ? "Programs" : contentType === "event" ? "Events" : pathname.includes("/new") || pathname.split("/").length > 2 ? "Content editor" : "Content library")
    : pathname.startsWith("/opportunities") ? "Opportunities"
    : pathname.startsWith("/community-registrations") ? "Community registrations"
    : pathname.startsWith("/mentorship-submissions") ? "Mentorship submissions"
    : pathname.startsWith("/mentorship-session-registrations") ? "Session registrations"
    : pathname.startsWith("/media") ? "Media gallery"
    : pathname.startsWith("/enquiries") ? "Contact inbox"
    : pathname.startsWith("/settings") ? "Organization settings"
    : pathname.startsWith("/staff") ? "Staff access"
    : "Workspace";
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/" aria-label="Get Connected admin home">
          <img className="admin-brand-logo" src="/brand-logo.svg" alt="Get Connected" />
          <span className="admin-brand-caption">CONTENT STUDIO</span>
        </a>
        <nav aria-label="Admin navigation">
          {visibleNavigation.map((item) => {
            const active = item.href === "/" ? pathname === "/" : item.type ? pathname.startsWith("/content") && contentType === item.type : item.href === "/content" ? pathname.startsWith("/content") && !["program", "event"].includes(contentType) : pathname.startsWith(item.href);
            return (
            <div key={item.href}>
              {item.group && <p className="admin-nav-group">{item.group}</p>}
              <a className={active ? "admin-nav-link active" : "admin-nav-link"} href={item.href} aria-current={active ? "page" : undefined} onClick={() => item.type && setContentType(item.type)}>
                <span aria-hidden="true"><HugeiconsIcon icon={item.icon} size={19} strokeWidth={1.7} /></span>
                {item.label}
              </a>
            </div>
            );
          })}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-status-dot" /> CMS workspace
          <small>Get Connected NGO</small>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <span>Get Connected <span>/</span> Workspace <span>/</span> <strong>{currentSection}</strong></span>
          <div className="admin-topbar-actions"><span>{staffEmail}</span><button type="button" onClick={() => void signOut()}>Sign out</button><PWAControls /></div>
        </header>
        {children}
      </div>
    </div>
  );
}
