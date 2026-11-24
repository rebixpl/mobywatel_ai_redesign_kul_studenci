/** Polski numer rejestracyjny: wyróżnik powiatu, spacja, 4–5 znaków (np. „WX 4521K”). */
export const isPlate = (value: string) => /^[A-Z]{1,3} [A-Z0-9]{4,5}$/.test(value);

/** Numer rejestracyjny jako tablica wzoru z 2006 r.: biała, z unijnym paskiem (12 gwiazd w kole nad „PL”). */
export function Plate({ value }: { value: string }) {
  return (
    <span className="n-plate" lang="pl">
      <i aria-hidden="true">
        <svg viewBox="0 0 12 12">
          {Array.from({ length: 12 }, (_, n) => (
            <circle key={n} r=".8" fill="#FFCC00" cx={6 + 4.4 * Math.sin((n * Math.PI) / 6)} cy={6 - 4.4 * Math.cos((n * Math.PI) / 6)} />
          ))}
        </svg>
        PL
      </i>
      <b>{value}</b>
    </span>
  );
}
