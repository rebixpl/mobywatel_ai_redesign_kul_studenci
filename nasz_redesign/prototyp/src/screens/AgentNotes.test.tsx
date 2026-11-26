import { act, screen } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { dispatchForTest, renderWithApp, setLangForTest } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Dziś Jana: linijka agenta z iskrą AI i paskiem (dane gotowe, pytania, wysłanie)', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  const note = screen.getByText('Asystent ma fakturę FV 114/2026 i szkic wyjaśnienia. Zostały 4 pytania.').closest('.n-hagent')!;
  expect(note.querySelector('.ic')).not.toBeNull();
  expect([...note.querySelectorAll('.n-hsteps i')].map((i) => i.className)).toEqual(['on', '', '', '', '', '']);
});

test('Dziś po angielsku: linijka agenta przetłumaczona', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  act(() => setLangForTest('en'));
  expect(screen.getByText('The assistant has invoice FV 114/2026 and a draft explanation. 4 questions left.')).toBeInTheDocument();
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
