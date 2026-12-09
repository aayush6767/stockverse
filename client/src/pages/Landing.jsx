import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

let kitImported = false;
const importAsset = (p) => import(/* @vite-ignore */ p);

const WORKFLOW_DIAGRAM = JSON.stringify({
  layout: "lanes",
  curve: "curve",
  alt: "Finnhub US market data passes through StockVerse to Gemini AI briefs, MongoDB trades, and your portfolio.",
  input: { label: "Finnhub", icon: "ui:trending-up", meta: "US Quotes", kindCompact: "pill" },
  core: { label: "StockVerse", icon: "nodejs" },
  lanes: [
    { label: "Gemini", icon: "gemini", meta: "AI briefs", done: true, kindCompact: "pill" },
    { label: "MongoDB", icon: "mongodb", meta: "$100K cash", done: true, kindCompact: "pill" },
    { label: "React", icon: "react", meta: "Portfolio", done: true, kindCompact: "pill" },
  ],
  output: { label: "Ranks", icon: "ui:pie-chart", done: true, kindCompact: "pill" },
});

const Landing = () => {
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    const bootKit = async () => {
      try {
        if (!kitImported) {
          kitImported = true;
          await importAsset("/assets/system.js");
          if (!active) return;
          await Promise.all([
            importAsset("/assets/motion/motion.js"),
            importAsset("/assets/layout/layout.js"),
            importAsset("/assets/diagrams/mount.js"),
          ]);
        } else {
          const [sys, mot, lay, dg] = await Promise.all([
            importAsset("/assets/system.js"),
            importAsset("/assets/motion/motion.js"),
            importAsset("/assets/layout/layout.js"),
            importAsset("/assets/diagrams/diagram.js"),
          ]);
          if (!active) return;
          sys.default?.init?.();
          mot.default?.refresh?.();
          lay.default?.init?.();
          dg.default?.auto?.(document);
        }
      } catch (err) {
        console.warn("Landing visual kit init:", err);
        document.documentElement.dataset.ready = "1";
      }
    };

    bootKit();
    return () => {
      active = false;
      importAsset("/assets/moments/moments.js")
        .then((m) => m.unmountAll?.(document))
        .catch(() => {});
    };
  }, []);

  const primaryTo = user ? "/dashboard" : "/sign-up";
  const primaryLabel = user ? "Open app" : "Start trading";

  return (
    <>
      <main id="top">
        {/* 1. HERO (dealt: split) */}
        <section className="hero hero--split" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text grid hero-split">
              <div className="hero-copy span-5">
                <p className="hero-notice">
                  <strong>$100,000</strong> virtual balance on sign-up
                </p>
                <h1 id="hero-h">Paper trading for US stock learners</h1>
                <p className="t-lead">
                  Practice buying and selling US equities with live Finnhub quotes, $100,000 virtual cash, and Gemini
                  stock briefs.
                </p>
                <div className="btn-row">
                  <Link className="btn btn--primary" to={primaryTo}>
                    {primaryLabel}
                    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                      <path className="m-arrow__stem" d="M1 6h8" />
                      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                    </svg>
                  </Link>
                  <a className="btn btn--secondary" href="#workspace">
                    See the workspace
                  </a>
                </div>
                <dl className="hero-facts">
                  <div>
                    <dt>Starting cash</dt>
                    <dd>$100,000</dd>
                  </div>
                  <div>
                    <dt>Quote feed</dt>
                    <dd>Finnhub US</dd>
                  </div>
                  <div>
                    <dt>AI briefs</dt>
                    <dd>Gemini 2.5</dd>
                  </div>
                </dl>
              </div>

              <div
                className="hero-visual frame frame--split frame--lit span-6 start-7"
                role="img"
                aria-label="StockVerse watchlist window showing live US equity quotes and a filled paper order"
              >
                <div className="stage stage--fade-br">
                  <div className="at-corner to-edge" style={{ "--ax": "40px", "--ay": "40px" }}>
                    <div
                      className="ui ui-panel ui-win"
                      data-ui="window"
                      data-open="Quoted"
                      data-work="Checking"
                      data-done="Filled"
                    >
                      <div className="ui-win__bar">
                        <span className="ui-dots" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="ui-win__crumb">
                          StockVerse <i>/</i> <b>Market Watch</b>
                        </span>
                        <span className="ui-spacer" />
                        <span className="ui-win__search" aria-hidden="true">
                          <span className="ui-win__ph">Ticker</span>
                          <span className="ui-kbd">/</span>
                        </span>
                      </div>
                      <div className="ui-win__body">
                        <nav className="ui-win__side" aria-hidden="true">
                          <span className="ui-win__nav is-on">
                            Watchlist<em>10</em>
                          </span>
                          <span className="ui-win__nav">
                            Holdings<em>4</em>
                          </span>
                          <span className="ui-win__nav">
                            Screener<em>12</em>
                          </span>
                          <span className="ui-win__nav">Orders</span>
                          <span className="ui-win__label">Sectors</span>
                          <span className="ui-win__nav">
                            <span className="ui-win__hash">#</span>Semis
                          </span>
                          <span className="ui-win__nav">
                            <span className="ui-win__hash">#</span>Finance
                          </span>
                        </nav>
                        <div className="ui-win__main">
                          <div className="ui-win__cols" aria-hidden="true">
                            <span>Ticker</span>
                            <span>Quote</span>
                            <span>Order</span>
                            <span>Age</span>
                          </div>
                          <ul className="ui-win__rows">
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="1">AA</span>
                              <span className="ui-win__who">AAPL</span>
                              <span className="ui-win__sub">$352.55 · +0.88%</span>
                              <span className="ui-win__st" data-st>Quoted</span>
                              <span className="ui-win__age">1m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="3">NV</span>
                              <span className="ui-win__who">NVDA</span>
                              <span className="ui-win__sub">$184.20 · +2.14%</span>
                              <span className="ui-win__st" data-st>Quoted</span>
                              <span className="ui-win__age">3m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="4">MS</span>
                              <span className="ui-win__who">MSFT</span>
                              <span className="ui-win__sub">$446.80 · +0.42%</span>
                              <span className="ui-win__st" data-st>Quoted</span>
                              <span className="ui-win__age">5m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="2">TS</span>
                              <span className="ui-win__who">TSLA</span>
                              <span className="ui-win__sub">$268.40 · −1.15%</span>
                              <span className="ui-win__st is-you" data-st>Watch</span>
                              <span className="ui-win__age">9m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="5">AM</span>
                              <span className="ui-win__who">AMZN</span>
                              <span className="ui-win__sub">$214.10 · +1.06%</span>
                              <span className="ui-win__st is-done" data-st>Filled</span>
                              <span className="ui-win__age">14m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="3">GO</span>
                              <span className="ui-win__who">GOOGL</span>
                              <span className="ui-win__sub">$192.65 · +0.51%</span>
                              <span className="ui-win__st is-done" data-st>Filled</span>
                              <span className="ui-win__age">21m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="1">ME</span>
                              <span className="ui-win__who">META</span>
                              <span className="ui-win__sub">$598.30 · +0.94%</span>
                              <span className="ui-win__st is-done" data-st>Filled</span>
                              <span className="ui-win__age">29m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="4">JP</span>
                              <span className="ui-win__who">JPM</span>
                              <span className="ui-win__sub">$248.90 · +0.32%</span>
                              <span className="ui-win__st is-done" data-st>Filled</span>
                              <span className="ui-win__age">36m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="2">AD</span>
                              <span className="ui-win__who">AMD</span>
                              <span className="ui-win__sub">$158.75 · −0.44%</span>
                              <span className="ui-win__st is-done" data-st>Filled</span>
                              <span className="ui-win__age">42m</span>
                            </li>
                            <li className="ui-win__row" data-row>
                              <span className="ui-avatar" data-tone="5">NF</span>
                              <span className="ui-win__who">NFLX</span>
                              <span className="ui-win__sub">$874.20 · +1.38%</span>
                              <span className="ui-win__st is-done" data-st>Filled</span>
                              <span className="ui-win__age">48m</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="ly-float">
                  <div className="ly-float__row">
                    <span className="ly-live">US Market</span>
                    <span className="mono">$352.55</span>
                  </div>
                  <div className="ly-float__title">Bought 10 AAPL · $3,525.50</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. APP FRAME (dealt background: bg-band) */}
        <section className="section bg-band" id="workspace" aria-labelledby="workspace-h">
          <div className="wrap">
            <div className="grid grid--top">
              <h2 className="span-5" id="workspace-h">
                Live quotes beside every AI brief
              </h2>
              <div className="span-6 start-7 stack-4">
                <p className="t-lead">
                  Inspect ticker ranges, company headlines, and Gemini technical summaries in one screen before placing
                  a paper buy or sell.
                </p>
                <a className="link" href="#features">
                  See trading tools
                </a>
              </div>
            </div>

            <div
              className="app ui fill"
              role="img"
              aria-label="StockVerse holdings table alongside a Gemini stock comparison chat"
              data-ui-pause-host
            >
              <div className="app__pane app__pane--list">
                <div
                  className="ui ui-panel ui-win"
                  data-ui="window"
                  data-open="Watch"
                  data-work="Reviewing"
                  data-done="Held"
                >
                  <div className="ui-win__bar">
                    <span className="ui-dots" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="ui-win__crumb">
                      Portfolio <i>/</i> <b>Active Positions</b>
                    </span>
                    <span className="ui-spacer" />
                  </div>
                  <div className="ui-win__body">
                    <nav className="ui-win__side" aria-hidden="true">
                      <span className="ui-win__nav is-on">
                        Holdings<em>6</em>
                      </span>
                      <span className="ui-win__nav">
                        Watchlist<em>10</em>
                      </span>
                      <span className="ui-win__nav">
                        History<em>18</em>
                      </span>
                      <span className="ui-win__nav">Advisor</span>
                      <span className="ui-win__label">Desk</span>
                      <span className="ui-win__nav">
                        <span className="ui-win__hash">#</span>Screener
                      </span>
                      <span className="ui-win__nav">
                        <span className="ui-win__hash">#</span>News
                      </span>
                    </nav>
                    <div className="ui-win__main">
                      <div className="ui-win__cols" aria-hidden="true">
                        <span>Symbol</span>
                        <span>Position</span>
                        <span>State</span>
                        <span>Return</span>
                      </div>
                      <ul className="ui-win__rows">
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="1">NV</span>
                          <span className="ui-win__who">NVDA</span>
                          <span className="ui-win__sub">15 shares · $2,763.00</span>
                          <span className="ui-win__st" data-st>Watch</span>
                          <span className="ui-win__age">+6.4%</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="3">AA</span>
                          <span className="ui-win__who">AAPL</span>
                          <span className="ui-win__sub">10 shares · $3,525.50</span>
                          <span className="ui-win__st" data-st>Watch</span>
                          <span className="ui-win__age">+2.1%</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="4">MS</span>
                          <span className="ui-win__who">MSFT</span>
                          <span className="ui-win__sub">8 shares · $3,574.40</span>
                          <span className="ui-win__st is-done" data-st>Held</span>
                          <span className="ui-win__age">+3.8%</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="2">AM</span>
                          <span className="ui-win__who">AMZN</span>
                          <span className="ui-win__sub">12 shares · $2,569.20</span>
                          <span className="ui-win__st is-done" data-st>Held</span>
                          <span className="ui-win__age">+1.9%</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="5">GO</span>
                          <span className="ui-win__who">GOOGL</span>
                          <span className="ui-win__sub">14 shares · $2,697.10</span>
                          <span className="ui-win__st is-done" data-st>Held</span>
                          <span className="ui-win__age">+1.2%</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="3">JP</span>
                          <span className="ui-win__who">JPM</span>
                          <span className="ui-win__sub">9 shares · $2,240.10</span>
                          <span className="ui-win__st is-done" data-st>Held</span>
                          <span className="ui-win__age">+0.7%</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="1">ME</span>
                          <span className="ui-win__who">META</span>
                          <span className="ui-win__sub">5 shares · $2,991.50</span>
                          <span className="ui-win__st is-done" data-st>Held</span>
                          <span className="ui-win__age">+4.1%</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="4">TS</span>
                          <span className="ui-win__who">TSLA</span>
                          <span className="ui-win__sub">6 shares · $1,610.40</span>
                          <span className="ui-win__st is-done" data-st>Held</span>
                          <span className="ui-win__age">−1.2%</span>
                        </li>
                        <li className="ui-win__row" data-row>
                          <span className="ui-avatar" data-tone="2">AD</span>
                          <span className="ui-win__who">AMD</span>
                          <span className="ui-win__sub">11 shares · $1,746.25</span>
                          <span className="ui-win__st is-done" data-st>Held</span>
                          <span className="ui-win__age">−0.4%</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              <div className="app__pane app__pane--open" data-ui-loop>
                <div className="ui ui-panel ui-chat" data-ui="chat">
                  <div className="ui-head">
                    <span className="ui-agent" aria-hidden="true" />
                    <div className="ui-title">StockVerse AI</div>
                    <span className="ui-chat__online">Online</span>
                    <span className="ui-spacer" />
                  </div>
                  <div className="ui-chat__body">
                    <div className="ui-chat__day">Market session</div>
                    <div className="ui-msg ui-msg--me" data-chat-q>
                      <span className="ui-msg__text">
                        Compare AAPL and NVDA risk before a $5,000 paper order.
                      </span>
                    </div>
                    <div className="ui-msg ui-msg--bot" data-chat-a>
                      <span className="ui-agent ui-msg__av" aria-hidden="true" />
                      <span className="ui-msg__col">
                        <span className="ui-chat__typing" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="ui-chat__answer">
                          AAPL holds tighter intraday range near $352.55. NVDA carries higher beta ahead of{" "}
                          <b>data center earnings</b>.
                        </span>
                        <span className="ui-chat__srcs">
                          <span className="ui-chat__src">Finnhub Quote</span>
                          <span className="ui-chat__src">Company News</span>
                        </span>
                      </span>
                    </div>
                    <div className="ui-msg ui-msg--me">
                      <span className="ui-msg__text">Check my portfolio concentration in tech first.</span>
                    </div>
                  </div>
                  <div className="ui-chat__input">
                    <span className="ui-chat__ph">Ask about a stock or portfolio risk</span>
                    <span className="ui-chat__send" aria-hidden="true">
                      <svg viewBox="0 0 16 16" width="14" height="14">
                        <path
                          d="M8 13V3.5M3.8 7.5 8 3.3l4.2 4.2"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FEATURES 2x2 (ground-surface, .g2, .g2m, still painterly-landscape panels) */}
        <section className="section ground-surface g2 g2m" id="features" aria-labelledby="features-h">
          <div className="wrap">
            <div className="group">
              <div className="section-head">
                <h2 id="features-h">
                  Four trading tools. <span className="muted">Quotes, orders, and AI briefs.</span>
                </h2>
              </div>
              <div className="grid">
                <article className="card card--row card--open span-6">
                  <h3>Search equities in ticker screener</h3>
                  <p>Filter Finnhub quotes by daily change or sector before opening a ticker page.</p>
                  <div
                    className="panel"
                    data-fx="painterly-landscape"
                    data-fx-seed="21"
                    data-fx-params='{"drift":0,"blur":1,"brush":0.35,"slope":0,"hillY":0.3,"horizon":0.62}'
                    data-fx-palette='{"bg":"#a3b0b6","accent":"#c49a6c"}'
                  >
                    <div className="stage stage--fade-b">
                      <div
                        className="at-rise fit"
                        style={{ "--fit-max": "400px", "--ax": "max(24px, 50% - 200px)", "--ay": "44px", "--ay-sm": "16px" }}
                        data-ui-loop
                      >
                        <div className="ui ui-panel ui-search" data-ui="search">
                          <div className="ui-search__field">
                            <svg className="ui-icon" viewBox="0 0 16 16" aria-hidden="true">
                              <circle cx="7" cy="7" r="4.5" />
                              <path d="m10.5 10.5 3 3" />
                            </svg>
                            <span className="ui-search__q">
                              <span data-search-q>nvidia</span>
                              <i className="ui-search__caret" />
                            </span>
                            <kbd className="ui-search__kbd">/</kbd>
                          </div>
                          <div className="ui-search__group">Common Stock</div>
                          <ul className="ui-search__list" data-search-list>
                            <li className="ui-search__row is-sel">
                              <span className="ui-search__t">
                                <b>NVIDIA</b> Corp · NVDA
                              </span>
                              <span className="ui-search__m">$184.20</span>
                            </li>
                            <li className="ui-search__row">
                              <span className="ui-search__t">Apple Inc · AAPL</span>
                              <span className="ui-search__m">$352.55</span>
                            </li>
                            <li className="ui-search__row">
                              <span className="ui-search__t">Microsoft Corp · MSFT</span>
                              <span className="ui-search__m">$446.80</span>
                            </li>
                          </ul>
                          <div className="ui-search__foot">
                            <span>Arrows to move</span>
                            <span>Enter to open</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>

                <article className="card card--row card--open span-6">
                  <h3>Track portfolio return and win rate</h3>
                  <p>Calculate net worth, cash balance, realized return, and win rate after each fill.</p>
                  <div
                    className="panel"
                    data-fx="painterly-landscape"
                    data-fx-seed="22"
                    data-fx-params='{"drift":0}'
                  >
                    <div className="stage stage--fade-b">
                      <div
                        className="at-rise fit to-edge"
                        style={{ "--fit-max": "400px", "--ax": "max(24px, 50% - 200px)", "--ay": "44px", "--ay-sm": "16px" }}
                      >
                        <div
                          className="ui ui-panel ui-stat"
                          data-ui="stat"
                          data-from="61"
                          data-to="68"
                          data-suffix="%"
                          data-ui-opts='{"fill":true}'
                        >
                          <div className="ui-stat__head">
                            <div className="ui-stat__top">
                              <span className="ui-stat__label">Closed trade win rate</span>
                              <span className="ui-stat__range">14 sessions</span>
                            </div>
                            <div className="ui-stat__line">
                              <span className="ui-stat__num" data-stat-num>
                                68%
                              </span>
                              <span className="ui-chip ui-chip--plain ui-stat__delta">7 pts</span>
                              <span className="ui-stat__sub">vs. prior period</span>
                            </div>
                          </div>
                          <div className="ui-stat__chart">
                            <svg className="ui-stat__svg" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
                              <path className="ui-stat__grid" d="M0 30.5H400M0 60.5H400M0 90.5H400" />
                              <path className="ui-stat__cover" fillRule="evenodd" d="" />
                              <g className="ui-stat__bars">
                                <rect rx="3" x="0.00" y="49.04" width="21.14" height="70.96" />
                                <rect rx="3" x="29.14" y="40.86" width="21.14" height="79.14" />
                                <rect rx="3" x="58.29" y="44.95" width="21.14" height="75.05" />
                                <rect rx="3" x="87.43" y="36.76" width="21.14" height="83.24" />
                                <rect rx="3" x="116.57" y="42.22" width="21.14" height="77.78" />
                                <rect rx="3" x="145.71" y="34.04" width="21.14" height="85.96" />
                                <rect rx="3" x="174.86" y="38.13" width="21.14" height="81.87" />
                                <rect rx="3" x="204.00" y="29.94" width="21.14" height="90.06" />
                                <rect rx="3" x="233.14" y="35.40" width="21.14" height="84.60" />
                                <rect rx="3" x="262.29" y="25.85" width="21.14" height="94.15" />
                                <rect rx="3" x="291.43" y="31.31" width="21.14" height="88.69" />
                                <rect rx="3" x="320.57" y="23.12" width="21.14" height="96.88" />
                                <rect rx="3" x="349.71" y="27.21" width="21.14" height="92.79" />
                                <rect rx="3" x="378.86" y="16.30" width="21.14" height="103.70" />
                              </g>
                            </svg>
                            <div className="ui-stat__axis" aria-hidden="true">
                              <span>Day 1</span>
                              <span>Day 7</span>
                              <span>Today</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </div>

            <div className="grid">
              <article className="card card--row card--open span-6">
                <h3>Place paper orders in trade ticket</h3>
                <p>Execute market paper orders from $100,000 cash and record average cost basis.</p>
                <div
                  className="panel"
                  data-fx="painterly-landscape"
                  data-fx-seed="23"
                  data-fx-params='{"drift":0}'
                >
                  <div className="stage stage--fade-b">
                    <div
                      className="at-rise fit"
                      style={{
                        "--fit-max": "400px",
                        "--ax": "max(24px, 50% - 200px)",
                        "--ay": "calc(100% - 210px)",
                        "--ay-sm": "16px",
                      }}
                    >
                      <div className="ui ui-notify" data-ui="notify">
                        <ul className="ui-notify__list" data-notify-list>
                          <li className="ui-note">
                            <span className="ui-avatar ui-note__av" data-tone="1">AA</span>
                            <span className="ui-note__text">
                              <span className="ui-note__title">
                                Bought 10 AAPL<time>now</time>
                              </span>
                              <span className="ui-note__body">Filled at $352.55 · $3,525 total</span>
                            </span>
                            <span className="ui-btn ui-btn--sm ui-note__btn">View</span>
                          </li>
                          <li className="ui-note">
                            <span className="ui-avatar ui-note__av" data-tone="3">NV</span>
                            <span className="ui-note__text">
                              <span className="ui-note__title">
                                Sold 4 NVDA<time>8m</time>
                              </span>
                              <span className="ui-note__body">Realized gain +$142.80</span>
                            </span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="card card--row card--open span-6">
                <h3>Score Market News headlines</h3>
                <p>Switch between general, forex, crypto, and merger feeds with sentiment summaries.</p>
                <div
                  className="panel"
                  data-fx="painterly-landscape"
                  data-fx-seed="24"
                  data-fx-params='{"drift":0}'
                >
                  <div className="stage stage--fade-b">
                    <div
                      className="at-right to-edge"
                      style={{ "--ax": "32px", "--ay": "44px", "--ay-sm": "16px" }}
                    >
                      <div className="ui ui-panel ui-toggles" data-ui="toggles">
                        <div className="ui-head">
                          <div className="ui-title">Desk alerts</div>
                          <span className="ui-spacer" />
                          <div className="ui-meta" data-tg-count>
                            3 of 4 on
                          </div>
                        </div>
                        <ul className="ui-toggles__list">
                          <li className="ui-tg">
                            <span className="ui-tg__text">
                              <span className="ui-tg__label">Live Finnhub quotes</span>
                              <span className="ui-tg__sub">60 second server cache</span>
                            </span>
                            <button
                              className="ui-switch is-on"
                              type="button"
                              role="switch"
                              aria-checked="true"
                              aria-label="Live Finnhub quotes"
                            >
                              <i />
                            </button>
                          </li>
                          <li className="ui-tg">
                            <span className="ui-tg__text">
                              <span className="ui-tg__label">Headline sentiment</span>
                              <span className="ui-tg__sub">Scores top 15 market stories</span>
                            </span>
                            <button
                              className="ui-switch is-on"
                              type="button"
                              role="switch"
                              aria-checked="true"
                              aria-label="Headline sentiment"
                            >
                              <i />
                            </button>
                          </li>
                          <li className="ui-tg">
                            <span className="ui-tg__text">
                              <span className="ui-tg__label">Crypto news feed</span>
                              <span className="ui-tg__sub">Filter market news tab</span>
                            </span>
                            <button
                              className="ui-switch"
                              type="button"
                              role="switch"
                              aria-checked="false"
                              aria-label="Crypto news feed"
                            >
                              <i />
                            </button>
                          </li>
                          <li className="ui-tg">
                            <span className="ui-tg__text">
                              <span className="ui-tg__label">Portfolio risk check</span>
                              <span className="ui-tg__sub">Review holdings weights</span>
                            </span>
                            <button
                              className="ui-switch is-on"
                              type="button"
                              role="switch"
                              aria-checked="true"
                              aria-label="Portfolio risk check"
                            >
                              <i />
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 4. AI ADVISOR SPLIT ([data-visual] effect: gradient-mesh) */}
        <section className="section" id="advisor" aria-labelledby="advisor-h">
          <div className="wrap grid grid--top fill">
            <div className="span-5 split-col">
              <div className="section-head">
                <h2 id="advisor-h">Read technical levels before placing an order</h2>
              </div>
              <p className="t-lead">
                Compare Finnhub price ranges and recent headlines beside a Gemini support and risk brief.
              </p>
              <ul className="rows rows--spec">
                <li>
                  <span className="rows__name">Price quotes</span>
                  <span className="rows__value">Finnhub US</span>
                </li>
                <li>
                  <span className="rows__name">AI briefs</span>
                  <span className="rows__value">Gemini 2.5</span>
                </li>
                <li>
                  <span className="rows__name">Trade ledger</span>
                  <span className="rows__value">MongoDB Atlas</span>
                </li>
              </ul>
              <div className="split-col__end">
                <Link className="link" to="/ai-advisor">
                  Explore AI Advisor
                </Link>
              </div>
            </div>

            <div
              className="frame frame--split frame--fill span-6 start-7"
              data-visual=""
              data-fx="gradient-mesh"
              data-fx-seed="31"
              role="img"
              aria-label="Gemini stock analysis output for AAPL showing support, resistance, and risk rating"
            >
              <div className="stage stage--fade-b">
                <div
                  className="at-rise fit"
                  style={{ "--fit-max": "480px", "--ax": "max(24px, 50% - 240px)", "--ay": "36px", "--ay-sm": "16px" }}
                >
                  <div className="ui ui-panel ui-chat" data-ui="chat">
                    <div className="ui-head">
                      <span className="ui-agent" aria-hidden="true" />
                      <div className="ui-title">Stock Analysis · AAPL</div>
                      <span className="ui-chat__online">Buy</span>
                      <span className="ui-spacer" />
                    </div>
                    <div className="ui-chat__body">
                      <div className="ui-chat__day">Technical &amp; Sentiment Brief</div>
                      <div className="ui-msg ui-msg--me" data-chat-q>
                        <span className="ui-msg__text">Analyze AAPL at $352.55 with recent headlines.</span>
                      </div>
                      <div className="ui-msg ui-msg--bot" data-chat-a>
                        <span className="ui-agent ui-msg__av" aria-hidden="true" />
                        <span className="ui-msg__col">
                          <span className="ui-chat__answer">
                            Support holds near $348.00 with resistance around $356.50. Risk level is <b>Medium</b> with
                            78% confidence.
                          </span>
                          <span className="ui-chat__srcs">
                            <span className="ui-chat__src">Support $348</span>
                            <span className="ui-chat__src">Resistance $356.50</span>
                          </span>
                        </span>
                      </div>
                    </div>
                    <div className="ui-chat__input">
                      <span className="ui-chat__ph">Run another ticker symbol</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. WORKFLOW + DEALT MOMENT (line-carries-colour, ground-surface, from: base, full-width diagram) */}
        <section
          className="section ground-surface"
          id="workflow"
          data-moment="line-carries-colour"
          data-moment-opts='{"from":"base"}'
          aria-labelledby="workflow-h"
        >
          <div className="wrap">
            <div className="grid grid--top">
              <h2 className="span-5" id="workflow-h">
                From Finnhub quotes to your portfolio ledger
              </h2>
              <div className="span-6 start-7 stack-4">
                <p className="t-lead">
                  Finnhub prices and headlines route through the Node API to Gemini briefs, MongoDB position records,
                  and the leaderboard.
                </p>
                <a className="link" href="#faq">
                  Read simulator questions
                </a>
              </div>
            </div>

            <div className="frame fill" style={{ marginTop: "var(--s-6)" }}>
              <div className="dg" data-icon-base="/assets/icons" data-diagram={WORKFLOW_DIAGRAM} />
            </div>
          </div>
        </section>

        {/* 6. FAQ (3 concise questions left, simulator safeguards panel right) */}
        <section className="section" id="faq" aria-labelledby="faq-h">
          <div className="wrap grid grid--top fill">
            <div className="span-5 split-col">
              <div className="section-head">
                <h2 id="faq-h">Questions</h2>
                <p className="t-lead muted">How virtual cash, feeds, and resets work.</p>
              </div>
              <div className="faq">
                <div className="faq__item">
                  <h3>Starting $100,000 cash in each paper portfolio</h3>
                  <p>New accounts open with $100,000 virtual cash to practice US stock orders.</p>
                </div>
                <div className="faq__item">
                  <h3>Paper execution versus real brokerage orders</h3>
                  <p>Zero real capital is risked; every fill updates your simulator ledger only.</p>
                </div>
                <div className="faq__item">
                  <h3>Portfolio resets and Finnhub data feeds</h3>
                  <p>Reset cash to $100,000 in Profile anytime; quotes and news load from Finnhub.</p>
                </div>
              </div>
              <div className="split-col__end">
                <Link className="link" to={primaryTo}>
                  {user ? "Open app" : "Create simulator account"}
                </Link>
              </div>
            </div>

            <div
              className="frame frame--split frame--fill span-6 start-7"
              data-fx="painterly-landscape"
              data-fx-seed="25"
              data-fx-params='{"drift":0}'
              role="img"
              aria-label="Simulator safeguards showing $100,000 virtual cash protection and anytime portfolio resets"
            >
              <div className="stage stage--fade-b">
                <div className="at-rise fit" style={{ "--fit-max": "420px", "--ax": "max(24px, 50% - 210px)", "--ay": "28px", "--ay-sm": "16px" }}>
                  <div className="ui ui-notify" data-ui="notify">
                    <ul className="ui-notify__list">
                      <li className="ui-note">
                        <span className="ui-note__ico">
                          <img src="/assets/icons/ui-shield-check.svg" alt="" width="14" height="14" loading="lazy" />
                        </span>
                        <span className="ui-note__text">
                          <span className="ui-note__title">Zero brokerage exposure</span>
                          <span className="ui-note__body">Orders settle against $100,000 virtual cash</span>
                        </span>
                      </li>
                      <li className="ui-note">
                        <span className="ui-note__ico">
                          <img src="/assets/icons/ui-activity.svg" alt="" width="14" height="14" loading="lazy" />
                        </span>
                        <span className="ui-note__text">
                          <span className="ui-note__title">Reset portfolio anytime</span>
                          <span className="ui-note__body">Restore $100,000 cash while keeping XP</span>
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 7. CLOSE + FOOTER (dealt: close-word, footer-dark) */}
      <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--word">
            <div className="section-head--split">
              <div>
                <h2 id="close-h">Start paper trading with $100,000</h2>
                <p className="t-lead">Free simulator account. No brokerage link needed.</p>
              </div>
              <Link className="btn btn--primary" to={primaryTo}>
                {primaryLabel}
                <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                  <path className="m-arrow__stem" d="M1 6h8" />
                  <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
                </svg>
              </Link>
            </div>
            <p className="close__word" aria-hidden="true">
              StockVerse
            </p>
          </div>

          <div className="closing__links">
            <div className="grid">
              <div className="span-6 stack-4">
                <a className="nav__logo" href="#top">
                  <span className="mark" data-mark="stack" aria-hidden="true" />
                  StockVerse
                </a>
                <p className="footer__lede">Paper stock trading simulator for US equities.</p>
              </div>
              <div className="span-3 footer__col">
                <h3>Platform</h3>
                <ul>
                  <li>
                    <a href="#workspace">Live quotes</a>
                  </li>
                  <li>
                    <a href="#features">Trading tools</a>
                  </li>
                  <li>
                    <a href="#advisor">AI briefs</a>
                  </li>
                </ul>
              </div>
              <div className="span-3 footer__col">
                <h3>Simulator</h3>
                <ul>
                  <li>
                    <a href="#workflow">Data pipeline</a>
                  </li>
                  <li>
                    <a href="#faq">Questions</a>
                  </li>
                  <li>
                    <Link to="/sign-up">Sign up</Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="footer__legal">
              <span>&copy; 2026 StockVerse · Educational paper trading only.</span>
              <div className="socials" />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Landing;
