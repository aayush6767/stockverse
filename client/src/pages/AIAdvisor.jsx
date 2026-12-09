import { useState, useEffect } from "react";
import api from "../services/api";
import SentimentMeter from "../components/SentimentMeter";
import toast from "react-hot-toast";
import {
  FiCpu,
  FiSearch,
  FiTrendingUp,
  FiTrendingDown,
  FiShield,
  FiTarget,
  FiInfo,
  FiZap,
} from "react-icons/fi";

const AIAdvisor = () => {
  const [symbol, setSymbol] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [stockData, setStockData] = useState(null);
  const [sentiment, setSentiment] = useState(null);
  const [portfolioInsights, setPortfolioInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [activeSymbol, setActiveSymbol] = useState("");

  const handleSearch = async (query) => {
    setSymbol(query);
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

  const analyzeStock = async (sym) => {
    setActiveSymbol(sym.toUpperCase());
    setSymbol(sym.toUpperCase());
    setSearchResults([]);
    setLoading(true);
    setAnalysis(null);
    setSentiment(null);

    try {
      const { data } = await api.get(`/ai/analyze/${sym}`);
      setAnalysis(data.analysis);
      setStockData(data.stockData);

      // Get news sentiment too
      try {
        const newsRes = await api.get(`/news/company/${sym}`);
        if (newsRes.data?.length > 0) {
          const headlines = newsRes.data.slice(0, 10).map((n) => n.headline);
          const sentimentRes = await api.post("/ai/sentiment", { headlines });
          setSentiment(sentimentRes.data);
        }
      } catch {
        // Sentiment optional
      }
    } catch (err) {
      toast.error("AI analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchPortfolioInsights = async () => {
    setInsightsLoading(true);
    try {
      const { data } = await api.get("/ai/portfolio-insights");
      setPortfolioInsights(data);
    } catch {
      toast.error("Failed to get portfolio insights");
    } finally {
      setInsightsLoading(false);
    }
  };

  const getRecommendationColor = (rec) => {
    if (!rec) return "text-[#5d6470]";
    if (rec.includes("Strong Buy")) return "text-[#0f8a54]";
    if (rec.includes("Buy")) return "text-[#0f8a54]";
    if (rec.includes("Strong Sell")) return "text-[#c92a2a]";
    if (rec.includes("Sell")) return "text-[#c92a2a]";
    return "text-[#8f5c00]";
  };

  const getRiskColor = (risk) => {
    if (risk === "Low") return "text-[#0f8a54]";
    if (risk === "High") return "text-[#c92a2a]";
    return "text-[#8f5c00]";
  };

  const quickStocks = ["AAPL", "GOOGL", "TSLA", "MSFT", "AMZN", "NVDA", "META", "NFLX"];

  return (
    <div className="page-container">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded bg-[#1f2de6]/10 border border-[#1f2de6]/20 mb-4">
          <FiCpu className="text-[#1f2de6]" size={26} />
        </div>
        <h1 className="text-3xl font-medium text-[#0b0c0e] mb-2">AI Stock Advisor</h1>
        <p className="text-sm text-[#5d6470] max-w-lg mx-auto">
          Get AI-powered analysis, sentiment scoring, risk assessment, and
          personalized recommendations powered by Google Gemini.
        </p>
      </div>

      {/* Search */}
      <div className="max-w-2xl mx-auto mb-6">
        <div className="relative">
          <FiSearch
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5d6470]"
            size={18}
          />
          <input
            type="text"
            value={symbol}
            onChange={(e) => handleSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && symbol.trim()) {
                analyzeStock(symbol.trim());
              }
            }}
            placeholder="Enter stock symbol (e.g., AAPL, TSLA)..."
            className="input-field pl-11 pr-28 py-3.5 text-base"
          />
          <button
            onClick={() => symbol.trim() && analyzeStock(symbol.trim())}
            disabled={loading || !symbol.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 btn-primary min-h-0 py-2 px-5 disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze"}
          </button>

          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 glass-card max-h-64 overflow-y-auto z-40 divide-y divide-[#0b0c0e]/8">
              {searchResults.map((r) => (
                <button
                  key={r.symbol}
                  onClick={() => analyzeStock(r.symbol)}
                  className="w-full text-left px-4 py-3 hover:bg-[#eef0f3] transition flex justify-between items-center"
                >
                  <div className="min-w-0">
                    <span className="font-display font-medium text-[#0b0c0e]">{r.symbol}</span>
                    <p className="text-xs text-[#5d6470] truncate">{r.name}</p>
                  </div>
                  <FiCpu className="text-[#1f2de6]" size={14} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Select */}
        <div className="flex flex-wrap gap-2 mt-4 justify-center">
          {quickStocks.map((s) => (
            <button
              key={s}
              onClick={() => analyzeStock(s)}
              className={`px-3.5 py-1.5 rounded font-mono text-xs font-medium transition-colors ${
                activeSymbol === s
                  ? "bg-[#1f2de6] text-white"
                  : "bg-[#e2e5ea] text-[#5d6470] hover:text-[#0b0c0e]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Portfolio Insights Button */}
      <div className="text-center mb-8">
        <button
          onClick={fetchPortfolioInsights}
          disabled={insightsLoading}
          className="btn-secondary inline-flex items-center gap-2"
        >
          <FiZap size={15} />
          {insightsLoading
            ? "Analyzing Portfolio..."
            : "Get AI Portfolio Insights"}
        </button>
      </div>

      {/* Portfolio Insights */}
      {portfolioInsights && (
        <div className="glass-card p-6 mb-8 max-w-4xl mx-auto animate-fade-in">
          <h2 className="text-lg font-medium text-[#0b0c0e] mb-4 flex items-center gap-2">
            <FiZap className="text-[#8f5c00]" />
            AI Portfolio Insights
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 rounded p-4 text-center">
              <p className="text-xs text-[#5d6470] mb-1">Health Score</p>
              <p
                className={`text-3xl font-mono font-medium tabular-nums ${
                  portfolioInsights.healthScore >= 70
                    ? "text-[#0f8a54]"
                    : portfolioInsights.healthScore >= 40
                      ? "text-[#8f5c00]"
                      : "text-[#c92a2a]"
                }`}
              >
                {portfolioInsights.healthScore}
              </p>
              <p className="text-xs text-[#5d6470]">out of 100</p>
            </div>
            <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 rounded p-4 text-center">
              <p className="text-xs text-[#5d6470] mb-1">Diversification</p>
              <p className="text-base font-medium text-[#0b0c0e]">
                {portfolioInsights.diversification}
              </p>
            </div>
            <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 rounded p-4 text-center">
              <p className="text-xs text-[#5d6470] mb-1">Risk Profile</p>
              <p
                className={`text-base font-medium ${
                  portfolioInsights.riskProfile === "Conservative"
                    ? "text-[#0f8a54]"
                    : portfolioInsights.riskProfile === "Aggressive"
                      ? "text-[#c92a2a]"
                      : "text-[#8f5c00]"
                }`}
              >
                {portfolioInsights.riskProfile}
              </p>
            </div>
            <div className="bg-[#eef0f3] border border-[#0b0c0e]/8 rounded p-4 text-center">
              <p className="text-xs text-[#5d6470] mb-1">Sector Warning</p>
              <p className="text-sm text-[#0b0c0e]">{portfolioInsights.sectorWarning || "None"}</p>
            </div>
          </div>
          {portfolioInsights.recommendation && (
            <div className="bg-[#1f2de6]/8 border border-[#1f2de6]/20 rounded p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-[#1f2de6] mb-1">
                AI Recommendation
              </p>
              <p className="text-sm text-[#0b0c0e] leading-relaxed">
                {portfolioInsights.recommendation}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-12 text-center animate-pulse">
            <div className="w-14 h-14 rounded bg-[#1f2de6]/10 border border-[#1f2de6]/20 mx-auto mb-4 flex items-center justify-center">
              <FiCpu className="text-[#1f2de6] animate-spin" size={26} />
            </div>
            <h3 className="text-xl font-medium text-[#0b0c0e] mb-2">
              Analyzing {activeSymbol}...
            </h3>
            <p className="text-sm text-[#5d6470]">
              Processing market data, news sentiment, and technical indicators.
            </p>
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {analysis && !loading && (
        <div className="max-w-4xl mx-auto animate-fade-in">
          {/* Stock Header */}
          {stockData && (
            <div className="glass-card p-6 mb-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-medium text-[#0b0c0e]">{activeSymbol}</h2>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-3xl font-mono font-medium text-[#0b0c0e] tabular-nums">
                      ${stockData.price?.toFixed(2)}
                    </span>
                    <span
                      className={`flex items-center gap-1 px-2.5 py-1 rounded font-mono text-sm font-medium tabular-nums ${
                        stockData.change >= 0
                          ? "bg-[#0f8a54]/10 text-[#0f8a54]"
                          : "bg-[#c92a2a]/10 text-[#c92a2a]"
                      }`}
                    >
                      {stockData.change >= 0 ? (
                        <FiTrendingUp size={14} />
                      ) : (
                        <FiTrendingDown size={14} />
                      )}
                      {stockData.change >= 0 ? "+" : ""}
                      {stockData.changePercent?.toFixed(2)}%
                    </span>
                  </div>
                </div>

                {/* Big Recommendation */}
                <div className="md:text-right">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#5d6470] mb-1">AI Verdict</p>
                  <p
                    className={`text-3xl font-display font-medium ${getRecommendationColor(
                      analysis.recommendation
                    )}`}
                  >
                    {analysis.recommendation || "N/A"}
                  </p>
                  <p className="text-xs font-mono text-[#5d6470] tabular-nums">
                    {analysis.confidenceScore || 0}% confidence
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Risk */}
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiShield className={getRiskColor(analysis.riskLevel)} size={18} />
                <span className="text-xs font-medium uppercase tracking-wider text-[#5d6470]">Risk Assessment</span>
              </div>
              <p className={`text-2xl font-display font-medium ${getRiskColor(analysis.riskLevel)}`}>
                {analysis.riskLevel || "N/A"}
              </p>
            </div>

            {/* Key Levels */}
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiTarget className="text-[#1f2de6]" size={18} />
                <span className="text-xs font-medium uppercase tracking-wider text-[#5d6470]">Key Levels</span>
              </div>
              <div className="flex gap-6">
                <div>
                  <p className="text-xs text-[#5d6470]">Support</p>
                  <p className="text-lg font-mono font-medium text-[#0f8a54] tabular-nums">
                    {analysis.support || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#5d6470]">Resistance</p>
                  <p className="text-lg font-mono font-medium text-[#c92a2a] tabular-nums">
                    {analysis.resistance || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Sentiment */}
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <FiTrendingUp className="text-[#8f5c00]" size={18} />
                <span className="text-xs font-medium uppercase tracking-wider text-[#5d6470]">News Sentiment</span>
              </div>
              <p
                className={`text-2xl font-display font-medium ${
                  analysis.newsSentiment === "Bullish"
                    ? "text-[#0f8a54]"
                    : analysis.newsSentiment === "Bearish"
                      ? "text-[#c92a2a]"
                      : "text-[#8f5c00]"
                }`}
              >
                {analysis.newsSentiment || "N/A"}
              </p>
            </div>
          </div>

          {/* Sentiment Meter */}
          {sentiment && (
            <div className="mb-6">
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

          {/* Detailed Analysis */}
          <div className="space-y-4 mb-6">
            {analysis.technicalSummary && (
              <div className="glass-card p-5">
                <h3 className="font-medium mb-2 text-xs uppercase tracking-wider text-[#5d6470]">
                  Technical Summary
                </h3>
                <p className="text-sm text-[#0b0c0e] leading-relaxed">
                  {analysis.technicalSummary}
                </p>
              </div>
            )}

            {analysis.sentimentExplanation && (
              <div className="glass-card p-5">
                <h3 className="font-medium mb-2 text-xs uppercase tracking-wider text-[#5d6470]">
                  Sentiment Analysis
                </h3>
                <p className="text-sm text-[#0b0c0e] leading-relaxed">
                  {analysis.sentimentExplanation}
                </p>
              </div>
            )}

            {analysis.shortTermOutlook && (
              <div className="glass-card p-5">
                <h3 className="font-medium mb-2 text-xs uppercase tracking-wider text-[#5d6470]">
                  Short-Term Outlook (1 Week)
                </h3>
                <p className="text-sm text-[#0b0c0e] leading-relaxed">
                  {analysis.shortTermOutlook}
                </p>
              </div>
            )}
          </div>

          {/* Disclaimer */}
          <div className="bg-[#b4760c]/8 border border-[#b4760c]/20 rounded p-4 flex items-start gap-3">
            <FiInfo className="text-[#8f5c00] mt-0.5 shrink-0" size={16} />
            <p className="text-xs text-[#5d6470] leading-relaxed">
              <span className="text-[#8f5c00] font-medium">Disclaimer:</span>{" "}
              This AI analysis is generated for educational and paper trading
              purposes only. It does not constitute financial advice. Always do
              your own research before making real investment decisions.
            </p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!analysis && !loading && (
        <div className="max-w-2xl mx-auto glass-card p-12 text-center">
          <div className="w-12 h-12 rounded bg-[#eef0f3] border border-[#0b0c0e]/10 flex items-center justify-center mx-auto mb-4 text-[#1f2de6]">
            <FiCpu size={22} />
          </div>
          <h3 className="text-xl font-medium text-[#0b0c0e] mb-2">
            Enter a stock symbol to get started
          </h3>
          <p className="text-sm text-[#5d6470]">
            Run an AI review of market data, news sentiment, and technical
            indicators for any ticker above.
          </p>
        </div>
      )}
    </div>
  );
};

export default AIAdvisor;