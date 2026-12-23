import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { renderGithubProfileReadme } from "../src/data/profile.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultTargetPath = path.resolve(
  __dirname,
  "../../LukeSchlangen/README.md",
);

const USAGE =
  "Usage: node scripts/sync-github-profile.mjs [--check] [--stdout] [--require-target] [--target <path>]";

function parseArgs(argv) {
  let check = false;
  let stdout = false;
  let requireTarget = false;
  let targetArg;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--") {
      continue;
    }
    if (arg === "--check") {
      check = true;
      continue;
    }
    if (arg === "--stdout") {
      stdout = true;
      continue;
    }
    if (arg === "--require-target") {
      requireTarget = true;
      continue;
    }
    if (arg === "--target") {
      const value = argv[i + 1];
      if (!value || value.startsWith("-")) {
        throw new Error(`Missing value for --target.\n${USAGE}`);
      }
      targetArg = value;
      i += 1;
      continue;
    }
    if (arg.startsWith("--target=")) {
      const value = arg.slice("--target=".length);
      if (!value) {
        throw new Error(`Missing value for --target.\n${USAGE}`);
      }
      targetArg = value;
      continue;
    }
    throw new Error(`Unknown argument: ${arg}\n${USAGE}`);
  }

  return { check, stdout, requireTarget, targetArg };
}

function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }

  const expected = renderGithubProfileReadme();

  if (options.stdout) {
    process.stdout.write(expected);
    return;
  }

  const hasCustomTarget = options.targetArg !== undefined;
  const targetPath = hasCustomTarget
    ? path.resolve(process.cwd(), options.targetArg)
    : defaultTargetPath;

  if (options.check) {
    if (!fs.existsSync(targetPath)) {
      if (hasCustomTarget || options.requireTarget) {
        console.error(
          `Target GitHub profile README not found at ${targetPath}.`,
        );
        process.exit(1);
      }
      console.log(
        `Companion repo not mounted at ${targetPath}; skipping GitHub profile README drift check.`,
      );
      return;
    }

    const actual = fs.readFileSync(targetPath, "utf8");
    if (actual === expected) {
      console.log(`${targetPath} is in sync with src/data/profile.ts.`);
      return;
    }

    console.error(
      `${targetPath} is out of sync with src/data/profile.ts. Run "pnpm profile:sync" to update it.`,
    );
    process.exit(1);
  }

  const parentDir = path.dirname(targetPath);
  if (!fs.existsSync(parentDir)) {
    console.error(
      `Companion directory not found at ${parentDir}. Mount ../LukeSchlangen, pass --target <path>, or use --stdout.`,
    );
    process.exit(1);
  }

  const existing = fs.existsSync(targetPath)
    ? fs.readFileSync(targetPath, "utf8")
    : undefined;

  if (existing === expected) {
    console.log(`${targetPath} is already up to date.`);
    return;
  }

  fs.writeFileSync(targetPath, expected, "utf8");
  console.log(`Updated ${targetPath} from src/data/profile.ts.`);
}

main();
