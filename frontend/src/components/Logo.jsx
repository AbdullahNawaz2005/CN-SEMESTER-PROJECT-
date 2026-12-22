import { Link } from 'react-router-dom';

/**
 * NETHELP Logo wordmark used in header, sidebar, and footer.
 * Matches Stitch design: charcoal square with "N" + mono NETHELP text.
 */
export default function Logo({ className = '' }) {
  return (
    <Link to="/" className={`flex items-center gap-2.5 group ${className}`}>
      <div className="w-7 h-7 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-mono font-bold text-xs">
        N
      </div>
      <span className="font-mono text-sm font-bold tracking-tight text-primary-container uppercase">
        NETHELP
      </span>
    </Link>
  );
}
