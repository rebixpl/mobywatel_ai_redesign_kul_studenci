import type { AttachmentsStep, CaseDef, ChoiceStep } from '../types';
import { answerOf, attachmentTitles, fullName, optionTitle, textSource, textValue } from './helpers';

const kwota: ChoiceStep = {
  id: 'kwota',
  kind: 'choice',
  short: 'Kwota',
  question: 'Która kwota jest prawidłowa?',
  why: 'Od tej odpowiedzi zależy treść wyjaśnienia. Nie zgaduję kwot.',
  options: [
    { id: 'kwota-1320', title: '1 320,00 zł – jak u sprzedawcy', meta: 'pomyłka w moim pliku' },
    { id: 'kwota-1230', title: '1 230,00 zł – jak w moim pliku', meta: 'sprzedawca ma błąd' },
    { id: 'nie-wiem', title: 'Nie wiem, muszę sprawdzić', defer: true },
  ],
  cta: 'Wybierz',
};

const zalaczniki: AttachmentsStep = {
  id: 'zalaczniki',
  kind: 'attachments',
  short: 'Pliki',
  question: 'Co dołączyć do wyjaśnienia?',
  why: 'Załączniki pomagają urzędowi sprawdzić wyjaśnienie bez dodatkowych pism.',
  items: [
    { id: 'faktura', title: 'Faktura FV 114/2026', meta: 'PDF, 1 strona' },
    { id: 'przelew', title: 'Potwierdzenie przelewu', meta: '{M-3}, 1 320,00 zł' },
  ],
};

export const janVat: CaseDef = {
  id: 'jan-vat',
  personaId: 'jan',
  kind: 'reply',
  authority: 'Urząd Skarbowy Kraków-Podgórze',
  title: 'Urząd pyta o jedną fakturę w VAT za {M-3}',
  summary: 'W Twoim pliku JPK za {M-3} jedna faktura zakupu ma inną kwotę niż u sprzedawcy. Urząd prosi o wyjaśnienie.',
  sourceLinkLabel: 'Pokaż pismo',
  letterId: 'jan-vat-wezwanie',
  deadlineInDays: 5,
  sources: [
    { label: 'Pismo z e‑Doręczeń', short: 'Pismo', detail: 'Odebrano {D-2}', icon: 'mail', link: { letter: 'jan-vat-wezwanie' } },
    { label: 'Plik JPK_V7M za {M-3}', short: 'JPK za {M-3}' },
    { label: 'Faktura FV 114/2026 w Twoich plikach', short: 'Faktura FV 114' },
  ],
  stages: [
    { id: 'odebrane', label: 'Pismo odebrane', short: 'Pismo' },
    { id: 'przygotowane', label: 'Wyjaśnienie przygotowane', doing: 'Przygotuj wyjaśnienie', short: 'Wyjaśnienie' },
    { id: 'wyslane', label: 'Podpisane i wysłane', doing: 'Podpisz i wyślij', short: 'Wysyłka' },
    { id: 'doreczenie', label: 'Doręczenie', short: 'Doręczenie', note: 'czekamy, zwykle do 2 dni' },
    { id: 'odpowiedz', label: 'Odpowiedź urzędu', short: 'Odpowiedź' },
  ],
  stageAt: { before: 1, sent: 3, delivered: 4 },
  steps: [
    {
      id: 'potwierdzenie',
      kind: 'confirm',
      short: 'Firma',
      question: 'Czy to pismo dotyczy Twojej firmy?',
      why: 'Zanim cokolwiek przygotuję, chcę mieć pewność, że to Twoja sprawa.',
      facts: [
        { label: 'Firma', value: 'Jan Wiśniewski Usługi Transportowe' },
        { label: 'Nadawca', value: 'US Kraków-Podgórze' },
        { label: 'Okres', value: '{M-3}' },
        { label: 'Faktura', value: 'FV 114/2026, u Ciebie 1 230,00 zł, u sprzedawcy 1 320,00 zł' },
      ],
      yes: 'Tak, to moja firma',
      no: 'Nie, to pomyłka',
      exit: {
        title: 'Nie odpowiadaj przez aplikację',
        body: 'Jeśli pismo trafiło do Ciebie przez pomyłkę, skontaktuj się z urzędem, który je wysłał. Nic nie zostało wysłane.',
      },
    },
    kwota,
    zalaczniki,
    {
      id: 'tresc',
      kind: 'text',
      short: 'Treść',
      question: 'Czy treść wyjaśnienia jest w porządku?',
      why: 'To Ty podpisujesz wyjaśnienie, więc treść musi być Twoja.',
      dependsOn: 'kwota',
      draft: (a) =>
        answerOf(a, 'kwota', 'choice')?.optionId === 'kwota-1230'
          ? 'Wyjaśniam, że kwota faktury FV 114/2026 w moich dokumentach to 1 230,00 zł. Załączam fakturę i potwierdzenie przelewu.'
          : 'Wyjaśniam, że prawidłowa kwota faktury FV 114/2026 to 1 320,00 zł. W pliku JPK_V7M za {M-3} wpisałem kwotę omyłkowo. Złożę korektę pliku.',
      maxLength: 600,
      keep: 'Zostaw tę treść',
      edit: 'Popraw treść',
    },
  ],
  review: [
    { label: 'Kto wysyła', source: () => 'z mDowodu', value: (_a, p) => `${fullName(p)}, Jan Wiśniewski Usługi Transportowe` },
    { label: 'Do kogo', source: () => 'z pisma z {D-6}', value: () => 'Urząd Skarbowy Kraków-Podgórze' },
    { label: 'Prawidłowa kwota', source: () => 'Twój wybór', value: (a) => optionTitle(kwota, a), editStepId: 'kwota' },
    { label: 'Treść', source: (a) => textSource(a, 'tresc'), value: (a) => textValue(a, 'tresc'), editStepId: 'tresc' },
    {
      label: 'Załączniki',
      source: () => 'z Twoich plików',
      value: (a) => attachmentTitles(zalaczniki.items, answerOf(a, 'zalaczniki', 'attachments')?.selected ?? []),
      editStepId: 'zalaczniki',
    },
  ],
  effect: 'Urząd dostanie wyjaśnienie przez e-Doręczenia. Wysłanego pisma nie da się cofnąć.',
  confirmLabel: 'Podpisz i wyślij do urzędu',
  holdLabel: 'Przytrzymaj, żeby podpisać',
  sentTitle: 'Wysłane',
  refLabel: 'Numer nadania',
  refPrefix: 'ED',
  afterNote: 'Teraz nie musisz nic robić. Powiadomimy Cię, gdy urząd potwierdzi odbiór.',
  deliveredLabel: 'Urząd potwierdził odbiór',
  deliveredNote: 'Powiadomimy Cię, gdy urząd odpowie.',
  userActsAfterSend: false,
  serviceId: 'odpowiedz-na-pismo',
  intents: ['odpowiedz urzedowi', 'odpowiedz na pismo', 'wyjasnij fakture'],
};
