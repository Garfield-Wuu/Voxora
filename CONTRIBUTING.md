# Contributing

Use Node.js 22.12+ and npm. Run the following in a fresh checkout.

```sh
npm ci
npx playwright install chromium
npm test
npm run demo
```

The demo runs at http://127.0.0.1:4180/ . Restart the command after edits.

- Edit `src/live.ts` for transcript reconciliation, line wrapping and particle paths.
- Edit `src/render.ts` for canvas drawing. Keep the ASCII and dot views on the same motion model.
- Edit `src/index.ts` for the custom element lifecycle and accessible transcript.
- Edit `playground.html` for the offline demo. The local speech example has its own dependencies under `examples/local`.

Add browser tests for changes in behavior. For visual work, compare both variants at desktop and phone widths, include reduced motion, and attach a short recording made with synthetic input. Use a small reproducible phrase instead of sharing real conversations.

Run `npm run pages` when a change affects the hosted demo. Commit the resulting docs/index.html alongside the source. Keep models, generated packages and credentials out of Git.

## Releases

Update the package version, lockfile, release links and changelog. Test a clean checkout, run `npm pack`, and install the tarball in a fresh project. Attach the tarball, dist/voxora.js, dist/playground.html and checksums to the matching GitHub release.
