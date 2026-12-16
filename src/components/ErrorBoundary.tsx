import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('PocketPets ErrorBoundary caught error:', error, errorInfo);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      let friendlyMsg = 'Something unexpected happened while loading your PocketPets data.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendlyMsg = `Database sync notice (${parsed.operationType}): ${parsed.error}`;
        }
      } catch {
        if (this.state.message) {
          friendlyMsg = this.state.message;
        }
      }

      return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-xl bg-surface-container-lowest border-2 border-ink-outline border-b-4 p-6 flex flex-col gap-4 text-center">
            <div className="w-12 h-12 rounded-full bg-error-container text-on-error-container border-2 border-ink-outline flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[24px]">pets</span>
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">Oops! The pets dropped a coin</h1>
            <p className="font-body text-body-md text-on-surface-variant break-words">{friendlyMsg}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="py-3 px-6 rounded-full bg-primary-container text-on-primary-container border-2 border-ink-outline border-b-4 font-headline text-label-lg active:translate-y-0.5 active:border-b-2 transition-transform"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
