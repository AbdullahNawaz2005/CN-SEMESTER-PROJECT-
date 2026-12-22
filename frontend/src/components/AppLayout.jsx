import { getAuthUser, subscribeAuth } from '../api/client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import AppHeader from './AppHeader';

export default function AppLayout() {
  const user = useSyncExternalStore(subscribeAuth, getAuthUser);
  const [desktop, setDesktop] = useState(() => matchMedia('(min-width: 1024px)').matches);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const visible = desktop ? !collapsed : mobileOpen;
  useEffect(() => {
    const media = matchMedia('(min-width: 1024px)');
    const change = () => { setDesktop(media.matches); setMobileOpen(false); };
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  function close() {
    if (desktop) setCollapsed(true); else setMobileOpen(false);
    requestAnimationFrame(() => document.querySelector('[aria-controls="app-sidebar"]')?.focus());
  }
  useEffect(() => {
    if (!desktop && mobileOpen) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = previous; };
    }
  }, [desktop, mobileOpen]);
  return <div className="min-h-screen bg-surface">
    <Sidebar isOpen={visible} mobile={!desktop} onClose={close} onNavigate={() => { if (!desktop) close(); }} />
    <div inert={!desktop && mobileOpen}>
      <AppHeader sidebarVisible={visible} onMenuOpen={() => desktop ? setCollapsed(false) : setMobileOpen(true)} />
      <main className={`${desktop && visible ? 'lg:pl-64' : ''} pt-16`}><div className="px-4 lg:px-6 py-6"><div key={user?.id || 'guest'}><Outlet /></div></div></main>
    </div>
  </div>;
}
