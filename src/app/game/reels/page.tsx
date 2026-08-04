"use client";

import { RoundController } from "@/components/game/RoundController";
import { SlotMachine } from "@/components/reels/SlotMachine";
import { useGameStore } from "@/store/game-store";

export default function ReelsGamePage() {
  const currentResult = useGameStore((s) => s.currentResult);

  return (
    <RoundController mode="reels">
      {({ spinning, disabled, spin, settle }) => (
        <SlotMachine
          result={currentResult}
          spinning={spinning}
          disabled={disabled}
          onSpin={spin}
          onSettled={settle}
        />
      )}
    </RoundController>
  );
}
