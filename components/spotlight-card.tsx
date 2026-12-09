export function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`spotlight-card site-card group relative h-full overflow-hidden rounded-3xl border border-foreground/10 bg-card/70 transition-colors hover:border-[var(--brand)]/30 ${className}`}>
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
