# Installation

## Requirements
Node.js 20+ and npm.

## Develop
```bash
npm install
npm run dev
```
If `npm install` fails with peer-dependency errors on your npm version, use `npm install --legacy-peer-deps`.

## Build and run offline
```bash
npm run build
npm run preview     # or serve the dist/ folder with any static server
```
The build is fully static with relative asset paths (`base: './'`) and makes no network requests, so it keeps working with no internet connection once built. Serve it over HTTP (ES modules do not load from `file://` in most browsers).

## Test
```bash
npm test        # single run
npm run test:watch
npm run lint
```

## Data
Game history and settings live in your browser's `localStorage` (`top10arcade.history`, `top10arcade.settings`). Clear history from **Settings**.
