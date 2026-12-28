# External gate scanner setup (~5 min)

Because Apps Script Web Apps render inside a sandboxed iframe that blocks camera access on most phones, we host the scanner on a normal static host (free, no signup). The scanner still calls your Apps Script as a backend API — same tickets, same Sheet, same audit trail. Just the front-end lives elsewhere.

## Step 1 — Update Apps Script code (2 min)

1. Open your Apps Script tab.
2. In `Code.gs`, find the existing `doGet()` function you added earlier. **DELETE it and the `validateTicket` function** — the whole two-function block.
3. Copy the new version from `gate-additions-to-code-gs.gs` (the doGet now supports both HTML and JSON API modes).
4. Paste at the bottom of Code.gs where the old versions were.
5. Save (Ctrl-S).

## Step 2 — Re-deploy the Web App (30 sec)

Because you changed the code, the deployed URL still serves the OLD code until you push a new version.

1. **Deploy → Manage deployments**.
2. Click the **✏️ pencil** icon on your existing deployment (top-right of that row).
3. Under "Version," select **New version**.
4. Description: `v2 — JSON API support`.
5. Click **Deploy**.
6. Confirm the Web app URL is unchanged (it should be — same URL, new code).
7. **Copy that URL.** You'll need it in Step 3.

## Step 3 — Test the JSON API works publicly (1 min)

Before setting up the scanner, verify the API is actually callable from outside Google.

1. Paste this into any browser (replace `YOUR_URL` with your Web App URL, and use a real ticket ID from your Sheet):
   ```
   YOUR_URL?ticket=TKT-MTX4HBKA-SCMU
   ```
2. You should see JSON like:
   ```json
   {"status":"approved","message":"Entry approved","name":"Souradeep","usedAt":"11 Sep, 09:10 PM"}
   ```
   (Or `{"status":"used",...}` if you already scanned that ticket.)

**If you see a sign-in wall instead of JSON**, the deployment is workspace-restricted. Fix: Deploy → Manage deployments → pencil → confirm **Who has access = "Anyone"** (not "Anyone within SPJIMR"). If SPJIMR admin has locked this down, tell me and we'll route around it.

**If you see JSON with the expected result**, you're good. Continue.

## Step 4 — Configure the scanner HTML (30 sec)

1. Open `external-gate-scanner.html` in a text editor (Notepad, VS Code, anything).
2. Find this line near the top of the `<script>` block:
   ```
   const API_URL = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';
   ```
3. Replace the placeholder with your actual Web App URL. Keep the single quotes.
4. Save the file.

## Step 5 — Host the HTML file for free (1 min)

Easiest path: **Netlify Drop.**

1. Go to https://app.netlify.com/drop
2. Drag `external-gate-scanner.html` onto the drop zone. No account needed.
3. Netlify assigns you a URL like `https://cheerful-cat-abc123.netlify.app/external-gate-scanner.html`.
4. Copy that URL.

Alternatives if Netlify Drop doesn't work:
- **GitHub Pages** — needs a GitHub account, 5 min setup
- **Cloudflare Pages** — needs an account, 5 min setup
- **Vercel** — needs an account, drag-and-drop deploy

## Step 6 — Test the scanner

1. Open the Netlify URL on your phone (any browser — this time it's NOT in a Google iframe).
2. The browser should prompt for camera permission — allow it.
3. Point at a real ticket QR from a submission email.
4. Should show green **Entry approved** + name within 1 second.
5. Scan the same QR again → red **Already used** + when it was first used.

If green works, the pilot is fully done.

## Sharing with gate staff

Send them the Netlify URL. Steps for them:
1. Open the URL in their phone browser
2. Bookmark it (add to Home screen for one-tap access)
3. Allow camera on first open
4. Scan away

Multiple phones can scan simultaneously — they all hit the same API which writes to the same Sheet.

## Updating the scanner later

If you edit `external-gate-scanner.html` (e.g. change the API URL), you need to re-upload:
- Netlify Drop: drag the new file onto the same site (via Netlify dashboard) OR drag onto https://app.netlify.com/drop again — that creates a NEW URL though, so you'd have to reshare.
- Better: create a free Netlify account and connect the drop, so re-uploads keep the same URL.

If you edit Apps Script code, follow Step 2 above (Manage deployments → pencil → New version → Deploy).
