import { Component, type ReactNode } from 'react';
import { Failed } from './ui';

/** Catches a failed page load, most often a lost connection while fetching a page's code. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render() {
    return this.state.failed ? (
      <main className="wrap py-24">
        <Failed />
      </main>
    ) : (
      this.props.children
    );
  }
}
