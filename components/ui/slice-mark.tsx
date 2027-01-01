/**
 * The logo's two offset ring slices, as a mark beside a section title. The
 * colours are passed in, so each section can borrow two from the chart.
 */
export function SliceMark({
  first,
  second,
  rotate = 0,
  className,
}: {
  /** CSS colour of the upper-left slice, before rotation. */
  first: string;
  /** CSS colour of the lower-right slice, before rotation. */
  second: string;
  /** Degrees clockwise. */
  rotate?: number;
  className?: string;
}) {
  return (
    <svg
      className={className ? `slice-mark ${className}` : "slice-mark"}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <g transform={rotate ? `rotate(${rotate} 100 100)` : undefined}>
        <path style={{ fill: first }} d="M17.5 97A89 89 0 0 1 106.5 9V47A50.5 50.5 0 0 0 56 97Z" />
        <path style={{ fill: second }} d="M94 104A89 89 0 0 0 183 192V154A50.5 50.5 0 0 1 132.5 104Z" />
      </g>
    </svg>
  );
}
