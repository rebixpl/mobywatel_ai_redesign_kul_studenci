import { DOC_ICON } from '../ui/DocCard';
import { PERSONAS } from './personas';
import { SERVICES } from './services';

test('każda usługa ma własny znak', () => {
  const icons = SERVICES.map((s) => s.icon);
  expect(new Set(icons).size).toBe(icons.length);
});

test('kolor ikony mówi, z której grupy jest usługa (poza alarmem)', () => {
  const GROUP_TINT: Record<string, string> = {
    'Ochrona danych': 'violet', 'Sprawy urzędowe': 'blue', Rodzina: 'blue', Kierowcy: 'amber', Zdrowie: 'green', Bezpieczeństwo: 'teal',
  };
  for (const s of SERVICES) {
    expect([s.id, s.tint]).toEqual([s.id, s.id === 'zagrozenia-zdrowia-publicznego' ? 'red' : GROUP_TINT[s.group]]);
  }
});

test('skrót na dokumencie ma ten sam znak co usługa, do której prowadzi', () => {
  for (const p of Object.values(PERSONAS)) {
    for (const d of p.documents) {
      for (const sc of d.shortcuts) {
        const service = SERVICES.find((s) => s.id === sc.serviceId);
        if (service) expect([sc.label, sc.icon]).toEqual([sc.label, service.icon]);
      }
    }
  }
});

test('każdy rodzaj dokumentu ma własny znak', () => {
  const icons = Object.values(DOC_ICON);
  expect(new Set(icons).size).toBe(icons.length);
});
