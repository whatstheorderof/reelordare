# Reel or Dare

**Spin it. Reel it. Do it.**
A game by zaney.dev

A casino-styled party game for 2–8 players on one shared screen. A slot machine
picks who plays and what happens, a traditional bottle picks who's up, and a
hybrid mode chains the two together.

> The casino styling is decoration only. There is no betting, wagering, virtual
> currency, deposit, cash prize or financial reward of any kind anywhere in this
> game.

---

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script              | What it does                            |
| ------------------- | --------------------------------------- |
| `npm run dev`       | Dev server                              |
| `npm run build`     | Production build                        |
| `npm start`         | Serve the production build              |
| `npm run typecheck` | `tsc --noEmit`                          |
| `npm test`          | Vitest unit suite                       |
| `npm run test:e2e`  | Playwright end-to-end suite             |

Playwright needs browsers installed once: `npx playwright install --with-deps`.

## Deploying to Vercel

No configuration needed. Push the repo, import it in Vercel, and it builds with
the default Next.js preset. There is no backend, no database and no environment
variable to set — everything runs client-side and persists to `localStorage`.

`@vercel/analytics` is wired into the root layout. It is inert outside a Vercel
deployment, so local development and the test suite are unaffected.

```bash
git init && git add -A && git commit -m "Reel or Dare v1"
git remote add origin <your-repo-url>
git push -u origin main
```

## Modes

| Mode                | What it is                                                                 |
| ------------------- | -------------------------------------------------------------------------- |
| **Reel Mode**       | Slot machine picks player, challenge, difficulty and modifier.              |
| **Spin the Bottle** | Circle layout with six sub-modes: Traditional, Truth or Dare, Double Bottle, Pass the Bottle, Rapid Fire, Elimination. |
| **Bottle + Reels**  | The signature mode. Bottle picks who; the machine picks what.               |
| **Group Party**     | Solo, pair, versus, team, whole-group, voting and wildcard rounds mixed together. |

Formats: Quick (10 rounds), Full Party (25, with a rising intensity ramp),
Endless, Elimination, and Custom.

## Architecture

```
src/
  app/                  routes (App Router)
  components/
    reels/              SlotMachine, Reel, Lever, SpinButton, CabinetLights
    bottle/             BottleBoard, Bottle, PlayerCircle, TruthOrDareChoice
    game/               RoundController, ResultScreen, Scoreboard, PauseMenu
    safety/             AgeGate, ComfortSettings, SkipControls
    players/            PlayerToken, PlayerSetup, PlayerEditor
    challenges/         ChallengeTimer, PackSelector
    ui/, layout/        design-token primitives
  data/
    challenges/         standard/ and after-dark/ packs (content, not logic)
    themes/             8 skins as CSS custom-property maps
    cosmetics/          bottle skins
  lib/
    game/               selection-engine, round-generator, fairness, teams,
                        scoring, challenge-filter, seeded-random
    validation/         Zod schemas, pack import/export
    audio/              procedural Web Audio engine
    storage/            failure-tolerant localStorage wrapper
  store/                Zustand game + settings stores
  types/                game, challenge, player
  tests/                Vitest unit suite
e2e/                    Playwright specs
```

### Result before animation

Nothing is ever decided by where a reel visually lands. Each round:

1. A seed is derived: `sessionSeed:roundNumber`.
2. `generateRound()` produces the complete result — players, challenge,
   modifier, teams — plus reel strips with the real result already placed at a
   known `targetIndex`.
3. The result is stored.
4. Only then do the reels or the bottle animate toward it.

Every round is therefore reproducible in a test from its seed alone. The bottle
simulates physics visually, but its landing angle is derived from the stored
result and always respects exclusions.

### Fair selection

Selection is weighted, not naively random:

```
baseWeight             = 1
recentSelectionPenalty = 0.2 if picked in the previous round, else 1
selectionBalance       = 1 / max(1, selectionCount)
finalWeight            = baseWeight × recentSelectionPenalty × selectionBalance
```

