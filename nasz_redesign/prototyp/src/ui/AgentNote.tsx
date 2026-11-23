import { keepHyphen } from '../lib/text';
import { Icon } from './Icon';

/** Wiadomość od agenta na ekranie (Dziś, pismo, dokument): w nieruchomej obwódce AI, z iskrą. „PIT-37” bez łamania. */
export function AgentNote({ text }: { text: string }) {
  return <p className="agent-note ai-edge"><Icon name="spark" />{keepHyphen(text)}</p>;
}
