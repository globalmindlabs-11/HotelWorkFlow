// Google Apps Script: paste into Extensions > Apps Script of your orders sheet, then Deploy as a Web app
// (after any change: Deploy > Manage deployments > Edit > Version: New version > Deploy).
// Change SECRET to the same value as SHEET_SECRET on the server.
//
// Tabs (created by themselves):
//   "Menu"   (first tab): one row per dish. Edit Price and Available (Yes / No) any time; the bot picks it up within a minute.
//            Discount box on the right (G1:H5): type a discount in H2 (e.g. 10% or 200) and it works for TODAY only.
//   "Orders": one row per accepted order.
const SECRET = "change-me-123";
const HEADERS = ["Order ID", "Accepted at", "Customer name", "Phone", "Dish", "Amount (₹)", "Mode", "Status", "Address Location"];
const MENU_TAB = "Menu";
const ORDERS_TAB = "Orders";
const MENU_HEADERS = ["Dish ID", "Dish", "Category", "Price (₹)", "Available"];
const TZ = "Asia/Kolkata";

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput("forbidden");
  if (d.action === "menu") return json(readMenu(d.dishes || []));
  if (d.action === "setAvailable") return json(setCell(d.id, 5, d.available));
  if (d.action === "setPrice") return json(setCell(d.id, 4, Number(d.price)));
  if (d.action === "setDiscount") return json(setDiscount(d.value, d.min, d.on));
  if (d.action === "report") return json(readOrders());
  if (d.action === "flag") return json(flag(d.key)); // daily report: sent once, even if the bot restarts
  if (d.action === "getflag") return json({ ok: true, was: PropertiesService.getScriptProperties().getProperty("flag:" + d.key) === "1" });

  if (d.action) return json({ ok: false, error: "unknown action" }); // never turn an unknown request into an order row

  // Default: an accepted order → one row on the Orders tab
  const sheet = ordersSheet();
  const when = Utilities.formatDate(new Date(d.accepted || Date.now()), TZ, "dd-MMM-yyyy HH:mm");
  sheet.appendRow(["'" + d.id, when, d.name, "'+" + d.from, d.dish, d.price, d.mode, d.status === "Cancelled" ? "Cancelled" : d.test ? "TEST" : "Paid", [d.address, d.location].filter(String).join("\n")]);
  return ContentService.createTextOutput("ok");
}

// ---- Orders tab (an older sheet that kept orders on the first tab is renamed "Orders")
function ordersSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ORDERS_TAB);
  if (!sh) {
    sh = ss.getSheets().find((s) => s.getName() !== MENU_TAB && s.getLastRow() > 0 && String(s.getRange(1, 1).getValue()) === "Order ID");
    if (sh) sh.setName(ORDERS_TAB); else sh = ss.insertSheet(ORDERS_TAB);
  }
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  return sh;
}

// ---- Menu tab: always the first tab
function menuSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(MENU_TAB);
  if (!sh) sh = ss.insertSheet(MENU_TAB, 0);
  if (sh.getIndex() !== 1) { ss.setActiveSheet(sh); ss.moveActiveSheet(1); }
  if (sh.getLastRow() === 0) sh.appendRow(MENU_HEADERS);
  if (String(sh.getRange("G1").getValue()) === "") {
    sh.getRange("G1:H5").setValues([
      ["DISCOUNT (today only)", ""],
      ["Discount (e.g. 10% or 200)", ""],
      ["Minimum order (₹)", 2000],
      ["Works on date", ""],
      ["Type a discount in H2: the date fills in by itself and the discount stops at midnight. Clear H2 to stop it.", ""]]);
    sh.getRange("G1").setFontWeight("bold");
    sh.setColumnWidth(7, 230);
  }
  return sh;
}
function readMenu(dishes) {
  const sh = menuSheet();
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : [];
  const missing = dishes.filter((x) => ids.indexOf(x.id) < 0);
  missing.forEach((x) => sh.appendRow([x.id, x.name, x.category, x.price, "Yes"]));
  // Yes / No dropdown in the Available column (added once, and again for new rows)
  if (sh.getLastRow() > 1 && (missing.length || !sh.getRange(2, 5).getDataValidation() || !sh.getRange(sh.getLastRow(), 5).getDataValidation())) {
    const rule = SpreadsheetApp.newDataValidation().requireValueInList(["Yes", "No"], true).setAllowInvalid(false).build();
    sh.getRange(2, 5, sh.getLastRow() - 1, 1).setDataValidation(rule);
  }
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues() : [];
  return { ok: true, rows: rows.filter((r) => r[0]).map((r) => ({ id: String(r[0]), price: r[3], available: String(r[4]) })), discount: readDiscount(sh), v: 2 };
}
function readDiscount(sh) {
  const v = sh.getRange("H2:H4").getValues();
  let date = v[2][0];
  if (date instanceof Date) date = Utilities.formatDate(date, TZ, "yyyy-MM-dd");
  return { value: String(v[0][0]).trim(), min: Number(v[1][0]) || 0, date: String(date || "") };
}
function setCell(id, col, value) {
  const sh = menuSheet();
  const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map((r) => String(r[0])) : [];
  const i = ids.indexOf(String(id));
  if (i < 0) return { ok: false, error: "dish not in Menu tab" };
  sh.getRange(i + 2, col).setValue(value);
  return { ok: true };
}
// From the owner's WhatsApp command ("discount 10% 2000" / "discount off")
function setDiscount(value, min, on) {
  const sh = menuSheet();
  sh.getRange("H2").setValue(on ? value : "");
  if (min) sh.getRange("H3").setValue(Number(min));
  sh.getRange("H4").setValue(on ? Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd") : "");
  return { ok: true };
}
// When someone types in the discount box by hand: stamp today's date (or clear it).
function onEdit(e) {
  const r = e.range, sh = r.getSheet();
  if (sh.getName() !== MENU_TAB || r.getColumn() !== 8 || r.getRow() < 2 || r.getRow() > 3) return;
  const has = String(sh.getRange("H2").getValue()).trim() !== "";
  sh.getRange("H4").setValue(has ? Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd") : "");
}

// ---- For the owner's "report": every accepted order's time and amount
function readOrders() {
  const sheet = ordersSheet();
  if (sheet.getLastRow() < 2) return { ok: true, rows: [] };
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getValues();
  return { ok: true, rows: rows.filter((r) => r[0]).map((r) => {
    let t = r[1];
    if (!(t instanceof Date)) { try { t = Utilities.parseDate(String(t), TZ, "dd-MMM-yyyy HH:mm"); } catch (err) { t = null; } }
    return { t: t ? t.getTime() : 0, amt: Number(String(r[5]).replace(/[^0-9.]/g, "")) || 0, status: String(r[7]),
             id: String(r[0]), name: String(r[2]), phone: String(r[3]), dish: String(r[4]), mode: String(r[6]), addr: String(r[8]) };
  }) };
}
// Returns whether the key was already set, and sets it (one at a time, so two calls can't both get "false")
function flag(key) {
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const p = PropertiesService.getScriptProperties(), was = p.getProperty("flag:" + key) === "1";
    if (!was) p.setProperty("flag:" + key, "1");
    return { ok: true, was: was };
  } finally { lock.releaseLock(); }
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
