import { categoryToken } from "@/lib/sunburst/color";

type MapCategory = {
  name: string;
  projects: number;
  subcategories: { name: string; projects: number }[];
};

const TAU = Math.PI * 2;
/** Radius of the drawing; the view box shows the half above the centre. */
const RADIUS = 250;
const CATEGORY_RING = { inner: 63.2, outer: 142.1 };
const SUBCATEGORY_RING = { inner: 143.4, outer: 246.4 };
/** Half the ground left between neighbouring slices, in view-box units. */
const GAP = 0.5;
/** The room made for the empty slot; every real slice narrows to pay for it. */
const SLOT_SWEEP = (11 * Math.PI) / 180;
/** The slot follows this category's last subcategory. */
const SLOT_AFTER = "Renewable Energy";
const SLOT_INSET = 2;
const PLUS_ARM = 8;

function point(radius: number, angle: number): string {
  // Angle 0 is twelve o'clock, running clockwise, as on the ecosystem ring.
  return `${(radius * Math.sin(angle)).toFixed(1)} ${(-radius * Math.cos(angle)).toFixed(1)}`;
}

/** A ring segment whose sides keep a constant distance from their neighbours. */
function wedge(start: number, end: number, inner: number, outer: number, gap = GAP): string | null {
  const outerStart = start + gap / outer;
  const outerEnd = end - gap / outer;
  if (outerEnd <= outerStart) return null;
  // The thinnest slices close to a point at the inner edge.
  const middle = (start + end) / 2;
  const innerStart = Math.min(start + gap / inner, middle);
  const innerEnd = Math.max(end - gap / inner, middle);
  const large = outerEnd - outerStart > Math.PI ? 1 : 0;
  return [
    `M${point(outer, outerStart)}`,
    `A${outer} ${outer} 0 ${large} 1 ${point(outer, outerEnd)}`,
    `L${point(inner, innerEnd)}`,
    `A${inner} ${inner} 0 ${large} 0 ${point(inner, innerStart)}`,
    "Z",
  ].join("");
}

/** Whether any of the span lies above the horizon the view box cuts at. */
function showsAboveHorizon(start: number, end: number): boolean {
  return start < Math.PI / 2 || end > (3 * Math.PI) / 2;
}

/**
 * The top half of the ecosystem map, rising from the bottom of the band that
 * asks for contributions: categories inside, subcategories outside, in the
 * chart's order (alphabetical, clockwise from twelve o'clock, sized by project
 * count), with one empty slot added for the project that is not listed yet.
 *
 * The slot is extra. Every real slice is drawn; they all narrow a little to
 * leave it room.
 */
export function HalfMap({ categories }: { categories: MapCategory[] }) {
  const ordered = [...categories].sort((a, b) => a.name.localeCompare(b.name));
  const total = ordered.reduce((sum, category) => sum + category.projects, 0);
  if (total <= 0) return null;

  const perProject = (TAU - SLOT_SWEEP) / total;
  const slotOwner = ordered.some((category) => category.name === SLOT_AFTER)
    ? SLOT_AFTER
    : ordered[ordered.length - 1].name;

  const slices: { key: string; d: string; fill: string }[] = [];
  let slot: { start: number; end: number } | null = null;
  let angle = 0;

  for (const category of ordered) {
    const fill = `var(${categoryToken(category.name)}, var(--viz-null))`;
    const categoryStart = angle;
    // Code-point order, which is how the chart's data file sorts them.
    const subcategories = [...category.subcategories].sort((a, b) =>
      a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
    );
    for (const sub of subcategories) {
      const end = angle + sub.projects * perProject;
      const d = showsAboveHorizon(angle, end)
        ? wedge(angle, end, SUBCATEGORY_RING.inner, SUBCATEGORY_RING.outer)
        : null;
      if (d) slices.push({ key: `${category.name}/${sub.name}`, d, fill });
      angle = end;
    }
    if (category.name === slotOwner) {
      slot = { start: angle, end: angle + SLOT_SWEEP };
      angle = slot.end;
    }
    const d = showsAboveHorizon(categoryStart, angle)
      ? wedge(categoryStart, angle, CATEGORY_RING.inner, CATEGORY_RING.outer)
      : null;
    if (d) slices.push({ key: category.name, d, fill });
  }

  const slotPath = slot
    ? wedge(
        slot.start,
        slot.end,
        SUBCATEGORY_RING.inner + SLOT_INSET,
        SUBCATEGORY_RING.outer - SLOT_INSET,
        GAP + SLOT_INSET,
      )
    : null;
  const slotMiddle = slot ? (slot.start + slot.end) / 2 : 0;
  const slotRadius = (SUBCATEGORY_RING.inner + SUBCATEGORY_RING.outer) / 2;
  const plusX = slotRadius * Math.sin(slotMiddle);
  const plusY = -slotRadius * Math.cos(slotMiddle);

  return (
    <svg
      className="half-map"
      viewBox={`${-RADIUS} ${-RADIUS} ${RADIUS * 2} ${RADIUS}`}
      aria-hidden="true"
    >
      {slices.map((slice) => (
        <path key={slice.key} d={slice.d} style={{ fill: slice.fill }} />
      ))}
      {slotPath ? (
        <>
          <path className="half-map__slot" d={slotPath} />
          <path
            className="half-map__plus"
            d={`M${(plusX - PLUS_ARM).toFixed(1)} ${plusY.toFixed(1)}H${(plusX + PLUS_ARM).toFixed(1)}M${plusX.toFixed(1)} ${(plusY - PLUS_ARM).toFixed(1)}V${(plusY + PLUS_ARM).toFixed(1)}`}
          />
        </>
      ) : null}
    </svg>
  );
}
