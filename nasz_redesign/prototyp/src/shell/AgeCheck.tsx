import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n/useT';
import { PERSONAS } from '../domain/personas';
import { ageOn } from '../lib/dates';
import { byGender } from '../lib/text';
import { useApp } from '../state/AppProvider';
import { kiosk, useKiosk } from '../state/kiosk';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

/** Tyle trwa sprawdzanie twarzy (przy ograniczonym ruchu krócej). */
const CHECK_MS = 2800;
const CHECK_MS_REDUCED = 900;
type Camera = 'starting' | 'live' | 'off';

/**
 * Ekran w telefonie po zeskanowaniu kodu QR przez kasę samoobsługową: przedni aparat, porównanie twarzy ze zdjęciem
 * z mDowodu, wynik. Kasa dostaje tylko odpowiedź, czy osoba ma 18 lat (bez daty urodzenia i zdjęcia).
 * Uproszczenie: twarz nie jest naprawdę porównywana (wynik z przełącznika w panelu); prawdziwe porównanie robiłby system telefonu.
 * Bez aparatu (brak zgody, brak kamery) pokaz idzie na zdjęciu z mDowodu.
 */
export function AgeCheck() {
  const { persona, now } = useApp();
  const t = useT();
  const { phase, faceMismatch } = useKiosk();
  const video = useRef<HTMLVideoElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [camera, setCamera] = useState<Camera>('starting');
  const [shot, setShot] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const checking = phase === 'checking';

  // Przedni aparat na czas sprawdzania; gaśnie po wyniku i po zamknięciu.
  useEffect(() => {
    if (!checking) return;
    setShot(null);
    const devices = navigator.mediaDevices;
    if (!devices?.getUserMedia) { setCamera('off'); return; }
    let stream: MediaStream | undefined;
    let gone = false;
    setCamera('starting');
    devices.getUserMedia({ video: { facingMode: 'user' }, audio: false }).then((s) => {
      if (gone) { s.getTracks().forEach((track) => track.stop()); return; }
      stream = s;
      if (video.current) video.current.srcObject = s;
      setCamera('live');
    }, () => { if (!gone) setCamera('off'); });
    return () => { gone = true; stream?.getTracks().forEach((track) => track.stop()); };
  }, [checking, attempt]);

  // Gdy obraz jest (albo wiadomo, że aparatu nie będzie): skan, zdjęcie z aparatu i wynik.
  useEffect(() => {
    if (!checking || camera === 'starting') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const id = setTimeout(() => {
      const v = video.current;
      if (camera === 'live' && v && v.videoWidth) {
        const c = document.createElement('canvas');
        const size = Math.min(v.videoWidth, v.videoHeight);
        c.width = 240; c.height = 240;
        // lustro, jak podgląd z przedniego aparatu
        const g = c.getContext('2d');
        if (g) {
          g.translate(240, 0); g.scale(-1, 1);
          g.drawImage(v, (v.videoWidth - size) / 2, (v.videoHeight - size) / 2, size, size, 0, 0, 240, 240);
          setShot(c.toDataURL('image/jpeg', 0.8));
        }
      }
      const birth = persona.documents.find((d) => d.kind === 'mdowod')?.fields.find((f) => f.label === 'Data urodzenia')?.value;
      kiosk.finish(faceMismatch ? 'mismatch' : birth && ageOn(birth, now) >= 18 ? 'ok' : 'minor');
    }, reduced ? CHECK_MS_REDUCED : CHECK_MS);
    return () => clearTimeout(id);
  }, [checking, camera, faceMismatch, persona, now]);

  useEffect(() => { title.current?.focus(); }, [phase]);

  // Bez aparatu „Twarz się nie zgadza” pokazuje inną osobę z pokazu, żeby było widać, czego telefon nie przepuści.
  const still = faceMismatch ? PERSONAS[persona.id === 'ewa' ? 'jan' : 'ewa'].photo : persona.photo;
  const g = persona.gender;
  const result = {
    ok: { tone: 'ok', title: 'To Ty', body: byGender(g, 'Kasa dostała odpowiedź: pełnoletnia. Możesz zapłacić.', 'Kasa dostała odpowiedź: pełnoletni. Możesz zapłacić.') },
    minor: { tone: 'warn', title: 'To Ty, ale nie masz jeszcze 18 lat', body: byGender(g, 'Kasa dostała odpowiedź: niepełnoletnia. Tego produktu nie kupisz.', 'Kasa dostała odpowiedź: niepełnoletni. Tego produktu nie kupisz.') },
    mismatch: { tone: 'alert', title: 'To nie wygląda na Ciebie', body: 'Twarz nie pasuje do zdjęcia z mDowodu. Kasa nic nie dostała i wezwie obsługę sklepu.' },
    cancelled: { tone: 'alert', title: 'Anulowano', body: 'Kasa nic nie dostała.' },
  } as const;
  const done = phase !== 'checking' && phase !== 'idle' ? result[phase] : null;
  const close = () => kiosk.closePhone();

  return (
    <div className={`age-check${done ? ` done ${done.tone}` : ''}`} role="dialog" aria-modal="true" aria-labelledby="age-title">
      <p className="age-from"><Icon name="scan" />{t('Kasa samoobsługowa zeskanowała Twój kod')}</p>
      <h1 id="age-title" ref={title} tabIndex={-1}>{t(done ? done.title : 'Sprawdzam, czy to Ty')}</h1>
      {done ? null : <p className="age-lead">{t('Patrz w ekran. Kasa dostanie tylko odpowiedź, czy masz 18 lat: bez daty urodzenia i bez zdjęcia.')}</p>}

      {done ? (
        <div className="age-compare">
          <figure><img src={persona.photo} alt="" /><figcaption>{t('Zdjęcie z mDowodu')}</figcaption></figure>
          <span className="age-mark" aria-hidden="true"><Icon name={done.tone === 'alert' ? 'close' : 'check'} /></span>
          <figure><img src={shot ?? still} alt="" className={shot ? undefined : 'still'} /><figcaption>{t('Teraz')}</figcaption></figure>
        </div>
      ) : (
        <div className={`age-face${camera === 'live' ? ' live' : ''}`}>
          <video ref={video} autoPlay playsInline muted aria-hidden="true" />
          {camera === 'off' ? <img src={still} alt="" /> : null}
          <i className="age-ring" aria-hidden="true" />
        </div>
      )}

      <p className="age-status" role="status">
        {done ? t(done.body) : camera === 'off' ? t(faceMismatch ? 'Bez aparatu: pokaz na zdjęciu innej osoby.' : 'Bez aparatu: pokaz na zdjęciu z mDowodu.') : camera === 'starting' ? t('Włączam przedni aparat…') : t('Sprawdzam twarz…')}
      </p>

      <div className="age-actions">
        {!done ? <Button variant="secondary" onClick={() => { kiosk.finish('cancelled'); close(); }}>{t('Anuluj')}</Button>
          : phase === 'mismatch' ? <>
            <Button onClick={() => { setAttempt((a) => a + 1); kiosk.scan(); }}>{t('Spróbuj ponownie')}</Button>
            <Button variant="secondary" onClick={close}>{t('Zamknij')}</Button>
          </> : <Button onClick={close}>{t('Gotowe')}</Button>}
      </div>
    </div>
  );
}
