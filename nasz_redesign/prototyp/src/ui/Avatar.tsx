export function Avatar(p: { initials: string; size?: number }) {
  return (
    <span className="n-av" aria-hidden="true" style={p.size ? { width: p.size, height: p.size } : undefined}>
      {p.initials}
    </span>
  );
}
