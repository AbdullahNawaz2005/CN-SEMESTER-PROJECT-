import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import Icon from '../components/Icon';

/**
 * NETHELP Landing Page
 * Follows the approved Stitch "Compact Desktop Landing Page" design.
 * Short: ~1.5–2 desktop screen heights. No mock diagnostics or fake stats.
 *
 * Structure:
 * 1. Header with logo, nav, sign in, Start Troubleshooting CTA
 * 2. Hero with headline, supporting text, two CTAs
 * 3. Three-feature overview
 * 4. Final CTA section
 * 5. Footer with credits
 */
export default function LandingPage() {
  return (
    <div className="bg-surface font-sans text-on-surface flex flex-col min-h-screen">
      {/* ─── Header ─── */}
      <header className="sticky top-0 w-full z-50 bg-surface/90 backdrop-blur-md border-b border-outline-variant/60">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden md:flex items-center gap-6 text-sm text-on-surface-variant font-medium">
              <a className="hover:text-primary-container transition-colors" href="#features">
                Features
              </a>
              <a className="hover:text-primary-container transition-colors" href="#tools">
                Network Tools
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="hidden sm:inline-flex text-sm font-medium text-on-surface-variant hover:text-primary-container transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/app/troubleshoot"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container hover:bg-charcoal text-on-primary text-[13px] font-mono font-medium transition-all shadow-sm"
            >
              <span>Start Troubleshooting</span>
              <Icon name="arrow_forward" size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section className="w-full pt-16 sm:pt-20 pb-12 sm:pb-16 border-b border-outline-variant/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-3xl mb-10 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl lg:text-[54px] font-semibold text-primary-container tracking-tight leading-[1.12] mb-5 sm:mb-6">
              Understand your network.
              <br />
              <span className="text-secondary font-medium">Fix what matters.</span>
            </h1>
            <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed mb-6 sm:mb-8 max-w-2xl font-normal">
              Having trouble with your connection? NETHELP helps you identify problems, check your network, and find clear solutions.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/app/troubleshoot"
                className="h-11 px-6 rounded-lg bg-primary-container hover:bg-charcoal text-on-primary text-sm font-mono font-medium inline-flex items-center gap-2 shadow-sm transition-all"
              >
                <span>Start Troubleshooting</span>
                <Icon name="arrow_forward" size={16} />
              </Link>
              <Link
                to="/app/tools"
                className="h-11 px-6 rounded-lg bg-surface-container-lowest hover:bg-surface-container-low border border-outline-variant text-primary-container text-sm font-mono font-medium inline-flex items-center gap-2 transition-all"
              >
                <span>Explore Network Tools</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Core Features ─── */}
      <section className="w-full py-16 sm:py-20 border-b border-outline-variant/50" id="features">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <span className="text-xs font-mono text-olive-accent uppercase tracking-widest font-semibold block mb-2">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-primary-container tracking-tight">
              Everything you need to fix your connection.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <FeatureCard
              icon="alt_route"
              title="Guided Troubleshooting"
              description="Find connection problems by answering a few simple questions."
            />
            <FeatureCard
              icon="sensors"
              title="Network Tools"
              description="Check connectivity using Ping, DNS Lookup, and TCP Port Checker."
              id="tools"
            />
            <FeatureCard
              icon="check_circle"
              title="Clear Solutions"
              description="Understand the likely cause and follow simple steps to fix it."
            />
          </div>
        </div>
      </section>

      {/* ─── Final CTA ─── */}
      <section className="w-full py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="w-full bg-primary-container text-on-primary rounded-2xl p-8 lg:p-10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mb-2">
                Get back online.
              </h2>
              <p className="text-sm text-surface-dim font-normal">
                Start a clean, step by step diagnostic session in your browser.
              </p>
            </div>
            <div className="shrink-0">
              <Link
                to="/app/troubleshoot"
                className="h-11 px-6 rounded-lg bg-white hover:bg-surface-container text-primary-container font-mono text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <span>Start Troubleshooting</span>
                <Icon name="arrow_forward" size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="w-full bg-surface-container-high/60 border-t border-outline-variant pt-12 sm:pt-16 pb-10 sm:pb-12 text-on-surface-variant">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-outline-variant/60">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-7 h-7 rounded-sm bg-primary-container text-on-primary flex items-center justify-center font-mono font-bold text-xs">
                  N
                </div>
                <span className="font-mono text-base font-bold text-primary-container tracking-tight">
                  NETHELP
                </span>
              </div>
              <p className="text-xs text-on-surface-variant max-w-md leading-relaxed">
                A network troubleshooting assistant designed to help identify, diagnose, and resolve connectivity issues.
              </p>
            </div>
            <div className="text-left md:text-right">
              <div className="text-xs font-mono font-medium text-primary-container mb-1">
                Made by
              </div>
              <div className="text-xs font-mono text-on-surface-variant leading-relaxed">
                Abdullah Nawaz
                <br />
                Zain Ul Aabdeen
                <br />
                Syed Shujah Ali Kazmi
              </div>
              <div className="text-xs font-mono text-on-surface-variant mt-1">
                National University of Sciences &amp; Technology (NUST)
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, id }) {
  return (
    <div
      className="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant hover:border-outline transition-all flex flex-col justify-between"
      id={id}
    >
      <div>
        <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary-container mb-4">
          <Icon name={icon} size={20} />
        </div>
        <h3 className="text-lg font-semibold text-primary-container mb-2">{title}</h3>
        <p className="text-sm text-on-surface-variant leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
