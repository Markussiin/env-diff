import { analyzeEnvFiles } from "./analyzer.js";
import { formatReport } from "./reporter.js";

export async function runCli(args, io) {
  const options = parseArgs(args);

  if (options.help) {
    io.stdout.write(helpText());
    return;
  }

  const result = analyzeEnvFiles({
    cwd: io.cwd,
    templatePath: options.template,
    targetPath: options.target,
    includeProcessEnv: options.process,
    processEnv: io.env
  });

  io.stdout.write(formatReport(result, { color: options.color }));

  if (result.missing.length > 0 || result.malformed.length > 0) {
    process.exitCode = 1;
  }
}

export function parseArgs(args) {
  const options = {
    template: ".env.example",
    target: ".env.local",
    process: false,
    color: !process.env.NO_COLOR,
    help: false
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--template") {
      options.template = readValue(args, ++index, arg);
    } else if (arg === "--target") {
      options.target = readValue(args, ++index, arg);
    } else if (arg === "--process") {
      options.process = true;
    } else if (arg === "--no-color") {
      options.color = false;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function readValue(args, index, flag) {
  const value = args[index];

  if (!value || value.startsWith("--")) {
    throw new Error(`${flag} requires a value`);
  }

  return value;
}

function helpText() {
  return `env-diff

Compare a template env file with a local env file.

Usage:
  env-diff [options]

Options:
  --template <path>  Template file to compare from (default: .env.example)
  --target <path>    Target file to inspect (default: .env.local)
  --process          Treat current process.env keys as provided values
  --no-color         Disable ANSI colors
  -h, --help         Show help

Examples:
  env-diff
  env-diff --template .env.example --target .env.production
  env-diff --process
`;
}

