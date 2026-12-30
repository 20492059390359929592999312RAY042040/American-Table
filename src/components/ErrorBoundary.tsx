import React from 'react';
import { formatUserFacingError } from '../lib/firebase';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: formatUserFacingError(error, 'An unexpected error occurred while displaying this page.'),
    };
  }

  componentDidCatch(error: Error) {
    console.error('American Table ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F1] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-[#DCD3C4] p-8">
            <p className="text-xs tracking-wider text-[#716A61] uppercase mb-2">Application notice</p>
            <h1 className="font-serif text-3xl text-[#1E1B18] mb-3">Something interrupted this page</h1>
            <p className="text-sm text-[#534D45] leading-relaxed mb-6">{this.state.message}</p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="px-5 py-2.5 bg-[#0F4C54] text-white text-sm font-medium hover:bg-[#0A363C] transition-colors"
              >
                Return home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 border border-[#DCD3C4] text-[#1E1B18] text-sm font-medium hover:bg-[#F2EDE4] transition-colors"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
