import { formatNumber, pluralize } from "@/lib/format";
import { CategoryRing } from "@/components/ui/category-ring";
import { categoryToken } from "@/lib/sunburst/color";

export type MarkerCategory = {
  name: string;
  projects: number;
  subcategories: { name: string; projects: number }[];
};

/**
 * The head of a category's view of the directory: the ecosystem ring in
 * miniature with this category's slice in its own colour, its name and size,
 * and its subcategories as filters.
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
      </div>
    </section>
  );
}
