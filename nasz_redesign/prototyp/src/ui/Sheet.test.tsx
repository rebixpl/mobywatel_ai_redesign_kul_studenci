import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Sheet } from './Sheet';

test('arkusz jest dialogiem z tytułem i zamyka się klawiszem Escape', async () => {
  const onClose = vi.fn();
  render(<Sheet title="Skąd to wiem?" onClose={onClose}><p>treść</p></Sheet>);
  expect(screen.getByRole('dialog', { name: 'Skąd to wiem?' })).toBeInTheDocument();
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
