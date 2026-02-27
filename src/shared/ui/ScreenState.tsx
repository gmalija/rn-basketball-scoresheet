import { StateView } from './StateView';

type ScreenStateProps = {
  isLoading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  loadingTitle?: string;
  loadingMessage?: string;
  errorTitle?: string;
  errorMessage?: string;
  emptyTitle?: string;
  emptyMessage?: string;
  retryLabel?: string;
  onRetry?: () => void;
};

export function ScreenState({
  isLoading = false,
  error,
  isEmpty = false,
  loadingTitle,
  loadingMessage,
  errorTitle,
  errorMessage,
  emptyTitle,
  emptyMessage,
  retryLabel,
  onRetry,
}: ScreenStateProps) {
  if (isLoading) {
    return (
      <StateView
        state="loading"
        title={loadingTitle}
        message={loadingMessage}
      />
    );
  }

  if (error) {
    return (
      <StateView
        state="error"
        title={errorTitle}
        message={errorMessage ?? error}
        retryLabel={retryLabel}
        onRetry={onRetry}
      />
    );
  }

  if (isEmpty) {
    return (
      <StateView
        state="empty"
        title={emptyTitle}
        message={emptyMessage}
      />
    );
  }

  return null;
}
