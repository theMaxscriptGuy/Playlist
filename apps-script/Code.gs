/**
 * Google Apps Script backend for the GitHub Pages Playlist.
 *
 * Sheet format (first row headers):
 *   created_at | name
 */

const SHEET_NAME = 'Songs';

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : '';
  if (action === 'list') return handleList_(e);
  return json_({ ok: false, error: 'Unknown action. Use ?action=list' }, 400);
}

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse(e.postData.contents || '{}');
  } catch (_) {}

  const action = String(body.action || '');
  if (action === 'add') return handleAdd_(body);

  return json_({ ok: false, error: 'Unknown action. Use {action:"add", name:"..."}' }, 400);
}

function handleAdd_(body) {
  const name = String(body.name || '').trim();
  if (!name) return json_({ ok: false, error: 'Song name is required.' }, 400);
  if (name.length > 200) return json_({ ok: false, error: 'Song name too long (max 200 chars).' }, 400);

  const sheet = getSheet_();
  const createdAt = Date.now();

  sheet.appendRow([createdAt, name]);

  return json_({ ok: true });
}

function handleList_(e) {
  requireAdmin_(e);

  const sheet = getSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return json_({ ok: true, songs: [] });

  const values = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  // newest first
  values.reverse();

  const songs = values.map(r => ({
    created_at: Number(r[0]) || 0,
    name: String(r[1] || '')
  }));

  return json_({ ok: true, songs });
}

function requireAdmin_(e) {
  const tokenRequired = (PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN') || '').trim();
  if (!tokenRequired) return; // no token configured

  const provided = (e && e.parameter && e.parameter.token) ? String(e.parameter.token).trim() : '';
  if (provided !== tokenRequired) throw new Error('Unauthorized');
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['created_at', 'name']);
  }
  return sheet;
}

function json_(obj, code) {
  const out = ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);

  // Best-effort CORS for browser fetch from GitHub Pages
  // (Apps Script doesn't let you set arbitrary headers via ContentService in all contexts,
  // but this works for most Web App deployments.)
  if (code) {
    try { out.setHttpStatusCode(code); } catch (_) {}
  }
  return out;
}
