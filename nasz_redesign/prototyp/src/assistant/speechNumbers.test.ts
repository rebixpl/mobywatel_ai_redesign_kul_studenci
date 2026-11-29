import { speechNumbers } from './speechNumbers';

test.each([
  ['1 zł, 2 zł, 5 zł, 12 zł, 22 zł', 'jeden złoty, dwa złote, pięć złotych, dwanaście złotych, dwadzieścia dwa złote'],
  ['18\u202f400 PLN i 14\u00a0200 zł', 'osiemnaście tysięcy czterysta złotych i czternaście tysięcy dwieście złotych'],
  ['−1 926,76 zł, 0,01 PLN, +2,02 zł', 'minus tysiąc dziewięćset dwadzieścia sześć złotych siedemdziesiąt sześć groszy, jeden grosz, plus dwa złote dwa grosze'],
  ['20,00 zł / 200 zł / 30 zł', 'dwadzieścia złotych / dwieście złotych / trzydzieści złotych'],
  ['1 234,5 km', 'tysiąc dwieście trzydzieści cztery przecinek pięć km'],
  ['1400 złotych i 76 groszy', 'tysiąc czterysta złotych i siedemdziesiąt sześć groszy'],
  ['8700', 'osiem tysięcy siedemset'],
  ['12500 osób, 3,5 km', 'dwanaście tysięcy pięćset osób, trzy przecinek pięć km'],
  ['2 500 osób. FV 114/2026, 28.11.2026, 500 600 700.', 'dwa tysiące pięćset osób. FV 114/2026, 28.11.2026, 500 600 700.'],
])('polski tekst lektora: %s', (input, expected) => {
  expect(speechNumbers(input, 'pl')).toBe(expected);
});

test.each([
  ['en', '$1,234.50', 'one thousand two hundred thirty-four dollars and fifty cents'],
  ['pl', '1.234,50 €', 'tysiąc dwieście trzydzieści cztery przecinek pięć euro'],
  ['en', '£2', 'two pounds'],
  ['uk', '₴1 205', /тисяча.*гривень/u],
  ['pl', 'CHF 150', 'sto pięćdziesiąt franków szwajcarskich'],
  ['en', '10 000 JPY', 'ten thousand Japanese yen'],
] as const)('nazwa waluty w języku wypowiedzi: %s %s', (lang, input, expected) => {
  const spoken = speechNumbers(input, lang);
  expect(spoken).toMatch(expected);
  expect(spoken).not.toMatch(/\d/u);
});

test('angielskie słowa obok liczby nie są kodami walut', () => {
  expect(speechNumbers('try 2 of all 3', 'en')).toBe('try 2 of all 3');
});
