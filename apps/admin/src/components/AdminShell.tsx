import { HugeiconsIcon } from "@hugeicons/react";
import {
  Home01Icon,
  WebDesign01Icon,
  FolderLibraryIcon,
  BookOpen01Icon,
  Calendar03Icon,
  Image01Icon,
  Mail01Icon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";

const navigation = [
  { label: "Overview", href: "/", icon: Home01Icon, group: "WORKSPACE" },
  { label: "Website content", href: "/website-content", icon: WebDesign01Icon },
  { label: "Content library", href: "/content", icon: FolderLibraryIcon },
  { label: "Programs", href: "/content?type=program", icon: BookOpen01Icon },
  { label: "Events", href: "/content?type=event", icon: Calendar03Icon },
  { label: "Media gallery", href: "/media", icon: Image01Icon, group: "LIBRARY" },
  { label: "Contact inbox", href: "/enquiries", icon: Mail01Icon },
  { label: "Organization settings", href: "/settings", icon: Settings01Icon, group: "SETTINGS" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/" aria-label="Get Connected admin home">
          <img className="admin-brand-logo" src="/brand-logo.svg" alt="Get Connected" />
          <span className="admin-brand-caption">CONTENT STUDIO</span>
        </a>
        <nav aria-label="Admin navigation">
          {navigation.map((item, index) => (
            <div key={item.href}>
              {item.group && <p className="admin-nav-group">{item.group}</p>}
              <a className={index === 0 ? "admin-nav-link overview-link" : "admin-nav-link"} href={item.href}>
                <span aria-hidden="true"><HugeiconsIcon icon={item.icon} size={19} strokeWidth={1.7} /></span>
                {item.label}
              </a>
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-status-dot" /> CMS workspace
          <small>Get Connected NGO</small>
        </div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar">
          <span>Get Connected <span>/</span> Admin workspace</span>
          <a href="/website-content">Edit website <span aria-hidden="true">↗</span></a>
        </header>
        {children}
      </div>
    </div>
  );
}
