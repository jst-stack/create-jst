# create-jst

[![npm](https://img.shields.io/npm/v/create-jst?style=flat-square)](https://www.npmjs.com/package/create-jst)
[![CI](https://img.shields.io/github/actions/workflow/status/jst-stack/create-jst/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/jst-stack/create-jst/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/jst-stack/create-jst/badge)](https://scorecard.dev/viewer/?uri=github.com/jst-stack/create-jst)

Create a web application from the [JST](https://github.com/jst-stack/jst) template.

```bash
npm create jst@latest my-app
```

The wizard derives application metadata from the project directory, so it only asks about choices that change generated output: package manager, CSS or SCSS Modules, dependency installation, and Git initialization.

```bash
npm create jst@latest my-app -- --yes
npm create jst@latest my-app -- --package-manager pnpm
npm create jst@latest my-app -- --dry-run
```

Use `--help` to view deterministic flags for automation.

## Supported versions

- create-jst runs on Node.js `>=22.14.0`
- Generated projects require Node.js `>=24.15.0 <25`

## Exported CLI

| Bin | Subcommands |
| --- | --- |
| `create-jst` | the initializer and `mcp setup` |
| `jst` | `jst migrate` |

## Documentation

- [Installation](https://github.com/jst-stack/jst/blob/main/docs/start/installation.md)
- [First project](https://github.com/jst-stack/jst/blob/main/docs/start/first-project.md)
- [Generators and their options](https://github.com/jst-stack/jst/blob/main/docs/reference/generators.md)
- [Command surfaces](https://github.com/jst-stack/jst/blob/main/docs/reference/cli-modes.md)
- [Migration path](https://github.com/jst-stack/jst/blob/main/docs/start/migration-path.md)
