export function formatReport(result, options = {}) {
  const lines = [];
  const useColor = options.color !== false;
  const mark = {
    ok: color("OK", "green", useColor),
    warn: color("WARN", "yellow", useColor),
    fail: color("FAIL", "red", useColor)
  };

  const hasProblems = result.missing.length > 0 || result.malformed.length > 0 || result.duplicates.length > 0;

  lines.push("env-diff report");
  lines.push(`Template: ${result.files.template}`);
  lines.push(`Target:   ${result.files.target}`);
  lines.push("");
  lines.push(`${hasProblems ? mark.fail : mark.ok} expected ${result.counts.expected}, provided ${result.counts.provided}`);

  section(lines, "Missing required variables", result.missing, mark.fail);
  section(lines, "Unused target variables", result.unused, mark.warn);
  section(lines, "Empty target values", result.empty.map((item) => `${item.key} (line ${item.line})`), mark.warn);
  section(
    lines,
    "Duplicate declarations",
    result.duplicates.map((item) => `${item.key} in ${item.file} (lines ${item.firstLine}, ${item.duplicateLine})`),
    mark.warn
  );
  section(lines, "Malformed entries", result.malformed.map((item) => `${item.key} (line ${item.line}: ${item.reason})`), mark.fail);

  if (!hasProblems && result.unused.length === 0 && result.empty.length === 0) {
    lines.push("");
    lines.push(`${mark.ok} no drift detected`);
  }

  return `${lines.join("\n")}\n`;
}

function section(lines, title, items, label) {
  if (items.length === 0) {
    return;
  }

  lines.push("");
  lines.push(`${label} ${title}`);
  for (const item of items) {
    lines.push(`  - ${item}`);
  }
}

function color(value, name, enabled) {
  if (!enabled) {
    return value;
  }

  const codes = {
    green: 32,
    yellow: 33,
    red: 31
  };

  return `\u001B[${codes[name]}m${value}\u001B[0m`;
}

