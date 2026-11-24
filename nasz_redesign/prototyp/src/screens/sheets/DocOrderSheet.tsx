import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Group } from '../../ui/Group';
import { Icon } from '../../ui/Icon';
import { Sheet } from '../../ui/Sheet';
import { docGroups, orderedDocs } from '../docParts';
import { useNav } from '../useNav';

/** Kolejność kart w Dokumentach: strzałki przesuwają dokument o jedno miejsce, zmiana zapisuje się od razu.
 * Z menu karty (`documentId`) ‹ wraca do menu; z końca karuzeli arkusz jest pierwszy. */
export function DocOrderSheet({ documentId }: { documentId?: string }) {
  const { persona, personaState, dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const groups = docGroups(orderedDocs(persona.documents, personaState.docOrder));
  const name = (g: (typeof groups)[number]) => (g[0]!.kind === 'pojazd' ? t('Moje pojazdy') : t(g[0]!.title));
  const move = (i: number, by: -1 | 1) => {
    const next = [...groups];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    dispatch({ type: 'setDocOrder', order: next.flat().map((d) => d.id) });
  };
  return (
    <Sheet title={t('Kolejność dokumentów')} onClose={nav.closeSheet} onBack={documentId ? () => nav.sheetBack({ name: 'docMenu', documentId }) : undefined}>
      <Group>
        {groups.map((g, i) => (
          <div key={g[0]!.id} className="n-r order-row">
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
    </Sheet>
  );
}
