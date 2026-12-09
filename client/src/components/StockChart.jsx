import { useEffect, useMemo, useRef } from "react";
import { CandlestickSeries, HistogramSeries, createChart } from "lightweight-charts";

const StockChart = ({ data, label = "Price" }) => {
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const candleSeriesRef = useRef(null);
  const volumeSeriesRef = useRef(null);

  const candles = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (d) =>
          d?.date &&
          Number.isFinite(d.open) &&
          Number.isFinite(d.high) &&
          Number.isFinite(d.low) &&
          Number.isFinite(d.close)
      )
      .map((d) => ({
        time: d.date,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
        volume: Number.isFinite(d.volume) ? d.volume : 0,
      }));
  }, [data]);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: {
        background: { color: "transparent" },
        textColor: "#5d6470",
        fontFamily: '"DM Mono", ui-monospace, monospace',
      },
      grid: {
        vertLines: { color: "rgba(11, 12, 14, 0.06)" },
        horzLines: { color: "rgba(11, 12, 14, 0.06)" },
      },
      rightPriceScale: {
        borderColor: "rgba(11, 12, 14, 0.14)",
      },
      timeScale: {
        borderColor: "rgba(11, 12, 14, 0.14)",
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        vertLine: {
          color: "rgba(31, 45, 230, 0.35)",
          width: 1,
          style: 0,
        },
        horzLine: {
          color: "rgba(31, 45, 230, 0.35)",
          width: 1,
          style: 0,
        },
      },
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#0f8a54",
      downColor: "#c92a2a",
      borderUpColor: "#0f8a54",
      borderDownColor: "#c92a2a",
      wickUpColor: "#0f8a54",
      wickDownColor: "#c92a2a",
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "",
      color: "rgba(31, 45, 230, 0.28)",
    });

    candleSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.15, bottom: 0.25 },
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;

    return () => {
      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
      chart.remove();
    };
  }, []);

  useEffect(() => {
    const candleSeries = candleSeriesRef.current;
    const volumeSeries = volumeSeriesRef.current;
    const chart = chartRef.current;
    if (!candleSeries || !volumeSeries || !chart) return;

    if (!candles.length) {
      candleSeries.setData([]);
      volumeSeries.setData([]);
      return;
    }

    candleSeries.setData(
      candles.map(({ time, open, high, low, close }) => ({ time, open, high, low, close }))
    );
    volumeSeries.setData(
      candles.map((c) => ({
        time: c.time,
        value: c.volume,
        color: c.close >= c.open ? "rgba(15, 138, 84, 0.38)" : "rgba(201, 42, 42, 0.38)",
      }))
    );

    chart.timeScale().fitContent();
  }, [candles]);

  if (!candles.length) {
    return (
      <div className="flex items-center justify-center h-64 text-sm text-[#5d6470] bg-[#eef0f3] rounded border border-[#0b0c0e]/10">
        Historical candlestick data unavailable for this feed.
      </div>
    );
  }

  return (
    <div className="h-72 md:h-80">
      <div className="text-xs font-mono text-[#5d6470] mb-2">{label}</div>
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};

export default StockChart;
