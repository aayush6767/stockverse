import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import AchievementBadge from "../components/AchievementBadge";
import toast from "react-hot-toast";
import {
  FiUser,
  FiMail,
  FiSave,
  FiRefreshCw,
  FiAlertTriangle,
  FiAward,
  FiTrendingUp,
  FiActivity,
  FiTarget,
  FiDollarSign,
} from "react-icons/fi";

const Profile = () => {
  const { user, updateUser, refreshUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { name };
      const { data } = await api.put("/auth/profile", payload);
      updateUser(data);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await api.post("/auth/reset");
      await refreshUser();
      toast.success("Account reset to $100,000");
      setShowResetConfirm(false);
    } catch (err) {
      toast.error("Reset failed");
    } finally {
      setResetting(false);
    }
  };

  const totalPnL = user?.totalPnL || 0;
  const stats = [
    {
      icon: FiDollarSign,
      label: "Cash Balance",
      value: `$${user?.balance?.toLocaleString("en-US", { minimumFractionDigits: 2 }) || "100,000.00"}`,
      color: "text-[#0f8a54]",
    },
    {
      icon: FiActivity,
      label: "Total Trades",
      value: user?.totalTrades || 0,
      color: "text-[#1f2de6]",
    },
    {
      icon: FiTrendingUp,
      label: "Total P&L",
      value: `${totalPnL >= 0 ? "+" : "-"}$${Math.abs(totalPnL).toFixed(2)}`,
      color: totalPnL >= 0 ? "text-[#0f8a54]" : "text-[#c92a2a]",
    },
    {
      icon: FiTarget,
      label: "Win Rate",
      value: `${user?.totalTrades > 0 ? ((user.profitableTrades / user.totalTrades) * 100).toFixed(1) : 0}%`,
      color: "text-[#8f5c00]",
    },
    {
      icon: FiAward,
      label: "Level",
      value: user?.level || 1,
      color: "text-[#1f2de6]",
    },
    {
      icon: FiAward,
      label: "XP",
      value: user?.xp || 0,
      color: "text-[#0b0c0e]",
    },
  ];

  return (
    <div className="page-container">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-5 mb-8">
          <div className="w-16 h-16 rounded bg-[#1f2de6] flex items-center justify-center text-2xl font-display font-medium text-white shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="text-3xl font-medium text-[#0b0c0e] truncate">{user?.name}</h1>
            <p className="text-sm text-[#5d6470] truncate">{user?.email}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="badge-yellow">Level {user?.level || 1}</span>
              <span className="badge-blue">{user?.xp || 0} XP</span>
              <span className="badge-green">
                {user?.achievements?.length || 0} Achievements
              </span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {stats.map((stat, i) => (
            <div key={i} className="stat-card">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={stat.color} size={16} />
                <span className="text-xs font-medium uppercase tracking-wider text-[#5d6470]">{stat.label}</span>
              </div>
              <p className={`text-xl font-mono font-medium tabular-nums ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* XP Progress */}
        <div className="glass-card p-5 mb-6">
          <div className="flex justify-between items-center mb-2.5">
            <span className="font-display font-medium text-[#0b0c0e] flex items-center gap-2">
              <FiAward className="text-[#8f5c00]" />
              Level {user?.level || 1} Progress
            </span>
            <span className="text-xs font-mono text-[#5d6470] tabular-nums">
              {(user?.xp || 0) % 200} / 200 XP to next level
            </span>
          </div>
          <div className="h-2.5 bg-[#e2e5ea] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1f2de6] rounded-full transition-all duration-700"
              style={{
                width: `${(((user?.xp || 0) % 200) / 200) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Achievements */}
        <div className="glass-card p-6 mb-8">
          <h2 className="text-lg font-medium text-[#0b0c0e] mb-4 flex items-center gap-2">
            <FiAward className="text-[#8f5c00]" />
            Achievements ({user?.achievements?.length || 0})
          </h2>
          {user?.achievements?.length > 0 ? (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-8 gap-4">
              {user.achievements.map((a) => (
                <AchievementBadge key={a.id} achievement={a} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#5d6470] text-center py-4">
              Start trading to earn achievements.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Edit Profile */}
          <div className="glass-card p-6">
            <h2 className="text-lg font-medium text-[#0b0c0e] mb-5">Edit Profile</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#5d6470] mb-1.5 block">
                  Name
                </label>
                <div className="relative">
                  <FiUser
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d6470]"
                    size={16}
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#5d6470] mb-1.5 block">
                  Email
                </label>
                <div className="relative">
                  <FiMail
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5d6470]"
                    size={16}
                  />
                  <input
                    type="email"
                    value={user?.email || ""}
                    disabled
                    className="input-field pl-10 opacity-60 cursor-not-allowed bg-[#eef0f3]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#5d6470] mb-1.5 block">
                  Auth
                </label>
                <div className="bg-[#eef0f3] border border-[#0b0c0e]/10 rounded p-3.5 text-sm text-[#5d6470]">
                  Passwords are managed by Clerk. Use the profile menu (top-right) to manage your sign-in methods.
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FiSave size={15} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="space-y-6">
            {/* Reset Account */}
            <div className="glass-card p-6 border-[#b4760c]/25">
              <h2 className="text-lg font-medium mb-2 flex items-center gap-2 text-[#8f5c00]">
                <FiRefreshCw size={18} />
                Reset Account
              </h2>
              <p className="text-sm text-[#5d6470] mb-4">
                Reset your paper trading account back to $100,000. This will
                clear all holdings, transactions, and stats. Achievements will be
                kept.
              </p>
              {!showResetConfirm ? (
                <button
                  onClick={() => setShowResetConfirm(true)}
                  className="bg-[#b4760c]/12 text-[#8f5c00] border border-[#b4760c]/25 font-medium py-2.5 px-5 rounded transition-colors hover:bg-[#b4760c]/20 w-full text-sm"
                >
                  Reset Account
                </button>
              ) : (
                <div className="bg-[#b4760c]/10 border border-[#b4760c]/25 rounded p-4 space-y-3">
                  <p className="text-sm text-[#8f5c00] font-medium flex items-center gap-2">
                    <FiAlertTriangle size={15} />
                    Are you sure? This cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={handleReset}
                      disabled={resetting}
                      className="flex-1 bg-[#b4760c] hover:bg-[#8f5c00] text-white font-medium py-2 rounded text-sm transition disabled:opacity-50"
                    >
                      {resetting ? "Resetting..." : "Yes, Reset"}
                    </button>
                    <button
                      onClick={() => setShowResetConfirm(false)}
                      className="flex-1 btn-secondary min-h-0 py-2"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Account Info */}
            <div className="glass-card p-6">
              <h2 className="text-lg font-medium text-[#0b0c0e] mb-4">Account Info</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5d6470]">Account Created</span>
                  <span className="font-mono text-[#0b0c0e] tabular-nums">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5d6470]">Starting Balance</span>
                  <span className="font-mono text-[#0b0c0e] tabular-nums">$100,000.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5d6470]">Holdings</span>
                  <span className="font-mono text-[#0b0c0e] tabular-nums">
                    {user?.holdings?.length || 0}{" "}
                    {(user?.holdings?.length || 0) === 1 ? "stock" : "stocks"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5d6470]">Profitable Trades</span>
                  <span className="font-mono font-medium text-[#0f8a54] tabular-nums">
                    {user?.profitableTrades || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Logout */}
            <button
              onClick={logout}
              className="btn-danger w-full flex items-center justify-center gap-2"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;