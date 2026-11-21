import type { IconName, Tint } from '../../domain/types';
import { useT } from '../../i18n/useT';
import { Callout } from '../../ui/Callout';
import { Icon } from '../../ui/Icon';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

/** Przykładowe zniżki do pokazu, bez prawdziwych partnerów; pełna lista jest w Emp@tii. */
const EXAMPLES: { icon: IconName; tint: Tint; title: string; subtitle: string }[] = [
  { icon: 'book', tint: 'violet', title: 'Muzeum regionalne', subtitle: 'Bilet rodzinny 50% taniej' },
  { icon: 'heart', tint: 'teal', title: 'Basen miejski', subtitle: 'Wejście dla rodziny 30% taniej' },
  { icon: 'cap', tint: 'blue', title: 'Księgarnia', subtitle: '10% na podręczniki' },
];

export function FamilyCardDiscountsSheet() {
  const t = useT();
  const nav = useNav();
  return (
    <Sheet title={t('Zniżki dla rodziny')} onClose={nav.closeSheet}>
      <Callout kind="warn"><strong>{t('Symulacja: przykładowe zniżki')}</strong></Callout>
      <div className="n-grp">
        {EXAMPLES.map((item) => (
          <Row key={item.title} icon={{ name: item.icon, tint: item.tint }} title={t(item.title)} subtitle={t(item.subtitle)} />
        ))}
      </div>
      <p className="n-kdr-more">
        <a className="n-link" href="https://empatia.gov.pl/znizki-i-ulgi-partnerow-kdr" target="_blank" rel="noopener noreferrer">
          <Icon name="globe" />{t('Pełna lista w Emp@tii')}
        </a>
      </p>
    </Sheet>
  );
}
