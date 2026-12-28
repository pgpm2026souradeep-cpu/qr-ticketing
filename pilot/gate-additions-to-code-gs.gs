/**
 * APPEND these functions to the BOTTOM of your existing Code.gs.
 * (If you already pasted the old doGet + validateTicket, DELETE both and
 * paste this fresh version — doGet now also serves a JSON API.)
 */

/**
 * doGet handles two things:
 *   - Opening the URL with no params → serves the built-in Gate.html
 *     (still works as a backup / for testing).
 *   - Opening the URL with ?ticket=XYZ → returns a JSON validation result
 *     used by the EXTERNAL scanner page hosted on Netlify.
 */
function doGet(e) {
  const params = (e && e.parameter) || {};

  if (params.ticket) {
    const result = validateTicket(params.ticket);
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  }

  return HtmlService.createHtmlOutputFromFile('Gate')
    .setTitle('Gate Scanner — ' + EVENT_NAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function validateTicket(ticketId) {
  ticketId = String(ticketId || '').trim();
  if (!ticketId) return { status: 'invalid', message: 'No ticket ID' };

  try {
    const form = FormApp.getActiveForm();
    const destId = form && form.getDestinationId && form.getDestinationId();
    if (!destId) return { status: 'error', message: 'Form is not linked to a spreadsheet' };

    const ss = SpreadsheetApp.openById(destId);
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
