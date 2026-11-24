import { LANGS, type Lang } from '../../i18n';
import { useT } from '../../i18n/useT';
import { useApp } from '../../state/AppProvider';
import { Flag } from '../../ui/Flag';
import { Icon } from '../../ui/Icon';
import { Sheet } from '../../ui/Sheet';
import { useNav } from '../useNav';

/** Otwarty z profilu jest jego kolejną stroną (‹ wraca); wybór języka zamyka arkusz, żeby było widać zmianę. */
export function LanguageSheet(p: { fromProfile?: boolean }) {
  const { dispatch } = useApp();
  const nav = useNav();
  const t = useT();
  const pick = (lang: Lang) => {
    dispatch({ type: 'setLang', lang });
    nav.closeSheet();
  };
  return (
    <Sheet title={t('Język')} onClose={nav.closeSheet} onBack={p.fromProfile ? () => nav.sheetBack({ name: 'profile' }) : undefined}>
      <div className="n-grp" role="radiogroup" aria-label={t('Język')}>
        {LANGS.map((l) => (
          <button key={l.id} type="button" role="radio" aria-checked={l.id === t.lang} lang={l.id}
            className="n-r n-r-btn lang-opt" onClick={() => pick(l.id)}>
            <span className="lang-flag"><Flag lang={l.id} /></span>
            <span className="tx"><b>{l.native}</b></span>
            {l.id === t.lang ? <span className="lang-check"><Icon name="check" /></span> : null}
          </button>
        ))}
      </div>
      <p className="lang-note">{t('Pisma, pytania w sprawach i dane z rejestrów zostają po polsku, tak jak przysłał je urząd.')}</p>
    </Sheet>
  );
}
