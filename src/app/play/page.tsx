"use client";

import { MODE_CARDS } from "@/data/modes";
import { ModeCard } from "@/components/menu/ModeCard";
import { PageHeader } from "@/components/layout/PageHeader";

export default function PlayPage() {
  return (
    <div className="min-h-dvh pb-16">
      <PageHeader
        title="Choose a Mode"
        subtitle="Pick how the game decides who plays and what happens."
        backHref="/"
        backLabel="Home"
      />

      <div className="ror-safe mx-auto mt-6 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODE_CARDS.map((card, i) => (
          <ModeCard key={card.id} card={card} index={i} />
        ))}
      </div>

      <p className="ror-safe mx-auto mt-8 max-w-6xl text-xs leading-relaxed text-ink-faint">
        After Dark is a separate 18+ section with its own packs and its own
        safety controls. Standard modes never load adult content.
      </p>
    </div>
  );
}
