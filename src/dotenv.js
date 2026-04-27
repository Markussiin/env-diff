export function parseDotenv(source, fileLabel = "<input>") {
  const entries = [];
  const duplicates = [];
  const seen = new Map();
  const lines = source.split(/\r?\n/);

  lines.forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const trimmed = rawLine.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      return;
    }

    const normalized = trimmed.startsWith("export ") ? trimmed.slice(7).trimStart() : trimmed;
    const separatorIndex = normalized.indexOf("=");

    if (separatorIndex === -1) {
      entries.push({
        key: normalized,
        value: "",
        line: lineNumber,
        malformed: true,
        reason: "missing equals sign"
      });
      return;
    }

    const key = normalized.slice(0, separatorIndex).trim();
    const value = stripInlineComment(normalized.slice(separatorIndex + 1).trim());
    const malformed = !/^[A-Za-z_][A-Za-z0-9_]*$/.test(key);

    if (seen.has(key)) {
      duplicates.push({
        key,
        firstLine: seen.get(key),
        duplicateLine: lineNumber,
        file: fileLabel
      });
    }

    seen.set(key, lineNumber);
    entries.push({
      key,
      value: unquote(value),
      line: lineNumber,
      malformed,
      reason: malformed ? "invalid variable name" : undefined
    });
  });

  return { entries, duplicates };
}

function stripInlineComment(value) {
  let quote = null;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    const previous = value[index - 1];

    if ((char === "\"" || char === "'") && previous !== "\\") {
      quote = quote === char ? null : quote || char;
    }

    if (char === "#" && !quote && /\s/.test(value[index - 1] || "")) {
      return value.slice(0, index).trimEnd();
    }
  }

  return value;
}

function unquote(value) {
  if (value.length < 2) {
    return value;
  }

  const first = value[0];
  const last = value[value.length - 1];

  if ((first === "\"" && last === "\"") || (first === "'" && last === "'")) {
    return value.slice(1, -1);
  }

  return value;
}

