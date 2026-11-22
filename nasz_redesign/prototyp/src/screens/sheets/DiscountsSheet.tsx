import type { IconName, Tint } from '../../domain/types';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Button } from '../../ui/Button';
import { Group } from '../../ui/Group';
import { Icon } from '../../ui/Icon';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

type Item = { icon: IconName; tint: Tint; title: string; subtitle: string };

/** Ulgi z przepisów, obowiązujące w całym kraju (gov.pl, „Tańsze wakacje z Kartą Dużej Rodziny”). */
const LAW: Item[] = [
  { icon: 'train', tint: 'blue', title: 'Przejazdy koleją', subtitle: 'Rodzice: bilet jednorazowy 37% taniej, miesięczny 49% taniej' },
  { icon: 'passport', tint: 'violet', title: 'Paszport', subtitle: 'Opłata 75% taniej dla dzieci, 50% dla rodziców' },
  { icon: 'tree', tint: 'green', title: 'Parki narodowe', subtitle: 'Wstęp bezpłatny' },
];

/** Ulgi studenckie z ustaw (o ulgowych przejazdach, Prawo o szkolnictwie wyższym, o muzeach). */
const STUDENT: Item[] = [
  { icon: 'train', tint: 'blue', title: 'Przejazdy koleją', subtitle: 'Bilety 51% taniej, do ukończenia 26 lat' },
  { icon: 'car', tint: 'violet', title: 'Autobusy międzymiastowe', subtitle: 'Bilet miesięczny 51% taniej, do ukończenia 26 lat' },
  { icon: 'ticket', tint: 'teal', title: 'Komunikacja miejska', subtitle: 'Bilety 50% taniej, bez limitu wieku' },
  { icon: 'book', tint: 'green', title: 'Muzea państwowe', subtitle: 'Bilet ulgowy' },
];

/** Zniżki partnerów do pokazu, bez prawdziwych firm; podpis zaczyna się małą literą, bo stoi po nazwie miasta. Pełna lista jest w Emp@tii. */
const PARTNERS: Item[] = [
  { icon: 'ticket', tint: 'violet', title: 'Muzeum regionalne', subtitle: 'bilet rodzinny 50% taniej' },
  { icon: 'ticket', tint: 'teal', title: 'Basen miejski', subtitle: 'wejście dla rodziny 30% taniej' },
  { icon: 'book', tint: 'blue', title: 'Księgarnia', subtitle: '10% na podręczniki' },
];

/** Zniżki do dokumentu: dla rodziny przy KDR, ulgi studenckie przy legitymacji. Na dole Kod QR do okazania. */
export function DiscountsSheet({ documentId, relative }: { documentId: string; relative?: number }) {
  const t = useT();
  const nav = useNav();
  const { persona } = useApp();
  const qr = <Button icon="qr" onClick={() => nav.sheet({ name: 'documentQr', documentId, relative, back: { name: 'discounts', documentId, relative }, via: 'push' })}>{t('Pokaż Kod QR')}</Button>;
  if (persona.documents.find((d) => d.id === documentId)?.kind === 'legitymacja') {
    return (
      <Sheet title={t('Ulgi studenckie')} onClose={nav.closeSheet}>
        <Group label={t('Ulgi z ustawy')}>
          {STUDENT.map((item) => (
            <Row key={item.title} icon={{ name: item.icon, tint: item.tint }} title={t(item.title)} subtitle={t(item.subtitle)} />
          ))}
        </Group>
        {qr}
      </Sheet>
    );
  }
  return (
    <Sheet title={t('Zniżki dla rodziny')} onClose={nav.closeSheet}>
      <Group label={t('Ulgi z ustawy')}>
        {LAW.map((item) => (
          <Row key={item.title} icon={{ name: item.icon, tint: item.tint }} title={t(item.title)} subtitle={t(item.subtitle)} />
        ))}
      </Group>
      <Group label={t('Zniżki partnerów')}>
        {PARTNERS.map((item) => (
          <Row key={item.title} icon={{ name: item.icon, tint: item.tint }} title={t(item.title)}
            subtitle={`${persona.city}, ${t(item.subtitle)}`} />
        ))}
      </Group>
      <p className="n-kdr-more">
        <a className="n-link" href="https://empatia.gov.pl/znizki-i-ulgi-partnerow-kdr" target="_blank" rel="noopener noreferrer">
          <Icon name="globe" />{t('Pełna lista w Emp@tii')}
        </a>
      </p>
      {qr}
    </Sheet>
  );
}
