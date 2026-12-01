import { HugeiconsIcon } from "@hugeicons/react";
import {
  WebDesign01Icon,
  FolderLibraryIcon,
  Image01Icon,
  Mail01Icon,
  Settings01Icon,
  HeartHandshakeIcon,
  ArrowRight02Icon,
} from "@hugeicons/core-free-icons";

const quick = [
  { title: "Edit website content", description: "Update homepage copy and featured images", href: "/website-content", icon: WebDesign01Icon },
  { title: "Manage content", description: "Review stories, programs, events and pages", href: "/content", icon: FolderLibraryIcon },
  { title: "Open media gallery", description: "Upload and reuse approved assets", href: "/media", icon: Image01Icon },
  { title: "Review contact messages", description: "Read enquiries and manage follow-ups", href: "/enquiries", icon: Mail01Icon },
  { title: "Organization settings", description: "Update approved contact and SEO details", href: "/settings", icon: Settings01Icon },
];

export default function AdminHome() {
  return (
    <main className="main admin-dashboard">
      <header className="dashboard-welcome">
        <div>
          <small>GET CONNECTED / CONTENT STUDIO</small>
          <h1>Welcome to your workspace.</h1>
          <p>Manage what the community sees, shares, and sends to Get Connected.</p>
        </div>
        <a href="/website-content">Edit homepage <HugeiconsIcon icon={ArrowRight02Icon} size={16} /></a>
      </header>
      <section className="dashboard-highlight">
        <div>
          <span className="dashboard-highlight-icon"><HugeiconsIcon icon={HeartHandshakeIcon} size={24} strokeWidth={1.6} /></span>
          <div>
            <strong>Your website, in your hands.</strong>
            <p>Edit homepage content, publish stories and programs, manage your media, and respond to enquiries—all from this workspace.</p>
          </div>
        </div>
        <a href="/website-content">Start editing <b><HugeiconsIcon icon={ArrowRight02Icon} size={18} /></b></a>
      </section>
      <div className="dashboard-section-title">
        <div><small>YOUR TOOLS</small><h2>Manage the website</h2></div>
        <span>Content · Media · Communications</span>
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
        <div><small>CONTENT WORKFLOW</small><h2>Keep the website fresh.</h2><p>Publish approved content in the CMS. The public website automatically displays published stories, programs, and events.</p><a href="/content">Open content library <HugeiconsIcon icon={ArrowRight02Icon} size={16} /></a></div>
        <div><small>CONTACT FORM</small><h2>Stay connected.</h2><p>Messages sent through the website's contact form are stored securely and appear in your contact inbox.</p><a href="/enquiries">View contact inbox <HugeiconsIcon icon={ArrowRight02Icon} size={16} /></a></div>
      </section>
    </main>
  );
}
