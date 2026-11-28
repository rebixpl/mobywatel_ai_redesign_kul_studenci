import { act, screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { dispatchForTest, renderWithApp, setLangForTest } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Dziś Jana: kafelki tego, co asystent już ma, i pytania z czasem; dotknięcie rozwija listę pytań', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'jan', now });
  const have = screen.getByRole('group', { name: 'Asystent ma już' });
  expect(within(have).getAllByRole('button').map((b) => b.textContent)).toEqual(['Pismo', 'JPK za sierpień', 'Faktura FV 114']);
  const q = screen.getByRole('button', { name: 'Zostały 4 pytania · ok. 2 min' });
  expect(q).toHaveAttribute('aria-expanded', 'false');
  expect(within(screen.getByRole('list', { name: 'Etapy sprawy' })).getAllByRole('listitem').map(li => li.textContent))
    .toEqual(['Firma', 'Kwota', 'Pliki', 'Treść', 'Wysyłka']);
  await user.click(q);
  expect(q).toHaveAttribute('aria-expanded', 'true');
  expect(document.getElementById(q.getAttribute('aria-controls')!)).toHaveClass('open');
  // Kafelek ze źródłem otwiera je (pismo w arkuszu).
  await user.click(within(have).getByRole('button', { name: 'Pismo z e‑Doręczeń' }));
  expect(screen.getByRole('dialog')).toHaveTextContent(/Urząd Skarbowy Kraków-Podgórze/);
});

test('Dziś po angielsku: kafelki i pytania przetłumaczone', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  act(() => setLangForTest('en'));
  expect(screen.getByRole('group', { name: 'The assistant already has' })).toHaveTextContent('Invoice FV 114');
  expect(screen.getByRole('button', { name: '4 questions left · about 2 min' })).toBeInTheDocument();
});

test('pismo Jana: streszczenie agenta nad treścią pisma', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  act(() => dispatchForTest({ type: 'openSheet', sheet: { name: 'letter', letterId: 'jan-vat-wezwanie' } }));
  const note = document.querySelector('.agent-note')!;
  expect(note).toHaveTextContent(/FV 114\/2026/);
  expect(note.compareDocumentPosition(document.querySelector('.letter-body')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test('mDowód Jana ma notatkę agenta, prawo jazdy bez notatki nie pokazuje nic', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  act(() => dispatchForTest({ type: 'push', screen: { name: 'document', documentId: 'mdowod' } }));
  // Okrągłe przyciski zawsze zaraz pod kartą; dopisek pod nimi, bez obwódki i bez daty, którą karta już pokazuje w stopce.
  const note = document.querySelector('.agent-note')!;
  expect(note).toHaveTextContent('Przypomnę Ci o wymianie dowodu pół roku przed końcem ważności.');
  expect(note.textContent).not.toMatch(/\d\d\.\d\d\.\d{4}/);
  expect(note).not.toHaveClass('ai-edge');
  expect(note.compareDocumentPosition(document.querySelector('.n-short')!) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
  act(() => dispatchForTest({ type: 'pop' }));
  act(() => dispatchForTest({ type: 'push', screen: { name: 'document', documentId: 'prawo-jazdy' } }));
  expect(document.querySelector('.agent-note')).toBeNull();
});
