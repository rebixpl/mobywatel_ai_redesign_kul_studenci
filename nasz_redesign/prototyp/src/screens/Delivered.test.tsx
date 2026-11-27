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
// Tytuł karty stanu: po zakończeniu etapu mówi, co się stało, a nie „wysłane”.
const status = () => document.querySelector('.n-casest .n-status b')!;

async function deliver(persona: 'marta' | 'jan' | 'ewa' | 'kacper' | 'zuzanna' | 'bartek', caseId: string, button: string) {
  const r = renderWithApp(<><Shell /><DemoPanel variant="side" /></>, { persona, now, storage: storageWithSentCase(persona, caseId) });
  await r.user.click(screen.getByRole('button', { name: button }));
  await r.user.click(screen.getByRole('button', { name: new RegExp(CASES[caseId]!.title.slice(0, 12)) }));
  return r;
}

test('Kacper: po zaksięgowaniu status mówi o zaksięgowaniu, nie o obietnicy', async () => {
  await deliver('kacper', 'kacper-mandat', 'Płatność zaksięgowana');
  const main = screen.getByRole('main');
  expect(status()).toHaveTextContent('Płatność zaksięgowana');
  expect(within(main).getByText('Numer płatności MP-2026-4471')).toBeInTheDocument();
  expect(within(main).getByText('Sprawa jest zamknięta. Nie musisz nic robić.')).toBeInTheDocument();
  expect(within(main).queryByText(/Powiadomimy Cię, gdy płatność zostanie zaksięgowana/)).not.toBeInTheDocument();
});

test('Marta: po potwierdzeniu odbioru nie czeka już na potwierdzenie', async () => {
  await deliver('marta', 'marta-us', 'Urząd potwierdził odbiór');
  const main = screen.getByRole('main');
  expect(status()).toHaveTextContent('Urząd potwierdził odbiór');
  expect(main.querySelector('[aria-current="step"]')).toHaveTextContent('Decyzja urzędu');
  expect(main).not.toHaveTextContent('czekamy, zwykle do 2 dni');
  expect(within(main).getByText('Powiadomimy Cię, gdy urząd wyda decyzję.')).toBeInTheDocument();
  expect(within(main).queryByText(/gdy urząd potwierdzi odbiór/)).not.toBeInTheDocument();
});

test('Ewa: gdy dowód jest gotowy, nie każe już iść na wizytę', async () => {
  await deliver('ewa', 'ewa-dowod', 'Dowód gotowy do odbioru');
  const main = screen.getByRole('main');
  expect(status()).toHaveTextContent('Dowód gotowy do odbioru');
  expect(main.querySelector('[aria-current="step"]')).toHaveTextContent('Odbiór');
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

test('Zuzanna: gotowe zaświadczenie prowadzi do PDF, a wszystkie etapy są odhaczone', async () => {
  const { user } = await deliver('zuzanna', 'zuzanna-krk', 'Zaświadczenie gotowe');
  expect(status()).toHaveTextContent('Zaświadczenie gotowe');
  expect(document.querySelectorAll('.n-casest [aria-current="step"]')).toHaveLength(0);
  await user.click(screen.getByRole('button', { name: 'Pokaż zaświadczenie (PDF)' }));
  const page = screen.getByRole('article', { name: 'Strona 1' });
  expect(page).toHaveTextContent('Osoba o podanych danych nie figuruje w kartotece karnej');
  expect(page).toHaveTextContent('Praca z dziećmi');
  expect(page).toHaveTextContent('Wzór w prototypie');
});

test('Bartosz: gotowy profil pokazuje numer PKK do skopiowania, bez pliku', async () => {
  await deliver('bartek', 'bartek-pkk', 'Profil gotowy');
  expect(status()).toHaveTextContent('Profil gotowy');
  expect(screen.getByText('2026 0264 1512 7834 0519')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Numer PKK' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /PDF/ })).not.toBeInTheDocument();
});
