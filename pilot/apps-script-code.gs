/**
 * Google Apps Script for the Event Ticket pilot — SPJIMR Durga Puja.
 * Attached to the FORM (⋮ → Apps Script).
 *
 * Form-bound triggers give you e.response (a FormResponse object). They do
 * NOT give you e.namedValues or e.range (those are only in spreadsheet-bound
 * triggers). This script reads answers via e.response.getItemResponses().
 */

// ---- CONFIG ----
const EVENT_NAME = 'SPJIMR Durga Puja';
const EVENT_DATE = '08.09.2026';
const REPLY_TO   = 'souradeepg1@gmail.com';   // where "Reply" on the ticket email goes

// Question titles the script reads. Must match your form question labels
// EXACTLY (case-sensitive). If you renamed a question, update it here.
const COL = {
  email:      'Email',
  name:       'Name',
  phone:      'Phone number',
  department: 'Department',
  rollNo:     'Roll number',
  utr:        'UTR / Transaction reference',
};

function onFormSubmit(e) {
  // Build a { questionTitle -> answer string } map from the FormResponse.
  const responseMap = {};
  let respondentEmail = '';

  if (e && e.response) {
    try { respondentEmail = e.response.getRespondentEmail() || ''; } catch (_) {}
    e.response.getItemResponses().forEach(function (ir) {
      const title = ir.getItem().getTitle();
      const ans = ir.getResponse();
      responseMap[title] = Array.isArray(ans) ? ans.join(', ') : String(ans == null ? '' : ans);
    });
  } else if (e && e.namedValues) {
    // Fallback in case someone re-binds this to a Sheet later.
    for (const key in e.namedValues) {
      const v = e.namedValues[key];
      responseMap[key] = Array.isArray(v) ? String(v[0] || '') : String(v || '');
    }
  }

  const get = (key) => String(responseMap[key] || '').trim();

  // Prefer the answer to the "Email" question. Fall back to the address
  // Google auto-collected via "Collect email addresses" in form settings.
  const email      = get(COL.email) || respondentEmail || get('Email Address') || get('Email address');
  const name       = get(COL.name);
  const phone      = get(COL.phone);
  const department = get(COL.department);
  const rollNo     = get(COL.rollNo);
  const utr        = get(COL.utr);

  if (!email) {
    Logger.log('No email found. Question titles seen: ' + Object.keys(responseMap).join(' | '));
    Logger.log('Respondent email (from Collect email addresses): ' + respondentEmail);
    return;
  }

  const ticketId =
    'TKT-' + Date.now().toString(36).toUpperCase() +
    '-'   + Math.random().toString(36).slice(2, 6).toUpperCase();

  // Best-effort writeback into the linked response spreadsheet.
  try {
    const form = (e && e.source) || FormApp.getActiveForm();
    const destId = form && form.getDestinationId && form.getDestinationId();
    if (destId) {
      const ss = SpreadsheetApp.openById(destId);
      const sheet = ss.getSheets()[0];
      const lastRow = sheet.getLastRow();
      ensureColumn_(sheet, 'Ticket ID');
      ensureColumn_(sheet, 'Ticket sent at');
      writeCell_(sheet, lastRow, 'Ticket ID', ticketId);
      writeCell_(sheet, lastRow, 'Ticket sent at', new Date());
    }
  } catch (err) {
    Logger.log('Sheet writeback skipped: ' + err);
  }

  const qrUrl =
    'https://api.qrserver.com/v1/create-qr-code/?size=360x360&data=' +
    encodeURIComponent(ticketId);
  const qrBlob = UrlFetchApp.fetch(qrUrl).getBlob()
    .setName('ticket-' + ticketId + '.png');

  const html =
    '<div style="font-family:system-ui,sans-serif;max-width:520px;">' +
      '<h2 style="margin:0 0 12px;">' + escapeHtml_(EVENT_NAME) + ' — your ticket</h2>' +
      '<p>Hi ' + escapeHtml_(name || 'there') + ',</p>' +
      '<p>Thanks for registering. Show the QR below at the entry gate.</p>' +
      '<p style="text-align:center;margin:20px 0;">' +
        '<img src="cid:ticketQr" alt="Ticket QR" ' +
             'style="width:240px;height:240px;border:1px solid #ddd;padding:8px;background:#fff;">' +
      '</p>' +
      '<p><strong>Ticket ID:</strong> <code>' + escapeHtml_(ticketId) + '</code></p>' +
      '<hr>' +
      '<p style="font-size:13px;color:#555;">' +
        '<strong>Event:</strong> ' + escapeHtml_(EVENT_NAME) + '<br>' +
        '<strong>Date:</strong> ' + escapeHtml_(EVENT_DATE) + '<br>' +
        '<strong>Name:</strong> ' + escapeHtml_(name) + '<br>' +
        '<strong>Roll:</strong> ' + escapeHtml_(rollNo) + '<br>' +
        '<strong>Dept:</strong> ' + escapeHtml_(department) + '<br>' +
        '<strong>Phone:</strong> ' + escapeHtml_(phone) + '<br>' +
        '<strong>Payment reference (UTR):</strong> ' + escapeHtml_(utr) +
      '</p>' +
      '<p style="font-size:12px;color:#888;">One entry only — the QR becomes invalid after it is scanned at the gate.</p>' +
    '</div>';

  GmailApp.sendEmail(email, EVENT_NAME + ' — Your ticket (' + ticketId + ')', '', {
    htmlBody: html,
    replyTo: REPLY_TO,
    name: EVENT_NAME,
    inlineImages: { ticketQr: qrBlob },
    attachments: [qrBlob],
  });

  Logger.log('Sent ticket ' + ticketId + ' to ' + email);
}

// -------- helpers --------

function ensureColumn_(sheet, headerName) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  if (headers.indexOf(headerName) !== -1) return;
  sheet.getRange(1, sheet.getLastColumn() + 1).setValue(headerName);
}

function writeCell_(sheet, row, headerName, value) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const col = headers.indexOf(headerName) + 1;
  if (col < 1) return;
  sheet.getRange(row, col).setValue(value);
}

function escapeHtml_(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
