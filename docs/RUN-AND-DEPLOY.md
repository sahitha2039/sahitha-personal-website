# Run and deploy

Needs Node 20.19 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-checks, then writes the site to dist/
npm run preview    # serves dist/ locally
```

## Deploy

`dist/` is a plain static site with relative paths, so it works at a domain root or in a sub-folder. Upload its contents to any static host (build command `npm run build`, output folder `dist`). There is no server, account, tracker or outside request.

## Change things

- Words, prop positions, walking paths and ambient effects: `src/data/story.ts`. Positions are percentages of the artwork.
- Artwork: edit the originals, then run `npm run assets`. It writes small web files to `public/` and never changes the originals.
- Résumé, tennis paper, fallback certificate: replace the file in `Extras/`, then run `npm run assets`.

## Test

```bash
npm test           # game rules, story data, certificate
npm run build
npm run test:e2e   # full play-throughs in Google Chrome
```

`node scripts/shots.mjs` plays the whole adventure at three sizes and refreshes `docs/screenshots` (needs `npx vite preview --host 127.0.0.1 --port 4173` running).

## Links worth knowing

- `#/quick` opens Quick Travel, for example `#/quick/inventors-workshop`.
- `#/text` is the whole site as plain accessible text.
