// Bluero dream wall -> Google Sheet. Paste this into the Sheet's Apps Script (see README.md in this folder).
// doPost: the site's /api/submit forwards each new dream here, and it is appended as a row.
// doGet: the dream wall reads back the rows whose "Show" cell is TRUE (newest first, at most 50).
const SHEET_NAME = "Dreams";
const MAX_LEN = 200;

function dreamsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(["Time", "Dream", "Show"]);
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse(e.postData.contents || "{}");
  } catch (err) {
    return json_({ ok: false });
  }
  const dream = String(body.dream || "").trim().slice(0, MAX_LEN);
  if (!dream) return json_({ ok: false });
  // Plain text only: a leading = + - @ would be run as a formula in the Sheet
  const safe = /^[=+\-@]/.test(dream) ? "'" + dream : dream;
  dreamsSheet_().appendRow([new Date(), safe, true]);
  return json_({ ok: true });
}

function doGet() {
  const rows = dreamsSheet_().getDataRange().getValues().slice(1);
  const dreams = rows
    .filter((r) => r[1] && r[2] !== false)
    .map((r) => String(r[1]).replace(/^'/, ""))
    .reverse()
    .slice(0, 50);
  return json_(dreams);
}
