# Vassu Nandan — Portfolio

Personal portfolio built with Next.js 16 (App Router), React 19, Tailwind v4 and Framer Motion.

## Development

```bash
npm install
npm run dev
```

Runs on [http://localhost:3001](http://localhost:3001).

> Port 3001 rather than the default 3000, which is used by another local service.

## Environment variables

Copy `.env.example` to `.env.local` and fill it in:

| Variable | Required | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | Sends contact-form submissions. Free key from [resend.com](https://resend.com). |
| `CONTACT_TO_EMAIL` | yes | Inbox that receives submissions. |
| `CONTACT_FROM_EMAIL` | no | Defaults to Resend's shared sender. Set once your domain is verified in Resend. |
| `NEXT_PUBLIC_SITE_URL` | yes in prod | Absolute site URL. Without it, OG images and the sitemap fall back to localhost. |

## Content

All site copy lives in one place: [`src/data/content.ts`](src/data/content.ts) — profile, projects,
experience, skills, Q&A. Edit that file rather than the components.

## Structure

- `src/app` — routes, layout, metadata, OG image, contact Server Action
- `src/components` — UI. Notable pieces:
  - `DotFieldBackground` / `DotField` — interactive dot-grid background
  - `DitherArt` — Bayer-dithered generative project covers
  - `HorizontalProjects` — scroll-pinned horizontal gallery
  - `Observatory` — per-visitor generated sigil (computed locally, nothing transmitted)
  - `Specimen` — cursor-tracking character in the About section
  - `LightbulbToggle` — draggable pull-chain theme switch

## Deploy

Hosted on Vercel. Pushing to `main` deploys production; pull requests get preview URLs.
Set the environment variables above in Project Settings before the first deploy.

## Build

```bash
npm run build
```
