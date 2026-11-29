// node shots.mjs [nazwa…] – nagrywa wybrane (albo wszystkie) ujęcia do wideo/public/app
import { launch, open, still, record, sleep, tap, tapText, byText, drag, scroll } from './lib.mjs';

const firstVisible = async (page, sel, skip = /^$/) => {
  for (const e of await page.$$(sel)) if (await e.evaluate((n, s) => n.getClientRects().length > 0 && !new RegExp(s).test(n.textContent), skip.source)) return e;
};
const type = async (page, text) => { await page.click('textarea'); await page.type('textarea', text, { delay: 38 }); await sleep(350); await page.keyboard.press('Enter'); };

const shots = {
  // Ekran Dziś: karta sprawy, źródła, terminy.
  async today(b) {
    const page = await open(b, { persona: 'marta' });
    await record(page, 'today', async () => {
      await sleep(1800);
      await tap(page, '.n-hq', { after: 2200 });
      await scroll(page, 330, { ms: 1400, after: 2200 });
      await scroll(page, -330, { ms: 1100, after: 800 });
    });
    await page.close();
  },
  // Sześć osób: Dziś → pierwsze pytanie sprawy.
  async personas(b) {
    for (const p of ['marta', 'jan', 'ewa', 'kacper', 'zuzanna', 'bartek']) {
      const page = await open(b, { persona: p });
      await record(page, 'p-' + p, async () => {
        await sleep(1500);
        await tapText(page, 'Wypełnij samodzielnie', { after: 2600 });
      });
      await page.close();
    }
  },
  // Sprawa krok po kroku: mandat Kacpra.
  async flow(b) {
    const page = await open(b, { persona: 'kacper' });
    await record(page, 'flow', async () => {
      await sleep(900);
      await tapText(page, 'Wypełnij samodzielnie', { after: 1900 });
      await tapText(page, 'Tak, mój', { after: 1500 });
      await tapText(page, 'BLIK', { after: 700 });
      await tapText(page, 'Wybierz', { after: 2400 });
      await tap(page, await byText(page, 'Zapłać 200'), { hold: 1900, after: 5200 });
      await scroll(page, 260, { ms: 1200, after: 1800 });
    });
    await page.close();
  },
  // Sprawa w rozmowie: dowód Ewy.
  async chat(b) {
    const page = await open(b, { persona: 'ewa' });
    await record(page, 'chat', async () => {
      await sleep(900);
      await tapText(page, 'Załatw z asystentem', { after: 3000 });
      await tapText(page, 'Tak, są aktualne', { after: 2600 });
      await tapText(page, 'Dodaj zdjęcie', { after: 2400 });
      await tapText(page, 'Dalej', { after: 2600 });
      const office = await firstVisible(page, 'button.n-r');
      if (office) await tap(page, office, { after: 800 });
      await tapText(page, 'Wybierz ten urząd', { after: 3200 });
      await scroll(page, 400, { ms: 900, after: 1800 });
    });
    console.log(await page.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim().slice(0, 26)).slice(-8).join(' ; ')));
    await page.close();
  },
  // Asystent po ukraińsku i angielsku.
  async langs(b) {
    const page = await open(b, { persona: 'marta' });
    await tapText(page, 'Profil:', { after: 900 }); await scroll(page, 300, { ms: 300, after: 300 });
    await tapText(page, 'Język', { after: 900 }); await tapText(page, 'Українська', { after: 900 });
    await page.keyboard.press('Escape'); await sleep(500); await page.keyboard.press('Escape'); await sleep(900);
    await record(page, 'langs', async () => {
      await sleep(500);
      await tap(page, '.n-fab', { after: 1300 });
      await tap(page, '.chat-tips', { after: 1100 });
      await tapText(page, 'Що це за лист', { after: 4200 });
      await tap(page, '.chat-tips', { after: 1000 });
      await tapText(page, 'Скільки в мене', { after: 3600 });
      await type(page, 'When does my ID card expire?');
      await sleep(3800);
    });
    console.log(await page.evaluate(() => document.body.innerText.replace(/\n+/g, ' / ').slice(-700)));
    await page.close();
  },
  // Dokumenty: karuzela, tył karty, pojazdy.
  async docs(b) {
    const page = await open(b, { persona: 'jan' });
    await record(page, 'docs', async () => {
      await sleep(500);
      await tapText(page, 'Dokumenty', { after: 1600 });
      await drag(page, 310, 380, 70, 380, { after: 1300 });
      await drag(page, 310, 380, 70, 380, { after: 1300 });
      await drag(page, 310, 380, 70, 380, { after: 1500 });
      await drag(page, 70, 380, 330, 380, { after: 500 });
      await drag(page, 70, 380, 330, 380, { after: 500 });
      await drag(page, 70, 380, 330, 380, { after: 1200 });
      await page.mouse.move(196, 330); await page.mouse.down(); await sleep(90); await page.mouse.up(); await sleep(2600);
    });
    console.log(await page.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.getClientRects().length).map((e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 26)).join(' ; ')));
    await page.close();
  },
  // Kod QR.
  async qr(b) {
    const page = await open(b, { persona: 'marta' });
    await record(page, 'qr', async () => {
      await sleep(500);
      await tapText(page, 'Kod QR', { after: 1800 });
      await tapText(page, 'Pokaż kod QR', { after: 3000 });
    });
    await page.close();
  },
  // Usługi: karta „Dla Ciebie”, katalog, wyszukiwarka.
  async services(b) {
    const page = await open(b, { persona: 'zuzanna' });
    await record(page, 'services', async () => {
      await sleep(500);
      await tapText(page, 'Usługi', { after: 2000 });
      await scroll(page, 520, { ms: 1700, after: 900 });
      await scroll(page, -520, { ms: 1100, after: 500 });
      await page.click('input'); await page.type('input', 'paszport', { delay: 70 }); await sleep(2000);
    });
    await page.close();
  },
  // Skrzynka: pismo do odpowiedzi i archiwizacja gestem.
  async inbox(b) {
    const page = await open(b, { persona: 'marta' });
    await record(page, 'inbox', async () => {
      await sleep(500);
      await tapText(page, 'Skrzynka', { after: 2000 });
      const rows = await page.$$('button.n-r-btn');
      const row = rows[1] ?? rows[0];
      const r = await row.boundingBox();
      await drag(page, r.x + r.width - 30, r.y + r.height / 2, r.x + 40, r.y + r.height / 2, { ms: 520, after: 1500 });
      const arch = await byText(page, 'Archiwizuj').catch(() => null);
      if (arch) await tap(page, arch, { after: 2200 });
    });
    await page.close();
  },
  // Ustawienia w profilu: motyw, kontrast, tekst, język.
  async settings(b) {
    const page = await open(b, { persona: 'bartek' });
    await record(page, 'settings', async () => {
      await sleep(500);
      await tapText(page, 'Profil:', { after: 1600 });
      await scroll(page, 230, { ms: 800, after: 500 });
      await tapText(page, 'Ciemny', { after: 1900 });
      await tapText(page, 'Większy tekst', { after: 1900 });
      await tapText(page, 'Wysoki kontrast', { after: 2000 });
    });
    await page.close();
  },
  // Te same ekrany w różnych trybach (kadry).
  async modes(b) {
    const set = async (page, label) => { await tapText(page, 'Profil:', { after: 900 }); await scroll(page, 230, { ms: 300, after: 300 }); await tapText(page, label, { after: 700 }); await tapText(page, 'Zamknij', { after: 900 }); };
    for (const [name, labels, tab] of [['dark', ['Ciemny'], 'Dziś'], ['dark-docs', ['Ciemny'], 'Dokumenty'], ['large', ['Większy tekst'], 'Dziś'], ['contrast', ['Wysoki kontrast'], 'Dziś']]) {
      const page = await open(b, { persona: 'marta', dot: false });
      for (const l of labels) await set(page, l);
      if (tab !== 'Dziś') await tapText(page, tab, { after: 1200 });
      await page.evaluate(() => document.querySelectorAll('*').forEach((e) => { if (e.scrollTop) e.scrollTop = 0; })); await sleep(400); await still(page, 'mode-' + name);
      await page.close();
    }
    for (const [name, lang] of [['uk', 'Українська'], ['en', 'English']]) {
      const page = await open(b, { persona: 'marta', dot: false });
      await tapText(page, 'Profil:', { after: 900 }); await scroll(page, 300, { ms: 300, after: 300 });
      await tapText(page, 'Język', { after: 900 });
      await tapText(page, lang, { after: 900 });
      await page.keyboard.press('Escape'); await sleep(500); await page.keyboard.press('Escape'); await sleep(900);
      await page.evaluate(() => document.querySelectorAll('*').forEach((e) => { if (e.scrollTop) e.scrollTop = 0; })); await sleep(400); await still(page, 'mode-' + name);
      await page.close();
    }
  },
  async stills(b) {
    const page = await open(b, { persona: 'marta', dot: false });
    await still(page, 'still-today');
    await tapText(page, 'Dokumenty', { after: 1300 }); await still(page, 'still-docs');
    await tapText(page, 'Usługi', { after: 1300 }); await still(page, 'still-services');
    await page.close();
  },
};

const want = process.argv.slice(2);
const b = await launch();
for (const [name, fn] of Object.entries(shots)) {
  if (want.length && !want.includes(name)) continue;
  try { await fn(b); } catch (e) { console.log('BŁĄD', name, e.message); }
}
await b.close();
