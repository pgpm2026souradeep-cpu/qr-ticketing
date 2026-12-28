# Gate scanner setup (~5 min)

## Step 1 — Append the two functions to Code.gs

Open your Apps Script tab (the one bound to your form). Scroll to the very bottom of Code.gs.

Open `gate-additions-to-code-gs.gs` and copy everything from that file (skip the top comment block if you like — just paste the two functions `doGet` and `validateTicket`).

Paste it at the bottom of your existing Code.gs, **below** `escapeHtml_`. Do NOT delete anything that's already in the file.

Save (Ctrl-S).

## Step 2 — Add the Gate.html file to the same project

In the Apps Script left sidebar → **Files** → click the **+** icon → **HTML**. Name it exactly `Gate` (Apps Script will save it as `Gate.html`).

Copy the entire contents of the `Gate.html` file I gave you and paste it into that new file. **Replace anything Apps Script auto-generated in the file.** Save.

## Step 3 — Deploy as a Web App

1. Top-right of the editor: click **Deploy** → **New deployment**.
2. Click the ⚙️ gear icon next to "Select type" → choose **Web app**.
3. Fill in:
   - **Description**: `Gate scanner v1`
   - **Execute as**: **Me (souradeepg1@gmail.com)** — this must be YOU so the app can write to your Sheet
   - **Who has access**: **Anyone** *(easiest — anyone with the URL can scan)* or **Anyone with a Google account** *(a bit safer — staff must sign in first, but only the URL keeps it private either way)*
4. Click **Deploy**.
5. Google may re-prompt for permissions. Approve them.
6. Copy the **Web app URL** it gives you. It looks like:
   `https://script.google.com/macros/s/AKfycb…/exec`
7. Click **Done**.

## Step 4 — Test the scanner

1. Open the Web app URL on your phone browser (Chrome on Android, Safari on iPhone — Chrome iOS has quirky camera support).
2. Allow camera access when prompted.
3. Point at a real ticket QR (from a submission's email).
   - Should show **green "Entry approved"** + name.
   - The Google Sheet's `Used at` column for that row now has a timestamp.
4. Scan the same QR again immediately.
   - Should show **red "Already used"** + when it was first used.
5. Scan a random QR (any UPI QR, or your own contact QR).
   - Should show **red "Ticket not found"**.

If all three work, you're gate-ready.

## At the event

- One phone per gate lane, all opened to the same Web App URL.
- Multiple phones can scan in parallel — they all write to the same Sheet and the "Already used" check catches duplicates across devices.
- Bookmark the URL on staff phones so it's one tap to open.
- Keep the phones on Wi-Fi if the venue has it (mobile data works too, just slower).

## Updating the code later

If you edit `Code.gs` or `Gate.html`, the deployed URL **keeps serving the OLD version** until you re-deploy. To push updates:
- Deploy → **Manage deployments** → click the ✏️ pencil on your deployment → **Version: New version** → **Deploy**.
- Same URL, updated code. Never make a fresh "New deployment" for updates — that creates a NEW URL and you'll be juggling two.

## Security notes

- With "Who has access: Anyone," the scanner URL is essentially public. Anyone with the URL can scan and validate tickets. The risk is minor:
  - **Can they see your ticket list?** No — they only get back one word per attempt (approved / used / invalid). They can't dump the Sheet.
  - **Can they mark other people's tickets used?** Only if they know a valid Ticket ID. IDs look like `TKT-MTX41QML-CJ63` — 10-ish random alphanumeric chars, not guessable in practice.
  - **Can they DDoS?** Apps Script has quotas (30,000 URL-fetch/day). Public URL abuse could burn through them; unlikely for a college event.
- **Safer option: "Anyone with a Google account"** — staff signs in once with any Gmail, keeps randoms out. Small friction.
- **Even safer: rotate the URL by re-deploying weekly** — the old URL stops working.
