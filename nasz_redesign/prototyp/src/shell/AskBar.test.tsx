import { screen, within } from '@testing-library/react';
import { PERSONAS } from '../domain/personas';
import { translate } from '../i18n';
import type { T } from '../i18n/useT';
import { Shell } from './Shell';
import { askTarget } from '../ui/AskBar';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);
const t = Object.assign((key: string, vars?: Record<string, string | number>) => translate('pl', key, vars), { lang: 'pl' as const }) as T;
const jan = PERSONAS.jan;

test('askTarget: pole na ekranach szczegółów, z kontekstem ekranu', () => {
  expect(askTarget({ name: 'document', documentId: 'mdowod' }, jan, t)).toEqual({ label: 'Zapytaj o mDowód…', context: { documentId: 'mdowod' } });
  expect(askTarget({ name: 'document', documentId: 'kdr', relative: 1 }, jan, t)).toEqual({ label: 'Zapytaj o Kartę Dużej Rodziny…', context: { documentId: 'kdr' } });
  expect(askTarget({ name: 'document', documentId: 'pojazd' }, jan, t)?.label).toBe('Zapytaj o ten pojazd…');
  expect(askTarget({ name: 'case', caseId: 'jan-vat' }, jan, t)).toEqual({ label: 'Zapytaj o tę sprawę…', context: { caseId: 'jan-vat' } });
  expect(askTarget({ name: 'vehicleHistory', documentId: 'pojazd' }, jan, t)?.label).toBe('Zapytaj o historię pojazdu…');
  expect(askTarget({ name: 'service', serviceId: 'paszport' }, jan, t)).toMatchObject({ label: 'Zapytaj o tę usługę…', context: { serviceId: 'paszport' } });
});

test('askTarget: bez pola w krokach sprawy, asystencie i ekranach pomocniczych', () => {
  for (const screenDef of [{ name: 'flow', caseId: 'jan-vat' }, { name: 'assistant' }, { name: 'inbox' }, { name: 'about' }, { name: 'demo' }] as const) {
    expect(askTarget(screenDef, jan, t)).toBeNull();
  }
});

test('na mDowodzie jest pole „Zapytaj o mDowód…” zamiast kółka „Zapytaj”; otwiera asystenta z kontekstem', async () => {
  const { user, container } = renderWithApp(<Shell />, { persona: 'jan', now });
  expect(screen.queryByRole('button', { name: /^Zapytaj o/ })).toBeNull();
  expect(screen.getByRole('button', { name: 'Asystent' })).toHaveClass('ai-orb');
  await user.click(screen.getByRole('button', { name: 'Dokumenty' }));
  await user.click(screen.getByRole('button', { name: /^Więcej: / }));
  await user.click(screen.getByRole('button', { name: /Pełna informacja/ }));
  expect(within(container.querySelector<HTMLElement>('.n-short')!).queryByRole('button', { name: 'Zapytaj' })).toBeNull();
  const bar = screen.getByRole('button', { name: 'Zapytaj o mDowód…' });
  expect(bar).toHaveClass('ai-ring');
  await user.click(bar);
  expect(screen.getByText('Pytasz o: mDowód')).toBeInTheDocument();
});
