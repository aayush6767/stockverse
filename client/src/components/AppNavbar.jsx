import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth, hasClerkKey } from "../context/AuthContext";
import { UserButton } from "@clerk/clerk-react";
import {
  FiHome,
  FiPieChart,
  FiEye,
  FiAward,
  FiCpu,
  FiFileText,
  FiSearch,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
} from "react-icons/fi";

const AppNavbar = () => {
  const { user, logout, isLoaded, isSignedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (!isLoaded || !isSignedIn) {
    return (
      <header className="sticky top-0 z-50 bg-[#eef0f3] border-b border-[#0b0c0e]/10 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex justify-between items-center gap-3">
          <Link to="/" className="inline-flex items-center gap-2 font-display font-medium text-lg sm:text-xl text-[#0b0c0e] tracking-tight shrink-0 whitespace-nowrap">
            <span className="mark" data-mark="stack" aria-hidden="true" />
            <span>StockVerse</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {location.pathname !== "/sign-in" && (
              <Link to="/sign-in" className="btn-secondary whitespace-nowrap px-3.5 sm:px-4 text-xs sm:text-sm">
                Sign in
              </Link>
            )}
            {location.pathname !== "/sign-up" && (
              <Link to="/sign-up" className="btn-primary whitespace-nowrap px-3.5 sm:px-4 text-xs sm:text-sm">
                Start trading
              </Link>
            )}
          </div>
        </div>
      </header>
    );
  }

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: FiHome },
    { to: "/portfolio", label: "Portfolio", icon: FiPieChart },
    { to: "/watchlist", label: "Watchlist", icon: FiEye },
    { to: "/screener", label: "Screener", icon: FiSearch },
    { to: "/ai-advisor", label: "AI Advisor", icon: FiCpu },
    { to: "/news", label: "News", icon: FiFileText },
    { to: "/leaderboard", label: "Leaderboard", icon: FiAward },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#eef0f3] border-b border-[#0b0c0e]/10 h-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex justify-between items-center gap-4">
        <Link to="/dashboard" className="inline-flex items-center gap-2 font-display font-medium text-xl text-[#0b0c0e] tracking-tight shrink-0">
          <span className="mark" data-mark="stack" aria-hidden="true" />
          <span>StockVerse</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Application">
          {links.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded text-[14px] font-medium transition-colors ${
                  active
                    ? "bg-white text-[#0b0c0e] border border-[#0b0c0e]/12 shadow-sm"
                    : "text-[#5d6470] hover:text-[#0b0c0e] hover:bg-[#e2e5ea]/70"
                }`}
              >
                <link.icon size={15} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wide text-[#5d6470] font-medium">Cash</p>
            <p className="text-sm font-mono font-medium text-[#0b0c0e] tabular-nums">
              ${(user?.balance ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="h-6 w-px bg-[#0b0c0e]/12" />
          <div className="flex items-center gap-2.5">
            <Link to="/profile" className="badge-blue hover:bg-[#1f2de6]/15 transition-colors">
              Lvl {user?.level || 1}
            </Link>
            {hasClerkKey && <UserButton afterSignOutUrl="/" />}
            <button
              onClick={handleLogout}
              className="text-[#5d6470] hover:text-[#c92a2a] transition-colors p-2 rounded hover:bg-[#e2e5ea]"
              title="Sign out"
              aria-label="Sign out"
            >
              <FiLogOut size={17} />
            </button>
          </div>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-[#0b0c0e] hover:bg-[#e2e5ea] rounded"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#eef0f3] border-b border-[#0b0c0e]/12 animate-slide-up">
          <div className="px-4 py-4 space-y-1.5">
            {links.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium ${
                    active
                      ? "bg-white text-[#0b0c0e] border border-[#0b0c0e]/12"
                      : "text-[#5d6470] hover:text-[#0b0c0e] hover:bg-[#e2e5ea]"
                  }`}
                >
                  <link.icon size={17} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium text-[#5d6470] hover:text-[#0b0c0e] hover:bg-[#e2e5ea]"
            >
              <FiUser size={17} />
              <span>Profile</span>
            </Link>
            <button
              onClick={() => {
                handleLogout();
                setMobileOpen(false);
              }}
              className="flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium text-[#c92a2a] hover:bg-[#c92a2a]/10 w-full text-left"
            >
              <FiLogOut size={17} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default AppNavbar;
