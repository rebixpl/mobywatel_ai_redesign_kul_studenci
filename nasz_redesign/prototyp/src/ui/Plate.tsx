/** Polski numer rejestracyjny: wyróżnik powiatu, spacja, 4–5 znaków (np. „WX 4521K”). */
export const isPlate = (value: string) => /^[A-Z]{1,3} [A-Z0-9]{4,5}$/.test(value);

/** Numer rejestracyjny jako wirtualna tablica: biała, z niebieskim paskiem „PL”. */
export function Plate({ value }: { value: string }) {
  return (
    <span className="n-plate" lang="pl">
      <i aria-hidden="true">PL</i>
      <b>{value}</b>
    </span>
  );
}
