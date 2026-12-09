import { useState } from "react";
import { FiX, FiMinus, FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const TradeModal = ({ stock, onClose, onTradeComplete }) => {
  const { user, refreshUser } = useAuth();
  const [type, setType] = useState("BUY");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const total = stock.price * quantity;
  const holding = user?.holdings?.find((h) => h.symbol === stock.symbol);
  const maxBuyQty = Math.floor((user?.balance || 0) / stock.price);
  const maxSellQty = holding?.quantity || 0;

  const handleTrade = async () => {
    if (quantity <= 0) return toast.error("Enter a valid quantity");

    if (type === "BUY" && total > user.balance) {
      return toast.error("Insufficient balance");
    }
    if (type === "SELL" && quantity > maxSellQty) {
      return toast.error(`You only have ${maxSellQty} shares`);
    }

    setLoading(true);
    try {
      const endpoint = type === "BUY" ? "/trading/buy" : "/trading/sell";
      const { data } = await api.post(endpoint, {
        symbol: stock.symbol,
        quantity,
      });

      toast.success(data.message);

      if (data.newAchievements?.length > 0) {
        data.newAchievements.forEach((a) => {
          toast.success(`Achievement unlocked: ${a.title}`, { duration: 5000 });
        });
      }

      await refreshUser();
      onTradeComplete?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Trade failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0b0c0e]/40 flex items-center justify-center z-50 p-4">
      <div className="glass-card w-full max-w-md p-6 animate-slide-up">
        {/* Header */}
        <div className="flex justify-between items-start mb-5">
          <div>
            <h2 className="text-xl font-medium text-[#0b0c0e]">{stock.symbol}</h2>
            <p className="text-sm font-mono text-[#5d6470] tabular-nums">
              ${stock.price?.toFixed(2)} per share
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#e2e5ea] rounded text-[#5d6470] hover:text-[#0b0c0e] transition"
            aria-label="Close order ticket"
          >
            <FiX size={18} />
          </button>
        </div>

        {/* Buy/Sell Toggle */}
        <div className="grid grid-cols-2 bg-[#eef0f3] border border-[#0b0c0e]/10 rounded p-1 mb-5 gap-1">
          <button
            onClick={() => setType("BUY")}
            className={`py-2 rounded text-sm font-medium transition-colors ${
              type === "BUY"
                ? "bg-[#0f8a54] text-white"
                : "text-[#5d6470] hover:text-[#0b0c0e]"
            }`}
          >
            Buy
          </button>
          <button
            onClick={() => setType("SELL")}
            className={`py-2 rounded text-sm font-medium transition-colors ${
              type === "SELL"
                ? "bg-[#c92a2a] text-white"
                : "text-[#5d6470] hover:text-[#0b0c0e]"
            }`}
          >
            Sell
          </button>
        </div>

        {/* Quantity */}
        <div className="mb-5">
          <label className="text-xs font-medium text-[#5d6470] mb-2 block">Quantity</label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-3 bg-[#e2e5ea] rounded hover:bg-[#d5d9e0] text-[#0b0c0e] transition"
              aria-label="Decrease shares"
            >
              <FiMinus size={15} />
            </button>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="input-field text-center text-lg font-mono font-medium tabular-nums"
              min="1"
            />
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="p-3 bg-[#e2e5ea] rounded hover:bg-[#d5d9e0] text-[#0b0c0e] transition"
              aria-label="Increase shares"
            >
              <FiPlus size={15} />
            </button>
          </div>
          <div className="flex justify-between mt-2 text-xs text-[#5d6470] tabular-nums">
            <span>Max: {type === "BUY" ? maxBuyQty : maxSellQty} shares</span>
            {type === "BUY" && (
              <button
                onClick={() => setQuantity(Math.max(1, maxBuyQty))}
                className="text-[#1f2de6] font-medium hover:underline"
              >
                Max Buy
              </button>
            )}
            {type === "SELL" && maxSellQty > 0 && (
              <button
                onClick={() => setQuantity(maxSellQty)}
                className="text-[#1f2de6] font-medium hover:underline"
              >
                Sell All
              </button>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-[#eef0f3] border border-[#0b0c0e]/10 rounded p-4 mb-5 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-[#5d6470]">Price per share</span>
            <span className="font-mono font-medium tabular-nums">${stock.price?.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#5d6470]">Quantity</span>
            <span className="font-mono font-medium tabular-nums">{quantity}</span>
          </div>
          <hr className="border-[#0b0c0e]/10" />
          <div className="flex justify-between text-base font-medium">
            <span>Total</span>
            <span
              className={`font-mono tabular-nums ${
                type === "BUY" ? "text-[#0f8a54]" : "text-[#c92a2a]"
              }`}
            >
              ${total.toFixed(2)}
            </span>
          </div>
          {type === "BUY" && (
            <p className="text-xs text-[#5d6470] font-mono tabular-nums">
              Cash after fill: ${(user.balance - total).toFixed(2)}
            </p>
          )}
          {type === "SELL" && holding && (
            <p className="text-xs text-[#5d6470] font-mono tabular-nums">
              Est. P&amp;L: ${((stock.price - holding.avgPrice) * quantity).toFixed(2)}
            </p>
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={handleTrade}
          disabled={loading}
          className={`w-full py-3 rounded font-medium text-sm transition-colors disabled:opacity-50 ${
            type === "BUY" ? "btn-success" : "btn-danger"
          }`}
        >
          {loading ? "Processing..." : `${type === "BUY" ? "Buy" : "Sell"} ${stock.symbol}`}
        </button>
      </div>
    </div>
  );
};

export default TradeModal;
