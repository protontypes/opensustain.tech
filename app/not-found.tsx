import type { Metadata } from "next";
import Link from "next/link";

import { routes } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Page not found",
};

// "Directory", the name the header gives /projects.
const quickLinks = [
  { href: routes.projects, label: "Directory" },
  { href: routes.analytics, label: "Analytics" },
  { href: routes.organizations, label: "Organizations" },
  { href: routes.topics, label: "Topics" },
];

export default function NotFound() {
  return (
    <main className="page-shell">
      <div className="section-heading">
        <h1>No such page</h1>
        <p className="section-description">
          One of these is probably what you were looking for.
        </p>
      </div>

      <div className="error-actions">
        {quickLinks.map((item) => (
          <Link key={item.href} className="pill" href={item.href}>
            {item.label}
          </Link>
        ))}
      </div>
    </main>
  );
}
