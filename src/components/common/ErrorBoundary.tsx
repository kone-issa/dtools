import { Component, type ErrorInfo, type ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Keeps a failing tool (or a chunk that failed to load) from blanking the whole app. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Dtools error boundary caught an error', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="surface rounded-md">
          <EmptyState
            icon={TriangleAlert}
            title="Something went wrong"
            description={`This view could not be displayed: ${this.state.error.message}`}
            action={
              <Button variant="primary" onClick={() => window.location.reload()}>
                Reload the page
              </Button>
            }
          />
        </div>
      );
    }
    return this.props.children;
  }
}
