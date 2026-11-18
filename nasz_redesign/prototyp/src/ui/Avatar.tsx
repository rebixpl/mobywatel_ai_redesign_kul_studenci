/** Awatar osoby: zdjęcie, a bez zdjęcia inicjały (np. litera pojazdu). */
export function Avatar(p: { initials: string; photo?: string; size?: number }) {
  return (
    <span className={p.photo ? 'n-av photo' : 'n-av'} aria-hidden="true" style={p.size ? { width: p.size, height: p.size } : undefined}>
      {p.photo ? <img src={p.photo} alt="" /> : p.initials}
    </span>
  );
}
