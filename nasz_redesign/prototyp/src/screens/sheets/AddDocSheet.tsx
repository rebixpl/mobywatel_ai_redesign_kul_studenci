import type { DocKind } from '../../domain/types';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { DOC_ICON } from '../../ui/DocCard';
import { Group } from '../../ui/Group';
import { Icon } from '../../ui/Icon';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

const KINDS: [DocKind, string][] = [
  ['mdowod', 'mDowód'], ['prawo-jazdy', 'mPrawo jazdy'], ['pojazd', 'mPojazd'], ['kdr', 'Karta Dużej Rodziny'], ['legitymacja', 'mLegitymacja'],
];

/** Dodanie dokumentu z końca karuzeli: dokumenty z pokazu i to, czy są w rejestrze na dane tej osoby. */
export function AddDocSheet() {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  return (
    <Sheet title={t('Dodaj dokument')} onClose={nav.closeSheet}>
      <Group>
        {KINDS.map(([kind, title]) => {
          const has = persona.documents.some((d) => d.kind === kind);
          return (
            <Row key={kind} icon={{ name: DOC_ICON[kind], tint: has ? 'green' : 'blue' }} title={t(title)}
              subtitle={has ? t('Już w Dokumentach') : t('Brak w rejestrze na Twoje dane')}
              trailing={has ? <Icon name="check" /> : undefined} />
          );
        })}
      </Group>
    </Sheet>
  );
}
