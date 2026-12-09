const SentimentMeter = ({ score = 0, sentiment = "Neutral" }) => {
  const normalizedScore = Math.max(-100, Math.min(100, score));
  const percentage = ((normalizedScore + 100) / 200) * 100;

  const getColor = () => {
    if (normalizedScore > 30) return "text-[#0f8a54]";
    if (normalizedScore < -30) return "text-[#c92a2a]";
    return "text-[#8f5c00]";
  };

  return (
    <div className="glass-card p-4">
      <h4 className="text-xs font-medium uppercase tracking-wide text-[#5d6470] mb-3">
        Market Sentiment
      </h4>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-[#c92a2a]">Bearish</span>
        <span className={`text-base font-display font-medium ${getColor()}`}>{sentiment}</span>
        <span className="text-xs font-medium text-[#0f8a54]">Bullish</span>
      </div>
      <div className="relative h-2.5 rounded-full overflow-hidden bg-[#e2e5ea]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#c92a2a] via-[#d99b16] to-[#0f8a54] opacity-35" />
        <div
          className="absolute top-0 bottom-0 w-3 bg-[#0b0c0e] rounded-full transform -translate-x-1/2 transition-all duration-500"
          style={{ left: `${percentage}%` }}
        />
      </div>
      <p className="text-center text-xs font-mono text-[#5d6470] mt-2 tabular-nums">
        Score: {normalizedScore}
      </p>
    </div>
  );
};

export default SentimentMeter;
