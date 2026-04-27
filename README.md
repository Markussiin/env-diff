# env-diff

`env-diff` is a small dependency-free CLI that compares environment variable files and reports configuration drift before it breaks a local setup, deployment, or CI job.

I built this project for fun as a practical developer utility: the kind of small tool that saves time when juggling multiple apps, branches, and deployment targets.

## Features

- Compare `.env.example` against `.env.local` or any target file.
- Report missing required variables.
- Flag variables that exist locally but are not documented in the template.
- Detect empty values, duplicate declarations, and malformed variable names.
- Optionally treat `process.env` as a source of provided values.
- Runs without third-party runtime dependencies.

## Quick Start

```bash
npm install
npm test
node bin/env-diff.js --help
```

Try it in a project that has `.env.example` and `.env.local`:

```bash
node /path/to/env-diff/bin/env-diff.js
```

Or compare custom files:

```bash
node bin/env-diff.js --template .env.example --target .env.production
```

Run the included example:

```bash
node bin/env-diff.js --template examples/template.env --target examples/local.env --no-color
```

## CLI Usage

```bash
env-diff [options]
```

Options:

| Option | Description |
| --- | --- |
| `--template <path>` | Template file to compare from. Defaults to `.env.example`. |
| `--target <path>` | Target file to inspect. Defaults to `.env.local`. |
| `--process` | Treat current `process.env` keys as provided values. |
| `--no-color` | Disable ANSI colors. |
| `-h, --help` | Show help. |

## Example Output

```text
env-diff report
Template: C:\project\.env.example
Target:   C:\project\.env.local

FAIL expected 4, provided 3

FAIL Missing required variables
  - DATABASE_URL

WARN Unused target variables
  - OLD_API_TOKEN
```

## How It Works

The CLI parses dotenv-style files into structured entries, then compares the key sets from the template, target, and optionally the current process environment. The analyzer returns a plain JavaScript result object, while the reporter formats that object for the terminal.

Project layout:

```text
bin/env-diff.js       CLI entrypoint
src/cli.js           argument parsing and command orchestration
src/dotenv.js        dotenv parser
src/analyzer.js      comparison logic
src/reporter.js      terminal report formatting
test/                node:test coverage
```

## Development

```bash
npm test
npm run check
```

This project intentionally avoids runtime dependencies so it is easy to inspect, run, and adapt.

## Roadmap

- JSON output for CI integrations.
- Config file support for repeated comparisons.
- Suggested `.env.example` patch output.
- GitHub Action wrapper.

## License

MIT
