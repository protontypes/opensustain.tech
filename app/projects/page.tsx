import type { Metadata } from "next";

import { ProjectDirectory } from "@/components/directory/project-directory";
import { PageProvenance } from "@/components/ui/page-provenance";
import { SectionHeading } from "@/components/ui/section-heading";
import { withBasePath } from "@/lib/base-path";
import { loadSiteTotals } from "@/lib/data/site";
import { formatNumber } from "@/lib/format";
import { projectsCsvUrl } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Browse the open-source ecosystem in climate change, sustainable energy, biodiversity and natural resources — every project from the Open Sustainable Technology directory, searchable by name, description and category.",
};

export default async function ProjectsPage() {
  const totals = await loadSiteTotals();

  return (
    <main className="page-shell">
      <SectionHeading
        as="h1"
        title="Project directory"
        description={`${formatNumber(totals.projects)} open-source projects across ${totals.categories} categories and ${totals.subcategories} subcategories; climate change, sustainable energy, biodiversity and natural resources.`}
      />
      <PageProvenance totals={totals}>
        <a href={withBasePath("/data/directory.json")} download>
          Download the list (JSON)
        </a>{" "}
        or{" "}
        <a href={projectsCsvUrl} target="_blank" rel="noreferrer">
          as a spreadsheet (CSV)
        </a>
        .{" "}
      </PageProvenance>
      <ProjectDirectory />
    </main>
  );
}
