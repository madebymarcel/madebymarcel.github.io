# Made by Marcel

Personal frontend developer portfolio, built with Angular and statically prerendered for GitHub Pages.

## Development

Requires Node.js 24.15+ and npm.

```sh
npm ci
npm start
```

The public site is one scrolling page with Home, About, Experience and Contact sections. A fixed bookmark rail links to each content section and contains the theme switch. The old page URLs redirect to their matching section anchors. Styling lives in ordinary global and component CSS/SCSS.

## Checks

```sh
npm run lint
npm run typecheck
npm run format:check
npm run test:unit
npm run build
npx playwright install chromium webkit
npm run test:e2e
```

Pull requests and main builds run a small desktop Chromium and mobile WebKit smoke suite. The scheduled or manually triggered workflow also runs the full cross-browser suite and Lighthouse. GitHub Pages deploys after validation on main.

Earlier experiments are preserved in the [archive branch](https://github.com/madebymarcel/madebymarcel.github.io/tree/archive/portfolio-experiments-2026-12-03).

The original WebGL water homepage is preserved in the [water archive branch](https://github.com/madebymarcel/madebymarcel.github.io/tree/archive/homepage-water-2026-12-04).
