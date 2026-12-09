import { lazy, Suspense } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AppNavbar = lazy(() => import("./AppNavbar"));

const Navbar = () => {
  const { isSignedIn } = useAuth();
  const location = useLocation();

  if (location.pathname !== "/") {
    return (
      <Suspense fallback={<header className="sticky top-0 z-50 bg-[#eef0f3] border-b border-[#0b0c0e]/10 h-16" />}>
        <AppNavbar />
      </Suspense>
    );
  }

  const primaryHref = isSignedIn ? "/dashboard" : "/sign-up";
  const primaryLabel = isSignedIn ? "Open app" : "Start trading";
  const secondaryHref = isSignedIn ? "/portfolio" : "/sign-in";
  const secondaryLabel = isSignedIn ? "Portfolio" : "Sign in";

  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          Skip to content
        </a>
        <a className="nav__logo" href="#top">
          <span className="mark" data-mark="stack" aria-hidden="true" />
          StockVerse
        </a>

        <nav className="nav__links" aria-label="Main">
          <div className="nav__item">
            <a className="nav__link" href="#workspace">
              Workspace{" "}
              <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
                <path
                  d="M3 4.5l3 3 3-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <div className="nav__menu">
              <div className="wrap grid">
                <div className="menu-col span-3">
                  <p className="t-label">Markets</p>
                  <a href="#workspace">
                    Live quotes<span>Finnhub US equity feed</span>
                  </a>
                  <a href="#features">
                    Trading tools<span>Screener, orders, and news</span>
                  </a>
                  <a href="#faq">
                    Simulator rules<span>$100K virtual cash overview</span>
                  </a>
                </div>
                <div className="menu-col span-3">
                  <p className="t-label">Trading</p>
                  <Link to="/portfolio">
                    Portfolio tracker<span>Holdings, cash, and P&amp;L</span>
                  </Link>
                  <a href="#advisor">
                    AI briefs<span>Support, levels, and risk</span>
                  </a>
                  <a href="#workflow">
                    Data flow<span>Quotes to leaderboard</span>
                  </a>
                </div>
                <a className="menu-card span-3 start-10" href="#advisor">
                  <div className="panel">
                    <div className="stage stage--fade-br">
                      <div className="at-corner" style={{ "--ax": "24px", "--ay": "24px" }}>
                        <div className="ui ui-panel ui-stat" data-ui="stat" data-from="61" data-to="68" data-suffix="%">
                          <div className="ui-stat__head">
                            <div className="ui-stat__top">
                              <span className="ui-stat__label">Win rate</span>
                              <span className="ui-stat__range">14 days</span>
                            </div>
                            <div className="ui-stat__line">
                              <span className="ui-stat__num" data-stat-num>68%</span>
                              <span className="ui-chip ui-chip--plain ui-stat__delta">+7 pts</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className="t-card">Gemini 2.5 stock briefs</span>
                  <span className="t-small muted">Technical levels and sentiment</span>
                </a>
              </div>
            </div>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#features">
              Features
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#workflow">
              Workflow
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#faq">
              Questions
            </a>
          </div>
        </nav>

        <div className="nav__actions">
          <Link className="nav__link" to={secondaryHref}>
            {secondaryLabel}
          </Link>
          <Link className="btn btn--primary" to={primaryHref}>
            {primaryLabel}
          </Link>
        </div>

        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
