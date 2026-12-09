import { useState, useEffect } from "react";
import api from "../services/api";
import NewsCard from "../components/NewsCard";
import SentimentMeter from "../components/SentimentMeter";
import toast from "react-hot-toast";
import { FiCpu, FiRefreshCw, FiFileText } from "react-icons/fi";

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sentiment, setSentiment] = useState(null);
  const [sentimentLoading, setSentimentLoading] = useState(false);
  const [category, setCategory] = useState("general");

  useEffect(() => {
    fetchNews();
  }, [category]);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/news/market?category=${category}`);
      setNews(data);
    } catch {
      toast.error("Failed to load news");
    } finally {
      setLoading(false);
    }
  };

  const analyzeSentiment = async () => {
    if (news.length === 0) return;
    setSentimentLoading(true);
    try {
      const headlines = news.slice(0, 15).map((n) => n.headline);
      const { data } = await api.post("/ai/sentiment", { headlines });
      setSentiment(data);
    } catch {
      toast.error("Sentiment analysis failed");
    } finally {
      setSentimentLoading(false);
    }
  };

  const categories = [
    { value: "general", label: "General" },
    { value: "forex", label: "Forex" },
    { value: "crypto", label: "Crypto" },
    { value: "merger", label: "Mergers" },
  ];

  return (
    <div className="page-container">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-medium text-[#0b0c0e]">Market News</h1>
          <p className="text-sm text-[#5d6470] mt-1">
            Stay informed with the latest market headlines
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={analyzeSentiment}
            disabled={sentimentLoading || news.length === 0}
            className="btn-primary flex items-center gap-2"
          >
            <FiCpu size={15} />
            {sentimentLoading ? "Analyzing..." : "AI Sentiment"}
          </button>
          <button
            onClick={fetchNews}
            className="btn-secondary flex items-center gap-2"
          >
            <FiRefreshCw size={15} />
            Refresh
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => {
              setCategory(cat.value);
              setSentiment(null);
            }}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
              category === cat.value
                ? "bg-[#1f2de6] text-white"
                : "bg-[#e2e5ea] text-[#5d6470] hover:text-[#0b0c0e]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Sentiment */}
      {sentiment && (
        <div className="mb-8 max-w-md animate-fade-in">
          <SentimentMeter
            score={sentiment.score}
            sentiment={sentiment.overallSentiment}
          />
          {sentiment.summary && (
            <p className="text-sm text-[#5d6470] mt-2 text-center">
              {sentiment.summary}
            </p>
          )}
        </div>
      )}

      {/* News Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#0b0c0e]/15 border-t-[#1f2de6]"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((article, i) => (
            <NewsCard key={i} article={article} />
          ))}
        </div>
      )}

      {!loading && news.length === 0 && (
        <div className="glass-card p-12 text-center">
          <div className="w-12 h-12 rounded bg-[#eef0f3] border border-[#0b0c0e]/10 flex items-center justify-center mx-auto mb-4 text-[#5d6470]">
            <FiFileText size={22} />
          </div>
          <h3 className="text-xl font-medium text-[#0b0c0e] mb-2">No News Available</h3>
          <p className="text-sm text-[#5d6470]">Try a different category or refresh.</p>
        </div>
      )}
    </div>
  );
};

export default News;