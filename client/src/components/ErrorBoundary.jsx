import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Log minimal message in client console without crashing browser UI
    if (error && error.message) {
      console.error('Pathora UI boundary caught:', error.message);
    }
  }

  handleGoHome = () => {
    this.setState({ hasError: false });
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] text-slate-900 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white border border-stone-200 rounded-xl p-8 shadow-sm text-center space-y-5">
            <div className="flex justify-center">
              <BrandMark size="md" showSub={false} />
            </div>
            <div className="w-11 h-11 rounded-full bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-bold text-slate-900">Something interrupted this view</h1>
              <p className="text-sm text-stone-600 leading-relaxed">
                An unexpected rendering issue occurred. Your saved roadmap and profile data remain safe on the server.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload page</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAF9F6] hover:bg-stone-100 text-slate-800 border border-stone-200 text-sm font-semibold transition-colors"
              >
                <Home className="w-4 h-4" />
                <span>Return home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
