import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Group } from '../../ui/Group';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { docGroups } from '../docParts';
import { useNav } from '../useNav';

/** Menu karty dokumentu (przycisk „⋯”): pełne dane, kod QR, kolejność kart i pytania do asystenta o ten dokument. */
export function DocMenuSheet({ documentId }: { documentId: string }) {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  const doc = persona.documents.find((d) => d.id === documentId);
  if (!doc) return null;
  const here = { name: 'docMenu', documentId } as const;
  // Karta „Moje pojazdy” ma osobną pełną informację dla każdego auta.
  const cars = doc.kind === 'pojazd' ? persona.documents.filter((d) => d.kind === 'pojazd') : [];
  const model = (d: typeof doc) => d.fields.find((f) => f.label === 'Marka i model')?.value ?? t(d.title);
  const go = (screen: Parameters<typeof nav.push>[0]) => { nav.closeSheet(); nav.push(screen); };
  return (
    <Sheet title={cars.length ? t('Moje pojazdy') : t(doc.title)} onClose={nav.closeSheet}>
      <Group>
        {cars.length > 1 ? cars.map((c) => (
          <Row key={c.id} icon={{ name: 'car', tint: 'blue' }} title={t('Pełna informacja')} subtitle={model(c)} chevron onClick={() => go({ name: 'document', documentId: c.id })} />
        )) : <Row icon={{ name: 'doc', tint: 'blue' }} title={t('Pełna informacja')} chevron onClick={() => go({ name: 'document', documentId })} />}
        {doc.kind === 'pojazd' ? null : (
          <Row icon={{ name: 'qr', tint: 'blue' }} title={t('Kod QR')} chevron
            onClick={() => nav.sheet({ name: 'documentQr', documentId, back: here, via: 'push' })} />
        )}
        {docGroups(persona.documents).length > 1 ? (
          <Row icon={{ name: 'reorder', tint: 'blue' }} title={t('Zmień kolejność dokumentów')} chevron
            onClick={() => nav.sheet({ name: 'docOrder', documentId, via: 'push' })} />
        ) : null}
        <Row icon={{ name: 'assistant', tint: 'violet' }} title={t('Pytania i odpowiedzi')} subtitle={t('Najczęstsze pytania o ten dokument')} chevron
          onClick={() => go({ name: 'assistant', context: { documentId } })} />
      </Group>
    </Sheet>
  );
}
