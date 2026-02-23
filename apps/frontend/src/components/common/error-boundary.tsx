import { Component, type ReactNode } from 'react';
import { t } from '../../services/i18n';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex items-center justify-center h-full p-4" style={{ color: 'var(--color-text-muted)' }}>
          <div className="text-center">
            <div className="text-sm font-semibold mb-1" style={{ fontFamily: 'Georgia, serif' }}>{t('ui.somethingWentWrong')}</div>
            <div className="text-xs opacity-70">{this.state.error?.message}</div>
            <button
              className="mt-2 text-xs underline cursor-pointer"
              onClick={() => this.setState({ hasError: false, error: null })}
            >
              {t('ui.tryAgain')}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
