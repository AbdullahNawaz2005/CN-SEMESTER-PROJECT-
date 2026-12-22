import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

/**
 * 404 Not Found page.
 */
export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
          <Icon name="explore_off" size={32} />
        </div>
        <h1 className="text-2xl font-semibold text-on-surface">Page not found</h1>
        <p className="text-sm text-on-surface-variant max-w-sm mx-auto">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary text-sm font-mono font-medium shadow-sm hover:bg-charcoal transition-all"
        >
          <Icon name="arrow_back" size={16} />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
