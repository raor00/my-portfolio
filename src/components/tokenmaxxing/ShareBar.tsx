/** Segments are decorative: every value they encode is printed next to the bar. */
export function ShareBar({ segments }: { segments: readonly { key: string; percent: number; color: string }[] }) {
  return (
    <span className="share-bar" aria-hidden="true">
      {segments.map((segment) =>
        segment.percent > 0 ? (
          <span key={segment.key} style={{ width: `${segment.percent}%`, background: segment.color }} />
        ) : null,
      )}
    </span>
  );
}
