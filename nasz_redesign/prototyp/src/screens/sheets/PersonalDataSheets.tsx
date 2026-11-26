import { Fragment } from 'react';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Group } from '../../ui/Group';
import { Icon } from '../../ui/Icon';
import { InfoRow } from '../../ui/InfoRow';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

/** „Twoje dane” z profilu: każdy arkusz wraca strzałką do profilu, historia adresów do zameldowania. */
const toProfile = { name: 'profile' } as const;

export function ContactSheet() {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  return (
    <Sheet title={t('Dane kontaktowe')} onClose={nav.closeSheet} onBack={() => nav.sheetBack(toProfile)}>
      <Group>
        <InfoRow label={t('Adres e-mail')} value={persona.contact.email} />
        <InfoRow label={t('Numer telefonu')} value={persona.contact.phone} />
      </Group>
      <p className="lang-note">{t('Na te dane urzędy wysyłają powiadomienia o Twoich sprawach.')}</p>
    </Sheet>
  );
}

export function ResidenceSheet() {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  return (
    <Sheet title={t('Dane zameldowania')} onClose={nav.closeSheet} onBack={() => nav.sheetBack(toProfile)}>
      <Group label={t('Adres zameldowania')}>
        {persona.residence.map((f) => <InfoRow key={f.label} label={t(f.label)} lang="pl" value={f.value} />)}
      </Group>
      <Group>
        <Row icon={{ name: 'history', tint: 'blue' }} title={t('Historia zmian adresów')} chevron
          onClick={() => nav.sheet({ name: 'addressHistory', via: 'push' })} />
      </Group>
    </Sheet>
  );
}

export function AddressHistorySheet() {
  const nav = useNav();
  const t = useT();
  return (
    <Sheet title={t('Historia adresów')} onClose={nav.closeSheet} onBack={() => nav.sheetBack({ name: 'residence' })}>
      <div className="data-empty">
        <span className="n-ic blue"><Icon name="house" /></span>
        <p>{t('Tu zobaczysz swoje wcześniejsze adresy zameldowania')}</p>
      </div>
    </Sheet>
  );
}

export function PassportsSheet() {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  const valid = persona.passports.filter((p) => !p.cancelled);
  const cancelled = persona.passports.filter((p) => p.cancelled);
  return (
    <Sheet title={t('Dane paszportu')} onClose={nav.closeSheet} onBack={() => nav.sheetBack(toProfile)}>
      <Group label={t('Ważne')}>
        {valid.length ? valid.map((p) => (
          <Fragment key={p.number}>
            <InfoRow label={t('Numer paszportu')} value={p.number} />
            <InfoRow label={t('Data wydania')} value={p.issued} />
            <InfoRow label={t('Data ważności')} value={p.validUntil} />
            <InfoRow label={t('Organ wydający')} lang="pl" value={p.authority} />
          </Fragment>
        )) : (
          <Row icon={{ name: 'passport', tint: 'blue' }} title={t('Nie masz ważnego paszportu')}
            subtitle={t('Wniosek złożysz w dowolnym punkcie paszportowym.')} />
        )}
      </Group>
      {cancelled.length ? (
        <Group label={t('Unieważnione')}>
          {cancelled.map((p) => (
            <Row key={p.number} lead={<span className="n-ic off"><Icon name="passport" /></span>} title={p.number}
              subtitle={t('Unieważniony {date}', { date: p.cancelled!.date })} chevron
              onClick={() => nav.sheet({ name: 'passport', number: p.number, via: 'push' })} />
          ))}
        </Group>
      ) : null}
    </Sheet>
  );
}

/** Unieważniony paszport: te same dane co ważny, plus kiedy i dlaczego go unieważniono. */
export function PassportSheet({ number }: { number: string }) {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  const p = persona.passports.find((x) => x.number === number);
  return (
    <Sheet title={number} onClose={nav.closeSheet} onBack={() => nav.sheetBack({ name: 'passports' })}>
      {p ? (
        <>
          <Group>
            <InfoRow label={t('Numer paszportu')} value={p.number} />
            <InfoRow label={t('Data wydania')} value={p.issued} />
            <InfoRow label={t('Data ważności')} value={p.validUntil} />
            <InfoRow label={t('Organ wydający')} lang="pl" value={p.authority} />
          </Group>
          {p.cancelled ? (
            <Group label={t('Unieważnienie')}>
              <InfoRow label={t('Data unieważnienia')} value={p.cancelled.date} />
              <InfoRow label={t('Powód')} value={t(p.cancelled.reason)} />
            </Group>
          ) : null}
        </>
      ) : null}
    </Sheet>
  );
}
