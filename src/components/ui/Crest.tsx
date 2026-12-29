/**
 * Abdullah | Portfolio crest — the real supplied monogram, displayed at its
 * native aspect ratio. It never combines the name with a shirt number.
 */
export function Crest({
  className,
  title = "Abdullah | Portfolio crest",
}: {
  className?: string;
  title?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny local mark; next/image adds no benefit for a 4.5 KB fixed-size icon
    <img
      src="/media/abdullah-mark.png"
      alt=""
      role="img"
      aria-label={title}
      width={260}
      height={260}
      draggable={false}
      decoding="async"
      className={className}
    />
  );
}
