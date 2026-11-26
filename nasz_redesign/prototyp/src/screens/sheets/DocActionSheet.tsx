import { useState } from 'react';
import { docHelp, docQuestion, type DocAction, type HelpStep } from '../../domain/docHelp';
import { SERVICES } from '../../domain/services';
import type { DocKind, DocumentDef } from '../../domain/types';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Callout } from '../../ui/Callout';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { StatusRow } from '../../ui/StatusRow';
import { Switch } from '../../ui/Switch';
import { statusText } from '../docParts';
import { useNav } from '../useNav';

function Steps({ label, steps }: { label?: string; steps: HelpStep[] }) {
  const t = useT();
  return (
    <Group label={label ? t(label) : undefined}>
      {steps.map((s) => <Row key={s.title} icon={{ name: s.icon, tint: s.tint }} title={t(s.title)} subtitle={t(s.subtitle)} />)}
    </Group>
  );
}

/** Na dole arkusza pomocy: rozmowa z asystentem, która zaczyna się od pytania o to samo co arkusz. */
export function AskAssistant({ documentId, kind, action }: { documentId: string; kind: DocKind; action: DocAction | 'discounts' }) {
  const nav = useNav();
  const t = useT();
  return (
    <Button variant="ai" icon="spark" onClick={() => nav.push({ name: 'assistant', context: { documentId }, ask: t(docQuestion(kind, action)) })}>
      {t('Zapytaj asystenta')}
    </Button>
  );
}

// shortcut: pamięć do przeładowania strony; przenieść do stanu aplikacji, gdy zastrzeżenie ma zmieniać inne ekrany.
const peselLocked: Record<string, boolean> = {};

/** Zastrzeżenie PESEL: przełącznik jak w aplikacji. Ten sam stan w arkuszu pod mDowodem i na ekranie usługi. */
export function PeselLock() {
  const { persona } = useApp();
  const t = useT();
  const [locked, setLocked] = useState(() => peselLocked[persona.id] ?? false);
  const change = (v: boolean) => {
    peselLocked[persona.id] = v;
    setLocked(v);
  };
  return (
    <Group>
      <Switch label={t('PESEL zastrzeżony')} hint={t('Cofniesz w każdej chwili, także na chwilę')} checked={locked} onChange={change}
        icon={{ name: 'userlock', tint: 'violet' }} />
    </Group>
  );
}

/** mStłuczka: wspólne oświadczenie o zdarzeniu drogowym w telefonach obu kierowców. */
export function CrashSteps() {
  const t = useT();
  const help = docHelp('pojazd', 'crash')!;
  return (
    <>
      <Steps label="Jak to działa" steps={help.steps} />
      <Callout kind="info"><p>{t(help.note!)}</p></Callout>
    </>
  );
}

export function DocActionSheet({ documentId, action }: { documentId: string; action: DocAction }) {
  const { persona, now } = useApp();
  const nav = useNav();
  const t = useT();
  const doc: DocumentDef | undefined = persona.documents.find((d) => d.id === documentId);
  const help = doc && docHelp(doc.kind, action);
  if (!doc || !help) return null;
  const ask = <AskAssistant documentId={doc.id} kind={doc.kind} action={action} />;
  // Te dwa arkusze to usługi z listy Usług: ten sam opis i ta sama treść co na ich ekranie.
  if (action === 'pesel' || action === 'crash') {
    const service = SERVICES.find((s) => s.id === (action === 'pesel' ? 'zastrzez-pesel' : 'mstluczka'))!;
    return (
      <Sheet title={t(service.title)} onClose={nav.closeSheet}>
        <p className="svc-lead">{t(service.description)}</p>
        {action === 'pesel' ? <PeselLock /> : <CrashSteps />}
        {ask}
      </Sheet>
    );
  }
  if (action !== 'renew') {
    return (
      <Sheet title={t(help.title)} onClose={nav.closeSheet}>
        <Steps label="Co zrobić" steps={help.steps} />
        {ask}
      </Sheet>
    );
  }
  const forever = /bezterminowo/.test(doc.status.text);
  return (
    <Sheet title={t(help.title)} onClose={nav.closeSheet}>
      <Group>
        <StatusRow tone={doc.status.tone} title={statusText(doc, now, t)} />
      </Group>
      <Steps steps={forever ? help.steps : [...help.steps,
        { icon: 'bell', tint: 'teal', title: 'Przypomnimy o terminie', subtitle: 'Na miesiąc przed końcem ważności' }]} />
      {ask}
    </Sheet>
  );
}
