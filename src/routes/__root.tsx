import { createRootRoute, HeadContent, Link, Outlet } from "@tanstack/react-router";
import { ChartNoAxesColumnIncreasing, LifeBuoy, ScanSearch } from "lucide-react";
import { AppProvider } from "@/components/app-state";
import { ColourRule, Logo } from "@/components/brand";

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: () => (
    <div className="empty-state">
      <h1>Page not found.</h1>
      <p>This page doesn’t exist or has moved.</p>
      <Link className="btn" to="/">
        Back to the drills
      </Link>
    </div>
  ),
  errorComponent: ({ reset }) => (
    <div className="empty-state" role="alert">
      <h1>This page didn’t load.</h1>
      <p>Something went wrong. Your saved progress is not affected.</p>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </div>
  ),
});

function RootComponent() {
  return (
    <AppProvider>
      <HeadContent />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site-shell">
        <header className="site-header">
          <Link to="/" aria-label="ScamDrill home">
            <Logo />
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            <Link to="/" activeOptions={{ exact: true }}>
              Drills
            </Link>
            <Link to="/check">
              <ScanSearch size={15} />
              Check a message
            </Link>
            <Link to="/progress">
              <ChartNoAxesColumnIncreasing size={15} />
              Progress
            </Link>
            <Link to="/help" className="help-link">
              <LifeBuoy size={15} />
              Get help
            </Link>
          </nav>
        </header>
        <ColourRule />
        <main id="main" tabIndex={-1}>
          <Outlet />
        </main>
        <footer className="site-footer">
          <span className="footer-tag">Pause. Question. Verify.</span>
          <div className="footer-links">
            <span>Made for a safer digital India.</span>
            <Link to="/help">Need help now?</Link>
          </div>
        </footer>
      </div>
    </AppProvider>
  );
}
