import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import StockCard from "../components/StockCard";
import NewsCard from "../components/NewsCard";
import {
  FiTrendingUp,
  FiDollarSign,
  FiActivity,
  FiAward,
  FiSearch,
  FiArrowRight,
  FiPieChart,
  FiTarget,
  FiCpu,
} from "react-icons/fi";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [news, setNews] = useState([]);
  const [portfolio, setPortfolio] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [trendingRes, newsRes, portfolioRes] = await Promise.allSettled([
        api.get("/stocks/trending"),
        api.get("/news/market"),
        api.get("/portfolio"),
      ]);

      if (trendingRes.status === "fulfilled") setTrending(trendingRes.value.data);
      if (newsRes.status === "fulfilled") setNews(newsRes.value.data.slice(0, 6));
      if (portfolioRes.status === "fulfilled") setPortfolio(portfolioRes.value.data);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.length < 1) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const { data } = await api.get(`/stocks/search?q=${query}`);
      setSearchResults(data);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const overallReturn = portfolio?.overallReturn || 0;
  const stats = [
    {
      label: "Net Worth",
      value: `$${(portfolio?.netWorth || user?.balance || 100000).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: FiDollarSign,
      color: "text-[#0b0c0e]",
      bgColor: "bg-[#eef0f3] border border-[#0b0c0e]/10",
    },
    {
      label: "Total P&L",
      value: `${overallReturn >= 0 ? "+" : "-"}$${Math.abs(overallReturn).toFixed(2)}`,
      icon: FiTrendingUp,
      color: overallReturn >= 0 ? "text-[#0f8a54]" : "text-[#c92a2a]",
      bgColor: overallReturn >= 0 ? "bg-[#0f8a54]/10" : "bg-[#c92a2a]/10",
    },
    {
      label: "Total Trades",
      value: portfolio?.totalTrades || user?.totalTrades || 0,
      icon: FiActivity,
      color: "text-[#1f2de6]",
      bgColor: "bg-[#1f2de6]/10",
    },
    {
      label: "Win Rate",
      value: `${portfolio?.winRate || 0}%`,
      icon: FiTarget,
      color: "text-[#8f5c00]",
      bgColor: "bg-[#b4760c]/12",
    },
  ];

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0b0c0e]/15 border-t-[#1f2de6]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-medium text-[#0b0c0e] mb-1">
            Welcome back, {user?.name?.split(" ")[0] || "Trader"}
          </h1>
          <p className="text-sm text-[#5d6470] font-mono tabular-nums">
            Level {user?.level || 1} · {user?.xp || 0} XP
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d6470]" size={16} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search stocks (e.g., AAPL, Tesla)"
            className="input-field pl-10 pr-4"
          />
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 glass-card max-h-64 overflow-y-auto z-40 divide-y divide-[#0b0c0e]/8">
              {searchResults.map((result) => (
                <button
                  key={result.symbol}
                  onClick={() => {
                    navigate(`/stock/${result.symbol}`);
                    setSearchResults([]);
                    setSearchQuery("");
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-[#eef0f3] transition flex justify-between items-center"
                >
                  <div className="min-w-0">
                    <span className="font-display font-medium text-[#0b0c0e]">{result.symbol}</span>
                    <p className="text-xs text-[#5d6470] truncate max-w-[200px]">{result.name}</p>
                  </div>
                  <FiArrowRight className="text-[#5d6470]" size={14} />
                </button>
              ))}
            </div>
          )}
          {searching && (
            <div className="absolute top-full left-0 right-0 mt-1.5 glass-card p-4 text-center text-sm text-[#5d6470] z-40">
              Searching...
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#5d6470] uppercase tracking-wider">{stat.label}</span>
              <div className={`p-2 rounded ${stat.bgColor}`}>
                <stat.icon className={stat.color} size={16} />
              </div>
            </div>
            <p className={`text-xl font-mono font-medium tabular-nums ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* XP Progress Bar */}
      <div className="glass-card p-5 mb-8">
        <div className="flex justify-between items-center mb-2.5">
          <div className="flex items-center gap-2.5">
            <FiAward className="text-[#8f5c00]" size={18} />
            <span className="font-display font-medium text-[#0b0c0e]">Level {user?.level || 1}</span>
          </div>
          <span className="text-xs font-mono text-[#5d6470] tabular-nums">
            {user?.xp || 0} / {((user?.level || 1) * 200)} XP
          </span>
        </div>
        <div className="h-2.5 bg-[#e2e5ea] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1f2de6] rounded-full transition-all duration-700"
            style={{
              width: `${Math.min(
                ((user?.xp || 0) % 200) / 200 * 100,
                100
              )}%`,
            }}
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Link
          to="/portfolio"
          className="glass-card p-4 hover:border-[#1f2de6]/40 hover:-translate-y-0.5 transition-all text-center group"
        >
          <FiPieChart className="mx-auto mb-2 text-[#1f2de6] group-hover:scale-105 transition-transform" size={20} />
          <span className="text-sm font-medium text-[#0b0c0e]">My Portfolio</span>
        </Link>
        <Link
          to="/ai-advisor"
          className="glass-card p-4 hover:border-[#1f2de6]/40 hover:-translate-y-0.5 transition-all text-center group"
        >
          <FiCpu className="mx-auto mb-2 text-[#1f2de6] group-hover:scale-105 transition-transform" size={20} />
          <span className="text-sm font-medium text-[#0b0c0e]">AI Advisor</span>
        </Link>
        <Link
          to="/leaderboard"
          className="glass-card p-4 hover:border-[#1f2de6]/40 hover:-translate-y-0.5 transition-all text-center group"
        >
          <FiAward className="mx-auto mb-2 text-[#8f5c00] group-hover:scale-105 transition-transform" size={20} />
          <span className="text-sm font-medium text-[#0b0c0e]">Leaderboard</span>
        </Link>
        <Link
          to="/screener"
          className="glass-card p-4 hover:border-[#1f2de6]/40 hover:-translate-y-0.5 transition-all text-center group"
        >
          <FiSearch className="mx-auto mb-2 text-[#0b0c0e] group-hover:scale-105 transition-transform" size={20} />
          <span className="text-sm font-medium text-[#0b0c0e]">Stock Screener</span>
        </Link>
      </div>

      {/* Holdings Summary */}
      {portfolio?.holdings?.length > 0 && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="section-title mb-0">Your Holdings</h2>
            <Link to="/portfolio" className="text-[#1f2de6] text-sm font-medium hover:underline flex items-center gap-1">
              View All <FiArrowRight size={14} />
            </Link>
          </div>
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-[#5d6470] bg-[#eef0f3]/70 border-b border-[#0b0c0e]/10">
                    <th className="text-left py-3 px-4 font-medium">Symbol</th>
                    <th className="text-right py-3 px-4 font-medium">Qty</th>
                    <th className="text-right py-3 px-4 font-medium">Avg Price</th>
                    <th className="text-right py-3 px-4 font-medium">Current</th>
                    <th className="text-right py-3 px-4 font-medium">P&amp;L</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.holdings.slice(0, 5).map((h) => (
                    <tr
                      key={h.symbol}
                      className="border-b border-[#0b0c0e]/8 last:border-0 hover:bg-[#eef0f3]/60 cursor-pointer transition"
                      onClick={() => navigate(`/stock/${h.symbol}`)}
                    >
                      <td className="py-3 px-4 font-display font-medium text-[#0b0c0e]">{h.symbol}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#0b0c0e]">{h.quantity}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#5d6470]">${h.avgPrice?.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#0b0c0e]">${h.currentPrice?.toFixed(2)}</td>
                      <td className={`py-3 px-4 text-right font-mono font-medium tabular-nums ${h.pnl >= 0 ? "text-[#0f8a54]" : "text-[#c92a2a]"}`}>
                        {h.pnl >= 0 ? "+" : "-"}${Math.abs(h.pnl || 0).toFixed(2)}
                        <span className="text-xs ml-1 opacity-85">({h.pnlPercent?.toFixed(1)}%)</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Trending Stocks */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="section-title mb-0">Trending Stocks</h2>
          <Link to="/screener" className="text-[#1f2de6] text-sm font-medium hover:underline flex items-center gap-1">
            View All <FiArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {trending.slice(0, 12).map((stock) => (
            <StockCard key={stock.symbol} stock={stock} />
          ))}
        </div>
        {trending.length === 0 && (
          <div className="glass-card p-8 text-center text-sm text-[#5d6470]">
            Loading trending stocks...
          </div>
        )}
      </div>

      {/* Market News */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="section-title mb-0">Market News</h2>
          <Link to="/news" className="text-[#1f2de6] text-sm font-medium hover:underline flex items-center gap-1">
            View All <FiArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {news.map((article, i) => (
            <NewsCard key={i} article={article} />
          ))}
        </div>
        {news.length === 0 && (
          <div className="glass-card p-8 text-center text-sm text-[#5d6470]">
            Loading market news...
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;