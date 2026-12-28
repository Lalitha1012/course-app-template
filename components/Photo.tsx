/** A real photo with caption and credit line. Save it as public/photos/<src>.webp and always say who made it. */
export function Photo({ src, alt, caption, credit, wide = false, side }: { src: string; alt: string; caption?: React.ReactNode; credit: string; wide?: boolean; side?: React.ReactNode }) {
  const fig = (
    <figure className={`photo ${wide ? "wide" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/photos/${src}.webp`} alt={alt} loading="lazy" decoding="async" />
      <figcaption>{caption && <span>{caption}</span>}<small>{credit}</small></figcaption>
    </figure>
  );
  if (!side) return fig;
  return <div className="photo-row">{fig}<div className="photo-side">{side}</div></div>;
}
