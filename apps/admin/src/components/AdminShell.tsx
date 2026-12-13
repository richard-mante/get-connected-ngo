"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  WebDesign01Icon,
  FolderLibraryIcon,
  BookOpen01Icon,
  Calendar03Icon,
  Image01Icon,
  Mail01Icon,
  TeamWorkIcon,
  Settings01Icon,
  ArrowRight02Icon,
} from "@hugeicons/core-free-icons";

type NavigationItem = { label: string; href: string; icon: ComponentProps<typeof HugeiconsIcon>["icon"]; group?: string; type?: "program" | "event" };

const navigation: NavigationItem[] = [
  { label: "Overview", href: "/", icon: Home01Icon, group: "WORKSPACE" },
  { label: "Website content", href: "/website-content", icon: WebDesign01Icon },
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
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [contentType, setContentType] = useState("");
  useEffect(() => {
    const syncContentType = () => setContentType(new URLSearchParams(window.location.search).get("type") ?? "");
    syncContentType();
    window.addEventListener("popstate", syncContentType);
    return () => window.removeEventListener("popstate", syncContentType);
  }, [pathname]);
  const currentSection = pathname === "/" ? "Overview"
    : pathname.startsWith("/website-content") ? "Website content"
    : pathname.startsWith("/content") ? (contentType === "program" ? "Programs" : contentType === "event" ? "Events" : pathname.includes("/new") || pathname.split("/").length > 2 ? "Content editor" : "Content library")
    : pathname.startsWith("/opportunities") ? "Opportunities"
    : pathname.startsWith("/community-registrations") ? "Community registrations"
    : pathname.startsWith("/mentorship-submissions") ? "Mentorship submissions"
    : pathname.startsWith("/mentorship-session-registrations") ? "Session registrations"
    : pathname.startsWith("/media") ? "Media gallery"
    : pathname.startsWith("/enquiries") ? "Contact inbox"
    : pathname.startsWith("/settings") ? "Organization settings"
    : "Workspace";
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/" aria-label="Get Connected admin home">
          <img className="admin-brand-logo" src="/brand-logo.svg" alt="Get Connected" />
          <span className="admin-brand-caption">CONTENT STUDIO</span>
        </a>
        <nav aria-label="Admin navigation">
          {navigation.map((item) => {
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
          <a href="/website-content">Edit website <HugeiconsIcon icon={ArrowRight02Icon} size={15} strokeWidth={1.7} /></a>
        </header>
        {children}
      </div>
    </div>
  );
}
