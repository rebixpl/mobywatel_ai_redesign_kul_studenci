import type { Persona } from '../domain/types';
import type { T } from '../i18n/useT';
import type { AssistantContext, Screen } from '../state/types';
import { Icon } from './Icon';

/** Nazwa dokumentu w bierniku („Zapytaj o …”), gdy różni się od tytułu. */
const ACCUSATIVE: Record<string, string> = {
  'Karta Dużej Rodziny': 'Zapytaj o Kartę Dużej Rodziny…',
  'mLegitymacja studencka': 'Zapytaj o mLegitymację…',
};

/**
 * Pole asystenta na ekranach szczegółów (bez paska zakładek): co napisać w polu i z jakim kontekstem otworzyć asystenta.
 * Bez pola w krokach sprawy (na dole są przyciski kroku), w samym asystencie i na ekranach pomocniczych.
 */
export function askTarget(screen: Screen, persona: Persona, t: T): { label: string; context: AssistantContext; ask?: string } | null {
  switch (screen.name) {
    case 'document': {
      const doc = persona.documents.find((d) => d.id === screen.documentId);
      if (!doc) return null;
      // Pojazd ma w tytule „Pojazd” albo markę i model, których nie odmienimy.
      const label = doc.kind === 'pojazd' ? t('Zapytaj o ten pojazd…')
        : ACCUSATIVE[doc.title] ? t(ACCUSATIVE[doc.title]!) : t('Zapytaj o {title}…', { title: t(doc.title) });
      return { label, context: { documentId: doc.id } };
    }
    case 'case':
      return { label: t('Zapytaj o tę sprawę…'), context: { caseId: screen.caseId } };
    case 'vehicleHistory':
      return { label: t('Zapytaj o historię pojazdu…'), context: { documentId: screen.documentId } };
    case 'service':
      // Usługa spoza pokazu: od razu pytanie, co można tu załatwić (jak dawny przycisk „Zapytaj asystenta”).
      return { label: t('Zapytaj o tę usługę…'), context: { serviceId: screen.serviceId }, ask: t('Co mogę tu załatwić?') };
    default:
      return null;
  }
}

/** Pływające pole asystenta z krążącą obwódką znaku AI. */
export function AskBar({ label, onOpen }: { label: string; onOpen: () => void }) {
  return (
    <button type="button" className="ask-bar ai-ring" onClick={onOpen}>
      <Icon name="spark" />
      <span>{label}</span>
    </button>
  );
}
