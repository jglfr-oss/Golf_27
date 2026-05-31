# Golf Trip 2027 — Vote

A public planner + private ranked-choice vote for the 2027 buddies golf trip
(Bermuda, March 25–28 vs. Myrtle Beach, June 3–6). Built with Vite + React,
deployed on Vercel, with two serverless functions:

- `api/votes.js` — shared vote storage (Vercel KV)
- `api/add-guy.js` — emails you when someone requests to add a guy (Resend)

## How it works
- **Vote tab**: each guy taps his name, sets a 4-digit code (last 4 of his phone
  is easy), then ranks a 1st + 2nd destination pick. Each person only sees his
  own ballot. The tally is hidden behind an **organizer PIN** (`1934`, set in
  `src/App.jsx` as `ORGANIZER_PIN`).
- **Add a guy**: the "+ Add a guy" button (top of page) emails you the request.
- **Storage**: votes live in Vercel KV so they're shared across everyone. If the
  API is unreachable (e.g. local dev with no KV), it falls back to per-device
  localStorage so the UI still works.

## Deploy (≈10 min)

1. **Push to GitHub**
   ```bash
   git init && git add . && git commit -m "Golf trip planner"
   git branch -M main
   git remote add origin git@github.com:jglfr-oss/golf-trip.git
   git push -u origin main
   ```

2. **Import to Vercel** → New Project → pick the repo. Framework preset: **Vite**
   (build `npm run build`, output `dist`). Deploy.

3. **Add Vercel KV** (for shared votes)
   - Vercel dashboard → your project → **Storage** → Create → **KV** (Upstash).
   - Connect it to the project. This auto-injects `KV_REST_API_URL` and
     `KV_REST_API_TOKEN` — you don't set these by hand.

4. **Add email (Resend)** for "Add a guy"
   - Create a free account at resend.com, grab an API key.
   - In Vercel → project → **Settings → Environment Variables**, add:
     - `RESEND_API_KEY` = your key
     - `ORGANIZER_EMAIL` = the email you want the requests sent to
   - For testing, the function sends from `onboarding@resend.dev`. To send from
     your own domain, verify it in Resend and change the `from:` in
     `api/add-guy.js`.

5. **Redeploy** (Vercel → Deployments → Redeploy) so the new env vars take effect.

6. Set `ORGANIZER_EMAIL` in `src/App.jsx` too (the `mailto:` fallback used only
   if the serverless email is down), then commit.

## Local dev
```bash
npm install
npm run dev        # UI only; votes fall back to localStorage, email falls back to mailto
```
To run the serverless functions locally, use `vercel dev` (requires the Vercel CLI
and a linked project with the env vars above).

## Reset the votes
Vercel dashboard → Storage → your KV store → delete the `golf-trip-votes` key.

## Notes
- This is a light gate, not real security. The organizer PIN and per-person codes
  keep buddies from peeking, but anyone technical could read the stored data.
  Fine for a golf trip; don't use it for anything sensitive.
- Edit the crew, courses, hotels, dates, prices, and flight links at the top of
  `src/App.jsx`.
