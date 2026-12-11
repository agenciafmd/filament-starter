import { execSync } from "child_process";
import { readFileSync } from "fs";

/**
 * Fails when package-lock.json is out of sync with package.json (for example, package.json
 * edited by hand or by `ncu -u` without `npm install`). Regenerates the lock without downloading
 * packages or running install scripts, so the lock is left fixed and only needs to be committed.
 * Runs with `npm run test:lock` (also part of `npm run test:lint`).
 */

const lockFile = "package-lock.json";

const before = readFileSync(lockFile, "utf8");

execSync(
    "npm install --package-lock-only --ignore-scripts --no-audit --no-fund",
    { stdio: "inherit" },
);

if (readFileSync(lockFile, "utf8") !== before) {
    console.error(
        `\n${lockFile} was out of sync with package.json and has been updated. Commit it.`,
    );
    process.exit(1);
}

console.log(`${lockFile} is in sync with package.json.`);
