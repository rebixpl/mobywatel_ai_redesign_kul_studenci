import pkg from '../../package.json';
import type { IconName, Tint } from '../domain/types';
import { useT } from '../i18n/useT';
import { Group } from '../ui/Group';
import { InfoRow } from '../ui/InfoRow';
import { NavBar } from '../ui/NavBar';
import { Row } from '../ui/Row';
import { useNav } from './useNav';

/** Czym jest aplikacja i co w niej jest. Jedno zdanie o fikcyjnych danych zostaje: strona jest publiczna i wygląda jak aplikacja urzędowa. */
const PARTS: { icon: IconName; tint: Tint | 'burgundy'; title: string; text: string }[] = [
  { icon: 'cal', tint: 'burgundy', title: 'Dziś', text: 'Decyzje do podjęcia i terminy' },
  { icon: 'cards', tint: 'blue', title: 'Dokumenty', text: 'mDowód, prawo jazdy, pojazdy, karty' },
  { icon: 'assistant', tint: 'violet', title: 'Asystent AI', text: 'Pytania i sprawy krok po kroku' },
  { icon: 'mail', tint: 'teal', title: 'Skrzynka', text: 'Pisma z urzędów z wyjaśnieniem' },
];

export function AboutScreen() {
  const nav = useNav();
  const t = useT();
  const repo = typeof pkg.repository === 'object' ? pkg.repository.url : undefined;
  return (
    <div className="screen about">
      <NavBar large title={t('O aplikacji')} onBack={nav.pop} />
      <div className="n-pad about-body">
        <p className="about-lead">
          {t('Koncepcja nowego mObywatela z asystentem AI, przygotowana na konkurs przez zespół studentów KUL. Osoby, pisma i numery w pokazie są fikcyjne.')}
        </p>
        <Group label={t('Co znajdziesz w aplikacji')}>
          {PARTS.map((p) => <Row key={p.title} icon={{ name: p.icon, tint: p.tint }} title={t(p.title)} subtitle={t(p.text)} />)}
        </Group>
        <Group label={t('Informacje')}>
          <InfoRow label={t('Wersja')} value={pkg.version} />
          <InfoRow label={t('Twórcy')} value={t('Zespół studentów KUL')} />
        </Group>
        {repo ? <p><a className="n-link" href={repo} target="_blank" rel="noreferrer">{t('Kod źródłowy w serwisie GitHub')}</a></p> : null}
      </div>
    </div>
  );
}
