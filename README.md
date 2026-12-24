# Mayfly deck

The interactive pitch page for [Mayfly](https://www.linkedin.com/company/mayflyy/), automatic preview environments for GitHub pull requests.

Live at https://mayflydeck.vercel.app

## Run locally

Needs Node.js 20+ (or Bun).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build in dist/
```

## Changing the demo server address

All links to the Mayfly site read one value, `VITE_DEMO_URL`. "Book a demo" and "Contact us" open its `/contact` page.
Set it in `.env` locally (see `.env.example`) and in the Vercel project's environment variables, then redeploy.
If it isn't set, the deck falls back to the address in `src/config.ts`.

## Film sound

The narration and music are one file, `public/audio/mayfly-film.mp3` (3 minutes, the same length as the film).
The film opens silent because browsers block sound until a visitor clicks; "Play with sound" starts it from the beginning.

To use a different recording, replace that file and keep each line inside its chapter.
The chapter times (`VIDEO_CHAPTERS`) and the spoken lines shown as captions (`FILM_CAPTIONS`) are in `src/data/launchVideoData.ts`.
