import { FiExternalLink, FiClock } from "react-icons/fi";

const NewsCard = ({ article }) => {
  const timeAgo = (timestamp) => {
    const seconds = Math.floor(
      (Date.now() - (timestamp * 1000 || new Date(timestamp).getTime())) / 1000
    );
    if (seconds < 3600) return `${Math.max(1, Math.floor(seconds / 60))}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="glass-card overflow-hidden hover:border-[#0b0c0e]/25 hover:-translate-y-0.5 transition-all duration-150 group flex flex-col"
    >
      {article.image && (
        <div className="h-40 overflow-hidden bg-[#e2e5ea]">
          <img
            src={article.image}
            alt={article.headline}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            onError={(e) => (e.target.style.display = "none")}
          />
        </div>
      )}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="badge-blue">{article.source}</span>
          <span className="text-xs text-[#5d6470] flex items-center gap-1 font-mono">
            <FiClock size={11} />
            {timeAgo(article.datetime)}
          </span>
        </div>
        <h3 className="font-sans font-medium text-[15px] leading-snug text-[#0b0c0e] group-hover:text-[#1f2de6] transition-colors line-clamp-2 mb-2">
          {article.headline}
        </h3>
        <p className="text-xs text-[#5d6470] line-clamp-2 flex-1">{article.summary}</p>
        <div className="flex items-center gap-1.5 text-[#1f2de6] text-xs mt-3 font-medium">
          <span>Read story</span>
          <FiExternalLink size={12} />
        </div>
      </div>
    </a>
  );
};

export default NewsCard;
