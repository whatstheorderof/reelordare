import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { PlayerToken, PlayerStrip } from "@/components/players/PlayerToken";
import { SkipControls } from "@/components/safety/SkipControls";
import { AgeGate } from "@/components/safety/AgeGate";
import { Scoreboard } from "@/components/game/Scoreboard";
import { SpinButton } from "@/components/reels/SpinButton";
import { Lever } from "@/components/reels/Lever";
import { Reel } from "@/components/reels/Reel";
import { PlayerCircle, seatAngles } from "@/components/bottle/PlayerCircle";
import { TruthOrDareChoice } from "@/components/bottle/TruthOrDareChoice";
import { makeTestPlayers } from "./factories";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
}));

beforeEach(() => cleanup());

describe("PlayerToken", () => {
  it("shows the player's name and marks who is selected", () => {
    const [player] = makeTestPlayers(1);
    render(<PlayerToken player={player} showName highlighted />);
    expect(screen.getByText("Maya")).toBeDefined();
    // Selection is marked with a star glyph, not colour alone.
    expect(screen.getByText("★")).toBeDefined();
  });

  it("marks a sitting-out player in text, not just colour", () => {
    const [player] = makeTestPlayers(1);
    render(<PlayerToken player={{ ...player, isActive: false }} showName />);
    expect(screen.getByText("(out)")).toBeDefined();
  });

  it("renders an emoji avatar", () => {
    const [player] = makeTestPlayers(1);
    render(
      <PlayerToken
        player={{ ...player, avatarType: "emoji", avatarValue: "🦊" }}
      />,
    );
    expect(screen.getByText("🦊")).toBeDefined();
  });

  it("lists every player in the strip", () => {
    const players = makeTestPlayers(5);
    render(<PlayerStrip players={players} />);
    expect(screen.getByRole("list", { name: "Players" })).toBeDefined();
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });
});

describe("SkipControls", () => {
  it("gives Complete and Skip the same prominence", () => {
    render(
      <SkipControls
        onComplete={() => {}}
        onSkip={() => {}}
        onReroll={() => {}}
        onPause={() => {}}
      />,
    );
    const complete = screen.getByTestId("complete-button");
    const skip = screen.getByTestId("skip-button");
    // Same size class, same full-width treatment.
    expect(complete.className).toContain("py-4");
    expect(skip.className).toContain("py-4");
    expect(complete.className).toContain("w-full");
    expect(skip.className).toContain("w-full");
  });

  it("always states that skipping is allowed", () => {
    render(
      <SkipControls
        onComplete={() => {}}
        onSkip={() => {}}
        onReroll={() => {}}
        onPause={() => {}}
      />,
    );
    expect(screen.getByText("Skipping is always allowed.")).toBeDefined();
  });

  it("fires each action", () => {
    const onComplete = vi.fn();
    const onSkip = vi.fn();
    const onReroll = vi.fn();
    const onPause = vi.fn();
    render(
      <SkipControls
        onComplete={onComplete}
        onSkip={onSkip}
        onReroll={onReroll}
        onPause={onPause}
      />,
    );
    fireEvent.click(screen.getByTestId("complete-button"));
    fireEvent.click(screen.getByTestId("skip-button"));
    fireEvent.click(screen.getByTestId("reroll-button"));
    fireEvent.click(screen.getByTestId("pause-button"));
    expect(onComplete).toHaveBeenCalledOnce();
    expect(onSkip).toHaveBeenCalledOnce();
    expect(onReroll).toHaveBeenCalledOnce();
    expect(onPause).toHaveBeenCalledOnce();
  });
});