Weights are normalised before selection. Pairs additionally remove the first
player from the pool, drop excluded pairings, and penalise pairings that
happened recently (harder for more recent and more frequent repeats).

This balances the odds — it does not guarantee equal turns, and the UI never
claims it does. Hosts can turn it off for pure random selection.

### Adult content separation

Adult content is gated in three independent places:

1. `packsForAudience()` only returns adult packs when the session audience is
   `"adult"`.
2. `buildChallengePool()` strips any adult challenge from a standard pool even
   if an adult pack id is somehow requested.
3. `isAudienceAllowed()` re-checks every challenge during filtering.

The Zod pack schema also refuses to validate a `standard` pack containing an
adult challenge, so a hand-edited or imported pack cannot smuggle content in.
Unit tests cover all four paths.

### Consent and comfort

- Skip is the same size and weight as Complete, always available, never costs a
  point, never triggers a forfeit, never asks for a reason.
- Each player has their own settings for physical contact, romantic prompts,
  personal questions and drinking prompts. A single player's preference vetoes a
  challenge for the whole round.
- The pause menu can change intensity, disable a category, edit anyone's
  comfort settings, sit someone out or remove them entirely, mid-game.
- The 18+ gate is a self-declaration stored for the browser session only. It is
  not, and is not presented as, age verification.

### Accessibility

Full keyboard operation (Space spins, Enter completes, Esc pauses; the lever
takes Enter/Space/ArrowDown), visible focus rings, ARIA labels on every control,
a polite live region announcing selected players and challenge text, 44px
minimum touch targets, and state never conveyed by colour alone.

Reduced motion is honoured from both `prefers-reduced-motion` and an in-app
setting. When active: no cabinet shake, no reel blur, shortened spins, a single
bottle rotation, and confetti replaced with a static highlight.

## Extending

**Add a challenge pack** — create a file in `src/data/challenges/standard/`
using `packBuilder`, then register it in `src/data/challenges/index.ts`. Content
lives entirely outside the engine.

**Add a theme** — add an entry to `THEMES` in `src/data/themes/themes.ts`. Only
CSS custom properties; no component changes needed. Eleven ship: eight dark
(Neon Arcade, Classic Vegas, Luxury Casino, Retro 1980s, Beach Bar, Pirate,
Magic, Disco) and three light (Daylight Arcade, Parlour Ivory, Candy Club).

Two token groups make a single component tree work in both schemes:

| Token | Purpose |
| ----- | ------- |
| `--ror-veil` | Tint for hairline borders and subtly raised fills. White in dark themes, black in light ones, so one `border-veil/10` reads correctly either way. |
| `--ror-field` / `--ror-well` | Input background, and the recessed surface behind the reels and toggle tracks. |
| `--ror-on-trim` / `--ror-on-neon` / `--ror-on-accent` | Foregrounds guaranteed to contrast against those fills; they flip between schemes. |
| `--ror-glow` / `--ror-glow-strong` | Bloom alpha. A glow that reads as light on a dark background reads as a smudge on a pale one. |

`src/tests/themes.test.ts` asserts WCAG 2.1 contrast for every token pair in
every theme, so a new theme cannot ship with unreadable text.

**Add online rooms (v2)** — the game state is a single serialisable object
(`GameState`) and every round is derived from a seed. A room server needs only
to broadcast the seed and the round number; each client regenerates the
identical round locally. `src/lib/storage/` is the only place that assumes
local persistence.

## Version one scope

Included: splash, 2–8 player setup with avatars and per-player comfort settings,
all four modes, lever and button, 3/4/5-reel layouts, six standard packs
(20+ challenges each), three After Dark packs behind an age gate, fair
selection, local session persistence, eight themes, nine bottle skins,
procedural audio, reduced motion, PWA install and offline play, custom pack
editor with JSON import/export, unit and e2e tests.

Not included by design: accounts, online rooms, phone joining, public pack
sharing, payments, ads.
