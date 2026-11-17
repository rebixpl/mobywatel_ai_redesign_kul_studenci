import { PERSONAS, PERSONA_ORDER } from './index';
import { SERVICES } from '../services';

test('są cztery osoby w ustalonej kolejności', () =>
  expect(PERSONA_ORDER).toEqual(['marta', 'jan', 'ewa', 'kacper']));

test.each(PERSONA_ORDER)('%s ma komplet danych', (id) => {
  const p = PERSONAS[id];
  expect(p.documents.length).toBeGreaterThanOrEqual(3);
  expect(new Set(p.documents.map((d) => d.id)).size).toBe(p.documents.length);
  expect(p.today.every((t) => t.sources.length > 0)).toBe(true);
  expect(p.today.filter((t) => t.documentId).every((t) => p.documents.some((d) => d.id === t.documentId))).toBe(true);
  expect(p.hints).toHaveLength(3);
  expect(p.assistantSuggestions.length).toBeGreaterThanOrEqual(3);
});

test('pierwszy dokument Kacpra to legitymacja, Marty mDowód', () => {
  expect(PERSONAS.kacper.documents[0]!.kind).toBe('legitymacja');
  expect(PERSONAS.marta.documents[0]!.kind).toBe('mdowod');
});

test('dane wrażliwe są oznaczone', () => {
  for (const id of PERSONA_ORDER) {
    const pesel = PERSONAS[id].documents.flatMap((d) => d.fields).filter((f) => f.label === 'PESEL');
    expect(pesel.length).toBeGreaterThan(0);
    expect(pesel.every((f) => f.sensitive)).toBe(true);
  }
});

test('usługi mają unikalne identyfikatory i opis', () => {
  expect(new Set(SERVICES.map((s) => s.id)).size).toBe(SERVICES.length);
  expect(SERVICES.every((s) => s.description.length > 10)).toBe(true);
});

test('skróty dokumentów wskazują istniejące usługi', () => {
  const ids = new Set(SERVICES.map((s) => s.id));
  for (const id of PERSONA_ORDER) {
    for (const d of PERSONAS[id].documents) {
      for (const s of d.shortcuts) if (s.serviceId) expect(ids.has(s.serviceId)).toBe(true);
    }
  }
});
