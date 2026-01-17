"use client";
import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CONTACT_INFO } from '@/lib/config';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to monitoring service if needed
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    // You could also trigger a page reload here if needed
    // window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  override render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="min-h-screen bg-gradient-to-b from-white to-emerald-50/30 flex items-center justify-center p-6">
          <div className="max-w-md w-full">
            <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-br from-rose-100 to-gold-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-rose-600" />
              </div>
              
              <h2 className="text-2xl font-bold text-emerald-900 mb-3 font-serif">
                Oops! Something went wrong
              </h2>
              
              <p className="text-emerald-700 mb-6 leading-relaxed">
                We encountered an unexpected error while loading this page. 
                Our team has been notified and will investigate the issue.
              </p>
              
              {this.state.error && (
                <div className="mb-6 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                  <p className="text-sm text-emerald-800 font-mono overflow-auto">
                    Error: {this.state.error.message || 'Unknown error'}
                  </p>
                </div>
              )}
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  variant="outline"
                  onClick={this.handleReset}
                  className="flex-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-800"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                
                <Button
                  onClick={this.handleGoHome}
                  className="flex-1 bg-gradient-to-r from-gold-400 via-gold-300 to-gold-400 hover:from-gold-500 hover:via-gold-400 hover:to-gold-500 text-emerald-900 shadow-lg hover:shadow-emerald-500/25 border border-gold-300"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Go to Homepage
                </Button>
              </div>
              
              <div className="mt-8 pt-6 border-t border-emerald-100">
                <p className="text-sm text-emerald-600">
                  Still having issues? Contact our support team at{' '}
                  <a 
                    href={`mailto:${CONTACT_INFO.email}`} 
                    className="text-emerald-700 hover:text-emerald-800 font-medium underline decoration-gold-500 hover:decoration-emerald-700 transition-colors"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </p>
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="mt-8 flex justify-center space-x-4">
              <div className="w-2 h-2 bg-gold-400 rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse delay-150"></div>
              <div className="w-2 h-2 bg-gold-400 rounded-full animate-pulse delay-300"></div>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}