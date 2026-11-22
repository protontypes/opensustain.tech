import type { Metadata } from "next";

import {
  CodeOfConductChart,
  CommitActivityChart,
  ContributingGuideChart,
  EcosystemsChart,
  LanguagesChart,
  LicensesChart,
  PlatformsChart,
} from "@/components/charts/project-attributes-charts";
import {
  ActivityPulseChart,
  EcosystemGrowthChart,
  StrengthInNumbersChart,
} from "@/components/charts/ecosystem-health-charts";
import { ProjectFiltersProvider } from "@/components/charts/project-filters";
import { ProjectRankingsChart } from "@/components/charts/project-rankings-chart";
import { ProjectsOverTimeChart } from "@/components/charts/projects-over-time-chart";
import { PageIndex } from "@/components/ui/page-index";
import { PageProvenance } from "@/components/ui/page-provenance";
import { Panel } from "@/components/ui/panel";
import { SectionHeading } from "@/components/ui/section-heading";
import { loadFilters } from "@/lib/data";
import { loadSiteTotals } from "@/lib/data/site";
import { formatNumber } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const totals = await loadSiteTotals();
  return {
    title: "Project analytics",
    description: `Rank the ${formatNumber(totals.projects_with_metrics)} tracked open-source climate and sustainability projects by nine metrics, track how the ecosystem has grown, and see the licences, languages and registries behind them.`,
  };
}

export default async function ProjectsPage() {
  // Every payload this page draws is fetched client-side by the chart that
  // needs it — loading them here serialised each one into the RSC stream on
  // every navigation, and the rankings and lifecycle files alone are ~1.7 MB
  // and ~1.4 MB. `filters` is 9 KB of controls and stays here.
  const [filters, totals] = await Promise.all([loadFilters(), loadSiteTotals()]);

  return (
    <main className="page-shell">
      <SectionHeading
        as="h1"
        title="Project analytics"
        description="Detailed insights into project rankings, lifecycle trends, and community attributes across the climate tech ecosystem."
      />
      <PageProvenance totals={totals} show="metrics" />
      <PageIndex
        items={[
          { id: "project-rankings", label: "Project rankings" },
          { id: "ecosystem-growth", label: "Ecosystem growth" },
          { id: "projects-over-time", label: "Projects over time" },
          { id: "recent-commit-activity", label: "Recent commit activity" },
          { id: "activity-pulse", label: "Activity pulse" },
          { id: "strength-in-numbers", label: "Strength in numbers" },
          { id: "code-of-conduct", label: "Code of conduct" },
          { id: "contributing-guide", label: "Contributing guide" },
          { id: "languages", label: "Languages" },
          { id: "licenses", label: "Licenses" },
          { id: "package-ecosystems", label: "Package ecosystems" },
          { id: "git-platforms", label: "Git platforms" },
        ]}
      />

      <ProjectFiltersProvider
        categories={filters.categories}
        subCategoriesByCategory={filters.sub_categories_by_category}
        categoryColors={filters.category_colors}
      >
      <div className="stack">
        <Panel
          id="project-rankings"
          title="Project rankings"
          description="Rank every tracked project by any of nine metrics, active or all. Click a bar to open its repository."
          notes="Scores are computed by Ecosyste.ms from public activity data, not judged by the maintainers. A high rank is not an endorsement."
        >
          <ProjectRankingsChart />
        </Panel>

        <Panel
          id="ecosystem-growth"
          title="Ecosystem growth"
          description="How many tools existed, year by year — derived from each project's first commit."
          notes="The start year is estimated from each project's age, so a repository migrated from elsewhere reads as younger than the work in it. Projects that started before 2005 are counted in 2005. “Active” keeps only projects still committing today."
        >
          <EcosystemGrowthChart />
        </Panel>

        <Panel
          id="projects-over-time"
          title="Projects over time"
          description="Project age against subcategory, with each bubble sized by the metric you choose and colored by ecosystem category."
          notes="Age is measured from the first commit, so a repository migrated from elsewhere reads as younger than the work in it. Bubble area is scaled to the largest value currently shown, so it rescales when you change the metric or the filters."
        >
          <ProjectsOverTimeChart
            categoryColors={filters.category_colors}
            categories={filters.categories}
          />
        </Panel>

        <div className="two-column-grid">
          <Panel
            id="recent-commit-activity"
            title="Recent commit activity"
            description="Whether each tracked project has recorded a commit in the last 365 days."
          >
            <CommitActivityChart />
          </Panel>

          <Panel
            id="activity-pulse"
            title="Activity pulse"
            description="Which parts of the ecosystem are alive: the share of projects with a commit in the last 365 days, by category — or by subcategory once one category is selected."
          >
            <ActivityPulseChart />
          </Panel>
        </div>

        <Panel
          id="strength-in-numbers"
          title="Strength in numbers"
          description="How many people stand behind each project. Contributor counts are the bus-factor view; the Development Distribution Score shows how evenly the commits are spread."
        >
          <StrengthInNumbersChart />
        </Panel>

        <div className="two-column-grid">
          <Panel
            id="code-of-conduct"
            title="Code of conduct"
            description="Projects publishing a code of conduct."
          >
            <CodeOfConductChart />
          </Panel>

          <Panel
            id="contributing-guide"
            title="Contributing guide"
            description="Projects publishing contribution guidelines."
          >
            <ContributingGuideChart />
          </Panel>
        </div>

        <Panel
          id="languages"
          title="Languages"
          description="The primary language each repository reports."
        >
          <LanguagesChart />
        </Panel>

        <Panel
          id="licenses"
          title="Licenses"
          description="The license each repository declares, by SPDX identifier."
          notes="What the hosting platform detected, not a legal review. “Other” covers licences the detector could not match to an SPDX identifier."
        >
          <LicensesChart />
        </Panel>

        <Panel
          id="package-ecosystems"
          title="Package ecosystems"
          description="The package registries these projects publish to."
          notes="Counts are registry entries, not projects: the source lists a registry once per package, so a project publishing several packages to PyPI is counted several times. An empty bucket produced by a trailing comma in the source data is excluded."
        >
          <EcosystemsChart />
        </Panel>

        <Panel
          id="git-platforms"
          title="Git platforms"
          description="Where the repositories are hosted."
        >
          <PlatformsChart />
        </Panel>

      </div>
      </ProjectFiltersProvider>
    </main>
  );
}
