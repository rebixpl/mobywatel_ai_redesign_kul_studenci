import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Sheet } from './Sheet';

test('arkusz jest dialogiem z tytułem i zamyka się klawiszem Escape', async () => {
  const onClose = vi.fn();
  render(<Sheet title="Skąd te informacje?" onClose={onClose}><p>treść</p></Sheet>);
  expect(screen.getByRole('dialog', { name: 'Skąd te informacje?' })).toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('fokus trafia na tytuł, zostaje w arkuszu i wraca po zamknięciu', async () => {
  const user = userEvent.setup();
  function Host() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Otwórz</button>
        {open && (
          <Sheet title="Pismo" onClose={() => setOpen(false)}>
            <button>W środku</button>
          </Sheet>
        )}
      </>
    );
  }
  render(<Host />);
  await user.click(screen.getByRole('button', { name: 'Otwórz' }));
  expect(screen.getByRole('heading', { name: 'Pismo' })).toHaveFocus();
  await user.tab();
  await user.tab();
  await user.tab();
  expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Zamknij' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Otwórz' })).toHaveFocus();
});

test('Shift+Tab z tytułu przechodzi do ostatniego dostępnego przycisku z ikoną', async () => {
  const user = userEvent.setup();
  render(
    <Sheet title="Twój profil" onClose={vi.fn()}>
      <button>Wyloguj się<svg aria-hidden="true"><use href="#i-chev" /></svg></button>
      <div hidden><button>Ukryty w tym widoku</button></div>
    </Sheet>,
  );
  await user.tab({ shift: true });
  expect(screen.getByRole('button', { name: 'Wyloguj się' })).toHaveFocus();
  await user.tab();
  expect(screen.getByRole('button', { name: 'Zamknij' })).toHaveFocus();
});

test('otwarcie i zamknięcie przenosi fokus bez przewijania (arkusz wjeżdża spoza ekranu)', async () => {
  const user = userEvent.setup();
  const focus = vi.spyOn(HTMLElement.prototype, 'focus');
  function Host() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Otwórz</button>
        {open && <Sheet title="Pismo" onClose={() => setOpen(false)}><p>treść</p></Sheet>}
      </>
    );
  }
  render(<Host />);
  await user.click(screen.getByRole('button', { name: 'Otwórz' }));
  focus.mockClear();
  await user.keyboard('{Escape}');
  const calls = focus.mock.calls;
  expect(calls.length).toBeGreaterThan(0);
  expect(calls.every(([opts]) => opts?.preventScroll === true)).toBe(true);
  focus.mockClear();
  await user.click(screen.getByRole('button', { name: 'Otwórz' }));
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  expect(focus.mock.calls.every(([opts]) => opts?.preventScroll === true)).toBe(true);
  focus.mockRestore();
});

test('z animacjami arkusz najpierw zjeżdża, a onClose woła raz, po 200 ms', () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('no-preference'), media: q }));
  const onClose = vi.fn();
  const { container } = render(<Sheet title="Pismo" onClose={onClose}><p>treść</p></Sheet>);
  fireEvent.click(screen.getByRole('button', { name: 'Zamknij' }));
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(container.querySelector('.sheet-layer.closing')).not.toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  vi.advanceTimersByTime(200);
  expect(onClose).toHaveBeenCalledTimes(1);
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
