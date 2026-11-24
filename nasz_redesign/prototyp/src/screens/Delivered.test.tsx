import { screen, within } from '@testing-library/react';
import { scriptedProvider } from '../assistant/scripted';
import { CASES } from '../domain/cases';
import { caseReducer } from '../domain/caseEngine';
import { PERSONAS } from '../domain/personas';
import { DemoPanel } from '../shell/DemoPanel';
import { Shell } from '../shell/Shell';
import { initialAppState } from '../state/appReducer';
import { renderWithApp, storageWithSentCase } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

async function deliver(persona: 'marta' | 'jan' | 'ewa' | 'kacper', caseId: string, button: string) {
  const r = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona, now, storage: storageWithSentCase(persona, caseId) });
  await r.user.click(screen.getByRole('button', { name: button }));
  await r.user.click(screen.getByRole('button', { name: new RegExp(CASES[caseId]!.title.slice(0, 12)) }));
  return r;
}

test('Kacper: po zaksięgowaniu status mówi o zaksięgowaniu, nie o obietnicy', async () => {
  await deliver('kacper', 'kacper-mandat', 'Płatność zaksięgowana');
  const main = screen.getByRole('main');
  expect(within(main).getByText(/Numer płatności MP-2026-4471\. Płatność zaksięgowana\./)).toBeInTheDocument();
  expect(within(main).getByText('Sprawa jest zamknięta. Nie musisz nic robić.')).toBeInTheDocument();
  expect(within(main).queryByText(/Powiadomimy Cię, gdy płatność zostanie zaksięgowana/)).not.toBeInTheDocument();
});

test('Marta: po potwierdzeniu odbioru nie czeka już na potwierdzenie', async () => {
  await deliver('marta', 'marta-us', 'Urząd potwierdził odbiór');
  const main = screen.getByRole('main');
  expect(within(main).getByText(/Urząd potwierdził odbiór\./)).toBeInTheDocument();
  expect(within(main).getByText('Powiadomimy Cię, gdy urząd wyda decyzję.')).toBeInTheDocument();
  expect(within(main).queryByText(/gdy urząd potwierdzi odbiór/)).not.toBeInTheDocument();
});

test('Ewa: gdy dowód jest gotowy, nie każe już iść na wizytę', async () => {
  await deliver('ewa', 'ewa-dowod', 'Dowód gotowy do odbioru');
  const main = screen.getByRole('main');
  expect(within(main).getByText(/Dowód gotowy do odbioru\./)).toBeInTheDocument();
  expect(within(main).queryByText(/przyjdź do wybranego urzędu w ciągu 30 dni/)).not.toBeInTheDocument();
});

test('asystent po zaksięgowaniu podaje stan po zaksięgowaniu', async () => {
  const def = CASES['kacper-mandat']!;
  const base = initialAppState('kacper').byPersona.kacper.cases;
  const sent = { ...base['kacper-mandat']!, status: 'sent' as const };
  const delivered = caseReducer(def, sent, { type: 'advance', at: now.toISOString() });
  const r = await scriptedProvider.reply({
    persona: PERSONAS.kacper, caseStates: { ...base, 'kacper-mandat': delivered }, history: [], text: 'co bedzie jesli nie zaplace', now,
  });
  expect(r.text).toBe('Płatność zaksięgowana. Sprawa jest zamknięta. Nie musisz nic robić.');
});
