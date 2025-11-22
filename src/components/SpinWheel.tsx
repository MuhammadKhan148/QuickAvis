import { useState, useEffect } from "react";
import { GameReward } from "@/types";
import { Button } from "@/components/ui/button";

interface SpinWheelProps {
  rewards: GameReward[];
  onRewardSelected: (reward: GameReward) => void;
  isPreview?: boolean;
  buttonColor?: string;
  textOrientation?: "horizontal" | "vertical";
}

const SpinWheel = ({
  rewards,
  onRewardSelected,
  isPreview = false,
  buttonColor = "#FF6B35",
  textOrientation = "horizontal",
}: SpinWheelProps) => {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedReward, setSelectedReward] = useState<GameReward | null>(null);
  const [hasSpun, setHasSpun] = useState(false);

  useEffect(() => {
    if (selectedReward) {
      onRewardSelected(selectedReward);
    }
  }, [selectedReward, onRewardSelected]);

  const handleSpin = () => {
    if (isSpinning || rewards.length === 0 || hasSpun) return;

    setIsSpinning(true);
    setHasSpun(true);
    setSelectedReward(null);

    // Select reward based on probability
    const random = Math.random() * 100;
    let cumulative = 0;
    let selectedIndex = 0;

    for (let i = 0; i < rewards.length; i++) {
      cumulative += rewards[i].probability;
      if (random <= cumulative) {
        selectedIndex = i;
        break;
      }
    }

    // Calculate rotation to land on selected reward
    const segmentAngle = 360 / rewards.length;
    const targetAngle = segmentAngle * selectedIndex + segmentAngle / 2;
    const spins = 5 + Math.random() * 3; // 5-8 full rotations
    const finalRotation = 360 * spins + (360 - targetAngle);

    setRotation(finalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setSelectedReward(rewards[selectedIndex]);
    }, 4000);
  };

  const segmentAngle = 360 / rewards.length;
  const colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8", "#F7DC6F", "#BB8FCE", "#85C1E2"];

  return (
    <div className="flex flex-col items-center justify-center space-y-8 py-8">
      <div className="relative">
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20">
          <div
            className="w-0 h-0 border-l-[20px] border-r-[20px] border-t-[40px] border-l-transparent border-r-transparent drop-shadow-lg"
            style={{ borderTopColor: buttonColor }}
          />
        </div>

        {/* Wheel Container */}
        <div className="relative w-[300px] h-[300px] sm:w-[400px] sm:h-[400px]">
          {/* Outer Ring */}
          <div
            className="absolute inset-0 rounded-full shadow-2xl"
            style={{
              background: `linear-gradient(135deg, ${buttonColor}20 0%, ${buttonColor}40 100%)`,
              border: `4px solid ${buttonColor}`,
            }}
          />

          {/* Spinning Wheel */}
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full absolute inset-0"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: isSpinning ? "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)" : "none",
            }}
          >
            {/* Wheel Segments */}
            {rewards.map((reward, index) => {
              const startAngle = (segmentAngle * index - 90) * (Math.PI / 180);
              const endAngle = (segmentAngle * (index + 1) - 90) * (Math.PI / 180);
              const largeArcFlag = segmentAngle > 180 ? 1 : 0;

              const x1 = 100 + 90 * Math.cos(startAngle);
              const y1 = 100 + 90 * Math.sin(startAngle);
              const x2 = 100 + 90 * Math.cos(endAngle);
              const y2 = 100 + 90 * Math.sin(endAngle);

              const pathData = `M 100 100 L ${x1} ${y1} A 90 90 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

              // Calculate text position and rotation
              const textAngle = segmentAngle * index + segmentAngle / 2 - 90;
              const textRadius = textOrientation === "vertical" ? 60 : 60;
              const textX = 100 + textRadius * Math.cos(textAngle * (Math.PI / 180));
              const textY = 100 + textRadius * Math.sin(textAngle * (Math.PI / 180));

              const fillColor = reward.color || colors[index % colors.length];

              return (
                <g key={reward.id}>
                  {/* Segment */}
                  <path d={pathData} fill={fillColor} stroke="#ffffff" strokeWidth="3" className="drop-shadow-md" />

                  {/* Text */}
                  <text
                    x={textX}
                    y={textY}
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={
                      textOrientation === "vertical"
                        ? `rotate(${textAngle + 90}, ${textX}, ${textY})`
                        : `rotate(${textAngle}, ${textX}, ${textY})`
                    }
                    className="pointer-events-none select-none"
                    style={{ textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}
                  >
                    {reward.title.length > 12 ? reward.title.substring(0, 12) + "..." : reward.title}
                  </text>
                </g>
              );
            })}

            {/* Center Circle - Background */}
            <circle cx="100" cy="100" r="25" fill="rgba(0,0,0,0.1)" />
            <circle cx="100" cy="100" r="23" fill="#ffffff" />
          </svg>

          {/* Center Spin Button */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <Button
              onClick={handleSpin}
              disabled={isSpinning || hasSpun || isPreview}
              size="lg"
              style={{
                backgroundColor: buttonColor,
                width: "85px",
                height: "85px",
              }}
              className="rounded-full shadow-2xl font-bold text-base hover:scale-110 transition-all disabled:opacity-50 border-4 border-white"
            >
              {isSpinning ? (
                <span className="animate-spin text-xl">↻</span>
              ) : hasSpun ? (
                <span className="text-xl">✓</span>
              ) : (
                <span className="text-sm">SPIN</span>
              )}
            </Button>
          </div>
        </div>
      </div>

      {selectedReward && !isPreview && (
        <div className="text-center space-y-3 animate-fade-in bg-card p-6 rounded-2xl shadow-lg border">
          <div className="text-5xl mb-2">🎉</div>
          <h3 className="text-2xl font-bold text-foreground">{selectedReward.title}</h3>
          <p className="text-muted-foreground">{selectedReward.description}</p>
        </div>
      )}
    </div>
  );
};

export default SpinWheel;
