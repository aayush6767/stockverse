import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = [
  "#1f2de6",
  "#0f8a54",
  "#0b0c0e",
  "#3f6a92",
  "#b4760c",
  "#5d6470",
  "#196b6b",
  "#c92a2a",
  "#6c8e63",
  "#3549f5",
];

const PortfolioPieChart = ({ holdings }) => {
  if (!holdings || holdings.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-sm text-[#5d6470]">
        No holdings to display
      </div>
    );
  }

  const data = {
    labels: holdings.map((h) => h.symbol),
    datasets: [
      {
        data: holdings.map((h) => h.currentValue || h.totalInvested),
        backgroundColor: COLORS.slice(0, holdings.length),
        borderColor: "#ffffff",
        borderWidth: 2,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "66%",
    plugins: {
      legend: {
        position: "right",
        labels: {
          color: "#0b0c0e",
          padding: 14,
          usePointStyle: true,
          pointStyleWidth: 10,
          font: { size: 12, family: '"Funnel Sans", system-ui, sans-serif' },
        },
      },
      tooltip: {
        backgroundColor: "#0b0c0e",
        titleColor: "#eef0f3",
        bodyColor: "#eef0f3",
        borderColor: "rgba(255,255,255,0.12)",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 4,
        callbacks: {
          label: (ctx) => {
            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
            const pct = ((ctx.parsed / total) * 100).toFixed(1);
            return ` ${ctx.label}: $${ctx.parsed.toFixed(2)} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="h-64">
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default PortfolioPieChart;
