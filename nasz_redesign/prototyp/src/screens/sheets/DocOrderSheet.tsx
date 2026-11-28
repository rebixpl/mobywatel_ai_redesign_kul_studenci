import { useLayoutEffect, useRef } from 'react';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Group } from '../../ui/Group';
import { Icon } from '../../ui/Icon';
import { animates, Sheet } from '../../ui/Sheet';
import { DOC_LAYOUTS, docGroups, orderedDocs } from '../docParts';
import { useNav } from '../useNav';

/** „Dostosuj widok”: układ Dokumentów (podgląd z kolorów Twoich kart) i kolejność kart.
 * Strzałki przesuwają dokument o jedno miejsce, każda zmiana zapisuje się od razu.
 * Z menu karty (`documentId`) ‹ wraca do menu; z Dokumentów arkusz jest pierwszy. */
export function DocOrderSheet({ documentId }: { documentId?: string }) {
  const { persona, personaState, state: { settings }, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const groups = docGroups(orderedDocs(persona.documents, personaState.docOrder));
  const name = (g: (typeof groups)[number]) => (g[0]!.kind === 'pojazd' ? t('Moje pojazdy') : t(g[0]!.title));
  // Cztery kolory do podglądu: Twoje karty po kolei, przy mniejszej liczbie powtórzone.
  const kinds = Array.from({ length: 4 }, (_, i) => groups[i % groups.length]![0]!.kind);
  const previewKinds = [...new Set(groups.map(group => group[0]!.kind))];
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const previousTops = useRef(new Map<HTMLElement, number>());
  useLayoutEffect(() => {
    for (const [row, top] of previousTops.current) {
      const distance = top - row.offsetTop;
      if (distance) row.animate(
        [{ transform: `translateY(${distance}px)` }, { transform: 'translateY(0)' }],
        { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    }
    previousTops.current.clear();
  }, [personaState.docOrder]);

  const move = (i: number, by: -1 | 1) => {
    if (animates()) {
      for (const row of rows.current) {
        if (!row?.animate) continue;
        const transform = getComputedStyle(row).transform;
        const offset = transform && transform !== 'none' ? new DOMMatrixReadOnly(transform).m42 : 0;
        previousTops.current.set(row, row.offsetTop + offset);
        row.getAnimations().forEach(animation => animation.cancel());
      }
    }
    const next = [...groups];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    dispatch({ type: 'setDocOrder', order: next.flat().map((d) => d.id) });
  };
  return (
    <Sheet title={t('Dostosuj widok')} onClose={nav.closeSheet} onBack={documentId ? () => nav.sheetBack({ name: 'docMenu', documentId }) : undefined}>
      {close => <>
        <section className="n-grp-wrap">
          <h2 className="n-sec" id="lay-head">{t('Układ')}</h2>
          <div className="lay-opts" role="radiogroup" aria-labelledby="lay-head">
            {DOC_LAYOUTS.map((l) => {
              const on = settings.docLayout === l.id;
              return (
                <button key={l.id} type="button" role="radio" aria-checked={on} className={on ? 'lay-opt on' : 'lay-opt'}
                  onClick={() => {
                    dispatch({ type: 'setDocLayout', layout: l.id });
                    close();
                  }}>
                  <span className={`lay-pic ${l.id}`} aria-hidden="true">
                    {/* W stosie pierwsza karta leży cała na dole, więc rysujemy od końca. */}
                    {(l.id === 'stos' ? [...kinds].reverse() : kinds).map((kind, i) => (
                      <i key={i}>
                        {previewKinds.map(color => (
                          <span key={color} style={{ background: `var(--doc-${color})`, opacity: color === kind ? 1 : 0 }} />
                        ))}
                      </i>
                    ))}
                  </span>
                  <span className="lay-tx"><b>{t(l.title)}</b><small>{t(l.sub)}</small></span>
                  {on ? <span className="lay-check" aria-hidden="true"><Icon name="check" /></span> : null}
                </button>
              );
            })}
          </div>
        </section>
        {groups.length > 1 ? (
          <Group label={t('Kolejność')}>
            {groups.map((g, i) => (
              <div key={g[0]!.id} ref={row => { rows.current[i] = row; }} className="n-r order-row">
                <span className="tx"><b>{name(g)}</b></span>
                <button type="button" className="n-copy" aria-label={t('W górę: {title}', { title: name(g) })} disabled={i === 0} onClick={() => move(i, -1)}>
                  <Icon name="chev" />
                </button>
                <button type="button" className="n-copy down" aria-label={t('W dół: {title}', { title: name(g) })} disabled={i === groups.length - 1} onClick={() => move(i, 1)}>
                  <Icon name="chev" />
                </button>
              </div>
            ))}
          </Group>
        ) : null}
      </>}
    </Sheet>
  );
}
