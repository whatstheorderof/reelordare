import { describe, expect, it } from "vitest";
import { BUILT_IN_PACKS, STANDARD_PACKS, ADULT_PACKS } from "@/data/challenges";
import { challengePackSchema } from "@/lib/validation/schemas";
import { packToJson, parsePackJson, slugify } from "@/lib/validation/pack-io";

describe("shipped packs", () => {
  it("every built-in pack validates against the schema", () => {
    for (const pack of BUILT_IN_PACKS) {
      const result = challengePackSchema.safeParse(pack);
      if (!result.success) {
        throw new Error(
          `${pack.id} failed validation: ${JSON.stringify(result.error.issues, null, 2)}`,
        );
      }
      expect(result.success).toBe(true);
    }
  });

  it("standard packs ship at least 20 challenges each", () => {
    for (const pack of STANDARD_PACKS) {
      expect(pack.challenges.length).toBeGreaterThanOrEqual(20);
    }
  });

  it("adult packs are all marked as adult", () => {
    for (const pack of ADULT_PACKS) {
      expect(pack.audience).toBe("adult");
      expect(pack.challenges.every((c) => c.audience === "adult")).toBe(true);
    }
  });

  it("uses globally unique challenge ids", () => {
    const ids = new Set<string>();
    for (const pack of BUILT_IN_PACKS) {
      for (const challenge of pack.challenges) {
        expect(ids.has(challenge.id)).toBe(false);
        ids.add(challenge.id);
      }
    }
  });

  it("marks every challenge as skippable", () => {
    for (const pack of BUILT_IN_PACKS) {
      for (const challenge of pack.challenges) {
        expect(challenge.allowsSkip).toBe(true);
      }
    }
  });

  it("keeps the family-friendly pack free of romance, drinking and personal probes", () => {
    const pack = STANDARD_PACKS.find((p) => p.id === "family-friendly")!;
    for (const challenge of pack.challenges) {
      expect(challenge.requiresRomanticInteraction).toBe(false);
      expect(challenge.includesDrinking).toBe(false);
      expect(challenge.tags).not.toContain("personal");
    }
  });

  it("tags every contact and romance prompt so preferences can filter them", () => {
    for (const pack of BUILT_IN_PACKS) {
      for (const challenge of pack.challenges) {
        if (challenge.requiresPhysicalContact) {
          expect(challenge.tags).toContain("contact");
        }
        if (challenge.requiresRomanticInteraction) {
          expect(challenge.tags).toContain("romantic");
        }
      }
    }
  });
});

describe("pack import and export", () => {
  const pack = STANDARD_PACKS[0];

  it("round-trips through JSON", () => {
    const result = parsePackJson(packToJson(pack));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.pack.id).toBe(pack.id);
      expect(result.pack.challenges).toHaveLength(pack.challenges.length);
      expect(result.pack.isCustom).toBe(true);
    }
  });

  it("explains malformed JSON rather than throwing", () => {
    const result = parsePackJson("{ not json ");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues[0].message).toMatch(/not valid JSON/i);
    }
  });

  it("rejects a pack with no challenges", () => {
    const result = parsePackJson(
      JSON.stringify({ ...pack, challenges: [] }),
    );
    expect(result.ok).toBe(false);
  });

  it("rejects adult challenges hidden inside a standard pack", () => {
    const smuggled = {
      ...pack,
      audience: "standard",
      challenges: [
        { ...pack.challenges[0], audience: "adult", category: "after-dark" },
      ],
    };
    const result = parsePackJson(JSON.stringify(smuggled));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(
        result.issues.some((i) => /standard pack/i.test(i.message)),
      ).toBe(true);
    }
  });

  it("rejects duplicate challenge ids", () => {
    const dupes = {
      ...pack,
      challenges: [pack.challenges[0], pack.challenges[0]],
    };
    const result = parsePackJson(JSON.stringify(dupes));
    expect(result.ok).toBe(false);
  });

  it("rejects an invalid pack id", () => {
    const result = parsePackJson(JSON.stringify({ ...pack, id: "Not Valid!" }));
    expect(result.ok).toBe(false);
  });

  it("rejects min players above max players", () => {
    const result = parsePackJson(
      JSON.stringify({ ...pack, minimumPlayers: 8, maximumPlayers: 2 }),
    );
    expect(result.ok).toBe(false);
  });

  it("slugifies titles into safe ids", () => {
    expect(slugify("My Great Pack!")).toBe("my-great-pack");
    expect(slugify("   ")).toBe("custom-pack");
  });
});
