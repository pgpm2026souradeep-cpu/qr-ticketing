/**
 * Gate Scanner API — standalone script for souradeepg1@gmail.com.
 *
 * This script ONLY handles the gate-scan validation. Registration + email
 * delivery stays in your SPJIMR-account Apps Script bound to the form.
 *
 * SETUP:
 *   1. Sign into souradeepg1@gmail.com in a fresh browser window.
 *   2. Go to https://script.google.com → New project.
 *   3. Delete the placeholder, paste this whole file.
 *   4. Edit SHEET_ID below with the ID of your linked Google Sheet.
 *      (The Sheet's URL looks like docs.google.com/spreadsheets/d/<SHEET_ID>/edit
 *       — copy the long random string between /d/ and /edit.)
 *   5. Share the Sheet with souradeepg1@gmail.com as EDITOR (from the Sheet's
 *      Share button in the top-right).
 *   6. Save the script.
 *   7. In the function dropdown, select `_grantPermissions`, click Run,
 *      approve every scope Google asks for.
 *   8. Deploy → New deployment → Web app → Execute as: Me,
 *      Who has access: Anyone → Deploy. Approve permissions again.
 *   9. Copy the new Web app URL. It will be like
 *      https://script.google.com/macros/s/AKfyc.../exec — NOTE: no /a/macros/spjimr.org/,
 *      just /macros/. That's the sign it's a personal-account (truly public) URL.
 *  10. Update the DEFAULT_API_URL in your index.html with this new URL,
 *      commit to GitHub, refresh phones.
 */

// ---- FILL THIS IN ----
const SHEET_ID = 'PASTE_YOUR_GOOGLE_SHEET_ID_HERE';

// -----------------------------------------------------------------------------

function doGet(e) {
  const params = (e && e.parameter) || {};
  if (params.ticket) {
    const result = validateTicket(params.ticket);
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'error', message: 'Missing ?ticket= parameter' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function validateTicket(ticketId) {
  ticketId = String(ticketId || '').trim();
  if (!ticketId) return { status: 'invalid', message: 'No ticket ID' };
  if (!SHEET_ID || SHEET_ID === 'PASTE_YOUR_GOOGLE_SHEET_ID_HERE') {
    return { status: 'error', message: 'SHEET_ID not configured in script' };
  }

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheet = ss.getSheets()[0];
    ensureColumn_(sheet, 'Used at');

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    if (lastRow < 2) return { status: 'invalid', message: 'No registrations yet' };

    const data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    const headers = data[0];
    const idxId     = headers.indexOf('Ticket ID');
    const idxName   = headers.indexOf('Name');
    const idxUsedAt = headers.indexOf('Used at');
    const idxUtr    = headers.indexOf('UTR / Transaction reference');

    if (idxId < 0) return { status: 'error', message: 'No "Ticket ID" column in sheet' };

    for (let r = 1; r < data.length; r++) {
      if (String(data[r][idxId] || '').trim() === ticketId) {
        const name = idxName >= 0 ? String(data[r][idxName] || '') : '';
        const utr  = idxUtr  >= 0 ? String(data[r][idxUtr]  || '') : '';
        const existingUsedAt = data[r][idxUsedAt];

        if (existingUsedAt) {
          return {
            status: 'used',
            message: 'Already used',
            name: name,
            utr: utr,
            usedAt: Utilities.formatDate(new Date(existingUsedAt),
                    Session.getScriptTimeZone(), 'dd MMM, hh:mm a'),
          };
        }

        const now = new Date();
        sheet.getRange(r + 1, idxUsedAt + 1).setValue(now);
        return {
          status: 'approved',
          message: 'Entry approved',
          name: name,
          utr: utr,
          usedAt: Utilities.formatDate(now,
                    Session.getScriptTimeZone(), 'dd MMM, hh:mm a'),
        };
      }
    }

    return { status: 'invalid', message: 'Ticket not found' };
  } catch (err) {
    return { status: 'error', message: String(err) };
  }
}

// Run this once from the editor to grant permissions.
function _grantPermissions() {
  SpreadsheetApp.openById(SHEET_ID).getSheets()[0].getName();
  Logger.log('Permissions granted.');
}

// -------- helpers --------
function ensureColumn_(sheet, headerName) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  if (headers.indexOf(headerName) !== -1) return;
  sheet.getRange(1, sheet.getLastColumn() + 1).setValue(headerName);
}
