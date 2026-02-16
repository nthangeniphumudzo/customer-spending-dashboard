import { Component, ErrorInfo, ReactNode } from 'react';
import {
  ErrorBoundaryContainer,
  ErrorTitle,
  ErrorMessage,
  ErrorDetails,
  RetryButton,
} from './styles';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorBoundaryContainer>
          <ErrorTitle>Something went wrong</ErrorTitle>
          <ErrorMessage>
            We're sorry, but something unexpected happened. Please try refreshing the page.
          </ErrorMessage>
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <ErrorDetails>
              <strong>Error:</strong> {this.state.error.message}
              {this.state.error.stack && (
                <pre>{this.state.error.stack}</pre>
              )}
            </ErrorDetails>
          )}
          <RetryButton onClick={this.handleReset}>Try Again</RetryButton>
        </ErrorBoundaryContainer>
      );
    }

    return this.props.children;
  }
}

