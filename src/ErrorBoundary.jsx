import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background text-on-surface flex flex-col items-center justify-center p-6 text-center">
          <span className="material-symbols-outlined text-6xl text-red-500 mb-6">error</span>
          <h1 className="text-3xl font-headline-md font-bold mb-4">Something went wrong.</h1>
          <p className="text-on-surface-variant max-w-md mb-8">
            An unexpected error occurred while rendering the portfolio. Please try refreshing the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-primary text-on-primary font-label-caps font-bold rounded-xl hover:scale-105 active:scale-95 transition-transform"
          >
            RELOAD PAGE
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
