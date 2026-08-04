import type { ChallengePack } from "@/types/challenge";
import { challengePackSchema, issuesFrom, type ValidationIssue } from "./schemas";

export type PackParseResult =
  | { ok: true; pack: ChallengePack }
  | { ok: false; issues: ValidationIssue[] };

/** Parses and validates a pack from a JSON string, with readable errors. */
export function parsePackJson(json: string): PackParseResult {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch (err) {
    return {
      ok: false,
      issues: [
        {
          path: "file",
          message: `That file is not valid JSON. ${
            err instanceof Error ? err.message : ""
          } Check for a missing comma or bracket.`,
        },
      ],
    };
  }

  const parsed = challengePackSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, issues: issuesFrom(parsed.error) };
  }

  return { ok: true, pack: { ...(parsed.data as ChallengePack), isCustom: true } };
}

export function packToJson(pack: ChallengePack): string {
  const { isCustom: _isCustom, ...rest } = pack;
  return JSON.stringify(rest, null, 2);
}

export function downloadPack(pack: ChallengePack): void {
  try {
    const blob = new Blob([packToJson(pack)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${pack.id}.reelordare.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch {
    /* download blocked — the user can still copy the JSON from the editor */
  }
}

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "custom-pack"
  );
}
