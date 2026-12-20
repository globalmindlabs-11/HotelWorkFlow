// Google Apps Script: paste into Extensions > Apps Script of your orders sheet, then Deploy as a Web app.
// Change SECRET to the same value as SHEET_SECRET on the server.
const SECRET = "change-me-123";
const HEADERS = ["Order ID", "Accepted at", "Customer name", "Phone", "Dish", "Amount (₹)", "Mode", "Status", "Address Location"];

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return ContentService.createTextOutput("forbidden");
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  const when = Utilities.formatDate(new Date(d.accepted || Date.now()), "Asia/Kolkata", "dd-MMM-yyyy HH:mm");
  sheet.appendRow([d.id, when, d.name, "'+" + d.from, d.dish, d.price, d.mode, "Paid", [d.address, d.location].filter(String).join("\n")]);
  return ContentService.createTextOutput("ok");
}
