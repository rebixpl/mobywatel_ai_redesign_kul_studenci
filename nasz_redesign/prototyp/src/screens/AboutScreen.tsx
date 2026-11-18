import pkg from '../../package.json';
import { useT } from '../i18n/useT';
import { Callout } from '../ui/Callout';
import { LargeTitle } from '../ui/LargeTitle';
import { NavBar } from '../ui/NavBar';
import { useNav } from './useNav';

const SHOWS = [
  'Aplikacja sama mówi, co wymaga Twojej decyzji.',
  'Prowadzi sprawę do końca, po jednym pytaniu naraz.',
  'Przez cały czas pokazuje, czyja to sprawa, skąd są dane i jaki jest prawdziwy stan.',
];
const DOES_NOT = [
  'Nie łączy się z urzędami. Logowanie, podpis, płatność i wysyłka są symulacją.',
  'Nie używa mikrofonu ani kamery.',
  'Pokazuje jedną sprawę dla każdej z czterech osób. Pozostałe usługi są tylko widoczne.',
];

export function AboutScreen() {
  const nav = useNav();
  const t = useT();
  const repo = typeof pkg.repository === 'object' ? pkg.repository.url : undefined;
  return (
    <div className="screen about">
      <NavBar title="" onBack={nav.pop} />
      <LargeTitle title={t('O prototypie')} />
      <div className="n-pad">
        <Callout kind="info">
          <p>{t('Niezależna koncepcja konkursowa zespołu studentów KUL. To nie jest aplikacja mObywatel ani usługa administracji publicznej. Osoby, pisma i numery są fikcyjne. Nic nie jest wysyłane do urzędów.')}</p>
        </Callout>
        <section className="about-sec">
          <h2>{t('Co pokazuje prototyp')}</h2>
          <ul>{SHOWS.map((s) => <li key={s}>{t(s)}</li>)}</ul>
        </section>
        <section className="about-sec">
          <h2>{t('Czego nie robi')}</h2>
          <ul>{DOES_NOT.map((s) => <li key={s}>{t(s)}</li>)}</ul>
        </section>
        {repo ? <p><a className="n-link" href={repo} target="_blank" rel="noreferrer">{t('Kod źródłowy w serwisie GitHub')}</a></p> : null}
        <p className="n-sim">{pkg.name} {pkg.version}</p>
      </div>
    </div>
  );
}
