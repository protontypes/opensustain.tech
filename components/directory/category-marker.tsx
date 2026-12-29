import { formatNumber, pluralize } from "@/lib/format";
import { categoryToken } from "@/lib/sunburst/color";

export type MarkerCategory = {
  name: string;
  projects: number;
  subcategories: { name: string; projects: number }[];
};

const SIZE = 96;
const OUTER = SIZE / 2;
const INNER = OUTER * 0.42;
/** The other slices stop short of the rim, so this one stands proud of them. */
const REST = OUTER - 6;
/** Radians of ground left between neighbouring slices. */
const GAP = 0.03;

function point(radius: number, angle: number): string {
  // Angle 0 is twelve o'clock, running clockwise, as on the ecosystem ring.
  return `${(radius * Math.sin(angle)).toFixed(2)} ${(-radius * Math.cos(angle)).toFixed(2)}`;
}

function slicePath(start: number, end: number, outer: number): string {
  const large = end - start > Math.PI ? 1 : 0;
  return [
    `M ${point(outer, start)}`,
    `A ${outer} ${outer} 0 ${large} 1 ${point(outer, end)}`,
    `L ${point(INNER, end)}`,
    `A ${INNER} ${INNER} 0 ${large} 0 ${point(INNER, start)}`,
    "Z",
  ].join(" ");
}

/**
 * The head of a category's view of the directory: the ecosystem ring in
 * miniature with this category's slice in its own colour, its name and size,
 * and its subcategories as filters.
 *
 * The slices are laid out the way the home page's ring lays them out
 * (alphabetical, clockwise from twelve o'clock, sized by project count), so
 * the slice sits where the reader last saw it.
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

  const ordered = [...categories].sort((a, b) => a.name.localeCompare(b.name));
  const total = ordered.reduce((sum, item) => sum + item.projects, 0);
  let angle = 0;
  const slices = ordered.map((item) => {
    const sweep = total > 0 ? (item.projects / total) * Math.PI * 2 : 0;
    const start = angle;
    angle += sweep;
    return { name: item.name, start, end: angle };
  });

  const hue = `var(${categoryToken(category)}, var(--viz-null))`;
  const subcategories = [...current.subcategories].sort((a, b) => b.projects - a.projects);

  return (
    <section className="category-marker" aria-labelledby="category-marker-title">
      <svg
        className="category-marker__ring"
        width={SIZE}
        height={SIZE}
        viewBox={`${-OUTER} ${-OUTER} ${SIZE} ${SIZE}`}
        aria-hidden="true"
      >
        {slices.map((slice) => {
          const sweep = slice.end - slice.start;
          if (sweep <= GAP) return null;
          const own = slice.name === category;
          return (
            <path
              key={slice.name}
              className={own ? "category-marker__slice category-marker__slice--own" : "category-marker__slice"}
              d={slicePath(slice.start + GAP / 2, slice.end - GAP / 2, own ? OUTER : REST)}
              style={own ? { fill: hue } : undefined}
            />
          );
        })}
      </svg>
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
