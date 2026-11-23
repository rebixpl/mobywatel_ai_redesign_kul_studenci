import { act, screen } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { dispatchForTest, renderWithApp, setLangForTest } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('Dziś Jana: streszczenie asystenta z iskrą AI i linijką agenta', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  const note = screen.getByText('Agent ma fakturę FV 114/2026 i szkic wyjaśnienia. Zostały 4 pytania.').closest('.n-hnote')!;
  expect(note.querySelector('.ai-who .ic')).not.toBeNull();
  expect(note.textContent).toMatch(/Urząd prosi o wyjaśnienie/);
});

test('Dziś po angielsku: linijka agenta przetłumaczona', () => {
  renderWithApp(<Shell />, { persona: 'jan', now });
  act(() => setLangForTest('en'));
  expect(screen.getByText('The agent has invoice FV 114/2026 and a draft explanation. 4 questions left.')).toBeInTheDocument();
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
  expect(document.querySelector('.agent-note')).toHaveTextContent('Przypomnę Ci o wymianie pół roku przed terminem.');
  act(() => dispatchForTest({ type: 'pop' }));
  act(() => dispatchForTest({ type: 'push', screen: { name: 'document', documentId: 'prawo-jazdy' } }));
  expect(document.querySelector('.agent-note')).toBeNull();
});
