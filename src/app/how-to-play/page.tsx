import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, SectionTitle } from "@/components/ui/Panel";

export const metadata = {
  title: "How to Play — Reel or Dare",
};

export default function HowToPlayPage() {
  return (
    <div className="min-h-dvh pb-16">
      <PageHeader title="How to Play" backHref="/" backLabel="Home" />

      <div className="ror-safe mx-auto mt-5 grid max-w-3xl gap-4">
        <Panel>
          <SectionTitle>The basics</SectionTitle>
          <ol className="space-y-2 text-sm leading-relaxed text-ink-dim">
            <li>1. Add between 2 and 8 players. Everyone shares one screen.</li>
            <li>2. Pick a mode, a format and the challenge packs you want.</li>
            <li>
              3. Pull the lever, press spin, or swipe the bottle. The game picks
              who plays and what happens.
            </li>
            <li>4. Complete it, or skip it. Either is fine.</li>
            <li>5. Pass the device to the next person and go again.</li>
          </ol>
        </Panel>

        <Panel>
          <SectionTitle>Modes</SectionTitle>
          <dl className="space-y-3 text-sm">
            <Entry term="Reel Mode">
              A slot machine picks the player, the challenge and the twist. Pull
              the lever or hit the big red button — both do the same thing.
            </Entry>
            <Entry term="Spin the Bottle">
              Sit in a circle. The bottle picks someone. Choose Traditional,
              Truth or Dare, Double Bottle, Pass the Bottle, Rapid Fire or
              Elimination.
            </Entry>
            <Entry term="Bottle + Reels">
              The signature mode. The bottle chooses who plays, then that person
              works the machine to find out what they are in for.
            </Entry>
            <Entry term="Group Party">
              Built for 3–8. Mixes solo, pair, versus, team, whole-group, voting
              and wildcard rounds so nobody sits idle.
            </Entry>
          </dl>
        </Panel>

        <Panel>
          <SectionTitle>Controls</SectionTitle>
          <ul className="space-y-2 text-sm leading-relaxed text-ink-dim">
            <li>
              <Key>Space</Key> spins. <Key>Enter</Key> marks a challenge
              complete. <Key>Esc</Key> pauses.
            </li>
            <li>
              Drag the lever down and let go. It only fires once you have pulled
              it past the halfway mark.
            </li>
            <li>
              Swipe the bottle in a circle. A harder flick spins it for longer.
            </li>
            <li>
              Everything is reachable by keyboard, and every control has a text
              label for screen readers.
            </li>
          </ul>
        </Panel>

        <Panel>
          <SectionTitle>Fair play</SectionTitle>
          <p className="text-sm leading-relaxed text-ink-dim">
            Selection is weighted rather than purely random: someone picked last
            round is much less likely to be picked again immediately, and players
            with fewer turns are nudged up the queue. Pairings that have already
            happened recently are penalised too. It stays unpredictable — this
            balances the odds, it does not guarantee equal turns. You can switch
            it off in setup for pure random selection.
          </p>
        </Panel>

        <Panel>
          <SectionTitle>Skipping and comfort</SectionTitle>
          <ul className="space-y-2 text-sm leading-relaxed text-ink-dim">
            <li>· Skip is always available and always free. No points lost, no forfeit.</li>
            <li>· You never have to explain a skip.</li>
            <li>· Reroll gives a different challenge for the same round.</li>
            <li>· Pause lets you change intensity, disable categories, edit anyone&apos;s comfort settings, or remove a player.</li>
            <li>· Each player has their own settings for contact, romance, personal questions and drinking prompts. Those always win over the host&apos;s settings.</li>
          </ul>
        </Panel>

        <Panel>
          <SectionTitle>After Dark</SectionTitle>
          <p className="text-sm leading-relaxed text-ink-dim">
            After Dark is a separate 18+ section with its own packs and its own
            controls. Standard games can never load adult content. Entering
            requires confirming everyone playing is 18 or over, and that
            confirmation only lasts for the current browser session.
          </p>
          <Link
            href="/after-dark"
            className="mt-3 inline-block text-sm text-accent-soft underline-offset-4 hover:underline"
          >
            Read the After Dark controls →
          </Link>
        </Panel>

        <Panel>
          <SectionTitle>A note on the theme</SectionTitle>
          <p className="text-sm leading-relaxed text-ink-dim">
            The slot machine is decoration. There is no betting, no wagering, no
            virtual currency, no deposits and no prizes of any kind. Nothing in
            this game costs or wins money.
          </p>
        </Panel>
      </div>
    </div>
  );
}

function Entry({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="ror-display text-sm text-trim">{term}</dt>
      <dd className="mt-1 leading-relaxed text-ink-dim">{children}</dd>
    </div>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-md border border-white/20 bg-white/5 px-1.5 py-0.5 font-mono text-[0.7rem] text-ink">
      {children}
    </kbd>
  );
}
