# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Interactive technical documentation for a Volume-Adaptive StableSwap AMM Hook on Uniswap V4. It's a single-page React app with 15 interactive pages across 5 categories covering V4 architecture, StableSwap math, EWMA volume tracking, dynamic A parameter, and PD fee controller.

## Commands

- `npm run dev` — start dev server (http://localhost:5173)
- `npm run build` — production build to `dist/`
- `npm run preview` — preview production build

No test runner, linter, or formatter is configured.

## Architecture

**Single-file app**: Nearly all code lives in `src/App.jsx` (~700 lines). There are no external routing, state management, or charting libraries — zero runtime dependencies beyond React 18.

**Key structure in App.jsx:**
- **Design system constants** (`C` for colors, `F` for mono font) — used everywhere for consistent theming
- **Shared SVG primitives** (`SvgBox`, `SvgArrow`, `Badge`, `Path`, `Lbl`) — reusable building blocks for diagrams
- **Math helpers** (`stableSwapY`, `sigmoidMap`) — pure functions for curve calculations
- **Page components** — each is a self-contained function component, organized by category sections marked with comment headers (`// ═══`)
- **`CATEGORIES` array** — defines the navigation structure mapping category/tab IDs to components
- **`App` component** — minimal shell with category selector, sub-tab selector, and content area

**Styling**: All inline styles, no CSS files. Dark theme with `#06090f` background. Fonts loaded from Google Fonts in `index.html` (IBM Plex Sans + JetBrains Mono).

**All SVG diagrams are hand-drawn** — no charting library. Interactive visualizations use `useState`/`useMemo` with range sliders to control parameters.

## Build

Vite 6 with `@vitejs/plugin-react`. Base path set to `./` for relative asset paths (deployable to any subdirectory).
