import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import PortfolioPieChart from "../components/PortfolioPieChart";
import AchievementBadge from "../components/AchievementBadge";
import TradeModal from "../components/TradeModal";
import toast from "react-hot-toast";
import {
  FiDollarSign,
  FiTrendingUp,
  FiTrendingDown,
  FiActivity,
  FiTarget,
  FiCpu,
  FiRefreshCw,
  FiBriefcase,
  FiAward,
} from "react-icons/fi";

const Portfolio = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [portfolio, setPortfolio] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [aiInsights, setAiInsights] = useState(null);
  const [tradeModal, setTradeModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("holdings");

  useEffect(() => {
    fetchPortfolio();
    fetchTransactions();
  }, []);

  const fetchPortfolio = async () => {
    try {
      const { data } = await api.get("/portfolio");
      setPortfolio(data);
    } catch (err) {
      toast.error("Failed to load portfolio");
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const { data } = await api.get("/trading/history?limit=50");
      setTransactions(data.transactions);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAIInsights = async () => {
    setInsightsLoading(true);
    try {
      const { data } = await api.get("/ai/portfolio-insights");
      setAiInsights(data);
    } catch {
      toast.error("AI insights failed");
    } finally {
      setInsightsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0b0c0e]/15 border-t-[#1f2de6]"></div>
        </div>
      </div>
    );
  }

  const overallReturn = portfolio?.overallReturn || 0;
  const stats = [
    {
      label: "Cash Balance",
      value: `$${portfolio?.balance?.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      icon: FiDollarSign,
      color: "text-[#0b0c0e]",
    },
    {
      label: "Net Worth",
      value: `$${portfolio?.netWorth?.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      icon: FiDollarSign,
      color: "text-[#1f2de6]",
    },
    {
      label: "Total Return",
      value: `${overallReturn >= 0 ? "+" : "-"}$${Math.abs(overallReturn).toFixed(2)} (${portfolio?.overallReturnPercent?.toFixed(2)}%)`,
      icon: overallReturn >= 0 ? FiTrendingUp : FiTrendingDown,
      color: overallReturn >= 0 ? "text-[#0f8a54]" : "text-[#c92a2a]",
    },
    {
      label: "Win Rate",
      value: `${portfolio?.winRate}%`,
      icon: FiTarget,
      color: "text-[#8f5c00]",
    },
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-medium text-[#0b0c0e]">Portfolio</h1>
          <p className="text-sm text-[#5d6470] font-mono tabular-nums mt-1">
            {portfolio?.holdings?.length || 0} holdings · {portfolio?.totalTrades || 0} trades
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchPortfolio} className="btn-secondary flex items-center gap-2">
            <FiRefreshCw size={15} />
            Refresh
          </button>
          <button
            onClick={fetchAIInsights}
            disabled={insightsLoading}
            className="btn-primary flex items-center gap-2"
          >
            <FiCpu size={15} />
            {insightsLoading ? "Analyzing..." : "AI Insights"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card">
            <div className="flex items-center gap-2 mb-2">
              <stat.icon className={stat.color} size={16} />
              <span className="text-xs font-medium uppercase tracking-wider text-[#5d6470]">{stat.label}</span>
            </div>
            <p className={`text-lg font-mono font-medium tabular-nums ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* AI Insights */}
      {aiInsights && (
        <div className="glass-card p-6 mb-8 animate-fade-in">
          <h2 className="text-lg font-medium text-[#0b0c0e] mb-4 flex items-center gap-2">
            <FiCpu className="text-[#1f2de6]" /> AI Portfolio Insights
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 rounded p-4 text-center">
              <p className="text-xs text-[#5d6470] mb-1">Health Score</p>
              <p className="text-3xl font-mono font-medium text-[#1f2de6] tabular-nums">
                {aiInsights.healthScore}/100
              </p>
            </div>
            <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 rounded p-4 text-center">
              <p className="text-xs text-[#5d6470] mb-1">Diversification</p>
              <p className="text-base font-medium text-[#0b0c0e]">{aiInsights.diversification}</p>
            </div>
            <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 rounded p-4 text-center">
              <p className="text-xs text-[#5d6470] mb-1">Risk Profile</p>
              <p className="text-base font-medium text-[#0b0c0e]">{aiInsights.riskProfile}</p>
            </div>
            <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 rounded p-4 text-center">
              <p className="text-xs text-[#5d6470] mb-1">Sector Warning</p>
              <p className="text-sm text-[#0b0c0e]">{aiInsights.sectorWarning || "None"}</p>
            </div>
          </div>
          {aiInsights.recommendation && (
            <div className="bg-[#1f2de6]/8 border border-[#1f2de6]/20 rounded p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-[#1f2de6]">AI Recommendation</p>
              <p className="text-sm text-[#0b0c0e] mt-1 leading-relaxed">{aiInsights.recommendation}</p>
            </div>
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["holdings", "chart", "transactions", "achievements"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors capitalize ${
              activeTab === tab
                ? "bg-[#1f2de6] text-white"
                : "bg-[#e2e5ea] text-[#5d6470] hover:text-[#0b0c0e]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Holdings Tab */}
      {activeTab === "holdings" && (
        <>
          {portfolio?.holdings?.length > 0 ? (
            <div className="glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-xs text-[#5d6470] bg-[#eef0f3]/70 border-b border-[#0b0c0e]/10">
                      <th className="text-left py-3.5 px-4 font-medium">Stock</th>
                      <th className="text-right py-3.5 px-4 font-medium">Qty</th>
                      <th className="text-right py-3.5 px-4 font-medium">Avg Cost</th>
                      <th className="text-right py-3.5 px-4 font-medium">Current</th>
                      <th className="text-right py-3.5 px-4 font-medium">Value</th>
                      <th className="text-right py-3.5 px-4 font-medium">P&amp;L</th>
                      <th className="text-right py-3.5 px-4 font-medium">Day</th>
                      <th className="text-center py-3.5 px-4 font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.holdings.map((h) => (
                      <tr
                        key={h.symbol}
                        className="border-b border-[#0b0c0e]/8 last:border-0 hover:bg-[#eef0f3]/60 transition"
                      >
                        <td
                          className="py-3.5 px-4 font-display font-medium text-[#0b0c0e] cursor-pointer hover:text-[#1f2de6]"
                          onClick={() => navigate(`/stock/${h.symbol}`)}
                        >
                          {h.symbol}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">{h.quantity}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#5d6470]">
                          ${h.avgPrice?.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                          ${h.currentPrice?.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-medium tabular-nums">
                          ${h.currentValue?.toFixed(2)}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono font-medium tabular-nums ${
                            h.pnl >= 0 ? "text-[#0f8a54]" : "text-[#c92a2a]"
                          }`}
                        >
                          {h.pnl >= 0 ? "+" : "-"}${Math.abs(h.pnl || 0).toFixed(2)}
                          <span className="text-xs ml-1 opacity-85">
                            ({h.pnlPercent?.toFixed(1)}%)
                          </span>
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono text-sm tabular-nums ${
                            h.dayChange >= 0
                              ? "text-[#0f8a54]"
                              : "text-[#c92a2a]"
                          }`}
                        >
                          {h.dayChangePercent?.toFixed(2)}%
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() =>
                              setTradeModal({
                                symbol: h.symbol,
                                price: h.currentPrice,
                              })
                            }
                            className="text-xs btn-secondary min-h-0 py-1.5 px-3"
                          >
                            Trade
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <div className="w-12 h-12 rounded bg-[#eef0f3] border border-[#0b0c0e]/10 flex items-center justify-center mx-auto mb-4 text-[#5d6470]">
                <FiBriefcase size={22} />
              </div>
              <h3 className="text-xl font-medium text-[#0b0c0e] mb-2">No Holdings Yet</h3>
              <p className="text-sm text-[#5d6470] mb-5">
                Start trading to build your portfolio.
              </p>
              <button
                onClick={() => navigate("/screener")}
                className="btn-primary"
              >
                Browse Stocks
              </button>
            </div>
          )}
        </>
      )}

      {/* Chart Tab */}
      {activeTab === "chart" && (
        <div className="glass-card p-6">
          <h2 className="text-lg font-medium text-[#0b0c0e] mb-4">Portfolio Allocation</h2>
          <PortfolioPieChart holdings={portfolio?.holdings || []} />
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === "transactions" && (
        <div className="glass-card overflow-hidden">
          {transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-[#5d6470] bg-[#eef0f3]/70 border-b border-[#0b0c0e]/10">
                    <th className="text-left py-3 px-4 font-medium">Date</th>
                    <th className="text-left py-3 px-4 font-medium">Type</th>
                    <th className="text-left py-3 px-4 font-medium">Symbol</th>
                    <th className="text-right py-3 px-4 font-medium">Qty</th>
                    <th className="text-right py-3 px-4 font-medium">Price</th>
                    <th className="text-right py-3 px-4 font-medium">Total</th>
                    <th className="text-right py-3 px-4 font-medium">P&amp;L</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr
                      key={t._id}
                      className="border-b border-[#0b0c0e]/8 last:border-0 hover:bg-[#eef0f3]/60 transition text-sm"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-[#5d6470] tabular-nums">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={
                            t.type === "BUY" ? "badge-green" : "badge-red"
                          }
                        >
                          {t.type}
                        </span>
                      </td>
                      <td
                        className="py-3 px-4 font-display font-medium text-[#0b0c0e] cursor-pointer hover:text-[#1f2de6]"
                        onClick={() => navigate(`/stock/${t.symbol}`)}
                      >
                        {t.symbol}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{t.quantity}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#5d6470]">
                        ${t.price?.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-medium tabular-nums">
                        ${t.total?.toFixed(2)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono font-medium tabular-nums ${
                          t.type === "SELL"
                            ? t.pnl >= 0
                              ? "text-[#0f8a54]"
                              : "text-[#c92a2a]"
                            : "text-[#5d6470]"
                        }`}
                      >
                        {t.type === "SELL"
                          ? `${t.pnl >= 0 ? "+" : "-"}$${Math.abs(t.pnl || 0).toFixed(2)}`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-sm text-[#5d6470]">
              No transactions yet
            </div>
          )}
        </div>
      )}

      {/* Achievements Tab */}
      {activeTab === "achievements" && (
        <div className="glass-card p-6">
          <h2 className="text-lg font-medium text-[#0b0c0e] mb-6">
            Achievements ({user?.achievements?.length || 0})
          </h2>
          {user?.achievements?.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-6">
              {user.achievements.map((a) => (
                <AchievementBadge key={a.id} achievement={a} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-[#5d6470]">
              <FiAward className="mx-auto mb-3 text-[#8f5c00]" size={26} />
              <p className="text-sm">Make your first trade to earn achievements.</p>
            </div>
          )}
        </div>
      )}

      {/* Trade Modal */}
      {tradeModal && (
        <TradeModal
          stock={tradeModal}
          onClose={() => setTradeModal(null)}
          onTradeComplete={() => {
            fetchPortfolio();
            fetchTransactions();
          }}
        />
      )}
    </div>
  );
};

export default Portfolio;