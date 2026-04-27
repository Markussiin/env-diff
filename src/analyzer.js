import fs from "node:fs";
import path from "node:path";
import { parseDotenv } from "./dotenv.js";

export function analyzeEnvFiles(options) {
  const {
    cwd,
    templatePath = ".env.example",
    targetPath = ".env.local",
    includeProcessEnv = false,
    processEnv = {}
  } = options;

  const template = readEnvFile(cwd, templatePath);
  const target = readEnvFile(cwd, targetPath);
  const templateKeys = new Set(template.entries.filter((entry) => !entry.malformed).map((entry) => entry.key));
  const targetKeys = new Set(target.entries.filter((entry) => !entry.malformed).map((entry) => entry.key));
  const processKeys = includeProcessEnv ? new Set(Object.keys(processEnv)) : new Set();
  const availableKeys = new Set([...targetKeys, ...processKeys]);

  return {
    files: {
      template: template.file,
      target: target.file
    },
    counts: {
      expected: templateKeys.size,
      provided: targetKeys.size,
      process: processKeys.size
    },
    missing: [...templateKeys].filter((key) => !availableKeys.has(key)).sort(),
    unused: [...targetKeys].filter((key) => !templateKeys.has(key)).sort(),
    empty: target.entries
      .filter((entry) => !entry.malformed && entry.value === "")
      .map((entry) => ({ key: entry.key, line: entry.line }))
      .sort(byKey),
    duplicates: [...template.duplicates, ...target.duplicates].sort((a, b) => a.key.localeCompare(b.key)),
    malformed: [...template.entries, ...target.entries]
      .filter((entry) => entry.malformed)
      .map((entry) => ({
        key: entry.key,
        line: entry.line,
        reason: entry.reason
      }))
      .sort(byKey),
    valid: true
  };
}

function readEnvFile(cwd, relativePath) {
  const file = path.resolve(cwd, relativePath);

  if (!fs.existsSync(file)) {
    return {
      file,
      entries: [],
      duplicates: []
    };
  }

  const parsed = parseDotenv(fs.readFileSync(file, "utf8"), relativePath);

  return {
    file,
    ...parsed
  };
}

function byKey(left, right) {
  return left.key.localeCompare(right.key);
}

