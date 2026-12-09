import { Link } from "react-router-dom";
import { FiTrendingUp, FiTrendingDown } from "react-icons/fi";

const StockCard = ({ stock }) => {
  const isPositive = (stock.change || 0) >= 0;

  return (
    <Link
      to={`/stock/${stock.symbol}`}
      className="glass-card p-4 hover:border-[#0b0c0e]/25 hover:-translate-y-0.5 transition-all duration-150 group block"
    >
      <div className="flex justify-between items-start mb-3 gap-2">
        <div className="min-w-0">
          <h3 className="font-display font-medium text-base text-[#0b0c0e] group-hover:text-[#1f2de6] transition-colors">
            {stock.symbol}
          </h3>
          <p className="text-xs text-[#5d6470] truncate">
            {stock.name || stock.symbol}
          </p>
        </div>
        <div
          className={`p-1.5 rounded ${
            isPositive ? "bg-[#0f8a54]/10 text-[#0f8a54]" : "bg-[#c92a2a]/10 text-[#c92a2a]"
          }`}
        >
          {isPositive ? <FiTrendingUp size={15} /> : <FiTrendingDown size={15} />}
        </div>
      </div>
      <div className="flex justify-between items-baseline gap-2">
        <span className="text-base font-mono font-medium text-[#0b0c0e] tabular-nums">
          ${stock.price?.toFixed(2)}
        </span>
        <span
          className={`text-xs font-mono font-medium tabular-nums ${
            isPositive ? "text-[#0f8a54]" : "text-[#c92a2a]"
          }`}
        >
          {isPositive ? "+" : ""}
          {stock.changePercent?.toFixed(2)}%
        </span>
      </div>
    </Link>
  );
};

export default StockCard;
