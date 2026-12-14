import { HugeiconsIcon } from "@hugeicons/react";
import {
  BookOpen01Icon,
  FolderLibraryIcon,
  Image01Icon,
  Mail01Icon,
  Settings01Icon,
  TeamWorkIcon,
  ArrowRight02Icon,
  Calendar03Icon,
} from "@hugeicons/core-free-icons";

const quick = [
  { title: "Content library", description: "Create and publish stories, programmes and events", href: "/content", icon: FolderLibraryIcon },
  { title: "Programmes", description: "Manage programme information and publication", href: "/content?type=program", icon: BookOpen01Icon },
  { title: "Events", description: "Publish upcoming events and mentorship sessions", href: "/content?type=event", icon: Calendar03Icon },
  { title: "Opportunities", description: "Manage the opportunity directory", href: "/opportunities", icon: BookOpen01Icon },
  { title: "Media gallery", description: "Upload and reuse approved public assets", href: "/media", icon: Image01Icon },
  { title: "Contact inbox", description: "Review enquiries and manage follow-ups", href: "/enquiries", icon: Mail01Icon },
  { title: "Community registrations", description: "Review community sign-ups", href: "/community-registrations", icon: TeamWorkIcon },
  { title: "Mentorship", description: "Review mentor applications and mentorship requests", href: "/mentorship-submissions", icon: TeamWorkIcon },
  { title: "Session registrations", description: "Manage registrations for mentorship sessions", href: "/mentorship-session-registrations", icon: Calendar03Icon },
  { title: "Organization settings", description: "Manage operational switches", href: "/settings", icon: Settings01Icon },
];

export default function AdminHome() {
  return (
    <main className="main admin-dashboard">
      <header className="dashboard-welcome">
        <div>
          <small>GET CONNECTED / CONTENT STUDIO</small>
          <h1>Welcome to your workspace.</h1>
          <p>Manage published content and the community workflows that keep Get Connected moving.</p>
        </div>
        <a href="/content">Open content library <HugeiconsIcon icon={ArrowRight02Icon} size={16} /></a>
      </header>
      <section className="dashboard-highlight">
        <div>
          <span className="dashboard-highlight-icon"><HugeiconsIcon icon={TeamWorkIcon} size={24} strokeWidth={1.6} /></span>
          <div>
            <strong>Keep the community informed.</strong>
            <p>Publish programmes, events and stories, manage approved media, and follow up on enquiries and registrations. Fixed website pages and permanent wording remain code-managed.</p>
          </div>
        </div>
        <a href="/content">Create or review content <b><HugeiconsIcon icon={ArrowRight02Icon} size={18} /></b></a>
      </section>
      <div className="dashboard-section-title">
        <div><small>YOUR TOOLS</small><h2>Workspace tools</h2></div>
        <span>Publishing · Media · Community operations</span>
      </div>
      <div className="dashboard-tools">
        {quick.map((item) => (
          <a className="dashboard-tool" key={item.href} href={item.href}>
            <span className="dashboard-tool-icon"><HugeiconsIcon icon={item.icon} size={21} strokeWidth={1.6} /></span>
            <div><strong>{item.title}</strong><p>{item.description}</p></div>
            <b aria-hidden="true"><HugeiconsIcon icon={ArrowRight02Icon} size={16} /></b>
          </a>
        ))}
      </div>
      <section className="dashboard-bottom">
        <div><small>CONTENT WORKFLOW</small><h2>Publish with confidence.</h2><p>The CMS is limited to repeatable programmes, events and stories. New or updated programme and story pages appear on the public website after its next successful build and deployment; upcoming events are loaded from the API.</p><a href="/content">Open content library <HugeiconsIcon icon={ArrowRight02Icon} size={16} /></a></div>
        <div><small>COMMUNITY WORKFLOWS</small><h2>Stay connected.</h2><p>Review enquiries, community registrations, mentorship applications and session registrations from their dedicated workspaces.</p><a href="/enquiries">Open contact inbox <HugeiconsIcon icon={ArrowRight02Icon} size={16} /></a></div>
      </section>
    </main>
  );
}
