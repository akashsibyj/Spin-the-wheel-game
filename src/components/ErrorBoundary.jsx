import { Component } from 'react';

/**
 * Last line of defence: if anything throws while rendering, show a friendly
 * recovery screen instead of a blank page at the booth.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[Emergency Code Spin] crashed:', error, info?.componentStack);
  }

  handleReload = () => window.location.reload();

  handleClearAndReload = () => {
    try {
      (this.props.storageKeys ?? []).forEach((k) => localStorage.removeItem(k));
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="crash" role="alert">
        <div className="crash__card">
          <h1 className="crash__title">Something went wrong</h1>
          <p className="crash__msg">The game hit an unexpected error. Reloading usually fixes it.</p>
          <div className="crash__actions">
            <button type="button" className="btn btn--primary btn--md" onClick={this.handleReload}>
              Reload game
            </button>
            <button type="button" className="btn btn--secondary btn--md" onClick={this.handleClearAndReload}>
              Clear saved data &amp; reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
