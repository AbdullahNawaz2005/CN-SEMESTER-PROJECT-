import AccountControl from './AccountControl';
import { useLocation } from 'react-router-dom';
import Icon from './Icon';

/**
 * App header bar shown on internal pages.
 * Shows page title, optional subtitle, and account icon.
 * Account icon navigates to login for guests (Phase 1 default).
 */

const PAGE_TITLES = {
  '/app/troubleshoot/results': { title: 'Diagnosis Results', subtitle: '' },
  '/app/troubleshoot/session': { title: 'Troubleshoot', subtitle: '' },
  '/app': { title: 'Dashboard', subtitle: 'Overview and diagnostic tools' },
  '/app/troubleshoot': { title: 'Troubleshoot', subtitle: 'Select the network problem you are experiencing' },
  '/app/tools': { title: 'Network Tools', subtitle: 'Ping, DNS, and TCP diagnostic tools' },
  '/app/history': { title: 'History', subtitle: 'Your troubleshooting session history' },
};

export default function AppHeader({ onMenuOpen, sidebarVisible }) {
  const location = useLocation();

  // Match the current path to a page title, with fallback
  const pathKey = Object.keys(PAGE_TITLES).sort((a, b) => b.length - a.length).find((key) =>
    location.pathname === key || location.pathname.startsWith(key + '/')
  ) || '/app';
  const { title, subtitle } = location.pathname.startsWith('/app/history/') ? { title: 'Session Details', subtitle: '' } : PAGE_TITLES[pathKey] || PAGE_TITLES['/app'];

  return (
    <header className={`fixed top-0 left-0 ${sidebarVisible ? 'lg:left-64' : ''} right-0 h-16 bg-surface/80 backdrop-blur-xl z-40 flex items-center justify-between px-4 lg:px-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)]`}>
      <div className="flex items-center gap-3">
        {/* Mobile menu button */}
        <button
          onClick={onMenuOpen}
          className={`${sidebarVisible ? 'hidden' : 'inline-flex'} text-on-surface-variant hover:text-on-surface p-3 rounded-lg transition-colors`}
          type="button"
          aria-label="Open menu"
          aria-expanded={sidebarVisible}
          aria-controls="app-sidebar"
        >
          <Icon name="menu" size={22} />
        </button>

        <div>
          <h1 className="text-xl font-medium text-on-surface tracking-tight leading-tight">
            {title}
          </h1>
          <p className="text-[0.8125rem] text-on-surface-variant leading-tight">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <AccountControl />
      </div>
    </header>
  );
}
