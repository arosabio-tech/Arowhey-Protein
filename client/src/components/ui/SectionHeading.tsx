interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  className = "",
}: SectionHeadingProps) {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";
  const eyebrowClass = tone === "light" ? "text-primary" : "text-ink-secondary";
  const titleClass = tone === "light" ? "text-inverse" : "text-ink";
  const descClass = tone === "light" ? "text-light/90" : "text-ink-secondary";

  return (
    <div className={`max-w-2xl space-y-3 ${alignClass} ${className}`}>
      {eyebrow && (
        <p className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${eyebrowClass}`}>
          {eyebrow}
        </p>
      )}
      <h2
        className={`font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] sm:text-4xl lg:text-[2.85rem] ${titleClass}`}
      >
        {title}
      </h2>
      {description && (
        <p className={`text-base leading-relaxed sm:text-[17px] ${descClass}`}>
          {description}
        </p>
      )}
    </div>
  );
}
