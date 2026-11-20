const items = [
  "HD video", "Screen sharing", "Group chat", "Spatial audio", "Instant invite links",
  "No download", "Active speaker", "Device picker", "Server-side authorization", "Opt-in horror",
];

export function Marquee() {
  const row = [...items, ...items];
  return (
    <div
      aria-hidden
      className="relative overflow-hidden py-4 pointer-events-none select-none"
      style={{ maskImage: "linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent)" }}
    >
      <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-12 font-mono text-xs uppercase tracking-[0.22em] text-bone-mute">
            {t}
            <i className="h-1 w-1 rounded-full bg-blood" />
          </span>
        ))}
      </div>
    </div>
  );
}
