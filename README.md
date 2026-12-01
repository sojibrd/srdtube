# srdtube

Comparing YouTube videos on a topic by length, views or likes usually means
opening them one by one. srdtube searches videos by keyword and upload-date
range, or loads a whole playlist, and lets you sort the results by length,
upload date, views, likes or comments. It runs entirely in the browser: a
Next.js 16 static export with no server, calling the YouTube Data API directly.
A search costs 100 of the 10,000 daily quota units, so results load on demand
with "Load 50 more" instead of in a loop, and users can paste their own API
key, which is stored only in their own browser.

**Live:** https://sojibrd.github.io/srdtube/

| Route | Tool |
|---|---|
| `/` | Video Search — keyword + date range |
| `/playlist` | Playlist — a playlist URL or id |

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, static export
→ GitHub Pages. No server: every YouTube API call runs in the browser.

## API key

The app ships with a shared key so it works out of the box, but that key's
daily quota is shared by every visitor. Paste your own
[YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com)
key into the field and it is remembered in that browser only.

A search costs 100 quota units against a 10,000/day default, so pages are
loaded on demand ("Load 50 more") rather than fetched in a loop.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000 — the /srdtube basePath is production-only
npm run build   # static export into out/
```

Pushing to `master` deploys via `.github/workflows/deploy.yml`.

## History

This repo used to hold a jQuery + DataTables page, split across the branches
`master`, `youtube-video-search` and `youtube-playlist`. Both tools now live
here; `master` is the only active branch.
