import { PERSONAS, PERSONA_ORDER } from './index';
import { SERVICES } from '../services';
import { CASES } from '../cases';

test('jest sześć osób w ustalonej kolejności', () =>
  expect(PERSONA_ORDER).toEqual(['marta', 'jan', 'ewa', 'kacper', 'zuzanna', 'bartek']));

test.each(PERSONA_ORDER)('%s ma komplet danych', (id) => {
  const p = PERSONAS[id];
  // Bartosz (17 lat) i Zuzanna mają tylko mDowód i prawo jazdy (zaświadczenie z KRK to PDF w sprawie); pozostali co najmniej trzy dokumenty.
  expect(p.documents.length).toBeGreaterThanOrEqual(id === 'bartek' || id === 'zuzanna' ? 2 : 3);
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

// Ten sam termin jest wpisany w kilku miejscach (tytuł, opis, karta dokumentu, pozycja w Dziś); muszą się zgadzać.
const plusDays = (text: string) => [...text.matchAll(/\{D\+(\d+)(?::\w+)?\}/g)].map((m) => Number(m[1]));

test('termin sprawy jest ten sam w tytule, opisie, skutku i liczbie dni', () => {
  for (const def of Object.values(CASES)) {
    if (!def) continue;
    const text = JSON.stringify(def);
    for (const k of plusDays(text)) expect([def.id, k]).toEqual([def.id, def.deadlineInDays]);
    for (const m of text.matchAll(/za (\d+) dni/g)) expect([def.id, Number(m[1])]).toEqual([def.id, def.deadlineInDays]);
  }
});

test('data na karcie dokumentu zgadza się z pozycją w Dziś i ze sprawą, do której dokument należy', () => {
  for (const p of Object.values(PERSONAS)) {
    for (const d of p.documents) {
      const days = plusDays(JSON.stringify([d.status, d.fields]));
      const expected = [
        ...p.today.filter((i) => i.documentId === d.id && i.dueInDays !== undefined).map((i) => i.dueInDays!),
        ...d.relatedCaseIds.map((id) => CASES[id]?.deadlineInDays).filter((n): n is number => n !== undefined),
      ];
      for (const k of days) for (const e of expected) expect([p.id, d.id, k]).toEqual([p.id, d.id, e]);
    }
  }
});
