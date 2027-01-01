import { categoryToken } from "@/lib/sunburst/color";

export type RingCategory = { name: string; projects: number };

const TAU = Math.PI * 2;

/**
 * Two drawings of the same ring. The full one is the directory's page marker:
 * every category is a slice of its own, and the lit one stands proud of the
 * rest. The compact one sits beside a name in a list, where the unlit
 * categories merge into one band and the lit slice is kept wide enough to see.
 */
const FULL = { box: 96, outer: 48, inner: 48 * 0.42, rest: 42, gap: 0.03 };
const COMPACT = {
  box: 48,
  outer: 23.4,
  inner: 7,
  restOuter: 17.5,
  restInner: 9,
  /** Energy Storage is about six degrees of the ring; this keeps it legible. */
  minSweep: TAU / 12,
  /** Radians of ground between the lit slice and the band. */
  gap: 0.1,
};

function point(radius: number, angle: number): string {
  // Angle 0 is twelve o'clock, running clockwise, as on the ecosystem ring.
  return `${(radius * Math.sin(angle)).toFixed(2)} ${(-radius * Math.cos(angle)).toFixed(2)}`;
}

function slicePath(start: number, end: number, outer: number, inner: number): string {
  const large = end - start > Math.PI ? 1 : 0;
  return [
    `M ${point(outer, start)}`,
    `A ${outer} ${outer} 0 ${large} 1 ${point(outer, end)}`,
    `L ${point(inner, end)}`,
    `A ${inner} ${inner} 0 ${large} 0 ${point(inner, start)}`,
    "Z",
  ].join(" ");
}

/**
 * Where each category sits on the ring, laid out the way the home page's
 * chart lays them out: alphabetical, clockwise from twelve o'clock, sized by
 * project count. Whatever order the categories arrive in, a slice ends up
 * where the reader saw it on the chart.
 */
export function ringSlices(categories: RingCategory[]): { name: string; start: number; end: number }[] {
  const ordered = [...categories].sort((a, b) => a.name.localeCompare(b.name));
  const total = ordered.reduce((sum, item) => sum + item.projects, 0);
  let angle = 0;
  return ordered.map((item) => {
    const start = angle;
    angle += total > 0 ? (item.projects / total) * TAU : 0;
    return { name: item.name, start, end: angle };
  });
}

/** The ecosystem ring in miniature, with one category's slice in its colour. */
export function CategoryRing({
  categories,
  category,
  size = FULL.box,
  compact = false,
  className,
}: {
  categories: RingCategory[];
  category: string;
  /** Rendered width and height in pixels; CSS may scale it from there. */
  size?: number;
  compact?: boolean;
  className?: string;
}) {
  const slices = ringSlices(categories);
  const hue = `var(${categoryToken(category)}, var(--viz-null))`;
  const box = compact ? COMPACT.box : FULL.box;
  const classes = ["category-ring", compact ? "category-ring--compact" : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  let shapes: React.ReactNode;
  if (compact) {
    const own = slices.find((slice) => slice.name === category);
    if (own) {
      const middle = (own.start + own.end) / 2;
      const sweep = Math.max(own.end - own.start, COMPACT.minSweep);
      const start = middle - sweep / 2;
      const end = middle + sweep / 2;
      shapes = (
        <>
          <path
            className="category-ring__slice"
            d={slicePath(end + COMPACT.gap, start - COMPACT.gap + TAU, COMPACT.restOuter, COMPACT.restInner)}
          />
          <path
            className="category-ring__slice category-ring__slice--own"
            d={slicePath(start, end, COMPACT.outer, COMPACT.inner)}
            style={{ fill: hue }}
          />
        </>
      );
    }
  } else {
    shapes = slices.map((slice) => {
      if (slice.end - slice.start <= FULL.gap) return null;
      const own = slice.name === category;
      return (
        <path
          key={slice.name}
          className={own ? "category-ring__slice category-ring__slice--own" : "category-ring__slice"}
          d={slicePath(
            slice.start + FULL.gap / 2,
            slice.end - FULL.gap / 2,
            own ? FULL.outer : FULL.rest,
            FULL.inner,
          )}
          style={own ? { fill: hue } : undefined}
        />
      );
    });
  }

  return (
    <svg
      className={classes}
      width={size}
      height={size}
      viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`}
      aria-hidden="true"
    >
      {shapes}
    </svg>
  );
}
