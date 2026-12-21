// Google Apps Script: paste into Extensions > Apps Script of your orders sheet, then Deploy as a Web app
// (after any change: Deploy > Manage deployments > Edit > Version: New version > Deploy).
// Change SECRET to the same value as SHEET_SECRET on the server.
const SECRET = "change-me-123";
const HEADERS = ["Order ID", "Accepted at", "Customer name", "Phone", "Dish", "Amount (₹)", "Mode", "Status", "Address Location"];
const MENU_TAB = "Menu";
const MENU_HEADERS = ["Dish ID", "Dish", "Category", "Price (₹)", "Available"];

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput("forbidden");
  if (d.action === "menu") return json(readMenu(d.dishes || []));
  if (d.action === "setAvailable") return json(setAvailable(d.id, d.available));
  if (d.action === "report") return json(readOrders());
  if (d.action === "setSetting") return json(setSetting(d.key, d.value));
  if (d.action === "setPrice") return json(setPrice(d.id, d.price));

  // Default: an accepted order → one row on the first tab
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  const when = Utilities.formatDate(new Date(d.accepted || Date.now()), "Asia/Kolkata", "dd-MMM-yyyy HH:mm");
  sheet.appendRow([d.id, when, d.name, "'+" + d.from, d.dish, d.price, d.mode, "Paid", [d.address, d.location].filter(String).join("\n")]);
  return ContentService.createTextOutput("ok");
}

// The "Menu" tab: one row per dish. Created and filled on first use; new dishes are added at the bottom.
// You can edit Price and Available (Yes / No) here by hand too.
function menuSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(MENU_TAB);
  if (!sh) sh = ss.insertSheet(MENU_TAB);
  if (sh.getLastRow() === 0) sh.appendRow(MENU_HEADERS);
  return sh;
}
function readMenu(dishes) {
  const sh = menuSheet();
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : [];
  dishes.filter((x) => ids.indexOf(x.id) < 0).forEach((x) => sh.appendRow([x.id, x.name, x.category, x.price, "Yes"]));
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues() : [];
  return { ok: true, rows: rows.map((r) => ({ id: String(r[0]), price: r[3], available: String(r[4]) })), settings: readSettings() };
}
function setAvailable(id, available) {
  const sh = menuSheet();
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : [];
  const i = ids.indexOf(String(id));
  if (i < 0) return { ok: false, error: "dish not in Menu tab" };
  sh.getRange(i + 2, 5).setValue(available);
  return { ok: true };
}
// For the owner's "report": every accepted order's time and amount.
function readOrders() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() < 2) return { ok: true, rows: [] };
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 8).getValues();
  return { ok: true, rows: rows.filter((r) => r[0] && String(r[7]) !== "Cancelled").map((r) => {
    let t = r[1];
    if (!(t instanceof Date)) { try { t = Utilities.parseDate(String(t), "Asia/Kolkata", "dd-MMM-yyyy HH:mm"); } catch (e) { t = null; } }
    return { t: t ? t.getTime() : 0, amt: Number(String(r[5]).replace(/[^0-9.]/g, "")) || 0 };
  }) };
}
// The "Settings" tab: Setting | Value rows (e.g. discount). Created on first use.
function settingsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Settings");
  if (!sh) { sh = ss.insertSheet("Settings"); sh.appendRow(["Setting", "Value"]); }
  return sh;
}
function readSettings() {
  const sh = settingsSheet(); const out = {};
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach((r) => { if (r[0]) out[String(r[0])] = String(r[1]); });
  return out;
}
function setSetting(key, value) {
  const sh = settingsSheet();
  const keys = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : [];
  const i = keys.indexOf(String(key));
  if (i < 0) sh.appendRow([key, value]); else sh.getRange(i + 2, 2).setValue(value);
  return { ok: true };
}
function setPrice(id, price) {
  const sh = menuSheet();
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : [];
  const i = ids.indexOf(String(id));
  if (i < 0) return { ok: false, error: "dish not in Menu tab" };
  sh.getRange(i + 2, 4).setValue(Number(price));
  return { ok: true };
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
