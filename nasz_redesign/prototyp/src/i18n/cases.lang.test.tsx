import { act, screen, within } from '@testing-library/react';
import { CaseScreen } from '../screens/CaseScreen';
import { FlowScreen } from '../screens/FlowScreen';
import { Shell } from '../shell/Shell';
import { renderWithApp, setLangForTest, storageWithDraft } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('po angielsku ekran sprawy ma przetłumaczony tytuł, skrót i przycisk', () => {
  renderWithApp(<CaseScreen caseId="marta-us" />, { persona: 'marta', now });
  act(() => setLangForTest('en'));
  expect(screen.getByRole('heading', { level: 1, name: 'The tax office asks for 3 invoices for the PIT-37 relief' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: 'What it is about' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Do it with the assistant' })).toBeInTheDocument();
});

test('po angielsku pytania zostają po polsku z notą, a przyciski interfejsu są przetłumaczone', async () => {
  const { user } = renderWithApp(<FlowScreen caseId="ewa-dowod" />, { persona: 'ewa', now, storage: storageWithDraft('ewa', 'ewa-dowod', 1) });
  act(() => setLangForTest('en'));
  expect(screen.getByText('Questions in this case are in Polish, as they are at the office.')).toBeInTheDocument();
  const question = screen.getByRole('heading', { level: 1, name: 'Dodaj zdjęcie do dowodu' });
  expect(question).toHaveAttribute('lang', 'pl');
  expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Add photo' }));
  expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Save and exit' })).toBeInTheDocument();
});

test('po angielsku sprawdzenie przed wysłaniem ma przetłumaczone etykiety i skutek', () => {
  renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 3) });
  act(() => setLangForTest('en'));
  expect(screen.getByRole('heading', { level: 1, name: 'Check before sending' })).toBeInTheDocument();
  expect(screen.getByText('Who is sending, from mDowód')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Sign and send to the office' })).toBeInTheDocument();
  expect(screen.getByText('Hold to sign')).toBeInTheDocument();
});

test('podpowiedź asystenta po angielsku daje tę samą regułę i angielską odpowiedź', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'kacper', now });
  act(() => setLangForTest('en'));
  await user.click(screen.getByRole('button', { name: 'Assistant' }));
  expect(screen.getByText('You are talking to artificial intelligence. It can make mistakes, and you confirm any payment or submission separately.')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'How can I help?' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'How many penalty points do I have?' }));
  const log = screen.getByRole('log');
  expect(await within(log).findByText(/You have 3 penalty points\. During the probation period the limit is 20 points\./)).toBeInTheDocument();
  expect(within(log).getByRole('button', { name: 'Go to the service: Penalty points' })).toBeInTheDocument();
});

test('niepasujące pytanie po angielsku dostaje angielską odpowiedź zastępczą', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  act(() => setLangForTest('en'));
  await user.click(screen.getByRole('button', { name: 'Assistant' }));
  await user.type(screen.getByRole('textbox', { name: 'Your question' }), 'What is the weather like?{Enter}');
  expect(await within(screen.getByRole('log')).findByText(/I can't answer this question/)).toBeInTheDocument();
});

test('po ukraińsku ekran sprawy i podpowiedź asystenta', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  act(() => setLangForTest('uk'));
  await user.click(screen.getByRole('button', { name: 'Асистент' }));
  await user.click(screen.getByRole('button', { name: 'Що це за лист з податкової?' }));
  const log = screen.getByRole('log');
  // Termin stoi na karcie nad odpowiedzią (podpis i data po ukraińsku), nie w zdaniu.
  await vi.waitFor(() => expect(log.querySelector('.chat-stat')).toHaveTextContent(/Термін\s*пн\s23\.11/), { timeout: 3000 });
  await user.click(within(log).getByRole('button', { name: 'Відкрити справу' }));
  expect(screen.getByRole('button', { name: 'Запитати про цю справу…' })).toBeInTheDocument();
  expect(screen.getByText('Термін')).toBeInTheDocument();
});

test('po angielsku przyciski odpowiedzi są przetłumaczone, pytanie zostaje po polsku', () => {
  renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 0) });
  act(() => setLangForTest('en'));
  const yes = screen.getByRole('button', { name: 'Yes, this is my case' });
  expect(yes.querySelector('[lang="pl"]')).toBeNull();
  expect(screen.getByRole('button', { name: 'No, this is a mistake' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'pl');
});

test('po angielsku wybór urzędu: przycisk przetłumaczony, adresy po polsku', () => {
  renderWithApp(<FlowScreen caseId="ewa-dowod" />, { persona: 'ewa', now, storage: storageWithDraft('ewa', 'ewa-dowod', 2) });
  act(() => setLangForTest('en'));
  expect(screen.getByRole('button', { name: 'Choose this office' })).toBeInTheDocument();
  expect(screen.getByText('Biuro Obsługi Mieszkańców, ul. Wieniawska 14')).toHaveAttribute('lang', 'pl');
});

test('po ukraińsku krok z treścią ma przetłumaczone przyciski', () => {
  renderWithApp(<FlowScreen caseId="marta-us" />, { persona: 'marta', now, storage: storageWithDraft('marta', 'marta-us', 2) });
  act(() => setLangForTest('uk'));
  expect(screen.getByRole('button', { name: 'Залишити цей текст' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Виправити текст' })).toBeInTheDocument();
});
