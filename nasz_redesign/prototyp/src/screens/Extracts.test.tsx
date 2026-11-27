import { act, screen, within } from '@testing-library/react';
import { scriptedProvider } from '../assistant/scripted';
import { matchRule } from '../assistant/rules';
import { PERSONAS } from '../domain/personas';
import { Shell } from '../shell/Shell';
import { initialAppState } from '../state/appReducer';
import { STORAGE_KEY } from '../state/persistence';
import { dispatchForTest, renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Usługi → Wyciągi: gotowe PDF i zamówienie bezpłatnego wyciągu od razu jako PDF', async () => {
  const { user, storage } = renderWithApp(<Shell />, { persona: 'jan', now });
  act(() => dispatchForTest({ type: 'push', screen: { name: 'service', serviceId: 'wyciagi' } }));
  expect(screen.getByRole('button', { name: /Wyciąg z CEIDG.*Wydane/ })).toBeInTheDocument();
  await user.click(screen.getAllByRole('button', { name: /Zaświadczenie o niezaleganiu w ZUS/ }).at(-1)!);
  expect(screen.getByRole('heading', { level: 1, name: 'Zaświadczenie o niezaleganiu w ZUS' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Zamów wyciąg' }));
  const page = screen.getByRole('article', { name: 'Strona 1' });
  expect(screen.getByText('Wzór dokumentu · 1 strona')).toBeVisible();
  expect(page).toHaveTextContent('Płatnik nie ma zaległości');
  expect(page).toHaveTextContent('Jan Wiśniewski Usługi Transportowe');
  expect(JSON.parse(storage!.getItem(STORAGE_KEY)!).byPersona.jan.extracts.zus).toBe(now.toISOString());
});

const ask = (persona: keyof typeof PERSONAS, text: string) => scriptedProvider.reply({
  persona: PERSONAS[persona], caseStates: initialAppState(persona).byPersona[persona].cases, history: [], text, now,
});

test('asystent: lista gotowych wyciągów, zamówienie konkretnego, brak danych w rejestrach', async () => {
  const mine = await ask('jan', 'Pokaż moje wyciągi');
  expect(mine.text).toMatch(/^Twoje wyciągi:\n• Wyciąg z CEIDG/);
  expect(mine.actions).toContainEqual({ kind: 'openExtract', extractId: 'ceidg', pdf: true, label: 'Wyciąg z CEIDG' });
  const order = await ask('marta', 'Potrzebuję zaświadczenia o zameldowaniu');
  expect(order.text).toMatch(/opłata 17\s+zł/);
  expect(order.actions).toContainEqual({ kind: 'openExtract', extractId: 'zameldowanie', label: 'Zamów' });
  const none = await ask('kacper', 'Wyciąg z CEIDG');
  expect(none.text).toMatch(/^Nie widzę w rejestrach/);
  const had = await ask('marta', 'Mam zaświadczenie o dochodach?');
  expect(had.actions[0]).toEqual({ kind: 'openExtract', extractId: 'dochody', pdf: true, label: 'Pokaż PDF' });
  // Pytanie o zaświadczenie z KRK zostaje przy swojej regule.
  expect(matchRule({ persona: PERSONAS.zuzanna, caseStates: {}, history: [], text: 'Ile kosztuje zaświadczenie o niekaralności?', now })).toBe('krk');
});

test('przycisk akcji asystenta otwiera gotowy PDF', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  act(() => dispatchForTest({ type: 'push', screen: { name: 'assistant', ask: 'Pokaż moje wyciągi' } }));
  const btn = await screen.findByRole('button', { name: 'Wyciąg z CEIDG' }, { timeout: 4000 });
  await user.click(btn);
  expect(within(screen.getByRole('article', { name: 'Strona 1' })).getByText('Wydruk wpisu z CEIDG')).toBeInTheDocument();
});
