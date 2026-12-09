import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import TradeModal from "../components/TradeModal";
import toast from "react-hot-toast";
import {
  FiTrash2,
  FiTrendingUp,
  FiTrendingDown,
  FiPlus,
  FiSearch,
  FiBookmark,
} from "react-icons/fi";

const Watchlist = () => {
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tradeModal, setTradeModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const { data } = await api.get("/watchlist");
      setWatchlist(data);
    } catch {
      toast.error("Failed to load watchlist");
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchlist = async (symbol) => {
    try {
      await api.delete(`/watchlist/${symbol}`);
      setWatchlist((prev) => prev.filter((w) => w.symbol !== symbol));
      toast.success("Removed from watchlist");
    } catch {
      toast.error("Failed to remove");
    }
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.length < 1) {
      setSearchResults([]);
      return;
    }
    try {
      const { data } = await api.get(`/stocks/search?q=${query}`);
      setSearchResults(data);
    } catch {
      setSearchResults([]);
    }
  };

  const addToWatchlist = async (symbol, name) => {
    try {
      await api.post("/watchlist", { symbol, name });
      toast.success(`${symbol} added to watchlist`);
      setSearchQuery("");
      setSearchResults([]);
      fetchWatchlist();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add");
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

  return (
    <div className="page-container">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-medium text-[#0b0c0e]">Watchlist</h1>
          <p className="text-sm text-[#5d6470] font-mono tabular-nums mt-1">
            {watchlist.length} stocks tracked
          </p>
        </div>

        {/* Add Stock Search */}
        <div className="relative w-full md:w-80">
          <FiSearch
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d6470]"
            size={16}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search stocks to add..."
            className="input-field pl-10"
          />
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 glass-card max-h-64 overflow-y-auto z-40 divide-y divide-[#0b0c0e]/8">
              {searchResults.map((r) => (
                <button
                  key={r.symbol}
                  onClick={() => addToWatchlist(r.symbol, r.name)}
                  className="w-full text-left px-4 py-3 hover:bg-[#eef0f3] transition flex justify-between items-center"
                >
                  <div className="min-w-0">
                    <span className="font-display font-medium text-[#0b0c0e]">{r.symbol}</span>
                    <p className="text-xs text-[#5d6470] truncate max-w-[200px]">
                      {r.name}
                    </p>
                  </div>
                  <FiPlus className="text-[#1f2de6]" size={16} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {watchlist.length > 0 ? (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-[#5d6470] bg-[#eef0f3]/70 border-b border-[#0b0c0e]/10">
                  <th className="text-left py-3.5 px-4 font-medium">Symbol</th>
                  <th className="text-right py-3.5 px-4 font-medium">Price</th>
                  <th className="text-right py-3.5 px-4 font-medium">Change</th>
                  <th className="text-right py-3.5 px-4 font-medium">High</th>
                  <th className="text-right py-3.5 px-4 font-medium">Low</th>
                  <th className="text-center py-3.5 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {watchlist.map((item) => {
                  const isPos = (item.change || 0) >= 0;
                  return (
                    <tr
                      key={item.symbol}
                      className="border-b border-[#0b0c0e]/8 last:border-0 hover:bg-[#eef0f3]/60 transition"
                    >
                      <td
                        className="py-3.5 px-4 cursor-pointer group"
                        onClick={() => navigate(`/stock/${item.symbol}`)}
                      >
                        <div>
                          <span className="font-display font-medium text-[#0b0c0e] group-hover:text-[#1f2de6] transition-colors">
                            {item.symbol}
                          </span>
                          <p className="text-xs text-[#5d6470]">
                            {item.name}
                          </p>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-medium tabular-nums">
                        ${item.price?.toFixed(2) || "—"}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono font-medium tabular-nums ${
                          isPos ? "text-[#0f8a54]" : "text-[#c92a2a]"
                        }`}
                      >
                        <div className="flex items-center justify-end gap-1">
                          {isPos ? (
                            <FiTrendingUp size={14} />
                          ) : (
                            <FiTrendingDown size={14} />
                          )}
                          {item.changePercent?.toFixed(2) || 0}%
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-sm text-[#5d6470] tabular-nums">
                        ${item.high?.toFixed(2) || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-sm text-[#5d6470] tabular-nums">
                        ${item.low?.toFixed(2) || "—"}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() =>
                              setTradeModal({
                                symbol: item.symbol,
                                price: item.price,
                              })
                            }
                            className="text-xs btn-success min-h-0 py-1.5 px-3"
                          >
                            Trade
                          </button>
                          <button
                            onClick={() => removeFromWatchlist(item.symbol)}
                            className="text-[#c92a2a] hover:bg-[#c92a2a]/10 p-2 rounded transition"
                            aria-label={`Remove ${item.symbol} from watchlist`}
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-card p-12 text-center">
          <div className="w-12 h-12 rounded bg-[#eef0f3] border border-[#0b0c0e]/10 flex items-center justify-center mx-auto mb-4 text-[#5d6470]">
            <FiBookmark size={22} />
          </div>
          <h3 className="text-xl font-medium text-[#0b0c0e] mb-2">Your Watchlist is Empty</h3>
          <p className="text-sm text-[#5d6470]">
            Search for stocks above to start tracking them.
          </p>
        </div>
      )}

      {tradeModal && (
        <TradeModal
          stock={tradeModal}
          onClose={() => setTradeModal(null)}
          onTradeComplete={fetchWatchlist}
        />
      )}
    </div>
  );
};

export default Watchlist;