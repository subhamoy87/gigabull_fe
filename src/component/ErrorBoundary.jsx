import React from 'react';
import { RefreshCw, ArrowLeft } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by ErrorBoundary:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className='min-h-screen bg-ivory flex items-center justify-center px-4 py-16 font-sans'>
          <div className='max-w-md w-full rounded-2xl bg-white border border-[#e8e1d3] p-8 text-center shadow-[0_18px_38px_-22px_rgba(23,20,18,0.18)]'>
            <p className='text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8a6518] mb-2'>
              Unexpected Issue
            </p>
            <h1 className='font-heading font-bold text-2xl text-[#171412] mb-2'>
              Something Went Wrong
            </h1>
            <p className='text-sm text-[#595043] leading-relaxed mb-6'>
              We ran into a temporary display error. Please reload the page or return to the homepage.
            </p>
            <div className='flex flex-wrap items-center justify-center gap-3'>
              <button
                type='button'
                onClick={this.handleReload}
                className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#171412] hover:bg-[#2a2520] text-primary text-sm font-semibold transition-colors cursor-pointer'
              >
                <RefreshCw className='w-4 h-4' />
                Reload Page
              </button>
              <a
                href='/'
                className='inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#faf8f3] border border-[#e3d9c5] hover:border-[#171412] text-[#171412] text-sm font-semibold transition-colors'
              >
                <ArrowLeft className='w-4 h-4' />
                Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
