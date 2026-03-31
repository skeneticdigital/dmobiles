import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Something went wrong. Please try again later.";
      let isPermissionError = false;

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.error.includes('insufficient permissions')) {
            errorMessage = "You don't have permission to perform this action. Please make sure you are logged in with the correct admin account.";
            isPermissionError = true;
          }
        }
      } catch (e) {
        // Not a JSON error, use default
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <div className="max-w-md w-full card p-8 text-center space-y-6">
            <div className="inline-flex items-center justify-center p-4 bg-red-50 rounded-full mb-2">
              <AlertCircle className="w-12 h-12 text-red-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">Oops! Error Occurred</h1>
              <p className="text-slate-500">{errorMessage}</p>
            </div>
            
            <div className="flex flex-col gap-3">
              <button
                onClick={this.handleReset}
                className="btn btn-primary w-full gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reload Application
              </button>
              <a
                href="/"
                className="btn btn-secondary w-full gap-2"
              >
                <Home className="w-4 h-4" />
                Back to Home
              </a>
            </div>

            {isPermissionError && (
              <p className="text-xs text-slate-400 mt-4">
                Note: Local "Admin" login is for demonstration only. Use Google Login for full database access.
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
