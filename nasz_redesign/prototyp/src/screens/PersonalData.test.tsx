import { screen, within } from '@testing-library/react';
import { Shell } from '../shell/Shell';
import { renderWithApp } from '../test/render';

const now = new Date(2026, 10, 17, 9, 41);

test('profil: „Twoje dane” prowadzą do kontaktu, zameldowania z historią adresów i paszportów, a strzałka wraca', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'marta', now });
  await user.click(screen.getByRole('button', { name: /Profil: Marta Kowalska/ }));
  const data = screen.getByRole('group', { name: 'Twoje dane' });
  await user.click(within(data).getByRole('button', { name: /Dane kontaktowe/ }));
  let sheet = screen.getByRole('dialog', { name: 'Dane kontaktowe' });
  expect(within(sheet).getByText('marta.kowalska@example.com')).toBeInTheDocument();
  expect(within(sheet).getByText('+48 600 100 214')).toBeInTheDocument();
  await user.click(within(sheet).getByRole('button', { name: 'Wstecz' }));

  await user.click(within(screen.getByRole('group', { name: 'Twoje dane' })).getByRole('button', { name: /Dane zameldowania/ }));
  sheet = screen.getByRole('dialog', { name: 'Dane zameldowania' });
  expect(within(sheet).getByText('02-583 Warszawa')).toBeInTheDocument();
  expect(within(sheet).getByText('mazowieckie')).toBeInTheDocument();
  await user.click(within(sheet).getByRole('button', { name: 'Historia zmian adresów' }));
  sheet = screen.getByRole('dialog', { name: 'Historia adresów' });
  expect(within(sheet).getByText('Tu zobaczysz swoje wcześniejsze adresy zameldowania')).toBeInTheDocument();
  await user.click(within(sheet).getByRole('button', { name: 'Wstecz' }));
  await user.click(within(screen.getByRole('dialog', { name: 'Dane zameldowania' })).getByRole('button', { name: 'Wstecz' }));

  await user.click(within(screen.getByRole('group', { name: 'Twoje dane' })).getByRole('button', { name: /Dane paszportu.*14\.05\.2029/ }));
  sheet = screen.getByRole('dialog', { name: 'Dane paszportu' });
  expect(within(within(sheet).getByRole('group', { name: 'Ważne' })).getByText('EA 4821937')).toBeInTheDocument();
  const old = within(sheet).getByRole('group', { name: 'Unieważnione' });
  expect(within(old).getByText('AU 3318205')).toBeInTheDocument();
  await user.click(within(old).getByRole('button', { name: /AU 3318205.*Unieważniony 14\.05\.2019/ }));
  sheet = screen.getByRole('dialog', { name: 'AU 3318205' });
  expect(within(within(sheet).getByRole('group', { name: 'Unieważnienie' })).getByText('Wydano nowy paszport')).toBeInTheDocument();
  await user.click(within(sheet).getByRole('button', { name: 'Wstecz' }));
  expect(screen.getByRole('dialog', { name: 'Dane paszportu' })).toBeInTheDocument();
});

test('bez ważnego paszportu sekcja „Ważne” mówi to wprost', async () => {
  const { user } = renderWithApp(<Shell />, { persona: 'ewa', now });
  await user.click(screen.getByRole('button', { name: /Profil: Ewa Nowak/ }));
  await user.click(screen.getByRole('button', { name: /Dane paszportu/ }));
  const valid = within(screen.getByRole('dialog', { name: 'Dane paszportu' })).getByRole('group', { name: 'Ważne' });
  expect(within(valid).getByText('Nie masz ważnego paszportu')).toBeInTheDocument();
});
