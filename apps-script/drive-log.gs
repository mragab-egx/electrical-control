/**
 * Electrical log → Google Drive / Sheets.
 * Paste this into script.google.com (new project), change SECRET, deploy as
 * Web app: Execute as "Me", Who has access "Anyone". Copy the /exec URL into
 * the app's سجلّي page together with the same secret.
 */
var SECRET = 'CHANGE_ME';          // same value you type in the app
var SHEET_NAME = 'Electrical Log'; // created on first entry

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (!body || body.token !== SECRET) {
      return out({ ok: false, error: 'bad token' });
    }
    var entry = body.entry || {};
    var ss = getSheet_();
    var sh = ss.getActiveSheet();
    if (sh.getLastRow() === 0) {
      sh.appendRow(['time', 'kind', 'equipment', 'location', 'item', 'value', 'unit', 'action', 'notes', 'id']);
    }
    sh.appendRow([
      entry.ts || new Date().toISOString(),
      entry.kind || '',
      entry.equipmentId || '',
      entry.location || '',
      entry.item || '',
      entry.value || '',
      entry.unit || '',
      entry.repair || '',
      entry.notes || '',
      entry.id || ''
    ]);
    return out({ ok: true, row: sh.getLastRow() });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function doGet() {
  var ss = getSheet_();
  return out({ ok: true, sheet: ss.getUrl() });
}

function getSheet_() {
  var it = DriveApp.getFilesByName(SHEET_NAME);
  while (it.hasNext()) {
    var f = it.next();
    if (f.getMimeType() === MimeType.GOOGLE_SHEETS) return SpreadsheetApp.open(f);
  }
  return SpreadsheetApp.create(SHEET_NAME);
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
