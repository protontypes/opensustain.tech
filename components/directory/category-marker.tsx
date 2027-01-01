import { formatNumber, pluralize } from "@/lib/format";
import { CategoryRing } from "@/components/ui/category-ring";
import { categoryToken } from "@/lib/sunburst/color";

export type MarkerCategory = {
  name: string;
  projects: number;
  /** The README's introduction to the category, when it has one. */
  introduction?: string;
  subcategories: {
    name: string;
    projects: number;
    /** The README's "What?" and "How?" for the subcategory, when it has them. */
    what?: string;
    how?: string;
  }[];
};

/**
 * The head of a category's view of the directory: the ecosystem ring in
 * miniature with this category's slice in its own colour, its name and size,
 * and its subcategories as filters. Under them it explains what is selected,
 * in the README's words: the category's introduction, or the picked
 * subcategory's "What?" and "How?".
 */
export function CategoryMarker({
  categories,
  category,
  subcategory,
  onSubcategory,
}: {
  categories: MarkerCategory[];
  category: string;
  /** The subcategory filter in force, or null for the whole category. */
  subcategory: string | null;
  onSubcategory: (name: string | null) => void;
}) {
  const current = categories.find((item) => item.name === category);
  if (!current) return null;

  const hue = `var(${categoryToken(category)}, var(--viz-null))`;
  const subcategories = [...current.subcategories].sort((a, b) => b.projects - a.projects);
  const picked = subcategory
    ? (current.subcategories.find((sub) => sub.name === subcategory) ?? null)
    : null;

  return (
    <section className="category-marker" aria-labelledby="category-marker-title">
      <CategoryRing categories={categories} category={category} className="category-marker__ring" />
      <div className="category-marker__text">
        <h2 id="category-marker-title" className="category-marker__title">
          {current.name}
        </h2>
        <p className="category-marker__meta">
          {pluralize(current.projects, "project")} in{" "}
          {pluralize(current.subcategories.length, "subcategory", "subcategories")}
        </p>
        <ul className="category-marker__subs" aria-label={`Subcategories of ${current.name}`}>
          {subcategories.map((sub) => {
            const pressed = sub.name === subcategory;
            return (
              <li key={sub.name}>
                <button
                  type="button"
                  className="category-marker__sub"
                  aria-pressed={pressed}
                  style={pressed ? { background: hue, borderColor: hue } : undefined}
                  onClick={() => onSubcategory(pressed ? null : sub.name)}
                >
                  {sub.name}
                  <span className="category-marker__sub-count">{formatNumber(sub.projects)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {picked ? (
          picked.what || picked.how ? (
            <div className="category-marker__about">
              <h3 className="category-marker__about-title">{picked.name}</h3>
              <dl className="category-marker__explain">
                {picked.what ? (
                  <div>
                    <dt>What?</dt>
                    <dd>{picked.what}</dd>
                  </div>
                ) : null}
                {picked.how ? (
                  <div>
                    <dt>How?</dt>
                    <dd>{picked.how}</dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ) : null
        ) : current.introduction ? (
          <p className="category-marker__about">{current.introduction}</p>
        ) : null}
      </div>
    </section>
  );
}
