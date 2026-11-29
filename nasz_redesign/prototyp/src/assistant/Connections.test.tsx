import { fireEvent, render, screen } from '@testing-library/react';
import { Connections } from './Connections';
import { ConnectionPanel } from '../shell/ConnectionPanel';

test('po ponownym uruchomieniu karty model wraca, a po rozłączeniu znika', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ data: [{ id: 'bielik' }] }));
  vi.stubGlobal('fetch', fetch);
  try {
    const panel = <Connections><ConnectionPanel /></Connections>;
    const first = render(panel);
    fireEvent.change(screen.getByLabelText('Adres API'), { target: { value: 'https://model.example/v1' } });
    fireEvent.change(screen.getByLabelText('Klucz API modelu'), { target: { value: 'test-only' } });
    fireEvent.submit(screen.getByText('Połącz model').closest('form')!);
    expect(await screen.findByText('Rozłącz model')).toBeInTheDocument();
    first.unmount();
    const second = render(panel);
    expect(screen.getByText('bielik · https://model.example/v1')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Rozłącz model'));
    second.unmount();
    render(panel);
    expect(screen.getByText('Połącz model')).toBeInTheDocument();
  } finally { vi.unstubAllGlobals(); }
});

test('ElevenLabs pozostaje włączone po odświeżeniu tej samej karty, aż do odłączenia', () => {
  const panel = <Connections><ConnectionPanel /></Connections>;
  const first = render(panel);
  fireEvent.change(screen.getByLabelText('Klucz API ElevenLabs'), { target: { value: 'testowy-klucz-glosu' } });
  fireEvent.submit(screen.getByText('Włącz ElevenLabs').closest('form')!);
  first.unmount();

  const second = render(panel);
  fireEvent.click(screen.getByText('Odłącz ElevenLabs'));
  second.unmount();

  render(panel);
  expect(screen.getByLabelText('Klucz API ElevenLabs')).toHaveValue('');
  expect(screen.queryByText('Odłącz ElevenLabs')).toBeNull();
});
