import { screen } from '@testing-library/react';
import { Shell } from './shell/Shell';
import { loadState } from './state/persistence';
import { answerAllStepsHappyPath, answerSteps, holdConfirm, renderWithApp, storageWithSentCase } from './test/render';

const now = new Date(2026, 10, 17, 9, 41);

describe.each([
  ['marta', 'marta-us', 'Wysłane'], ['jan', 'jan-vat', 'Wysłane'],
  ['ewa', 'ewa-dowod', 'Wniosek wysłany'], ['kacper', 'kacper-mandat', 'Zapłacone'],
] as const)('%s', (persona, caseId, sentTitle) => {
  test('od Dziś do statusu po wysłaniu samym interfejsem', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const { user, storage } = renderWithApp(<Shell />, { persona, now });
      await user.click(screen.getByRole('button', { name: 'Wypełnij samodzielnie' }));
      await answerAllStepsHappyPath(user, caseId);
      await holdConfirm();
      expect(await screen.findByText(sentTitle)).toBeInTheDocument();
      expect(loadState(storage)!.byPersona[persona].cases[caseId]!.status).toBe('sent');
    } finally {
      vi.useRealTimers();
    }
  });

  test('odświeżenie w połowie wraca na to samo pytanie', async () => {
    const first = renderWithApp(<Shell />, { persona, now });
    await first.user.click(screen.getByRole('button', { name: 'Wypełnij samodzielnie' }));
    await answerSteps(first.user, caseId, 1);
    const question = screen.getByRole('heading', { level: 1 }).textContent;
    first.unmount();
    const { user } = renderWithApp(<Shell />, { persona, now, storage: first.storage });
    await user.click(screen.getByRole('button', { name: 'Dokończ samodzielnie' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(question!);
  });
});

test('Ewa po wysłaniu nadal widzi swoją kolej na Dziś', () => {
  renderWithApp(<Shell />, { persona: 'ewa', now, storage: storageWithSentCase('ewa', 'ewa-dowod') });
  expect(screen.getByText('Wizyta w urzędzie')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Zobacz szczegóły' })).toBeInTheDocument();
});

test('aplikacja działa bez pamięci przeglądarki', async () => {
  const { user, storage } = renderWithApp(<Shell />, { persona: 'marta', now, storage: null });
  expect(storage).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Wypełnij samodzielnie' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Czy to pismo dotyczy Ciebie i tej ulgi?' })).toBeInTheDocument();
});

test('uruchomienie 30 grudnia nie psuje terminów', () => {
  renderWithApp(<Shell />, { persona: 'marta', now: new Date(2026, 11, 30, 10, 0) });
  expect(screen.getByText('Termin wt. 05.01')).toBeInTheDocument();
  expect(screen.getByText('Zostało 6 dni')).toBeInTheDocument();
});
