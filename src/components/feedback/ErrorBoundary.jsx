import { Component } from 'react';
import { ErrorState } from '@/components/feedback/ErrorState';

/**
 * React ErrorBoundary catching unexpected rendering failures gracefully.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  handleReset() {
    this.setState({ hasError: false, error: null });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <ErrorState
          title="Đã xảy ra lỗi hiển thị"
          message="Thành phần này gặp sự cố không mong muốn. Vui lòng thử tải lại."
          details={this.state.error?.message}
          onRetry={this.handleReset}
        />
      );
    }

    return this.props.children;
  }
}
