/**
 * Official Metro The Salon Split-Geometry "M" Monogram
 * Faithfully vectorized from the 2027-28 official print brochures (Page 1 & Back Cover).
 */
export function MetroMark({
  className = "h-7 w-7",
  title,
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 56"
      fill="currentColor"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      {/* Left ascending triangular foot */}
      <polygon points="4,52 15,52 4,28" />
      {/* Center diagonal architectural stroke */}
      <polygon points="6,4 16,4 38,52 28,52" />
      {/* Right clean vertical pillar */}
      <rect x="48" y="4" width="10" height="48" />
    </svg>
  );
}