describe("AgeGate", () => {
  it("states the 18+ requirement and the consent wording", () => {
    render(<AgeGate onConfirm={() => {}} />);
    expect(
      screen.getByText(/This section is intended for adults aged 18 and over/i),
    ).toBeDefined();
    expect(
      screen.getByText(/everyone participating is at least\s*18/i),
    ).toBeDefined();
    expect(screen.getByTestId("age-confirm")).toBeDefined();
    expect(screen.getByTestId("age-back")).toBeDefined();
  });

  it("only confirms when the user opts in", () => {
    const onConfirm = vi.fn();
    render(<AgeGate onConfirm={onConfirm} />);
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("age-confirm"));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});

describe("Scoreboard", () => {
  it("ranks players by points", () => {
    const players = makeTestPlayers(3);
    render(
      <Scoreboard
        players={players}
        scores={{ [players[1].id]: 5, [players[0].id]: 2 }}
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items[0].textContent).toContain("Alex");
    expect(items[0].textContent).toContain("5");
  });
});

describe("SpinButton", () => {
  it("is disabled while a spin is running", () => {
    const onSpin = vi.fn();
    render(
      <SpinButton onSpin={onSpin} spinning reduced={false} />,
    );
    const button = screen.getByTestId("spin-button");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(button);
    expect(onSpin).not.toHaveBeenCalled();
  });

  it("spins when enabled", () => {
    const onSpin = vi.fn();
    render(<SpinButton onSpin={onSpin} reduced={false} />);
    fireEvent.click(screen.getByTestId("spin-button"));
    expect(onSpin).toHaveBeenCalledOnce();
  });

  it("has an accessible label", () => {
    render(<SpinButton onSpin={() => {}} reduced={false} />);
    expect(screen.getByLabelText("Spin the reels")).toBeDefined();
  });
});

describe("Lever", () => {
  it("is operable from the keyboard", () => {
    const onPull = vi.fn();
    render(<Lever onPull={onPull} reduced />);
    fireEvent.keyDown(screen.getByTestId("lever"), { key: "Enter" });
    expect(onPull).toHaveBeenCalledOnce();
  });

  it("does nothing when disabled", () => {
    const onPull = vi.fn();
    render(<Lever onPull={onPull} reduced disabled />);
    fireEvent.keyDown(screen.getByTestId("lever"), { key: "Enter" });
    expect(onPull).not.toHaveBeenCalled();
  });

  it("labels itself for screen readers", () => {
    render(<Lever onPull={() => {}} reduced />);
    expect(screen.getByLabelText("Pull the lever to spin")).toBeDefined();
  });
});

describe("Reel", () => {
  const symbols = [
    { key: "a", label: "Alpha" },
    { key: "b", label: "Bravo" },
    { key: "c", label: "Charlie" },
  ];

  it("announces its settled value", () => {
    render(
      <Reel
        kind="challenge"
        symbols={symbols}
        targetIndex={1}
        spinning={false}
        stopDelay={0}
        duration={10}
        reduced
      />,
    );
    expect(screen.getByLabelText(/Challenge reel: Bravo/)).toBeDefined();
  });

  it("reports settling in reduced-motion mode", async () => {
    const onSettled = vi.fn();
    render(
      <Reel
        kind="player1"
        symbols={symbols}
        targetIndex={0}
        spinning
        stopDelay={10}
        duration={10}
        reduced
        onSettled={onSettled}
      />,
    );
    await new Promise((r) => setTimeout(r, 220));
    expect(onSettled).toHaveBeenCalled();
  });
});

describe("PlayerCircle", () => {
  it("seats two players opposite each other", () => {
    expect(seatAngles(2)).toEqual([0, 180]);
  });

  it("spreads 3 to 8 players evenly", () => {
    for (const count of [3, 4, 5, 6, 7, 8]) {
      const angles = seatAngles(count);
      expect(angles).toHaveLength(count);
      expect(angles[0]).toBe(0);
      const gap = angles[1] - angles[0];
      expect(gap).toBeCloseTo(360 / count);
    }
  });

  it("renders a seat for every player", () => {
    const players = makeTestPlayers(7);
    render(<PlayerCircle players={players} radius={150} />);
    for (const player of players) {
      expect(screen.getByTestId(`seat-${player.id}`)).toBeDefined();
    }
  });
});

describe("TruthOrDareChoice", () => {
  it("offers truth, dare, mystery and a free pass", () => {
    const [player] = makeTestPlayers(1);
    const onChoose = vi.fn();
    render(<TruthOrDareChoice player={player} onChoose={onChoose} />);

    expect(screen.getByTestId("tod-truth")).toBeDefined();
    expect(screen.getByTestId("tod-dare")).toBeDefined();
    expect(screen.getByTestId("tod-mystery")).toBeDefined();
    expect(screen.getByText("No penalty, no explanation")).toBeDefined();

    fireEvent.click(screen.getByTestId("tod-pass"));
    expect(onChoose).toHaveBeenCalledWith("pass");
  });
});
