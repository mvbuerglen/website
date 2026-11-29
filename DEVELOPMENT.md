# Development

The website is statically generated using [Mastro](https://mastrojs.github.io/).

## Prerequisites

1. Latest Node.js runtime.
2. [PNPM](https://pnpm.io/) package manager.

Alternatively, this repo provides a pre-configured development environment with [Nix](https://nixos.org) and [Devenv](https://devenv.sh/).

## Commands

Run all commands in terminal:

| Command        | Aktion                                 |
| :------------- | :------------------------------------- |
| `pnpm install` | Install dependencies                   |
| `pnpm start`   | Start local server at `localhost:8000` |
| `pnpm check`   | Check source code for errors           |
| `pnpm build`   | Build the static website               |

## CI/CD

The project is setup on [GitHub](https://github.com/mvbuerglen/website) in its own organization.
Netlify will automatically deploy code from the `main` branch.
Dependabot is setup to update depencies once a week.

Deployment is triggered nightly to ensure correct rendering of past and upcoming concerts.
