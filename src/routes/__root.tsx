import { createRootRoute, HeadContent, Link, Outlet, useLocation } from "@tanstack/react-router";
import { ChartNoAxesColumnIncreasing, LifeBuoy, ScanSearch } from "lucide-react";
import { AppProvider } from "@/components/app-state";
import { LanguagePicker, useI18n } from "@/components/i18n";
import { ColourRule, Logo } from "@/components/brand";

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: ErrorPage,
});

function NotFound() {
  const { t } = useI18n();
  return (
    <div className="empty-state">
      <h1>{t("Page not found.")}</h1>
      <p>{t("This page doesn’t exist or has moved.")}</p>
      <Link className="btn" to="/drills">
        {t("Back to the drills")}
      </Link>
    </div>
  );
}

function ErrorPage({ reset }: { reset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="empty-state" role="alert">
      <h1>{t("This page didn’t load.")}</h1>
      <p>{t("Something went wrong. Your saved progress is not affected.")}</p>
      <button className="btn" onClick={reset}>
        {t("Try again")}
      </button>
    </div>
  );
}

function RootComponent() {
  const { t } = useI18n();
  const isFrontPage = useLocation({ select: (location) => location.pathname === "/" });
  if (isFrontPage)
    return (
      <AppProvider>
        <HeadContent />
        <main id="main">
          <Outlet />
        </main>
      </AppProvider>
    );
  return (
    <AppProvider>
      <HeadContent />
      <a className="skip-link" href="#main">
        {t("Skip to content")}
      </a>
      <div className="site-shell">
        <header className="site-header">
          <Link to="/" aria-label={t("ScamDrill home")}>
            <Logo />
          </Link>
          <nav className="site-nav" aria-label={t("Main navigation")}>
            <Link to="/drills" activeOptions={{ exact: true }}>
              {t("Drills")}
            </Link>
            <Link to="/check">
              <ScanSearch size={15} />
              {t("Check a message")}
            </Link>
            <Link to="/progress">
              <ChartNoAxesColumnIncreasing size={15} />
              {t("Progress")}
            </Link>
            <Link to="/help" className="help-link">
              <LifeBuoy size={15} />
              {t("Get help")}
            </Link>
          </nav>
          <LanguagePicker />
        </header>
        <ColourRule />
        <main id="main" tabIndex={-1}>
          <Outlet />
        </main>
        <footer className="site-footer">
          <span className="footer-tag">{t("Pause. Question. Verify.")}</span>
          <div className="footer-links">
            <span>{t("Made for a safer digital India.")}</span>
            <Link to="/help">{t("Need help now?")}</Link>
          </div>
        </footer>
      </div>
    </AppProvider>
  );
}
