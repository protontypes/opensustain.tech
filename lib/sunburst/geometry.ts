import { arc as d3arc } from "d3-shape";

import type { Rect, SunburstNode } from "./types";

const TAU = Math.PI * 2;

/**
 * Ring radii as a fraction of the outer radius, keyed by how many levels are
 * zoomed in. Rings collapse as you descend so the remaining ones get the space:
 * at level 2 a single subcategory's projects own the whole disc, which is what
 * makes the 101-character project names fit radially.
 *
 * The 0.96 ceiling reserves a halo for the selected-arc stroke and focus ring.
 */
const CEILING = 0.96;

export type RingBand = { y0: number; y1: number };

/**
 * The hole grows as you descend, matching the Plotly reference: at the root it
 * is a modest centre, and by the time a single subcategory owns the disc the
 * middle is a large filled plate carrying that node's name. Fewer rings need the
 * radius, and the deeper you are the more the centre has to say.
 */
export const HOLE_RADII: Record<number, number> = {
  0: 0.24,
  1: 0.34,
  2: 0.44,
};

/**
 * Rings drawn below the focused node, by zoom depth.
 *
 * Two rings at the root, not three — the same depth window as `maxdepth=3` in
 * tabs/ecosystem_tab.py:224. Individual projects appear once you open a
 * category. Drawing all 2,691 of them at the top level gave each 0.13° of arc:
 * a pale halo that carries no readable information, crowds the two rings that
 * do, and costs 1,667 arcs of rasterisation for nothing.
 */
const RING_GAP = 0.005;
/** The outermost ring carries the longest names, so it gets more of the depth. */
const RING_WEIGHTS: Record<number, number[]> = {
  1: [1],
  2: [1, 1.3],
};

/**
 * Rings drawn below the focus, at most.
 *
 * Two, matching `maxdepth=3` in tabs/ecosystem_tab.py:224 — the focus plus two
 * rings. Deeper levels appear when you zoom into them.
 */
export const MAX_RINGS = 2;

/** How many levels of descendants a node actually has, capped. */
export function subtreeHeight(node: SunburstNode, cap = MAX_RINGS): number {
  if (cap === 0 || node.children.length === 0) return 0;
  let best = 0;
  for (const child of node.children) {
    best = Math.max(best, 1 + subtreeHeight(child, cap - 1));
    if (best >= cap) return cap;
  }
  return best;
}

/**
 * Ring bands for a focus, derived from how deep its subtree actually goes.
 *
 * Keying these off the zoom depth alone assumed every tree is the ecosystem's
 * three levels. The organization chart has two, so at depth 1 it drew its only
 * ring in the inner band and left the outer third of the radius blank.
 */
export function bandsFor(zoomDepth: number, ringCount: number): RingBand[] {
  const count = Math.max(1, Math.min(ringCount, 2));
  const hole = holeRadius(zoomDepth);
  const start = hole + RING_GAP;
  const span = CEILING - start;
  const weights = RING_WEIGHTS[count];
  const total = weights.reduce((sum, w) => sum + w, 0);

  const bands: RingBand[] = [];
  let cursor = start;
  for (const weight of weights) {
    const height = (span * weight) / total;
    bands.push({ y0: cursor, y1: cursor + height - RING_GAP });
    cursor += height;
  }
  return bands;
}

/**
 * @param maxRings how many rings this chart chooses to reveal at once. The
 * ecosystem shows two (categories + subcategories); the organization chart
 * shows one, so its project ring only appears once an organization is opened.
 */
export function bandsForFocus(
  focus: SunburstNode,
  maxRings: number = MAX_RINGS,
): RingBand[] {
  // min(what the data has, what we choose to show)
  return bandsFor(focus.depth, Math.min(subtreeHeight(focus, maxRings), maxRings));
}

export function holeRadius(zoomDepth: number): number {
  return HOLE_RADII[Math.min(zoomDepth, 2)];
}

/**
 * Below this the hole has no room for the instruction line.
 *
 * The hole is a fraction of the chart, but the type inside it was fixed px, so
 * on a phone a 94px circle was handed 147px of text and it spilled across the
 * rings. Type now scales with `--viz-hole-d`; these two thresholds drop the
 * lines that still will not fit, and the chart shows them underneath instead.
 */
const HOLE_HINT_MIN_PX = 210;
/** Below this only the identity and the back affordance fit. */
const HOLE_COMPACT_MAX_PX = 170;
/**
 * Below this the eyebrow's own box clips the circle — it is the topmost line,
 * so its corners sit where the chord is shortest. All that is left is a name.
 */
const HOLE_TINY_MAX_PX = 112;

export type HoleFit = {
  /** Diameter in px — also published to CSS as `--viz-hole-d`. */
  diameter: number;
  /** The instruction line fits inside the circle. */
  showHint: boolean;
  /** Too small for the count, or for a long title. */
  compact: boolean;
  /** Room for a name and nothing else. */
  tiny: boolean;
};

