import type { DocumentDef, Persona } from '../domain/types';
import { fillTemplate } from '../lib/template';
import { useOpenService } from '../state/effects';
import { Icon } from '../ui/Icon';

/** Główna linia przedniej karty: osoba albo (dla pojazdu) model i numer rejestracyjny. */
export function cardIdentity(doc: DocumentDef, persona: Persona): { name: string; sub: string } {
  if (doc.kind === 'pojazd') {
    const model = doc.fields.find((f) => f.label === 'Marka i model')?.value;
    const reg = doc.fields.find((f) => f.label === 'Numer rejestracyjny')?.value;
    if (model && reg) return { name: model, sub: reg };
    return { name: doc.fields[0]?.label ?? doc.holder, sub: doc.fields[0]?.value ?? '' };
  }
  return { name: `${persona.firstName} ${persona.lastName}`, sub: 'Dane ukryte, dopóki ich nie pokażesz' };
}

export function statusText(doc: DocumentDef, now: Date): string {
  return fillTemplate(doc.status.text, now);
}

/** Okrągłe skróty dokumentu. Bez usługi skrót jest nieaktywny. */
export function Shortcuts({ doc }: { doc: DocumentDef }) {
  const open = useOpenService();
  return (
    <div className="n-short">
      {doc.shortcuts.map((s) =>
        s.serviceId ? (
          <button key={s.label} type="button" onClick={() => open(s.serviceId!)}>
            <i className="glass"><Icon name={s.icon} /></i>{s.label}
          </button>
        ) : (
          <span key={s.label} className="off" aria-disabled="true">
            <i className="glass"><Icon name={s.icon} /></i>{s.label}
          </span>
        ),
      )}
    </div>
  );
}
