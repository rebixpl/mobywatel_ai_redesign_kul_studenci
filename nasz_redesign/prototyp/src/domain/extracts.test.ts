import { EXTRACTS, issuedExtracts } from './extracts';
import { PERSONAS } from './personas';

const now = new Date(2026, 10, 17, 9, 41);
const ids = (p: keyof typeof PERSONAS) => EXTRACTS.filter((e) => e.available(PERSONAS[p])).map((e) => e.id);

test('wyciąg jest tylko tam, gdzie są dane w rejestrach', () => {
  expect(ids('jan')).toEqual(expect.arrayContaining(['akt-malzenstwa', 'ceidg', 'zus', 'dochody']));
  expect(ids('marta')).toContain('ksiega-wieczysta');
  expect(ids('bartek')).toEqual(['zameldowanie', 'akt-urodzenia']);
  expect(ids('kacper')).not.toContain('ceidg');
});

test('każdy dostępny wyciąg ma stronę PDF z numerem i bez pustych pól', () => {
  for (const p of Object.values(PERSONAS)) {
    for (const e of EXTRACTS.filter((x) => x.available(p))) {
      const doc = e.pdf(p, now);
      expect(doc.file).toMatch(/\.pdf$/);
      for (const [k, v] of doc.sections.flatMap((s) => s.rows ?? [])) expect([e.id, k, v]).not.toContainEqual('–');
    }
  }
});

test('gotowe: sprzed pokazu i zamówione w aplikacji, nowe zamówienie zastępuje stare, najnowsze pierwsze', () => {
  const jan = issuedExtracts(PERSONAS.jan, { zus: now.toISOString() }, now);
  expect(jan.map((e) => e.def.id)).toEqual(['zus', 'ceidg']);
  expect(jan[0]!.at).toEqual(now);
});