/**
 * What the centre can hold at this chart size.
 *
 * Usable width inside a circle is about 0.72 of its diameter — the inscribed
 * square, less the button's padding — and the height budget shrinks as the
 * block widens, so these are measured thresholds rather than breakpoints.
 */
export function holeFit(size: number, zoomDepth: number): HoleFit {
  const diameter = size * holeRadius(zoomDepth);
  return {
    diameter,
    showHint: diameter >= HOLE_HINT_MIN_PX,
    compact: diameter < HOLE_COMPACT_MAX_PX,
    tiny: diameter < HOLE_TINY_MAX_PX,
  };
}

export type LaidOutNode = {
  node: SunburstNode;
  rect: Rect;
  /** Depth relative to the focused node: 1 = innermost drawn ring. */
  ring: number;
  /** False for nodes collapsed out of the current depth window. */
  visible: boolean;
};

/**
 * Assigns a rect to EVERY node in the tree for the given focus.
 *
 * Nodes outside the visible depth window are not dropped — they are collapsed:
 * ancestors and unrelated branches to a point at the hole, deeper descendants to
 * a sliver at the rim, each keeping the angle it will have when it does appear.
 * That is what makes the zoom animate. The previous version emitted only the
 * visible nodes, so the array identity changed completely on every zoom and the
 * tween could never find a matching "from" state — it snapped instead.
 *
 * The returned array is aligned index-for-index with `allNodes`, so the caller's
 * path refs stay stable across zooms and the tween can write straight to them.
 */
export function layoutAll(
  allNodes: SunburstNode[],
  focus: SunburstNode,
  maxRings: number = MAX_RINGS,
  /**
   * Orders siblings within each wedge. The payload is pre-sorted by
   * `total_score_combined`, so without this the ring reads high-to-low only for
   * that one metric — selecting Stars or Citations recoloured the arcs but left
   * the sequence alone. Applied only where angles are assigned, so the returned
   * array stays index-aligned with `allNodes` and the tween's path refs survive.
   */
  compare?: (a: SunburstNode, b: SunburstNode) => number,
): LaidOutNode[] {
  const bands = bandsForFocus(focus, maxRings);
  const rimY = bands[bands.length - 1].y1;
  const hole = holeRadius(focus.depth);

  const angles = new Map<string, [number, number]>();
  const total = focus.visibleLeaves;

  if (total > 0) {
    // Angles are assigned to the whole subtree, not just the visible rings, so a
    // project keeps its bearing while it waits collapsed at the rim.
    const ordered = (node: SunburstNode) =>
      compare ? [...node.children].sort(compare) : node.children;

    const assign = (node: SunburstNode, x0: number, x1: number) => {
      angles.set(node.id, [x0, x1]);
      const span = x1 - x0;
      let cursor = x0;
      for (const child of ordered(node)) {
        if (child.visibleLeaves <= 0) continue;
        const width = (child.visibleLeaves / node.visibleLeaves) * span;
        assign(child, cursor, cursor + width);
        cursor += width;
      }
    };
    let cursor = 0;
    for (const child of ordered(focus)) {
      if (child.visibleLeaves <= 0) continue;
      const width = (child.visibleLeaves / total) * TAU;
      assign(child, cursor, cursor + width);
      cursor += width;
    }
  }

  return allNodes.map((node) => {
    const ring = node.depth - focus.depth;
    const angle = angles.get(node.id);

    if (!angle) {
      // Not under the focus (an ancestor, or a sibling branch): collapse into
      // the hole so it shrinks away on zoom in and blooms out on zoom out.
      return {
        node,
        ring,
        visible: false,
        rect: { x0: 0, x1: 0, y0: hole, y1: hole },
      };
    }

    const [x0, x1] = angle;
    if (ring > bands.length) {
      // Deeper than the window: park it at the rim, keeping its angle.
      return { node, ring, visible: false, rect: { x0, x1, y0: rimY, y1: rimY } };
    }

    const band = bands[ring - 1];
    return {
      node,
      ring,
      visible: true,
      rect: { x0, x1, y0: band.y0, y1: band.y1 },
    };
  });
}

/** Arc thickness in device px at the mid-radius — the predicate everything gates on. */
export function arcWidthPx(rect: Rect, outerRadius: number): number {
  const midRadius = ((rect.y0 + rect.y1) / 2) * outerRadius;
  return (rect.x1 - rect.x0) * midRadius;
}

const arcGenerator = d3arc<Rect>()
  .startAngle((d) => d.x0)
  .endAngle((d) => d.x1)
  .innerRadius((d) => d.y0)
  .outerRadius((d) => d.y1);

