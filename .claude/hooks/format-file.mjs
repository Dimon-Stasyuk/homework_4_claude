// PostToolUse hook: formats the file that Claude has just edited or written.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { text } from "node:stream/consumers";
import path from "node:path";

const projectDir = path.resolve(import.meta.dirname, "../..");
const prettier = path.join(projectDir, "node_modules/prettier/bin/prettier.cjs");

const input = JSON.parse(await text(process.stdin));
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

const relativePath = path.relative(projectDir, path.resolve(projectDir, filePath));
const isOutsideProject =
  relativePath.split(path.sep)[0] === ".." || path.isAbsolute(relativePath);

// Without node_modules (a fresh clone) there is nothing to run.
if (isOutsideProject || !existsSync(prettier)) process.exit(0);

// Prettier itself skips files from .prettierignore and unknown file types.
const result = spawnSync(
  process.execPath,
  [prettier, "--write", "--ignore-unknown", "--log-level=warn", "--", relativePath],
  { cwd: projectDir, encoding: "utf8" },
);

if (result.status !== 0) {
  // Exit code 2 shows stderr to Claude, for example on a syntax error.
  console.error(result.stderr || result.error?.message);
  process.exit(2);
}
