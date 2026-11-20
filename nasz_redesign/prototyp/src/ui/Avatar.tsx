/** Awatar osoby: zdjęcie, a bez zdjęcia inicjały (np. litera pojazdu). `car`: poziome zdjęcie auta. */
export function Avatar(p: { initials: string; photo?: string; size?: number; car?: boolean }) {
  return (
    <span className={`n-av${p.photo ? ' photo' : ''}${p.car ? ' car' : ''}`} aria-hidden="true" style={p.size ? { width: p.size, height: p.size } : undefined}>
      {p.photo ? <img src={p.photo} alt="" /> : p.initials}
    </span>
  );
}