/**
 * Builds the path for one arc.
 *
 * Padding and corner rounding are applied only where the arc is wide enough to
 * survive them. The Plotly reference hard-codes a 2px black stroke
 * (tabs/ecosystem_tab.py:277); at 0.134° a project arc is 0.84px wide, so that
 * stroke swallows the arc and the outer ring renders as a black band. Gating on
 * measured width is what stops the same thing happening here.
 */
export function arcPath(rect: Rect, outerRadius: number): string {
  // Collapsed nodes (parked at the hole or the rim) have no area. Emitting an
  // empty path keeps ~2,700 invisible arcs out of the browser's paint work
  // instead of handing it real arc geometry that renders nothing.
  if (rect.y1 <= rect.y0 || rect.x1 <= rect.x0) return "";
  const width = arcWidthPx(rect, outerRadius);
  const midRadius = ((rect.y0 + rect.y1) / 2) * outerRadius;
  const pad = width >= 4 ? Math.min(0.004, 2 / Math.max(midRadius, 1)) : 0;
  const corner = width >= 6 ? 2 : 0;
  const scaled: Rect = {
    x0: rect.x0,
    x1: rect.x1,
    y0: rect.y0 * outerRadius,
    y1: rect.y1 * outerRadius,
  };
  return (
    arcGenerator.padAngle(pad).padRadius(outerRadius).cornerRadius(corner)(
      scaled,
    ) ?? ""
  );
}

/** Stroke widths from the design tokens, suppressed on sub-4px arcs. */
export function strokeWidthFor(
  rect: Rect,
  ring: number,
  outerRadius: number,
): number {
  if (arcWidthPx(rect, outerRadius) < 4) return 0;
  if (ring === 1) return 2;
  if (ring === 2) return 1.5;
  return 0.75;
}

/* ---------------------------------------------------------------- hit test */

export type HitIndex = {
  /** Per-ring arrays of {start, end, index} sorted by angle. */
  rings: Map<number, { starts: number[]; ends: number[]; indices: number[] }>;
  bands: RingBand[];
};

export function buildHitIndex(
  laid: LaidOutNode[],
  bands: RingBand[],
): HitIndex {
  const rings = new Map<
    number,
    { starts: number[]; ends: number[]; indices: number[] }
  >();
  laid.forEach((item, index) => {
    // Collapsed nodes carry no hit region, but the index it maps to is still
    // the node's position in the full array.
    if (!item.visible || item.rect.x1 <= item.rect.x0) return;
    let bucket = rings.get(item.ring);
    if (!bucket) {
      bucket = { starts: [], ends: [], indices: [] };
      rings.set(item.ring, bucket);
    }
    bucket.starts.push(item.rect.x0);
    bucket.ends.push(item.rect.x1);
    bucket.indices.push(index);
  });
  // `laid` is in tree order, but a ring drawn in metric order is not: the
  // binary search in hitTest needs each ring sorted by angle, or most of its
  // arcs can be neither hovered nor clicked.
  for (const bucket of rings.values()) {
    const order = bucket.starts
      .map((_, i) => i)
      .sort((a, b) => bucket.starts[a] - bucket.starts[b]);
    bucket.starts = order.map((i) => bucket.starts[i]);
    bucket.ends = order.map((i) => bucket.ends[i]);
    bucket.indices = order.map((i) => bucket.indices[i]);
  }
  return { rings, bands };
}

/**
 * Resolves a pointer position to an arc index, or -1.
 *
 * Arcs carry `pointer-events: none` and a single transparent overlay receives
 * the events, so a 0.84px arc is still reliably hoverable — there are no
 * sub-pixel gaps between DOM hit regions to fall through.
 */
export function hitTest(
  index: HitIndex,
  dx: number,
  dy: number,
  outerRadius: number,
): number {
  const radius = Math.hypot(dx, dy) / outerRadius;
  let ring = -1;
  for (let i = 0; i < index.bands.length; i += 1) {
    const band = index.bands[i];
    // Include the inter-ring gap so the pointer never falls between rings.
    const lower = i === 0 ? band.y0 - 0.005 : band.y0 - 0.0025;
    const upper = i === index.bands.length - 1 ? 1 : band.y1 + 0.0025;
    if (radius >= lower && radius <= upper) {
      ring = i + 1;
      break;
    }
  }
  if (ring === -1) return -1;

  const bucket = index.rings.get(ring);
  if (!bucket) return -1;

  let angle = Math.atan2(dy, dx) + Math.PI / 2;
  if (angle < 0) angle += TAU;
  if (angle >= TAU) angle -= TAU;

  // Binary search over start angles: arcs are contiguous and sorted.
  let low = 0;
  let high = bucket.starts.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (angle < bucket.starts[mid]) high = mid - 1;
    else if (angle >= bucket.ends[mid]) low = mid + 1;
    else return bucket.indices[mid];
  }
  return -1;
}

