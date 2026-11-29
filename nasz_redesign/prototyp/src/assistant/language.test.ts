import { interfaceLanguageTurn, replyLanguage } from './language';
import type { ChatMessage } from '../state/types';

const msg = (role: ChatMessage['role'], text: string): ChatMessage => ({ role, text, at: '', id: text });
test('rozpoznaje docelowy język także w rozmowie zapisanej przed poprawką', () => {
  const history = [
    msg('user', 'po polsku teraz gadaj jestesmy w polsce'),
    msg('assistant', 'Od teraz będę odpowiadać po polsku.'),
    msg('user', 'a apka dalej po ukrainsku'),
    msg('assistant', 'Możesz zmienić język w ustawieniach profilu.'),
  ];
  expect(interfaceLanguageTurn({ text: 'ty mi zmien', history, lang: 'uk' })?.target).toBe('pl');
  expect(replyLanguage({ text: 'a apka dalej po ukrainsku', history: [], lang: 'uk' })).toBe('pl');
});
test('dopytuje przy braku celu i nie przenosi ustawienia na nowy temat', () => {
  const history = [msg('user', 'a apka dalej po ukrainsku')];
  const question = interfaceLanguageTurn({ text: 'ty mi zmien', history, lang: 'uk' });
  expect(question?.text).toMatch(/Na jaki język/);
  expect(question?.target).toBeUndefined();
  expect(interfaceLanguageTurn({ text: 'angielski', history: [...history, msg('assistant', question!.text)], lang: 'uk' })?.target).toBe('en');
  expect(interfaceLanguageTurn({ text: 'ty mi zmien', history: [...history, msg('user', 'Powiększ tekst')], lang: 'uk' })).toBeUndefined();
  expect(interfaceLanguageTurn({ text: 'zmień język aplikacji na polski', history: [], lang: 'uk' })?.target).toBe('pl');
});

test.each(['to zmien na angielski', 'No to zmień na angielski, proszę!', 'dobra, ustaw język na angielski'])('wykonuje polecenie „%s”', text => {
  expect(interfaceLanguageTurn({ text, lang: 'pl', history: [] })?.target).toBe('en');
});
test('sprostowanie fałszywego potwierdzenia opiera się na ustawieniu aplikacji', () => {
  const history = [msg('assistant', 'Język aplikacji ustawiony na angielski.')];
  const turn = interfaceLanguageTurn({ text: 'jest dalej po polsku', lang: 'pl', history });
  expect(turn?.text).toContain('Obecny język aplikacji to polski.');
  expect(turn?.target).toBeUndefined();
  expect(interfaceLanguageTurn({ text: 'angielski', lang: 'pl', history: [...history, msg('assistant', turn!.text)] })?.target).toBe('en');
  expect(interfaceLanguageTurn({ text: 'no to nie zmien na angielski', lang: 'pl', history })?.target).toBeUndefined();
});

test('deklaracja bariery językowej ma pierwszeństwo przed polską historią i neutralnym dopytaniem', () => {
  const history = [msg('user', 'po polsku proszę'), msg('assistant', 'Słucham.')];
  expect(replyLanguage({ text: 'I don’t understand Polish', history, lang: 'pl' })).toBe('en');
  expect(replyLanguage({ text: 'OK', history: [...history, msg('user', 'i dont understand polish')], lang: 'pl' })).toBe('en');
  expect(replyLanguage({ text: 'Nie umiem polskiego', history, lang: 'uk' })).toBe('uk');
});

test('przy angielskim ekranie rozróżnia język rozmowy i interfejsu, także przy ponowieniu prośby', () => {
  const history: ChatMessage[] = [];
  for (const [text, target] of [
    ['po polsku rozmawiaj', undefined],
    ['i zmien apke na polski', 'pl'],
    ['ty zmien jezyk apki', 'pl'],
  ] as const) {
    const turn = interfaceLanguageTurn({ text, history, lang: 'en' });
    expect(turn?.text).toMatch(/po polsku|na polski/);
    expect(turn?.target).toBe(target);
    history.push(msg('user', text), msg('assistant', turn!.text));
  }
  expect(interfaceLanguageTurn({ text: 'ty zmien jezyk apki', history: [], lang: 'en' })?.actions).toHaveLength(3);
});
