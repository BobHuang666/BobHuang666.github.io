/** React 错误边界，降级视图复用 ErrorState */
import { uiText } from '@/data/uiText';
import { Component, ErrorInfo, ReactNode } from 'react';
import { ErrorState } from './ErrorState';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info);
    // HashRouter 下切路由即可恢复，避免一次失败把整站永久锁死在错误页
    window.addEventListener('hashchange', this.reset);
  }

  componentWillUnmount() {
    window.removeEventListener('hashchange', this.reset);
  }

  reset = () => {
    window.removeEventListener('hashchange', this.reset);
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback !== undefined ? this.props.fallback : (
          <ErrorState
            code="500"
            title={uiText.errors.failed}
            description={uiText.errors.failedDescription}
            detail={this.state.error?.message}
            onBack={this.reset}
          />
        )
      );
    }

    return this.props.children;
  }
}