/* ------------------------------------------------------------------ labels */

/** Average advance width per character as a fraction of font size. */
const ADVANCE = 0.58;
const ADVANCE_UPPER = 0.64;

export type ArcLabel = {
  lines: string[];
  fontSize: number;
  weight: number;
  /** Degrees; the text is rotated to run along the radius. */
  rotation: number;
  radius: number;
  angle: number;
  upper: boolean;
};

/** Greedy fill: the lines `text` takes at `maxChars`, or null if a word is longer. */
function fill(text: string, maxChars: number): string[] | null {
  const lines: string[] = [];
  for (const word of text.split(/\s+/)) {
    if (word.length > maxChars) return null;
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= maxChars) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

/**
 * The whole name on as few lines as it needs, up to `maxLines`, each within
 * `maxChars`; null when it does not fit. Among the fits with that line count
 * it takes the narrowest, so the lines come out balanced.
 */
function wrap(text: string, maxChars: number, maxLines = 2): string[] | null {
  if (maxLines < 1) return null;
  if (text.length <= maxChars) return [text];
  const widest = fill(text, maxChars);
  if (!widest || widest.length > maxLines) return null;
  let best = widest;
  for (let limit = maxChars - 1; limit >= Math.ceil(text.length / widest.length); limit -= 1) {
    const lines = fill(text, limit);
    if (!lines || lines.length > widest.length) break;
    best = lines;
  }
  return best;
}

/**
 * Decides whether and how one arc is labelled.
 *
 * A name is printed whole or not at all: two lines where the slice is wide
 * enough, one line otherwise, never under 10px and never cut short with an
 * ellipsis. A slice with no room keeps its name in the tooltip (pointer and
 * keyboard focus) and in the centre plate once it is opened.
 */
export function labelFor(
  item: LaidOutNode,
  outerRadius: number,
): ArcLabel | null {
  const { rect, ring, node } = item;
  if (!item.visible) return null;
  const width = arcWidthPx(rect, outerRadius);
  const depth = (rect.y1 - rect.y0) * outerRadius;
  const midRadius = ((rect.y0 + rect.y1) / 2) * outerRadius;
  const angle = (rect.x0 + rect.x1) / 2;

  // Radial text: rotate to the arc's bearing, flipping on the left half so no
  // label is ever upside down.
  const degrees = (angle * 180) / Math.PI - 90;
  const flipped = angle > Math.PI;
  const rotation = flipped ? degrees + 180 : degrees;

  // Keyed on what the node IS, not which ring it happens to occupy: at
  // subcategory focus the project ring is ring 1, and "pvlib-python" must not
  // render as "PVLIB-PYTHON".
  const isCategory = node.kind === "category";
  const base = {
    rotation,
    radius: midRadius,
    angle,
    upper: isCategory,
  };

  // Keyed on what the node IS, not which ring it lands in. A subcategory is
  // ring 2 at the root and ring 1 once its category is opened; keying on the
  // ring gave it two different treatments for the same content.
  if (isCategory) {
    const name = node.name.toUpperCase();
    const budget = (size: number) =>
      Math.floor((depth - 8) / (size * ADVANCE_UPPER));

    if (width >= 28) {
      const lines = wrap(name, budget(11));
      if (lines) return { ...base, lines, fontSize: 11, weight: 700 };
    }
    if (width >= 24) {
      const lines = wrap(name, budget(10));
      if (lines) return { ...base, lines, fontSize: 10, weight: 700 };
    }
    for (const size of [11, 10]) {
      if (width >= size + 5 && name.length <= budget(size)) {
        return { ...base, lines: [name], fontSize: size, weight: 700 };
      }
    }
    return null;
  }

  // Organizations occupy ring 1 of their own chart and read like subcategories:
  // proper nouns, often long, so sentence case with the same wrap cascade.
  if (node.kind === "sub_category" || node.kind === "organization") {
    if (width < 14) return null;
    const budget = (size: number) => Math.floor((depth - 10) / (size * ADVANCE));
    // Names like "Atmospheric Chemistry and Aerosol" need two or three lines;
    // the slice's width says how many it can carry.
    for (const size of [11, 10]) {
      const maxLines = Math.min(3, Math.floor((width - 4) / (size * 1.16)));
      const lines = wrap(node.name, budget(size), maxLines);
      if (lines) return { ...base, lines, fontSize: size, weight: 500 };
    }
    return null;
  }

  if (width < 11) return null;
  // As large as the slice allows, and only when the whole name fits.
  const fontSize = width >= 17 ? 12 : width >= 14 ? 11 : 10;
  const maxChars = Math.floor((depth - 10) / (fontSize * ADVANCE));
  if (node.name.length > maxChars) return null;
  return {
    ...base,
    lines: [node.name],
    fontSize,
    weight: 500,
  };
}
