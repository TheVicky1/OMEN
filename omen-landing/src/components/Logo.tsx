export function Logo({ size = 22 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="11" fill="none" stroke="#ece7df" strokeWidth="1.6" />
        <circle cx="16" cy="16" r="4" fill="#d3122f" className="animate-breathe" />
      </svg>
      <span className="font-serif text-2xl leading-none tracking-tight">OMEN</span>
    </span>
  );
}
