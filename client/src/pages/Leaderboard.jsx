import { useState, useEffect } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  FiAward,
  FiTrendingUp,
  FiActivity,
  FiZap,
} from "react-icons/fi";

const Leaderboard = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortType, setSortType] = useState("pnl");

  useEffect(() => {
    fetchLeaderboard();
  }, [sortType]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/leaderboard?type=${sortType}`);
      setLeaderboard(data);
    } catch {
      console.error("Leaderboard fetch error");
    } finally {
      setLoading(false);
    }
  };

  const renderRankBadge = (rank) => {
    if (rank === 1) {
      return (
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded font-mono text-xs font-medium bg-[#1f2de6] text-white">
          #1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded font-mono text-xs font-medium bg-[#0b0c0e] text-white">
          #2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded font-mono text-xs font-medium bg-[#b4760c]/15 text-[#8f5c00] border border-[#b4760c]/25">
          #3
        </span>
      );
    }
    return <span className="font-mono text-sm text-[#5d6470]">#{rank}</span>;
  };

  const sortOptions = [
    { value: "pnl", label: "Profit & Loss", icon: FiTrendingUp },
    { value: "trades", label: "Total Trades", icon: FiActivity },
    { value: "level", label: "Level / XP", icon: FiZap },
  ];

  return (
    <div className="page-container">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded bg-[#b4760c]/12 border border-[#b4760c]/25 text-[#8f5c00] mb-3">
          <FiAward size={22} />
        </div>
        <h1 className="text-3xl font-medium text-[#0b0c0e] mb-2">Leaderboard</h1>
        <p className="text-sm text-[#5d6470]">Compare paper trading performance across active traders</p>
      </div>

      {/* Sort Buttons */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {sortOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setSortType(opt.value)}
            className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors ${
              sortType === opt.value
                ? "bg-[#1f2de6] text-white"
                : "bg-[#e2e5ea] text-[#5d6470] hover:text-[#0b0c0e]"
            }`}
          >
            <opt.icon size={15} />
            {opt.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0b0c0e]/15 border-t-[#1f2de6]"></div>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {leaderboard.length >= 3 && (
            <div className="flex justify-center items-end gap-4 mb-10">
              {[leaderboard[1], leaderboard[0], leaderboard[2]].map(
                (u, idx) => {
                  const isFirst = idx === 1;
                  return (
                    <div
                      key={u.rank}
                      className={`text-center ${isFirst ? "mb-4" : ""}`}
                    >
                      <div
                        className={`glass-card p-5 ${
                          isFirst
                            ? "border-[#1f2de6]/40 shadow-sm w-44"
                            : "w-36"
                        }`}
                      >
                        <div className="mb-3">{renderRankBadge(u.rank)}</div>
                        <div
                          className={`w-11 h-11 rounded mx-auto flex items-center justify-center text-base font-display font-medium mb-2 ${
                            isFirst
                              ? "bg-[#1f2de6] text-white"
                              : "bg-[#e2e5ea] text-[#0b0c0e]"
                          }`}
                        >
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <p className="font-display font-medium text-sm text-[#0b0c0e] truncate">{u.name}</p>
                        <p className="text-xs font-mono text-[#5d6470]">Lvl {u.level}</p>
                        <p
                          className={`text-sm font-mono font-medium mt-2 tabular-nums ${
                            u.totalPnL >= 0
                              ? "text-[#0f8a54]"
                              : "text-[#c92a2a]"
                          }`}
                        >
                          {u.totalPnL >= 0 ? "+" : "-"}$
                          {Math.abs(u.totalPnL || 0).toFixed(0)}
                        </p>
                        <p className="text-xs font-mono text-[#5d6470] tabular-nums">
                          {u.returnPercent}% return
                        </p>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}

          {/* Full Table */}
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-[#5d6470] bg-[#eef0f3]/70 border-b border-[#0b0c0e]/10">
                    <th className="text-left py-3.5 px-4 font-medium">Rank</th>
                    <th className="text-left py-3.5 px-4 font-medium">Trader</th>
                    <th className="text-right py-3.5 px-4 font-medium">Net Worth</th>
                    <th className="text-right py-3.5 px-4 font-medium">Total P&amp;L</th>
                    <th className="text-right py-3.5 px-4 font-medium">Return %</th>
                    <th className="text-right py-3.5 px-4 font-medium">Trades</th>
                    <th className="text-right py-3.5 px-4 font-medium">Win Rate</th>
                    <th className="text-right py-3.5 px-4 font-medium">Level</th>
                    <th className="text-right py-3.5 px-4 font-medium">Achievements</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((u) => {
                    const isCurrentUser = u.name === user?.name;
                    return (
                      <tr
                        key={u.rank}
                        className={`border-b border-[#0b0c0e]/8 last:border-0 transition ${
                          isCurrentUser
                            ? "bg-[#1f2de6]/8 border-l-2 border-l-[#1f2de6]"
                            : "hover:bg-[#eef0f3]/60"
                        }`}
                      >
                        <td className="py-3.5 px-4">
                          {renderRankBadge(u.rank)}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-[#1f2de6] flex items-center justify-center text-white font-display font-medium text-xs">
                              {u.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-sm text-[#0b0c0e]">
                                {u.name}
                                {isCurrentUser && (
                                  <span className="ml-2 badge-blue text-xs">
                                    You
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-medium tabular-nums">
                          $
                          {u.netWorth?.toLocaleString("en-US", {
                            maximumFractionDigits: 0,
                          })}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono font-medium tabular-nums ${
                            u.totalPnL >= 0
                              ? "text-[#0f8a54]"
                              : "text-[#c92a2a]"
                          }`}
                        >
                          {u.totalPnL >= 0 ? "+" : "-"}$
                          {Math.abs(u.totalPnL || 0).toFixed(2)}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono font-medium tabular-nums ${
                            parseFloat(u.returnPercent) >= 0
                              ? "text-[#0f8a54]"
                              : "text-[#c92a2a]"
                          }`}
                        >
                          {u.returnPercent}%
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#5d6470]">
                          {u.totalTrades}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                          <span
                            className={
                              parseFloat(u.winRate) >= 50
                                ? "text-[#0f8a54]"
                                : "text-[#c92a2a]"
                            }
                          >
                            {u.winRate}%
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="badge-yellow">
                            Lvl {u.level}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#5d6470]">
                          <span className="inline-flex items-center justify-end gap-1.5">
                            <FiAward className="text-[#8f5c00]" size={13} />
                            {u.achievementCount}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {leaderboard.length === 0 && (
            <div className="glass-card p-12 text-center">
              <div className="w-12 h-12 rounded bg-[#eef0f3] border border-[#0b0c0e]/10 flex items-center justify-center mx-auto mb-4 text-[#8f5c00]">
                <FiAward size={22} />
              </div>
              <h3 className="text-xl font-medium text-[#0b0c0e] mb-2">
                No traders on the leaderboard yet
              </h3>
              <p className="text-sm text-[#5d6470]">
                Be the first to place a trade and claim rank #1.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Leaderboard;