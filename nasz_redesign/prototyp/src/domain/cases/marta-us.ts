import type { AttachmentsStep, CaseDef } from '../types';
import { answerOf, fullName, invoicesSummary, textSource, textValue } from './helpers';

const zalaczniki: AttachmentsStep = {
  id: 'zalaczniki',
  kind: 'attachments',
  question: 'Jedna faktura jest na Jana Kowalskiego. Dołączyć ją?',
  previewQuestion: 'Czy dołączyć fakturę wystawioną na Jana Kowalskiego?',
  why: 'Faktura jest wystawiona na inną osobę niż Ty. Urząd może ją potraktować inaczej, więc nie decyduję za Ciebie.',
  items: [
    { id: 'sciany', title: 'Docieplenie ścian', meta: 'marzec 2025', amount: 18400 },
    { id: 'okna', title: 'Wymiana okien', meta: 'kwiecień 2025', amount: 14200 },
    { id: 'dach', title: 'Docieplenie dachu', meta: 'maj 2025', amount: 8700, flag: 'na Jana Kowalskiego' },
  ],
  decision: {
    itemId: 'dach',
    yes: 'Tak, dołącz wszystkie 3',
    no: 'Nie, wyślij tylko 2',
    showLabel: 'Pokaż tę fakturę',
  },
};

export const martaUs: CaseDef = {
  id: 'marta-us',
  personaId: 'marta',
  kind: 'reply',
  authority: 'Urząd Skarbowy Warszawa-Mokotów',
  title: 'Urząd prosi o 3 faktury do ulgi w PIT-37',
  summary: 'Urząd chce zobaczyć faktury za docieplenie domu, które odliczyłaś w zeznaniu za 2025 rok.',
  sourceLinkLabel: 'Pokaż pismo',
  letterId: 'marta-us-wezwanie',
  deadlineInDays: 6,
  reference: 'DKP.4120.118.{rok}',
  sources: [
    { label: 'Pismo z e‑Doręczeń', short: 'Pismo', detail: 'Odebrano {D-1}', icon: 'mail', link: { letter: 'marta-us-wezwanie' } },
    { label: 'Zeznanie PIT-37 za 2025 rok', short: 'PIT-37 za 2025' },
    { label: '3 faktury w Twoich plikach', short: '3 faktury' },
  ],
  stages: [
    { id: 'odebrane', label: 'Pismo odebrane', short: 'Pismo' },
    { id: 'przygotowana', label: 'Odpowiedź przygotowana', doing: 'Przygotuj odpowiedź', short: 'Odpowiedź' },
    { id: 'wyslane', label: 'Podpisane i wysłane', doing: 'Podpisz i wyślij', short: 'Wysyłka' },
    { id: 'doreczenie', label: 'Doręczenie', short: 'Doręczenie', note: 'czekamy, zwykle do 2 dni' },
    { id: 'decyzja', label: 'Decyzja urzędu', short: 'Decyzja' },
  ],
  stageAt: { before: 1, sent: 3, delivered: 4 },
  steps: [
    {
      id: 'potwierdzenie',
      kind: 'confirm',
      question: 'Czy to pismo dotyczy Ciebie i tej ulgi?',
      previewQuestion: 'Czy pismo dotyczy Twojej ulgi w PIT-37?',
      why: 'Zanim cokolwiek przygotuję, chcę mieć pewność, że to Twoja sprawa.',
      facts: [
        { label: 'Adresat', value: 'Marta Kowalska' },
        { label: 'Nadawca', value: 'Urząd Skarbowy Warszawa-Mokotów' },
        { label: 'Sprawa', value: 'ulga termomodernizacyjna, PIT-37 za 2025' },
        { label: 'Urząd prosi o', value: 'faktury za docieplenie domu' },
      ],
      yes: 'Tak, to moja sprawa',
      no: 'Nie, to pomyłka',
      exit: {
        title: 'Nie odpowiadaj przez aplikację',
        body: 'Jeśli pismo trafiło do Ciebie przez pomyłkę, skontaktuj się z urzędem, który je wysłał. Nic nie zostało wysłane.',
      },
    },
    zalaczniki,
    {
      id: 'tresc',
      kind: 'text',
      question: 'Czy treść odpowiedzi jest w porządku?',
      previewQuestion: 'Czy chcesz poprawić treść odpowiedzi?',
      why: 'To Ty podpisujesz odpowiedź, więc treść musi być Twoja.',
      draft: () =>
        'W odpowiedzi na wezwanie z dnia {D-5:num} przekazuję faktury dokumentujące wydatki na termomodernizację domu przy ul. Kwiatowej 12 w Warszawie, ujęte w zeznaniu PIT-37 za 2025\u00a0r.',
      maxLength: 600,
      keep: 'Zostaw tę treść',
      edit: 'Popraw treść',
    },
  ],
  review: [
    { label: 'Kto wysyła', source: () => 'z mDowodu', value: (_a, p) => fullName(p) },
    { label: 'Do kogo', source: () => 'z pisma z {D-5}', value: () => 'Urząd Skarbowy Warszawa-Mokotów' },
    { label: 'Treść', source: (a) => textSource(a, 'tresc'), value: (a) => textValue(a, 'tresc'), editStepId: 'tresc' },
    {
      label: 'Załączniki',
      source: () => 'z Twoich plików',
      value: (a) => invoicesSummary(zalaczniki.items, answerOf(a, 'zalaczniki', 'attachments')?.selected ?? []),
      editStepId: 'zalaczniki',
    },
  ],
  effect: 'Urząd dostanie odpowiedź przez e-Doręczenia. Wysłanego pisma nie da się cofnąć.',
  confirmLabel: 'Podpisz i wyślij do urzędu',
  holdLabel: 'Przytrzymaj, żeby podpisać',
  sentTitle: 'Wysłane',
  refLabel: 'Numer nadania',
  refPrefix: 'ED',
  afterNote: 'Teraz nie musisz nic robić. Powiadomimy Cię, gdy urząd potwierdzi odbiór.',
  deliveredLabel: 'Urząd potwierdził odbiór',
  deliveredNote: 'Powiadomimy Cię, gdy urząd wyda decyzję.',
  userActsAfterSend: false,
  serviceId: 'odpowiedz-na-pismo',
  intents: ['odpowiedz urzedowi', 'odpowiedz na pismo', 'wyslij faktury'],
};
