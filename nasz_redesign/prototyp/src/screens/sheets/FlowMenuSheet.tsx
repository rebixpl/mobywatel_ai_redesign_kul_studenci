import { useState } from 'react';
import { useT } from '../../i18n/useT';
import { useAnnounce } from '../../shell/Shell';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

/** Menu „⋯” w przebiegu sprawy (wzór: usługi w Diia): pytania do asystenta o tę sprawę, pomoc i ocena usługi. */
export function FlowMenuSheet({ caseId }: { caseId: string }) {
  const nav = useNav();
  const t = useT();
  const announce = useAnnounce();
  const [rating, setRating] = useState(false);
  const rate = (n: number) => {
    nav.closeSheet();
    announce(t('Dziękujemy za ocenę: {n} z 5.', { n }));
  };
  return (
    <Sheet title={t('Więcej')} onClose={nav.closeSheet}>
      <Group>
        <Row icon={{ name: 'question', tint: 'blue' }} title={t('Pytania i odpowiedzi')} subtitle={t('Asystent odpowie na pytania o tę sprawę')} chevron
          onClick={() => { nav.closeSheet(); nav.push({ name: 'assistant', context: { caseId } }); }} />
        <Row icon={{ name: 'lifebuoy', tint: 'teal' }} title={t('Pomoc')} chevron onClick={() => nav.sheet({ name: 'support' })} />
        <Row icon={{ name: 'spark', tint: 'violet' }} title={t('Oceń usługę')} onClick={() => setRating(true)} />
      </Group>
      {rating ? (
        <div className="flow-rate" role="group" aria-label={t('Oceń usługę')}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={t('Ocena {n} z 5', { n })} onClick={() => rate(n)}>★</button>
          ))}
        </div>
      ) : null}
    </Sheet>
  );
}
