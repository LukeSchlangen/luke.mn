import type { TrendingSnapshot } from "../types.ts";

/**
 * Dynamic module loader for Trending Snapshots.
 *
 * To add a new trending snapshot:
 * Simply create a new file in `src/data/trending/snapshots/YYYY-MM-DD.ts`.
 * Do NOT modify index.ts!
 *
 * Vite's `import.meta.glob` automatically imports all date snapshot files
 * matching `YYYY-MM-DD.ts` at build time. This ensures that any number of
 * snapshots can be added across multiple feature branches without causing
 * merge conflicts.
 */

function isTrendingSnapshot(val: unknown): val is TrendingSnapshot {
  return (
    val !== null &&
    typeof val === "object" &&
    "date" in val &&
    "topics" in val &&
    Array.isArray((val as TrendingSnapshot).topics)
  );
}

const snapshotModules = import.meta.glob<Record<string, unknown>>(
  "./[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9].ts",
  { eager: true },
);

function loadSnapshots(): TrendingSnapshot[] {
  const snapshots: TrendingSnapshot[] = [];

  for (const mod of Object.values(snapshotModules)) {
    const candidate = isTrendingSnapshot(mod.default)
      ? mod.default
      : Object.values(mod).find(isTrendingSnapshot);

    if (candidate) {
      snapshots.push(candidate);
    }
  }

  // Sort snapshots by date descending (latest date first)
  return snapshots.sort((a, b) => b.date.localeCompare(a.date));
}

export const ALL_SNAPSHOTS: TrendingSnapshot[] = loadSnapshots();
