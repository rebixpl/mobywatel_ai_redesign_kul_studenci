import { useEffect, useId, useRef, useState } from 'react';
import { plural } from '../i18n';
import { CASES } from '../domain/cases';
import { SERVICES, SERVICE_GROUPS } from '../domain/services';
import type { ServiceDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { relativeDue } from '../lib/dates';
import { normalize } from '../lib/text';
import { useApp } from '../state/AppProvider';
import { useOpenService } from '../state/effects';
import { Button } from '../ui/Button';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { Row } from '../ui/Row';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

const RESULTS = {
  pl: ['wynik', 'wyniki', 'wyników'],
  uk: ['результат', 'результати', 'результатів'],
  en: ['result', 'results', 'results'],
} as const;
const SUGGEST = ['dowod-osobisty', 'zastrzez-pesel', 'mandaty'];
/** Tyle trwa zwijanie wiersza (svc-out w screens.css). */
const OUT_MS = 180;

export function ServicesScreen() {
  const { persona, personaState } = useApp();
  const nav = useNav();
  const t = useT();
  const open = useOpenService();
  const searchId = useId();
  const [query, setQuery] = useState('');
  // Wiersze, które przy ostatnim wpisaniu odpadły (zostają na OUT_MS, żeby się zwinąć) albo doszły (rozwijają się).
  const [leaving, setLeaving] = useState<ReadonlySet<string>>(new Set());
  const [entering, setEntering] = useState<ReadonlySet<string>>(new Set());
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const q = normalize(query);
  // Szuka po polskiej i przetłumaczonej nazwie.
  const matcher = (qq: string) => (s: ServiceDef) => qq === '' || [s.title, t(s.title)].some((x) => normalize(x).includes(qq));
  const match = matcher(q);
  const mine = (s: ServiceDef) => s.caseIds.includes(persona.heroCaseId);
  // Usługa ze sprawą tej osoby mówi, co ze sprawą: ile zostało dni albo że już wysłana.
  const hero = CASES[persona.heroCaseId];
  const heroStatus = personaState.cases[persona.heroCaseId]?.status;
  const heroLine = !hero ? undefined
    : heroStatus === 'sent' || heroStatus === 'delivered' ? t(hero.sentTitle)
    : relativeDue(hero.deadlineInDays, t.lang).replace(/^./, (c) => c.toUpperCase());
  const FOR_YOU = 'Dla Ciebie';
  const keys = (m: (s: ServiceDef) => boolean) => new Set([
    ...SERVICES.filter((s) => mine(s) && m(s)).map((s) => `${FOR_YOU}/${s.id}`),
    ...SERVICES.filter(m).map((s) => `${s.group}/${s.id}`),
  ]);
  const search = (v: string) => {
    const after = keys(matcher(normalize(v)));
    const before = new Set([...leaving, ...keys(match)]);
    setLeaving(new Set([...before].filter((k) => !after.has(k))));
    setEntering(new Set([...after].filter((k) => !before.has(k))));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setLeaving(new Set()); setEntering(new Set()); }, OUT_MS);
    setQuery(v);
  };
  const shown = (g: string) => (s: ServiceDef) => match(s) || leaving.has(`${g}/${s.id}`);

  const forYou = SERVICES.filter((s) => mine(s) && shown(FOR_YOU)(s));
  const groups = SERVICE_GROUPS
    .map((g) => ({ name: g, items: SERVICES.filter((s) => s.group === g && shown(g)(s)) }))
    .filter((g) => g.items.length > 0);
  const found = new Set(SERVICES.filter((s) => SERVICE_GROUPS.includes(s.group) && match(s)).map((s) => s.id)).size;
  const empty = found === 0;

  const row = (g: string) => (s: ServiceDef) => (
    <Row key={s.id} entering={entering.has(`${g}/${s.id}`)} icon={{ name: s.icon, tint: s.tint }} title={t(s.title)} chevron onClick={() => open(s.id)}
      leaving={!match(s)} subtitle={mine(s) ? heroLine : undefined} />
  );

  return (
    <div className="screen services">
      <TopBar title={t('Usługi')} />
      <div className="search">
        <label htmlFor={searchId} className="sr-only">{t('Szukaj usługi')}</label>
        <Icon name="search" />
        <input id={searchId} type="search" placeholder={t('Szukaj usługi')} value={query}
          onChange={(e) => search(e.target.value)} autoComplete="off" />
      </div>
      <p className="sr-only" role="status">{q === '' ? '' : `${found} ${plural(t.lang, found, RESULTS[t.lang])}`}</p>
      <div className="svc-results">
        {forYou.length > 0 ? (
          <Group label={t(FOR_YOU)} className="svc-personal" leaving={!forYou.some(match)}
            entering={forYou.every((s) => entering.has(`${FOR_YOU}/${s.id}`))}>{forYou.map(row(FOR_YOU))}</Group>
        ) : null}
        {groups.map((g) => (
          <Group key={g.name} label={t(g.name)} leaving={!g.items.some(match)}
            entering={g.items.every((s) => entering.has(`${g.name}/${s.id}`))}>{g.items.map(row(g.name))}</Group>
        ))}
        {empty ? (
          <div className="n-pad empty">
            <p className="empty-title">{t('Nie ma usługi o takiej nazwie.')}</p>
            <p className="n-note">{t('Spróbuj jednego z tych haseł albo zapytaj asystenta.')}</p>
            <div className="chat-sugg">
              {SUGGEST.map((id) => {
                const title = t(SERVICES.find((s) => s.id === id)!.title);
                return <button key={id} type="button" onClick={() => search(title)}>{title}</button>;
              })}
            </div>
            <Button variant="ai" icon="spark" onClick={() => nav.push({ name: 'assistant', ask: query.trim() })}>
              {t('Zapytaj asystenta')}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
