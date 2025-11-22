import { useState } from "react";
import { GameReward } from "@/types";
import { Button } from "@/components/ui/button";

interface SlotMachineProps {
  rewards: GameReward[];
  onRewardSelected: (reward: GameReward) => void;
  isPreview?: boolean;
}

const SlotMachine = ({ rewards, onRewardSelected, isPreview = false }: SlotMachineProps) => {
  const [spinning, setSpinning] = useState(false);
  const [reels, setReels] = useState<string[]>(["?", "?", "?"]);
  const [selectedReward, setSelectedReward] = useState<GameReward | null>(null);
  const [hasSpun, setHasSpun] = useState(false);

  const emojis = ["🎁", "🎉", "⭐", "💎", "🎊", "🏆", "🍀", "🔥"];

  const handleSpin = () => {
    if (spinning || hasSpun) return;

    setSpinning(true);
    setHasSpun(true);
    setSelectedReward(null);

    // Select reward based on probability
    const random = Math.random() * 100;
    let cumulative = 0;
    let selectedRewardIndex = 0;

    for (let i = 0; i < rewards.length; i++) {
      cumulative += rewards[i].probability;
      if (random <= cumulative) {
        selectedRewardIndex = i;
        break;
      }
    }

    const targetEmoji = emojis[selectedRewardIndex % emojis.length];

    // Animate reels
    let iterations = 0;
    const interval = setInterval(() => {
      setReels([
        emojis[Math.floor(Math.random() * emojis.length)],
        emojis[Math.floor(Math.random() * emojis.length)],
        emojis[Math.floor(Math.random() * emojis.length)],
      ]);
      iterations++;

      if (iterations > 20) {
        clearInterval(interval);
        setReels([targetEmoji, targetEmoji, targetEmoji]);
        setSpinning(false);
        setTimeout(() => {
          setSelectedReward(rewards[selectedRewardIndex]);
          onRewardSelected(rewards[selectedRewardIndex]);
        }, 500);
      }
    }, 100);
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-8">
      {/* Slot Machine */}
      <div className="relative bg-gradient-to-b from-purple-600 to-purple-800 p-8 rounded-3xl shadow-2xl border-4 border-purple-900">
        {/* Top decoration */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse" />
          ))}
        </div>

        {/* Reels container */}
        <div className="bg-gradient-to-b from-white to-gray-100 rounded-2xl p-6 shadow-inner">
          <div className="flex gap-4 justify-center mb-6">
            {reels.map((symbol, index) => (
              <div
                key={index}
                className={`w-24 h-28 bg-white rounded-lg shadow-lg flex items-center justify-center text-6xl border-4 border-purple-300 ${
                  spinning ? "animate-bounce" : ""
                }`}
              >
                {symbol}
              </div>
            ))}
          </div>

          {/* Lever handle visual indicator */}
          <div className="flex justify-center">
            <div className="w-12 h-20 bg-gradient-to-b from-red-500 to-red-700 rounded-full shadow-lg border-2 border-red-900"></div>
          </div>
        </div>

        {/* Bottom decoration */}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-32 h-8 bg-purple-900 rounded-b-xl"></div>
      </div>

      {/* Result display */}
      {selectedReward && !isPreview && (
        <div className="text-center space-y-3 animate-fade-in">
          <div className="text-4xl">🎉</div>
          <h3 className="text-2xl font-bold text-foreground">{selectedReward.title}</h3>
          <p className="text-muted-foreground">{selectedReward.description}</p>
        </div>
      )}

      {/* Spin button */}
      {!selectedReward && (
        <Button
          onClick={handleSpin}
          disabled={spinning || hasSpun || isPreview}
          size="lg"
          className="px-8 py-6 text-lg font-bold bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white shadow-lg disabled:opacity-50"
        >
          {spinning ? "Spinning..." : hasSpun ? "Already Played" : "🎰 Pull Lever"}
        </Button>
      )}
    </div>
  );
};

export default SlotMachine;
