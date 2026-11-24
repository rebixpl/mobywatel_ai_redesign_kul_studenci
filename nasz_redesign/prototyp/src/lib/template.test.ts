import { fillTemplate } from './template';

const now = new Date(2026, 10, 17);

test('znaczniki', () => {
  expect(fillTemplate('Termin: {D+6}', now)).toBe('Termin: pon. 23.11');
  expect(fillTemplate('z dnia {D-5:num}', now)).toBe('z dnia 12.11.2026');
  expect(fillTemplate('{D+6:long}', now)).toBe('poniedziałek 23 listopada');
  expect(fillTemplate('VAT za {M-3}', now)).toBe('VAT za sierpień');
  expect(fillTemplate('ED-{rok}', now)).toBe('ED-2026');
  expect(fillTemplate('{nieznany} {D+x}', now)).toBe('{nieznany} {D+x}');
});
