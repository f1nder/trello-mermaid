import { Component, type ErrorInfo, type ReactNode } from 'react';

type ErrorBoundaryState = {
  hasError: boolean;
  message: string;
};

type ErrorBoundaryProps = {
  children: ReactNode;
};

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { hasError: true, message };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    if (typeof console !== 'undefined') {
      console.error('React render error boundary caught:', error, info);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, message: '' });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  override render() {
    const { hasError, message } = this.state;
    if (hasError) {
      return (
        <div style={{ padding: '12px', borderRadius: '8px', border: '1px solid #b94a4a', background: '#201317', color: '#f3c6c6' }}>
          <h2 style={{ marginTop: 0 }}>Something went wrong</h2>
          <p style={{ marginTop: 4, marginBottom: 8 }}>{message}</p>
          <button type="button" onClick={this.handleRetry} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #b94a4a', background: '#2a1a1f', color: '#f3c6c6', cursor: 'pointer' }}>
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
