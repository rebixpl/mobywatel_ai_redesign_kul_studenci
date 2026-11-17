import { Component, Fragment } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props { children: ReactNode; onReset: () => void }
interface State { failed: boolean; attempt: number }

/**
 * Ostatnia linia obrony: zamiast pustej strony komunikat i „Zacznij od nowa",
 * które czyści zapis i montuje aplikację na nowo.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, attempt: 0 };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Prototyp napotkał błąd', error, info.componentStack);
  }

  private reset = () => {
    this.props.onReset();
    this.setState((s) => ({ failed: false, attempt: s.attempt + 1 }));
  };

  render() {
    if (this.state.failed) {
      return (
        <div className="crash" role="alert">
          <h1>Coś poszło nie tak</h1>
          <p>Prototyp nie mógł pokazać tego ekranu. Możesz zacząć pokaz od nowa. Postęp wszystkich osób zostanie wyczyszczony.</p>
          <button type="button" onClick={this.reset}>Zacznij od nowa</button>
        </div>
      );
    }
    return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
  }
}
