import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import Logo from './Logo';
import Icon from './Icon';
import { NAV_ITEMS } from '../constants';

/**
 * Application sidebar — exactly four nav items per master plan:
 * Dashboard, Troubleshoot, Network Tools, History.
 * No Knowledge Base, Settings, Profile, or extra items.
 */
export default function Sidebar({ isOpen, mobile, onClose, onNavigate }) {
  const panel = useRef(null);
  useEffect(() => { if (isOpen && mobile) panel.current?.querySelector('button')?.focus(); }, [isOpen, mobile]);
  function keys(event) {
    if (event.key === 'Escape') { event.preventDefault(); onClose(); }
    if (event.key === 'Tab' && mobile) {
      const items = panel.current.querySelectorAll('a, button');
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  }
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar" ref={panel} inert={!isOpen} aria-hidden={!isOpen}
        onKeyDown={keys}
        className={`
          fixed left-0 top-0 h-full w-64 bg-surface-container-low z-50
          flex flex-col shadow-[0_1px_8px_rgba(0,0,0,0.04)]
          transition-transform duration-200 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          motion-reduce:transition-none
        `}
      >
        <div className="flex flex-col flex-1">
          {/* Header with logo and collapse button */}
          <div className="h-16 px-4 flex items-center justify-between">
            <Logo />
            <button
              onClick={onClose}
              className="text-on-surface-variant hover:text-on-surface p-3 rounded-lg transition-colors lg:block"
              type="button"
              aria-label="Close sidebar"
            >
              <Icon name="menu_open" size={20} />
            </button>
          </div>

          {/* Navigation label */}
          <div className="px-4 py-1">
            <span className="font-mono text-[0.6875rem] uppercase tracking-widest text-on-surface-variant font-medium">
              Navigation
            </span>
          </div>

          {/* Nav items */}
          <nav className="flex flex-col px-2 gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/app'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-2 py-3 rounded-lg transition-all text-sm ${
                    isActive
                      ? 'bg-secondary-container text-on-secondary-container font-medium'
                      : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                  }`
                }
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
}
