import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { analyzeEnvFiles } from "../src/analyzer.js";

test("reports missing, unused, and empty variables", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "env-diff-"));
  fs.writeFileSync(path.join(cwd, ".env.example"), "API_URL=\nDATABASE_URL=\n");
  fs.writeFileSync(path.join(cwd, ".env.local"), "API_URL=https://example.com\nEXTRA=\n");

  const result = analyzeEnvFiles({ cwd });

  assert.deepEqual(result.missing, ["DATABASE_URL"]);
  assert.deepEqual(result.unused, ["EXTRA"]);
  assert.deepEqual(result.empty, [{ key: "EXTRA", line: 2 }]);
});

test("can count process environment as provided", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "env-diff-"));
  fs.writeFileSync(path.join(cwd, ".env.example"), "API_URL=\nDATABASE_URL=\n");
  fs.writeFileSync(path.join(cwd, ".env.local"), "API_URL=https://example.com\n");

  const result = analyzeEnvFiles({
    cwd,
    includeProcessEnv: true,
    processEnv: {
      DATABASE_URL: "postgres://localhost"
    }
  });

  assert.deepEqual(result.missing, []);
});

