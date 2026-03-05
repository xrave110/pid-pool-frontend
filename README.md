# Volume-Adaptive StableSwap Hook — Interactive Documentation

Interactive technical documentation for a Volume-Adaptive StableSwap AMM Hook on Uniswap V4.

**15 interactive pages** across 5 categories: V4 Architecture, StableSwap Math, Volume Tracking, A Parameter Dynamics, and PD Fee Controller.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Deploy

### Vercel (recommended)

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import the repository
4. Vercel auto-detects Vite — click **Deploy**
5. Done. You get a URL like `stableswap-docs.vercel.app`

### Netlify

1. Push this repo to GitHub
2. Go to [app.netlify.com](https://app.netlify.com)
3. Click **Add new site → Import an existing project**
4. Select the repository
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Click **Deploy**

### Manual / Self-hosted

```bash
npm run build
```

Upload the `dist/` folder to any static hosting (S3, Cloudflare Pages, GitHub Pages, etc.).

## Contents

| Category | Pages | What it covers |
|---|---|---|
| V4 Architecture | 6 | Normal swap flow, hook swap flow, curve morphing, delta settlement, V4 benefits, architecture comparison |
| StableSwap Math | 2 | Interactive curve with A slider, Newton's method convergence visualizer |
| Volume Tracking | 2 | EWMA vs TWAV comparison, fast/slow EWMA derivative signal |
| A Parameter | 4 | Timing & rate limits, sigmoid mapping functions, PID vs direct comparison, PID deep dive with anti-windup |
| Fee Controller | 1 | PD controller with interactive volume/derivative sliders |

## Tech Stack

- **Vite** — build tool
- **React 18** — UI framework
- **Zero dependencies** — no charting libraries, all SVG is hand-drawn

## Related Documents

- `Volume-Adaptive-StableSwap-Hook-Requirements-v1.1.md` — full requirements specification
- `Volume-Adaptive-StableSwap-Hook-Requirements-v1.1.docx` — same, formatted for Word

## License

Confidential. Not for public distribution without permission.
