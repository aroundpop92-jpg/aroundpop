import React from 'react';
import { formatReadableError } from '../lib/validation';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: formatReadableError(error),
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Unhandled app error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[#F6F5F2] text-[#1B1A17] flex items-center justify-center p-6">
          <div className="w-full max-w-md border-t border-b border-[#CCC7BE] py-8">
            <p className="text-xs text-[#68645D] mb-2">Application notice</p>
            <h1 className="text-2xl font-semibold tracking-tight mb-3">
              Something interrupted this view
            </h1>
            <p className="text-sm text-[#524F49] leading-relaxed mb-6">
              {this.state.message || 'An unexpected error occurred while reading studio records.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 border border-[#1B1A17] text-sm font-medium text-[#1B1A17] hover:bg-[#1B1A17] hover:text-[#FCFBF9] transition-colors whitespace-nowrap"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
