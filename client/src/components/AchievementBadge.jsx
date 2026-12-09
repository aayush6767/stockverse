import { FiAward } from "react-icons/fi";

const AchievementBadge = ({ achievement, size = "md" }) => {
  const sizes = {
    sm: "w-10 h-10 text-base",
    md: "w-12 h-12 text-lg",
    lg: "w-16 h-16 text-xl",
  };

  return (
    <div className="flex flex-col items-center text-center group">
      <div
        className={`${sizes[size]} bg-[#eef0f3] rounded flex items-center justify-center border border-[#0b0c0e]/12 text-[#1f2de6] group-hover:border-[#1f2de6]/40 transition-colors`}
        title={achievement.description}
      >
        <FiAward size={size === "sm" ? 16 : size === "lg" ? 24 : 20} />
      </div>
      <span className="text-xs text-[#5d6470] mt-1.5 max-w-[90px] truncate font-medium">
        {achievement.title}
      </span>
    </div>
  );
};

export default AchievementBadge;
