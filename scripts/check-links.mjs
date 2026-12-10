// Check the docs' own links and #anchors offline with lychee, using the
// settings in lychee.toml. Links to other sites are left to the weekly Check
// Links workflow.
//   node scripts/check-links.mjs    (npm run check:links)
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const args = ["--config", "lychee.toml", "--offline", "--no-progress", "docs"];

// Report whether a command runs from PATH
function found(command) {
  return !spawnSync(command, ["--version"], { stdio: "ignore" }).error;
}

// Use lychee from PATH, or from nixpkgs through Nix
let command;
if (found("lychee")) command = ["lychee", ...args];
else if (found("nix"))
  command = [
    "nix",
    "--extra-experimental-features",
    "nix-command flakes",
    "shell",
    "nixpkgs#lychee",
    "-c",
    "lychee",
    ...args,
  ];
else {
  console.error(
    "check:links runs lychee. Install it with Homebrew (brew install lychee), Cargo (cargo install lychee) or a release binary from https://github.com/lycheeverse/lychee/releases.",
  );
  process.exit(1);
}

const { status, error } = spawnSync(command[0], command.slice(1), { cwd: root, stdio: "inherit" });
if (error) throw error;
process.exit(status ?? 1);
