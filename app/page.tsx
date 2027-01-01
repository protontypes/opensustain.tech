import Link from "next/link";

import { EcosystemSunburst } from "@/components/charts/sunburst/ecosystem-sunburst";
import { CategoryExplorer, type ExplorerCategory } from "@/components/home/category-explorer";
import { HalfMap } from "@/components/home/half-map";
import { LegacyAnchorRedirect } from "@/components/seo/legacy-anchor-redirect";
import { SliceMark } from "@/components/ui/slice-mark";
import { withBasePath } from "@/lib/base-path";
import { loadFilters } from "@/lib/data";
import { loadDirectory } from "@/lib/data/directory";
import { loadSiteTotals } from "@/lib/data/site";
import { formatNumber } from "@/lib/format";
import {
  climateTriageLink,
  contributeLink,
  routes,
} from "@/lib/navigation";
import { categoryToken } from "@/lib/sunburst/color";

/* Where to go once the map has done its job. */
const beyond = [
  {
    title: "Project directory",
    body: "Every project in one searchable, filterable list.",
    cta: "Browse the directory",
    href: routes.projects,
  },
  {
    title: "Learning resources",
    body: "Open courses, books and tutorials for getting started in sustainable technology.",
    cta: "Start learning",
    href: routes.education,
  },
  {
    title: "Analytics",
    body: "Project health, the organizations behind the work, and the topics that recur across it.",
    cta: "Open analytics",
    href: routes.analytics,
  },
  {
    title: "Articles & talks",
    body: "Writing and recorded talks from the community on open source and climate technology.",
    cta: "Read and watch",
    href: routes.blog,
  },
  {
    title: "ClimateTriage",
    body: "Open issues across these projects that are ready for a first contribution.",
    cta: "Visit ClimateTriage",
    href: climateTriageLink.href,
    external: true,
  },
  {
    title: "Methodology",
    body: "Where the data comes from and how each metric is calculated.",
    cta: "How we measure",
    href: routes.methodology,
  },
];

export default async function HomePage() {
  const [totals, filters, directory] = await Promise.all([
    loadSiteTotals(),
    loadFilters(),
    loadDirectory(),
  ]);

  // README order, with a project count per subcategory. Unnamed subcategories
  // go under "General", the name the directory filters them by.
  const categories: ExplorerCategory[] = directory.categories.map((category) => {
    const subcategories = category.subcategories.map((sub) => ({
      name: sub.name ?? "General",
      projects: sub.projects.length,
    }));
    return {
      name: category.name,
      projects: subcategories.reduce((sum, sub) => sum + sub.projects, 0),
      subcategories,
    };
  });

  return (
    <main className="home">
      <LegacyAnchorRedirect
        subCategoriesByCategory={filters.sub_categories_by_category}
      />

      <section className="home-hero" aria-labelledby="home-title">
        <div className="container home-hero__grid">
          <div className="home-hero__intro">
            <h1 id="home-title" className="home-title">
              Open source for a sustainable planet
            </h1>
            <p className="home-lede">
              A map of open-source projects working on climate change, sustainable
              energy, biodiversity and natural resources, curated in the open and
              measured with public data.
            </p>
            {/* A plain GET form: /projects reads ?q= into its own search. */}
            <form className="home-search" action={withBasePath(routes.projects)} role="search">
              <label className="visually-hidden" htmlFor="home-search">
                Search projects
              </label>
              <input
                id="home-search"
                type="search"
                name="q"
                autoComplete="off"
                spellCheck={false}
                placeholder={`${formatNumber(totals.projects)} projects: PyPSA, pvlib…`}
              />
              <button type="submit" className="pill pill--primary">
                Search
              </button>
            </form>
            <div className="home-actions">
              <a className="pill" href="#categories">
                Browse by category
              </a>
              <Link className="pill" href={routes.projects}>
                Open the directory
              </Link>
            </div>
            {/* The project total is in the search field and on the ring; this
                carries the rest of the snapshot. Every figure is from
                site-totals.json. */}
            <dl className="home-facts">
              {[
                { label: "Categories", value: totals.categories },
                { label: "Subcategories", value: totals.subcategories },
                { label: "Organizations", value: totals.organizations },
                { label: "Contributors", value: totals.contributors },
              ].map((fact) => (
                <div key={fact.label} className="home-facts__item">
                  <dt>{fact.label}</dt>
                  <dd>{formatNumber(fact.value)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="home-hero__chart">
            <EcosystemSunburst variant="hero" selectionSlot="hero-selection" />
          </div>
        </div>
        {/* Filled by the chart when a project is clicked. It floats over the
            page's bottom edge, so it shows wherever the ring is scrolled to. */}
        <div id="hero-selection" className="hero-selection" aria-live="polite" />
      </section>

      <section id="categories" className="home-section" aria-labelledby="categories-title">
        <div className="container">
          <div className="home-section__head">
            <SliceMark
              first={`var(${categoryToken("Hydrosphere")})`}
              second={`var(${categoryToken("Renewable Energy")})`}
            />
            <h2 id="categories-title" className="home-section__title">
              Browse by category
            </h2>
          </div>
          <CategoryExplorer categories={categories} />
        </div>
      </section>

      <section className="home-section" aria-labelledby="beyond-title">
        <div className="container">
          <div className="home-section__head">
            <SliceMark
              first={`var(${categoryToken("Climate Change")})`}
              second={`var(${categoryToken("Biosphere")})`}
              rotate={90}
            />
            <h2 id="beyond-title" className="home-section__title">
              Beyond the map
            </h2>
          </div>
          <ul className="beyond-list">
            {beyond.map((item) => {
              const body = (
                <>
                  <span className="beyond-row__title">{item.title}</span>
                  <span className="beyond-row__body">{item.body}</span>
                  <span className="beyond-row__cta">
                    {item.cta}
                    {item.external ? <span className="visually-hidden"> (opens in a new tab)</span> : null}
                  </span>
                </>
              );
              return (
                <li key={item.title}>
                  {item.external ? (
                    <a className="beyond-row" href={item.href} target="_blank" rel="noreferrer">
                      {body}
                    </a>
                  ) : (
                    <Link className="beyond-row" href={item.href}>
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="home-band" aria-labelledby="home-band-title">
        <div className="container home-band__inner">
          <div className="home-band__text">
            <h2 id="home-band-title" className="home-band__title">
              Know a project the list is missing?
            </h2>
            <p className="home-band__body">
              The list is a README on GitHub. Anyone can add a project or correct an entry
              with a pull request, and this site rebuilds from it every week.
            </p>
            <div className="home-band__actions">
              <a
                className="pill pill--accent"
                href={contributeLink.href}
                target="_blank"
                rel="noreferrer"
              >
                Add a project
              </a>
              <a className="pill" href={climateTriageLink.href} target="_blank" rel="noreferrer">
                Find an issue on ClimateTriage <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          {/* The map once more, drawn from the counts already loaded for the
              category list, with room left for one more project. */}
          <div className="home-band__map">
            <HalfMap categories={categories} />
          </div>
        </div>
      </section>
    </main>
  );
}
