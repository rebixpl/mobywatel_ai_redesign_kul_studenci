import type { Persona } from '../domain/types';
import { translate, type Lang } from '../i18n';
import { normalize } from '../lib/text';
import type { AssistantReply } from './types';

export function personaFacts(p: Persona) {
  return {
    imięINazwisko: p.firstName + ' ' + p.lastName, wiek: p.age, miasto: p.city, opis: p.blurb,
    dokumenty: p.documents.map(d => ({
      nazwa: d.title, status: d.status.text,
      pola: d.fields.filter(f => !f.sensitive && !/numer|seria|vin/i.test(f.label)).map(({ label, value }) => [label, value]),
      bliscy: d.relatives?.map(({ name, relation }) => ({ imięINazwisko: name, relacja: relation })),
      historiaPojazdu: d.history,
    })),
    rejestry: { urządSkarbowy: p.registry?.taxOffice, małżeństwo: p.registry?.spouse,
      działalność: p.registry?.business?.name, dochód: p.registry?.income },
    paszporty: p.passports.map(({ validUntil, cancelled }) => ({ ważnyDo: validUntil, unieważnienie: cancelled })),
    wysłaneWnioski: p.sent?.map(s => ({ tytuł: s.title, adresat: s.to, status: s.status,
      pola: s.fields.filter(f => !f.sensitive && !/konto|numer|pesel/i.test(f.label)).map(({ label, value }) => [label, value]) })),
  };
}

export function profileReply(p: Persona, raw: string, lang: Lang): AssistantReply | undefined {
  const q = normalize(raw).replace(/[?!.]+$/, '');
  const id = p.documents.find(d => d.kind === 'mdowod');
  const sources = id ? [{ label: translate(lang, id.title), link: { document: id.id } }] : [];
  if (/^(?:jak (?:sie nazywam|mam na imie)|what(?: is|'s) my name|як мене звати)$/u.test(q)) {
    return { text: p.firstName + ' ' + p.lastName + '.', mode: 'scripted', actions: [], sources };
  }
  const parent = /^(?:jak (?:ma na imie|nazywa sie) moj (?:ojciec|tata)|what is my father.s name|як звати мого батька)$/u.test(q) ? 'Imię ojca'
    : /^(?:jak (?:ma na imie|nazywa sie) moja (?:matka|mama)|what is my mother.s name|як звати мою маму)$/u.test(q) ? 'Imię matki' : undefined;
  const name = parent && id?.fields.find(f => f.label === parent)?.value;
  if (parent && name) return { text: translate(lang, parent) + ': ' + name + '.', sources, mode: 'scripted', actions: [] };
  const match = /^(?:a )?(?:kim (?:jest|dla mnie jest)|kto to(?: jest)?|who is|хто (?:це|така|такий)) (.+)$/u.exec(q);
  if (!match) return;
  for (const doc of p.documents) {
    const people = doc.relatives?.filter(r => [r.name, r.name.split(' ')[0]!].some(n => normalize(n) === match[1]));
    if (people?.length !== 1) continue;
    const person = people[0]!;
    const relation = translate(lang, person.relation).toLocaleLowerCase(lang);
    const text = lang === 'pl' ? person.name + ' to ' + (/^(Syn|Mąż)$/u.test(person.relation) ? 'Twój ' : 'Twoja ') + relation + '.'
      : lang === 'en' ? person.name + ' is your ' + relation + '.' : person.name + ' — ' + (/^(Syn|Mąż)$/u.test(person.relation) ? 'ваш ' : 'ваша ') + relation + '.';
    return { text, mode: 'scripted', actions: [], sources: [{ label: translate(lang, doc.title), link: { document: doc.id } }] };
  }
}
