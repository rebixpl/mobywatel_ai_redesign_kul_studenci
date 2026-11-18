import { useState } from 'react';
import type { AttachmentsStep as Def } from '../../domain/types';
import { formatPLN } from '../../lib/text';
import { fillTemplate } from '../../lib/template';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Sheet } from '../../ui/Sheet';
import type { StepProps } from './types';
import { StepBody, StepFooter, usePendingAnswer } from './StepFrame';

export function AttachmentsStep({ def, answer, onAnswer }: StepProps<Def>) {
  const { now } = useApp();
  const tr = useT();
  const t = (s: string) => fillTemplate(s, now);
  const all = def.items.map((i) => i.id);
  const [selected, setSelected] = useState<string[]>(answer?.kind === 'attachments' ? answer.selected : all);
  const [preview, setPreview] = useState(false);
  // Przy pytaniu z decyzją odpowiedź daje tylko przycisk, więc nie ma czego zapisywać.
  usePendingAnswer(def.decision ? null : { kind: 'attachments', selected: all.filter((id) => selected.includes(id)) });
  const meta = (m: string, amount?: number, flag?: string) =>
    [t(m), amount !== undefined ? formatPLN(amount) : null, flag].filter(Boolean).join(', ');

  if (def.decision) {
    const flagged = def.items.find((i) => i.id === def.decision!.itemId);
    return (
      <>
        <StepBody>
          <div className="n-grp" lang="pl">
            {def.items.map((i) => (
              <div key={i.id} className={`n-r${i.flag ? ' ask' : ''}`}>
                <span className="n-box" aria-hidden="true">{i.flag ? null : <Icon name="check" />}</span>
                <span className="tx">
                  <b>{i.title}</b>
                  <small>{meta(i.meta, i.amount, i.flag)}</small>
                  <span className="sr-only" lang={tr.lang}>{tr(i.flag ? ', czeka na Twoją decyzję' : ', dołączona')}</span>
                </span>
              </div>
            ))}
          </div>
          <div className="step-links">
            <button type="button" className="n-link" onClick={() => setPreview(true)}>{tr(def.decision.showLabel)}</button>
          </div>
        </StepBody>
        <StepFooter>
          <Button onClick={() => onAnswer({ kind: 'attachments', selected: all })}>{tr(def.decision.yes)}</Button>
          <Button variant="secondary" onClick={() => onAnswer({ kind: 'attachments', selected: all.filter((id) => id !== def.decision!.itemId) })}>
            {tr(def.decision.no)}
          </Button>
        </StepFooter>
        {preview && flagged ? (
          <Sheet title={flagged.title} onClose={() => setPreview(false)}>
            <div className="doc-preview" lang="pl">
              <p className="doc-preview-kind">Faktura VAT</p>
              <p><b>{flagged.title}</b></p>
              <p>{meta(flagged.meta, flagged.amount)}</p>
              {flagged.flag ? <p>Nabywca: {flagged.flag.replace(/^na /, '')}</p> : null}
              <p className="letter-note" lang={tr.lang}>{tr('Dokument przykładowy')}</p>
            </div>
          </Sheet>
        ) : null}
      </>
    );
  }

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <>
      <StepBody>
        <div className="n-grp" lang="pl">
          {def.items.map((i) => (
            <label key={i.id} className="n-r check-row">
              <input type="checkbox" checked={selected.includes(i.id)} onChange={() => toggle(i.id)} />
              <span className="n-box" aria-hidden="true">{selected.includes(i.id) ? <Icon name="check" /> : null}</span>
              <span className="tx"><b>{i.title}</b><small>{meta(i.meta, i.amount)}</small></span>
            </label>
          ))}
        </div>
      </StepBody>
      <StepFooter>
        <Button onClick={() => onAnswer({ kind: 'attachments', selected: all.filter((id) => selected.includes(id)) })}>
          {tr(selected.length === 0 ? 'Dalej bez załączników' : 'Dalej')}
        </Button>
      </StepFooter>
    </>
  );
}
