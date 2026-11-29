import { useEffect, useRef } from 'react';
import { CASES } from '../domain/cases';
import { extractDef, issuedExtracts, krkPdf, type PdfDoc } from '../domain/extracts';
import { useT } from '../i18n/useT';
import { fillTemplate } from '../lib/template';
import { useApp } from '../state/AppProvider';
import { NavBar } from '../ui/NavBar';
import { SampleCode } from '../ui/SampleCode';
import { useNav } from './useNav';

/**
 * Plik PDF z urzędu jako podgląd strony: zaświadczenie z KRK ze sprawy albo wyciąg zamówiony w „Wyciągi”.
 * Treść po polsku jak dokument z urzędu; znak „WZÓR”, bo to nie jest prawdziwy dokument.
 * Uproszczenie: podgląd strony w HTML, bez prawdziwego pliku do pobrania; prawdziwy PDF dawałby system urzędu.
 */
export function PdfScreen({ caseId, extractId }: { caseId?: string; extractId?: string }) {
  const { persona, personaState, now } = useApp();
  const nav = useNav();
  const t = useT();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);

  let doc: PdfDoc | undefined;
  let issued = now;
  if (extractId) {
    const found = issuedExtracts(persona, personaState.extracts, now).find((e) => e.def.id === extractId);
    const def = extractDef(extractId);
    if (def) { issued = found?.at ?? now; doc = def.pdf(persona, issued); }
  } else if (caseId && CASES[caseId]?.result?.pdf) {
    const def = CASES[caseId]!;
    const s = personaState.cases[caseId];
    const at = s?.log.find((e) => e.type === 'delivered')?.at;
    if (s) { issued = at ? new Date(at) : now; doc = krkPdf(persona, def, s, fillTemplate(def.result!.pdf!.file, now)); }
  }
  const date = issued.toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="screen pdf-view">
      <NavBar title={t('Podgląd dokumentu')} onBack={nav.pop} />
      {doc ? (
        <div className="n-pad">
          <h1 className="pdf-file" ref={heading} tabIndex={-1}>{doc.file}</h1>
          <p className="n-sub">{t('Wzór dokumentu · 1 strona')}</p>
          <article className="pdf-page" lang="pl" aria-label={t('Strona 1')}>
            <span className="pdf-mark" aria-hidden="true">WZÓR</span>
            <header><p>{doc.issuer[0]}</p><p>{doc.issuer[1]}</p></header>
            <h2>{doc.title}</h2>
            <p className="pdf-no">Nr {doc.number}</p>
            {doc.sections.map((s) => (
              <section key={s.title}>
                <h3>{s.title}</h3>
                {s.rows ? <dl>{s.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : null}
                {s.text ? <p className={s.boxed ? 'pdf-result' : undefined}>{s.text}</p> : null}
              </section>
            ))}
            <footer>
              <SampleCode seed={[...doc.number].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0} />
              <p>Wydano {date} r. {doc.place}.<br />{doc.note}</p>
            </footer>
            <p className="pdf-demo">Wzór w prototypie. To nie jest prawdziwy dokument.</p>
          </article>
        </div>
      ) : (
        <div className="n-pad"><h1 className="n-h2" ref={heading} tabIndex={-1}>{t('Nie ma tego pliku')}</h1></div>
      )}
    </div>
  );
}
