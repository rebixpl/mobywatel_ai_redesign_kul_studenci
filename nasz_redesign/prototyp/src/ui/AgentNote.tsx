import { keepHyphen } from '../lib/text';
import { Icon } from './Icon';

/** Wiadomość od agenta na ekranie (pismo, dokument): z iskrą, w nieruchomej obwódce AI; `quiet` bez obwódki, jako dopisek pod kartą. „PIT-37” bez łamania. */
export function AgentNote({ text, quiet }: { text: string; quiet?: boolean }) {
  return <p className={quiet ? 'agent-note quiet' : 'agent-note ai-edge'}><Icon name="spark" />{keepHyphen(text)}</p>;
}
