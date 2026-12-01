# ZeroMoney

**ZeroMoney** is a two-player hot-seat strategy game about covert financing and corporate financial intelligence. The **Hackers** must fund their hidden collective leader, while the **Corporation** traces transactions, exposes the network, and freezes suspicious funds.

Built with strict TypeScript, React 18, Vite, SVG, Vitest, and Playwright. The interface supports **English and Russian** and uses a dark neon visual style.

![ZeroMoney gameplay](docs/screenshot.png)

## Features

- Complete local hot-seat game with privacy-protected player handoffs.
- Bank and hawala networks with custom routes, slow connections, rerouting, and couriers.
- Persistent bank tracing, one-hop hawala tracing, and courier intelligence breaks.
- Ten corporate analysts with observation, tracing, freezing, and lockdown assignments.
- Seeded false leads and progressive network/hacker revelation.
- Collective upkeep, five-turn funding checks, insolvency, leader funding, and leader exposure.
- Full English/Russian localization, including board labels, validation, and event logs.
- Accessible rules dialog, keyboard focus states, reduced-motion support, and rematches.

The 13-institution board is an original reconstruction. Online accounts and server multiplayer are not included.

## Quick start

### Requirements

- Node.js 20 or newer
- npm 10 or newer
- Chrome for browser end-to-end tests

### Install and run

```bash
git clone git@github.com:sasha237/ZeroMoney.git
cd ZeroMoney
npm install
npm run dev
```

Open **http://localhost:5173**. Use the **RU/EN** switch between **?** and **New game** on either the title or gameplay screen.

## How to play

### Hackers

Move money from the Sponsor to three hackers and raise the secret collective leader’s balance to **$25,000**. Create up to five transfers per turn, choose their routes, reroute active funds, and hire couriers to break corporate tracking. Every hacker loses $1,000 per turn and must retain at least $5,000 at each five-turn checkpoint.

### Corporation

Deploy ten analysts across the visible network. Observe institutions to detect arrivals on the following turn, trace signals to reveal institutions and hackers, freeze bank transfers, or lock down hawalas. Correctly expose the leader, exhaust the Hackers’ financing, or force a failed funding checkpoint to win. An incorrect identification immediately loses the game.

The in-game **?** dialog contains the complete quick reference. The reconstructed source rules are in [`docs/restored-rules.md`](docs/restored-rules.md).

## Development

```bash
npm run dev          # Vite development server
npm test             # Engine, store, probability, and localization tests
npm run typecheck    # Strict TypeScript across both workspaces
npm run build        # Engine declarations followed by production client
npm run preview      # Preview the production client
npm run test:e2e     # Chrome playthroughs; Vite starts automatically
```

The Playwright configuration launches Vite through the current Node.js executable and uses installed Chrome (`channel: 'chrome'`); it does not download a browser.

## Project structure

```text
packages/
  engine/
    src/          Deterministic rules, board, seeded PRNG, validation, redaction
    test/         Mechanics and probability tests
  client/
    src/          React hot-seat store, SVG board, controls, EN/RU localization
    test/         Store and translation tests
e2e/               Real Chrome gameplay and language-switch tests
docs/
  screenshot.png   Current gameplay screenshot
  restored-rules.md
```

## Technology

- npm workspaces and strict TypeScript
- Dependency-free deterministic game engine
- React 18 + Vite client
- SVG network visualization and CSS neon effects
- Vitest unit/mechanics tests
- Playwright browser tests

## Acknowledgments

ZeroMoney is based on the restored mechanics of **Follow the Money** by Global ECCO / Naval Postgraduate School. The implementation, reconstructed board, Corporation/Hackers retheme, and Russian localization are contained in this repository.
