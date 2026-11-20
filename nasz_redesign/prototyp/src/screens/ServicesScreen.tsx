import { useId, useState } from 'react';
import { SERVICES, SERVICE_GROUPS } from '../domain/services';
import type { ServiceDef } from '../domain/types';
import { useT } from '../i18n/useT';
import { normalize } from '../lib/text';
import { useApp } from '../state/AppProvider';
import { useOpenService } from '../state/effects';
import { Button } from '../ui/Button';
import { Group } from '../ui/Group';
import { Icon } from '../ui/Icon';
import { Row } from '../ui/Row';
import { TopBar } from './TopBar';
import { useNav } from './useNav';

export function ServicesScreen() {
  const { persona } = useApp();
  const nav = useNav();
  const t = useT();
  const open = useOpenService();
  const searchId = useId();
  const [query, setQuery] = useState('');
  const q = normalize(query);
  // Szuka po polskiej i przetłumaczonej nazwie.
  const match = (s: ServiceDef) => q === '' || [s.title, t(s.title)].some((x) => normalize(x).includes(q));

  const forYou = SERVICES.filter((s) => s.caseIds.includes(persona.heroCaseId) && match(s));
  const groups = SERVICE_GROUPS
    .map((g) => ({ name: g, items: SERVICES.filter((s) => s.group === g && match(s)) }))
    .filter((g) => g.items.length > 0);
  const empty = forYou.length === 0 && groups.length === 0;

  const row = (s: ServiceDef) => (
    <Row key={s.id} icon={{ name: s.icon, tint: s.tint }} title={t(s.title)} chevron onClick={() => open(s.id)}
      subtitle={s.caseIds.includes(persona.heroCaseId) ? t('Działa w prototypie') : undefined} />
  );

  return (
    <div className="screen services">
      <TopBar title={t('Usługi')} />
      <div className="search">
        <label htmlFor={searchId} className="sr-only">{t('Szukaj usługi')}</label>
        <Icon name="search" />
        <input id={searchId} type="search" placeholder={t('Szukaj usługi')} value={query}
          onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
      </div>
      {forYou.length > 0 ? <Group label={t('Dla Ciebie')}>{forYou.map(row)}</Group> : null}
      {groups.map((g) => <Group key={g.name} label={t(g.name)}>{g.items.map(row)}</Group>)}
      {empty ? (
        <div className="n-pad empty">
          <p className="n-h2 empty-title">{t('Nie znalazłem takiej usługi.')}</p>
          <p className="n-note">{t('Asystent może pomóc znaleźć właściwą usługę albo odpowiedzieć na pytanie.')}</p>
          <Button variant="tint" icon="assistant" onClick={() => nav.push({ name: 'assistant', ask: query.trim() })}>
            {t('Zapytaj asystenta')}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
