// Coastal Vaibhava WhatsApp menu bot (WhatsApp Cloud API webhook). Node 18+, no dependencies.
// Flow: menu → add dishes to the cart → checkout → Dine-in/Takeaway/Delivery (₹500 or more) → UPI payment → owner accepts → Google Sheet
//       → owner gets Accept/Reject on WhatsApp → Accept writes the order to Google Sheets.
// Env vars: VERIFY_TOKEN, WHATSAPP_TOKEN, PHONE_NUMBER_ID, APP_SECRET (recommended),
//           OWNER_NUMBER (e.g. 919876543210), UPI_ID, UPI_NAME, PUBLIC_URL (this server's https URL),
//           SHEET_WEBHOOK_URL, SHEET_SECRET (from the Google Apps Script in SETUP.md),
//           WABA_ID (quantity forms), OPEN_TIME / CLOSE_TIME (e.g. 12:00 / 23:00, India time)
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { screen, newOrder, orderMsg, mapsLink, CATEGORIES, findDish, allDishes, photoFor, NA, MIN_DELIVERY, canDeliver, flowJson, flowData, fromFlow, FLOW_SCREEN, HOURS, isOpen, closedScreen, typedOrder, DISCOUNT, discountName, todayIST, RESTAURANT, cartScreen, UNDO_SECS, searchScreen } = require("./menu.js");

const { VERIFY_TOKEN, WHATSAPP_TOKEN, PHONE_NUMBER_ID, APP_SECRET,
        OWNER_NUMBER = "", UPI_ID = "yourname@upi", UPI_NAME = "Coastal Vaibhava",
        PUBLIC_URL = "", SHEET_WEBHOOK_URL, SHEET_SECRET = "", WABA_ID = "", CATALOG_ID = "", OPEN_TIME, CLOSE_TIME,
        RAZORPAY_KEY_ID = "", RAZORPAY_KEY_SECRET = "", RAZORPAY_WEBHOOK_SECRET = "",
        ADMIN_NUMBER = "", RESTAURANT_PHONE = "", RESTAURANT_LAT = "12.8951011", RESTAURANT_LNG = "77.6094234", DELIVERY_KM = "5" } = process.env;
if (OPEN_TIME) HOURS.open = OPEN_TIME;
if (CLOSE_TIME) HOURS.close = CLOSE_TIME;
const PORT = process.env.PORT || 3000;
const GRAPH = "https://graph.facebook.com/v21.0";
const owner = OWNER_NUMBER.replace(/\D/g, "");
const admin = ADMIN_NUMBER.replace(/\D/g, ""); // gets sales reports with customer details (no Accept / Reject)
const callNumber = RESTAURANT_PHONE.replace(/\D/g, "") || owner; // shown when a cancel comes too late
// Delivery area: the restaurant's Google Maps pin and radius (change with RESTAURANT_LAT / RESTAURANT_LNG / DELIVERY_KM on Render)
const shop = RESTAURANT_LAT && RESTAURANT_LNG ? { lat: +RESTAURANT_LAT, lng: +RESTAURANT_LNG } : null;
const maxKm = Number(DELIVERY_KM) || 5;
function kmFromShop(lat, lng) { // straight-line distance (haversine)
  const r = (x) => (x * Math.PI) / 180, dLat = r(lat - shop.lat), dLng = r(lng - shop.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(shop.lat)) * Math.cos(r(lat)) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const UNDO_MS = Number(process.env.UNDO_SECONDS || UNDO_SECS) * 1000;

// Orders live in memory: fine for a demo. A restart clears unfinished orders (accepted ones are in the sheet).
const orders = new Map();        // order id → order
const awaitingLocation = new Map(); // customer number → order id (delivery orders)
const awaitingAddress = new Map();  // customer number → order id (typing a corrected address)

// ---------- Dish photos ----------
// Put photos in the images/ folder named after the dish, e.g. images/prawns-ghee-roast.jpg (JPG or PNG, under 5 MB).
const IMG_DIR = path.join(__dirname, "images");
function photoUrl(d) {
  // 1) your own photo in images/ wins, 2) else the stock photo link set in menu.js
  if (PUBLIC_URL)
    for (const ext of ["jpg", "jpeg", "png"])
      if (fs.existsSync(path.join(IMG_DIR, `${d.slug}.${ext}`))) return `${PUBLIC_URL}/images/${d.slug}.${ext}`;
  if (d.img && /^https:\/\//.test(d.img)) return photoFor(d); // greyed out + "NOT AVAILABLE" when sold out
  return null;
}

// Swipeable photo cards for a category (2 to 10 dishes, all with photos), else null.
function toCarousel(to, c) {
  const photos = c.dishes.map(photoUrl);
  if (c.dishes.length < 2 || c.dishes.length > 10 || photos.some((p) => !p)) return null;
  return { messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive", interactive: {
    type: "carousel", body: { text: c.text },
    action: { cards: c.dishes.map((d, i) => ({
      card_index: i, type: "cta_url",
      header: { type: "image", image: { link: photos[i] } },
      body: { text: (d.available ? `*${d.name}* · ₹${d.price}\n${d.desc}` : `*${d.name}* · ₹${d.price}\n*${NA}*`).slice(0, 160) },
      action: { buttons: [
        d.available ? { type: "quick_reply", quick_reply: { id: `order:${d.id}`, title: "🛒 Add to cart" } }
                    : { type: "quick_reply", quick_reply: { id: `na:${d.id}`, title: NA } },
        { type: "quick_reply", quick_reply: { id: c.back, title: "⬅️ Back" } },
      ] },
    })) } } };
}

// ---------- Quantity forms (WhatsApp Flows) ----------
// One form per category, created on the WhatsApp account by the bot itself (needs WABA_ID).
// The form's name includes a fingerprint of the dish names, so renaming dishes makes a fresh form.
const flows = {}; // category key → { id, draft }
async function graph(method, pathq, body) {
  const res = await fetch(`${GRAPH}/${pathq}`, { method, headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined });
  const out = await res.json().catch(() => ({}));
  return { ok: res.ok, out };
}
async function setupFlows() {
  // Quantity forms need Meta business verification, so they are only tried with FORMS=on (WABA_ID alone is used for the report template)
  if (!WABA_ID || process.env.FORMS !== "on") { console.log("Quantity forms off (set WABA_ID and FORMS=on after business verification)."); return; }
  try {
    const list = await graph("GET", `${WABA_ID}/flows?fields=id,name,status&limit=200`);
    if (!list.ok) console.error("Could not list WhatsApp Flows (will try to create them anyway):", JSON.stringify(list.out).slice(0, 300));
    for (const key of Object.keys(CATEGORIES)) {
      const json = flowJson(key);
      const name = `menu_${key}_${crypto.createHash("md5").update(JSON.stringify(json)).digest("hex").slice(0, 8)}`;
      let f = ((list.ok && list.out.data) || []).find((x) => x.name === name);
      if (!f) {
        const made = await graph("POST", `${WABA_ID}/flows`, { name, categories: ["OTHER"], flow_json: JSON.stringify(json), publish: true });
        if (!made.ok || !made.out.id) {
          // "Flow was created, but publishing failed": use it as a draft form (Meta allows sending drafts).
          const id = ((made.out.error && made.out.error.error_user_msg) || "").match(/Flow ID: (\d+)/);
          console.error(`Could not ${id ? "publish" : "create"} the ${key} form:`, JSON.stringify(made.out).slice(0, 500));
          if (!id) continue;
          made.out = { id: id[1], success: false };
        }
        if (made.out.validation_errors && made.out.validation_errors.length) console.error(`${key} form check:`, JSON.stringify(made.out.validation_errors).slice(0, 500));
        f = { id: made.out.id, status: made.out.success ? "PUBLISHED" : "DRAFT" };
        if (f.status !== "PUBLISHED") { const p = await graph("POST", `${f.id}/publish`); if (p.ok) f.status = "PUBLISHED"; }
      } else if (f.status === "DRAFT") {
        const p = await graph("POST", `${f.id}/publish`); if (p.ok) f.status = "PUBLISHED";
      }
      if (f.status === "DEPRECATED" || f.status === "BLOCKED") { console.error(`The ${key} form is ${f.status}.`); continue; }
      flows[key] = { id: f.id, draft: f.status !== "PUBLISHED" };
      console.log(`Quantity form for ${key}: ${f.id} (${f.status})`);
    }
  } catch (e) { console.error("Flow setup error:", e); }
}
function toFlow(to, c) {
  const f = flows[c.key]; if (!f) return null;
  return { messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive", interactive: {
    type: "flow", header: { type: "text", text: c.title },
    body: { text: "Tap *Choose dishes*, set how many of each dish you want, then tap *Add to cart*." },
    action: { name: "flow", parameters: { flow_message_version: "3", flow_token: `${c.key}-${Date.now()}`, flow_id: f.id,
      flow_cta: "Choose dishes", flow_action: "navigate", ...(f.draft ? { mode: "draft" } : {}),
      flow_action_payload: { screen: FLOW_SCREEN, data: flowData(c.key) } } } } };
}

// ---------- WhatsApp catalog (CATALOG_ID): menu with photos and + / − inside WhatsApp ----------
// The bot fills the catalog itself from menu.js (+ the sheet's prices) and marks dishes in/out of stock.
// The token needs the catalog_management permission. Product id in the catalog = dish id (veg_0, seafood_5 ...).
function baseImage(d) { const a = d.available; d.available = true; const u = photoUrl(d); d.available = a; return u || ""; }
const catalogItem = (d) => ({ id: d.id, title: d.name, description: d.desc, availability: d.available ? "in stock" : "out of stock",
  condition: "new", price: `${d.price}.00 INR`, link: PUBLIC_URL || "https://www.whatsapp.com", image_link: baseImage(d), brand: UPI_NAME });
async function catalogBatch(dishes) {
  if (!CATALOG_ID) return false;
  try {
    const r = await fetch(`${GRAPH}/${CATALOG_ID}/items_batch`, { method: "POST",
      headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ item_type: "PRODUCT_ITEM", allow_upsert: true,
        requests: dishes.map((d) => ({ method: "UPDATE", data: catalogItem(d) })) }) });
    const out = await r.text();
    if (!r.ok) { console.error("Catalog update failed:", r.status, out.slice(0, 400)); return false; }
    return true;
  } catch (e) { console.error("Catalog update error:", e); return false; }
}
async function syncCatalog() {
  if (!CATALOG_ID) { console.log("CATALOG_ID not set: using photo cards + 'How many?' + typed orders."); return; }
  if (await catalogBatch(allDishes())) console.log(`Catalog ${CATALOG_ID}: ${allDishes().length} dishes sent (names, prices, photos, stock).`);
}
// Welcome is followed by this: a "View items" button that opens the whole menu inside WhatsApp.
const catalogMessage = (to) => ({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive", interactive: {
  type: "catalog_message", body: { text: "🛒 *Order from the full menu*\nTap *View catalog*, add dishes with *+* and *−* to set how many, then open your cart 🛒 and tap *Send to business*." },
  action: { name: "catalog_message", parameters: { thumbnail_product_retailer_id: (allDishes().find((d) => d.available) || allDishes()[0]).id } } } });
// A category opens as a list from the catalog (photos, prices, + / −).
let catalogOffUntil = 0;
function toProductList(to, c) {
  if (!CATALOG_ID) return null;
  const sections = c.sections || [{ title: c.title.replace(/^\S+\s/, ""), dishes: c.dishes }];
  const off = sections.flatMap((x) => x.dishes).filter((d) => !d.available).map((d) => d.name);
  return { messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive", interactive: {
    type: "product_list", header: { type: "text", text: c.title.slice(0, 60) },
    body: { text: ((c.body || "Tap *View items*, add dishes with *+* and *−* to choose how many, then open your cart 🛒 and tap *Send to business*. " +
      "You can add dishes from other categories to the same cart.") + (off.length ? `\n\n${NA}: ${off.join(", ")}` : "")).slice(0, 1024) },
    action: { catalog_id: CATALOG_ID, sections: sections.map((x) => ({ title: x.title.slice(0, 24),
      product_items: x.dishes.map((d) => ({ product_retailer_id: d.id })) })) } } };
}

// ---------- WhatsApp sending ----------
function toWhatsApp(to, s) {
  const base = { messaging_product: "whatsapp", recipient_type: "individual", to };
  if (s.locationRequest) return { ...base, type: "interactive", interactive: {
    type: "location_request_message", body: { text: s.text }, action: { name: "send_location" } } };
  const photo = s.image && photoUrl(s.image);
  if (photo && s.buttons) return { ...base, type: "interactive", interactive: {
    type: "button", header: { type: "image", image: { link: photo } }, body: { text: s.text },
    action: { buttons: s.buttons.map((b) => ({ type: "reply", reply: { id: b.id, title: b.title } })) } } };
  if (s.list) return { ...base, type: "interactive", interactive: {
    type: "list", body: { text: s.text },
    action: { button: s.list.button, sections: [{ title: s.list.section || "Dishes", rows: s.list.rows }] } } };
  if (s.buttons) return { ...base, type: "interactive", interactive: {
    type: "button", body: { text: s.text },
    action: { buttons: s.buttons.map((b) => ({ type: "reply", reply: { id: b.id, title: b.title } })) } } };
  return { ...base, type: "text", text: { body: s.text } };
}
async function send(payload) {
  const t0 = Date.now();
  let res;
  try {
    res = await fetch(`${GRAPH}/${PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(15000),
    });
  } catch (e) { console.error(`[time] OUT to ${payload.to} FAILED after ${Date.now() - t0} ms:`, e.message); return false; }
  console.log(`[time] OUT to ${payload.to} ${payload.interactive?.type || payload.type} ${res.ok ? "ok" : "FAILED " + res.status} in ${Date.now() - t0} ms`);
  if (!res.ok) console.error("Send failed:", payload.to, res.status, await res.text());
  return res.ok;
}
async function say(to, s) {
  if (s.cartPage && PUBLIC_URL) { // the cart with one button that opens the − / + page
    const ok = await send({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive", interactive: {
      type: "cta_url", body: { text: `${s.text}\n\n${s.hint}`.slice(0, 1024) },
      action: { name: "cta_url", parameters: { display_text: "🍛 Review My Oota", url: `${PUBLIC_URL}/c/${cartLink(to)}` } } } });
    if (ok) return true; // else: the three reply buttons below
  }
  if (s.cartLink && PUBLIC_URL) // "✏️ Edit cart" → the link to the − / + cart page
    return send({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive", interactive: {
      type: "cta_url", body: { text: s.text },
      action: { name: "cta_url", parameters: { display_text: "🛒 Open cart", url: `${PUBLIC_URL}/c/${cartLink(to)}` } } } });
  const plist = s.cards && Date.now() > catalogOffUntil && toProductList(to, s.cards);
  if (plist) {
    if (await send(plist)) return true;
    catalogOffUntil = Date.now() + 5 * 60000; // e.g. dishes still under Meta's review: photo cards for 5 minutes, then try again
    console.error("Catalog list refused: using photo cards for 5 minutes, then trying the catalog again.");
  }
  if (s.fullMenu) {
    // "Hi": WhatsApp's "View catalog" with every dish, veg and non-veg, in one cart.
    if (CATALOG_ID && Date.now() > catalogOffUntil) {
      const thumb = allDishes().find((d) => d.available) || allDishes()[0];
      if (await send({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive", interactive: {
        type: "catalog_message", body: { text: s.text.slice(0, 1024) },
        action: { name: "catalog_message", parameters: { thumbnail_product_retailer_id: thumb.id } } } })) return true;
      catalogOffUntil = Date.now() + 5 * 60000;
      console.error("Catalog message refused: using the category list for 5 minutes, then trying the catalog again.");
    }
    return send(toWhatsApp(to, { text: s.textNoCatalog, list: s.list }));
  }
  const form = s.cards && toFlow(to, s.cards);
  if (form) {
    if (await send(form)) return true;
    // Refused (e.g. "Blocked by Integrity" until the business is verified): stop trying until the next restart.
    for (const k of Object.keys(flows)) delete flows[k];
    console.error("Quantity forms switched off until the next restart; using photo cards instead.");
  }
  const carousel = s.cards && toCarousel(to, s.cards);
  if (carousel && await send(carousel)) return true; // falls back to the text list if the carousel is refused
  return send(toWhatsApp(to, s));
}
const payButton = (to, o) => send({ messaging_product: "whatsapp", to, type: "interactive", interactive: {
  type: "cta_url", body: { text: orderMsg.payFirst(o, UPI_ID, UPI_NAME) },
  action: { name: "cta_url", parameters: { display_text: `Pay ₹${o.price} via UPI`, url: `${PUBLIC_URL}/pay/${o.id}` } } } });

// ---------- Google Sheets ----------
async function saveToSheet(o) {
  if (!SHEET_WEBHOOK_URL) { console.log("SHEET_WEBHOOK_URL not set; order not saved:", o.id); return false; }
  try {
    const res = await fetch(SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: SHEET_SECRET, ...o, ...(o.typedAddr ? { address: `${o.address} (typed by customer, no map pin)`, location: "" } : {}) }) });
    const out = await res.text();
    if (!res.ok || !out.includes("ok")) { console.error("Sheet failed:", res.status, out.slice(0, 200)); return false; }
    return true;
  } catch (e) { console.error("Sheet error:", e); return false; }
}

// ---------- Dish availability (owner control, saved in the sheet's "Menu" tab) ----------
// The sheet keeps it across restarts; edits made in the sheet are picked up within a minute.
let menuLoadedAt = 0;
let sheetV2 = false; // the pasted apps-script.gs knows "flag" / "getflag" (an older one would add them as order rows)
async function sheetCall(body) {
  if (!SHEET_WEBHOOK_URL) return null;
  if ((body.action === "flag" || body.action === "getflag") && !sheetV2) return null;
  try {
    const res = await fetch(SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: SHEET_SECRET, ...body }), signal: AbortSignal.timeout(10000) });
    const out = await res.text();
    try { return JSON.parse(out); } catch { return out; }
  } catch (e) { console.error("Sheet call failed:", body.action, e.message); return null; }
}
// Owner's "discount": show it, or change it. "discount 10% 2000" · "discount 200 1500" (₹200 flat) · "discount 15%" · "discount off"
async function discountCommand(text) {
  const usage = "\n\nTo switch it on for today, send:\n• *discount 10% 2000*: 10% off on orders of ₹2000 or more\n• *discount 200 2000*: ₹200 off on orders of ₹2000 or more\n• *discount off*: no discount";
  const m = text.trim().match(/^discount\s*(.*)$/i); const arg = (m ? m[1] : "").toLowerCase().replace(/₹/g, " ").replace(/\b(rs\.?|inr|above|over|on|orders?|of|min|minimum)\b/g, " ").replace(/\s+/g, " ").trim();
  if (!arg) return { text: `🎉 *Discount today:* ${discountName() || "off"}` + "\n(A discount lasts only for the day it's switched on.)" + usage };
  if (/^(off|0|none|stop)$/.test(arg)) { DISCOUNT.value = 0; }
  else {
    const p = arg.match(/^(\d+(?:\.\d+)?)\s*(%|percent)?\s*(\d+)?$/);
    if (!p) return { text: "I didn't understand that." + usage };
    const val = +p[1], pct = !!p[2], min = p[3] ? +p[3] : DISCOUNT.min;
    if (pct && val > 90) return { text: "That's more than 90% off, please check the number." + usage };
    Object.assign(DISCOUNT, { type: pct ? "percent" : "flat", value: val, min, day: todayIST() });
  }
  const res = await sheetCall({ action: "setDiscount", on: DISCOUNT.value > 0, min: DISCOUNT.min,
    value: DISCOUNT.type === "percent" ? `${DISCOUNT.value}%` : String(DISCOUNT.value) });
  menuLoadedAt = Date.now(); // keep this change, don't re-read the sheet straight away
  const saved = res && res.ok;
  return { text: `✅ *Discount set:* ${discountName() || "off"}` + (discountName() ? "\n⏰ For *today only*. It switches off by itself at midnight." : "") + (saved ? "" : "\n\n⚠️ Not saved to the sheet (update apps-script.gs to the latest version), so it resets if the server restarts.") };
}

// Owner's "price": "price crab sukka 450" changes it (stays until changed again), "price crab sukka" shows it,
// "prices" lists all. Saved in the sheet's Menu tab and sent to the WhatsApp catalog.
async function priceCommand(text) {
  const m = text.trim().match(/^(?:prices|price|rate)\b\s*(.*?)\s*(?:(?:to|=|-|rs\.?|₹)\s*)*(\d{1,5})?\s*$/i);
  const name = (m && m[1] || "").trim(), price = m && m[2] ? +m[2] : 0;
  const usage = "\n\nTo change a price, send e.g. *price crab sukka 450*.";
  if (!name) return { text: "💰 *Prices now*\n" + Object.values(CATEGORIES).map((c) => `\n${c.emoji} *${c.title}*\n` + c.dishes.map((d) => `${d.name}: ₹${d.price}`).join("\n")).join("\n") + usage };
  const found = matchDish(name); const list = Array.isArray(found) ? found : [found];
  if (!list.length || !list[0]) return { text: `I couldn't find "${name}" on the menu.` + usage };
  if (list.length > 1) return { text: `"${name}" matches: ${list.map((d) => d.name).join(", ")}. Please type the full name.` + usage };
  const d = list[0];
  if (!price) return { text: `💰 *${d.name}*: ₹${d.price}` + usage };
  if (price < 10) return { text: "That price looks too low, please check." + usage };
  const old = d.price; d.price = price;
  const res = await sheetCall({ action: "setPrice", id: d.id, price });
  await catalogBatch([d]);
  return { text: `✅ *${d.name}*: ₹${old} → *₹${price}*\nCustomers see the new price right away. It stays until you change it again.` +
    (res && res.ok ? "" : "\n\n⚠️ Not saved to the sheet (update apps-script.gs to the latest version), so it will go back to the old price shortly.") };
}

// Owner's "report": orders and money for today, this week (from Monday), this month and all time (India time).
async function salesReport() {
  const res = await sheetCall({ action: "report" });
  if (!res || !res.ok) return { text: "⚠️ Couldn't read the orders sheet. If you just updated apps-script.gs, deploy it as a *New version* (Deploy > Manage deployments > Edit)." };
  const IST = 330 * 60000, now = new Date(Date.now() + IST);
  const day0 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - IST;
  const week0 = day0 - ((now.getUTCDay() + 6) % 7) * 86400000;
  const month0 = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - IST;
  const paidRows = res.rows.filter((x) => !x.status || x.status === "Paid");
  const sum = (from) => { const r = paidRows.filter((x) => x.t >= from); return [r.length, r.reduce((s, x) => s + x.amt, 0)]; };
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const line = (label, [n, amt]) => `${label}: *${n}* order${n === 1 ? "" : "s"} · *${inr(amt)}*`;
  const monthName = now.toLocaleString("en-IN", { month: "long", timeZone: "UTC" });
  return {
    text: `📊 *Sales report* (accepted orders)\n\n` + [
      line("📅 Today", sum(day0)), line("🗓️ This week (from Mon)", sum(week0)),
      line(`📆 ${monthName}`, sum(month0)), line("🏁 All time", sum(0))].join("\n") +
      `\n\nSend *report* any time for fresh numbers.`,
    buttons: [{ id: "report", title: "🔄 Refresh" }, { id: "stock", title: "🧾 Stock" }],
  };
}

// ---------- WhatsApp profile photo (the banner at the top of the catalog) ----------
// Uses images/profile.jpg (or .png) if you add one, else PROFILE_PHOTO_URL, else a seafood thali photo
// (Unsplash licence: free for commercial use). Uploaded once per photo; the sheet remembers it. PROFILE_PHOTO=off skips it.
const DEFAULT_PROFILE_PHOTO = "https://images.unsplash.com/photo-1786227905994-235e1799292e?w=640&h=640&fit=crop&fm=jpg&q=85";
async function setProfilePhoto() {
  if (process.env.PROFILE_PHOTO === "off" || !WHATSAPP_TOKEN || !PHONE_NUMBER_ID) return;
  try {
    let bytes, type = "image/jpeg";
    const local = ["jpg", "jpeg", "png"].map((e) => path.join(IMG_DIR, `profile.${e}`)).find((f) => fs.existsSync(f));
    if (local) { bytes = fs.readFileSync(local); if (local.endsWith(".png")) type = "image/png"; }
    else {
      const r = await fetch(process.env.PROFILE_PHOTO_URL || DEFAULT_PROFILE_PHOTO, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) return console.error("Profile photo: could not download it:", r.status);
      bytes = Buffer.from(await r.arrayBuffer()); type = r.headers.get("content-type") || type;
    }
    const key = "profile:" + crypto.createHash("sha256").update(bytes).digest("hex").slice(0, 16);
    const done = await sheetCall({ action: "getflag", key });
    if (done && done.was) return;
    let appId = process.env.META_APP_ID;
    if (!appId) { const a = await graph("GET", "app"); appId = a.ok && a.out.id; }
    if (!appId) return console.error("Profile photo: couldn't find the Meta app id (add META_APP_ID on Render).");
    const up = await graph("POST", `${appId}/uploads?file_name=profile&file_length=${bytes.length}&file_type=${encodeURIComponent(type)}`);
    if (!up.ok || !up.out.id) return console.error("Profile photo: upload session refused:", JSON.stringify(up.out).slice(0, 200));
    const res = await fetch(`${GRAPH}/${up.out.id}`, { method: "POST", headers: { Authorization: `OAuth ${WHATSAPP_TOKEN}`, file_offset: "0" }, body: bytes });
    const h = (await res.json().catch(() => ({}))).h;
    if (!h) return console.error("Profile photo: upload failed:", res.status);
    const set = await graph("POST", `${PHONE_NUMBER_ID}/whatsapp_business_profile`, { messaging_product: "whatsapp", profile_picture_handle: h });
    if (!set.ok) return console.error("Profile photo: WhatsApp refused it:", JSON.stringify(set.out).slice(0, 200));
    await sheetCall({ action: "flag", key });
    console.log("Profile photo set on WhatsApp.");
  } catch (e) { console.error("Profile photo error:", e.message); }
}

// ---------- Admin report (ADMIN_NUMBER): totals plus every order with the customer's details ----------
const IST_MS = 330 * 60000;
const toMinutes = (hm) => { const [h, m] = String(hm).split(":").map(Number); return h * 60 + (m || 0); };
const istDayStart = (ms) => { const d = new Date(ms + IST_MS); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - IST_MS; };
const fmtIST = (ms, withTime) => new Date(ms + IST_MS).toLocaleString("en-IN", { day: "numeric", month: "short", year: withTime ? undefined : "numeric",
  ...(withTime ? { hour: "numeric", minute: "2-digit", hour12: true } : {}), timeZone: "UTC" });
function reportPeriod(word, now = Date.now()) {
  const day0 = istDayStart(now), d = new Date(now + IST_MS);
  if (/yest/.test(word)) return { from: day0 - 86400000, to: day0, label: `Yesterday (${fmtIST(day0 - 86400000)})` };
  if (/week/.test(word)) return { from: day0 - ((d.getUTCDay() + 6) % 7) * 86400000, to: now + 1, label: "This week (from Monday)" };
  if (/month/.test(word)) return { from: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - IST_MS, to: now + 1,
    label: d.toLocaleString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }) };
  return { from: day0, to: now + 1, label: `Today (${fmtIST(day0)})` };
}
// Returns a list of message texts (each under WhatsApp's 4,096-character limit), or null if the sheet can't be read
async function adminReport(period) {
  const res = await sheetCall({ action: "report" });
  if (!res || !res.ok) return null;
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const rows = res.rows.filter((x) => x.t >= period.from && x.t < period.to).sort((a, b) => a.t - b.t);
  const paid = rows.filter((x) => !x.status || x.status === "Paid"), other = rows.filter((x) => x.status && x.status !== "Paid");
  const total = paid.reduce((t, x) => t + x.amt, 0);
  const head = `📊 *Sales report: ${period.label}*\n\n✅ Orders: *${paid.length}*\n💰 Total paid: *${inr(total)}*` +
    (paid.length ? `\n📈 Average: ${inr(total / paid.length)}` : "") +
    (other.length ? `\n➖ Not counted: ${other.length} (${[...new Set(other.map((x) => x.status))].join(", ")})` : "") +
    (paid.length ? "\n\n🧾 *Orders and customers*" : "\n\nNo paid orders in this period.");
  const blocks = paid.map((x, i) => `*${i + 1}. #${x.id.replace(/^'/, "")}* · ${fmtIST(x.t, true)}\n👤 ${x.name || "Customer"} · ${x.phone.replace(/^'/, "")}\n🍽️ ${x.dish}\n💰 ${inr(x.amt)} · ${x.mode}` +
    (x.addr ? `\n📍 ${x.addr.replace(/\n/g, " · ")}` : ""));
  if (other.length) blocks.push("➖ *Not counted*\n" + other.map((x) => `#${x.id.replace(/^'/, "")} · ${x.status} · ${inr(x.amt)} · ${x.name || ""} ${x.phone.replace(/^'/, "")}`).join("\n"));
  const msgs = [head];
  for (const b of blocks) { const last = msgs.length - 1;
    if ((msgs[last] + "\n\n" + b).length > 3800) msgs.push(b.slice(0, 3800)); else msgs[last] += "\n\n" + b; }
  msgs[msgs.length - 1] += "\n\nType *report*, *report yesterday*, *report week* or *report month*.";
  return { msgs, count: paid.length, total: inr(total) };
}
async function sendAdminReport(to, period) {
  const r = await adminReport(period);
  if (!r) return say(to, { text: "⚠️ Couldn't read the orders sheet. If you just updated apps-script.gs, deploy it as a *New version*." });
  let ok = true; for (const m of r.msgs) ok = (await send({ messaging_product: "whatsapp", to, type: "text", text: { body: m } })) && ok;
  return ok ? r : null;
}
// Daily report to the admin, 15 minutes after closing time. Sent once per day: the sheet remembers it across restarts.
// WhatsApp only delivers ordinary messages within 24 hours of the admin's last message, so if it can't be delivered,
// a short approved template goes out instead (if Meta approved it), and the full report follows the admin's next message.
// Daily reports that were due but not delivered (last 2 days), sent when the admin writes to the bot
async function sendMissedReports(now = Date.now()) {
  if (!SHEET_WEBHOOK_URL) return;
  const openM = toMinutes(HOURS.open), closeRaw = toMinutes(HOURS.close), closeM = closeRaw <= openM ? closeRaw + 1440 : closeRaw;
  for (const back of [2, 1, 0]) {
    const day = istDayStart(now) - back * 86400000, due = day + (closeM + 15) * 60000;
    if (now < due) continue;
    const date = new Date(day + IST_MS).toISOString().slice(0, 10);
    const tried = await sheetCall({ action: "getflag", key: "daily:" + date });
    if (!tried || !tried.ok || !tried.was) continue;
    const done = await sheetCall({ action: "flag", key: "delivered:" + date });
    if (!done || !done.ok || done.was) continue;
    await sendAdminReport(admin, { from: day + openM * 60000, to: due, label: `${fmtIST(day)} (daily)` });
  }
}
const REPORT_TEMPLATE = "daily_sales_report";
async function ensureReportTemplate() {
  if (!admin || !WABA_ID) return;
  const have = await graph("GET", `${WABA_ID}/message_templates?name=${REPORT_TEMPLATE}`).catch(() => null);
  if (have && have.ok && (have.out.data || []).length) return;
  const r = await graph("POST", `${WABA_ID}/message_templates`, { name: REPORT_TEMPLATE, language: "en", category: "UTILITY",
    components: [{ type: "BODY", text: "Daily sales report for {{1}}: {{2}} paid orders, total {{3}}. Reply report to see each order with the customer details.",
      example: { body_text: [["23 Dec 2026", "12", "₹8,450"]] } }] }).catch(() => null);
  console.log(r && r.ok ? "Daily report template sent to Meta for approval." : "Could not create the daily report template:", r && !r.ok ? JSON.stringify(r.out).slice(0, 200) : "");
}
async function dailyReportTick(now = Date.now()) {
  if (!admin || !SHEET_WEBHOOK_URL) return;
  const openM = toMinutes(HOURS.open), closeRaw = toMinutes(HOURS.close), closeM = closeRaw <= openM ? closeRaw + 1440 : closeRaw;
  for (const back of [1, 0]) {
    const day = istDayStart(now) - back * 86400000, due = day + (closeM + 15) * 60000;
    if (now < due || now - due > 12 * 3600000) continue; // only a report that fell due in the last 12 hours
    const key = "daily:" + new Date(day + IST_MS).toISOString().slice(0, 10);
    const f = await sheetCall({ action: "flag", key });
    if (!f || !f.ok || f.was) continue; // already sent (or the sheet can't remember it yet)
    const period = { from: day + openM * 60000, to: due, label: `${fmtIST(day)} (daily)` };
    const r = await sendAdminReport(admin, period);
    if (r) { await sheetCall({ action: "flag", key: "delivered:" + key.slice(6) }); continue; }
    // Not delivered: it goes out the next time the admin writes (remembered in the sheet, so a restart doesn't lose it)
    const sum = await adminReport(period);
    if (sum) await send({ messaging_product: "whatsapp", to: admin, type: "template", template: { name: REPORT_TEMPLATE, language: { code: "en" },
      components: [{ type: "body", parameters: [{ type: "text", text: fmtIST(day) }, { type: "text", text: String(sum.count) }, { type: "text", text: sum.total }] }] } });
  }
}

async function loadMenu(force) {
  if (!force && Date.now() - menuLoadedAt < 60000) return;
  menuLoadedAt = Date.now();
  const res = await sheetCall({ action: "menu",
    dishes: allDishes().map((d) => ({ id: d.id, name: d.name, category: d.id.split("_")[0], price: d.price })) });
  if (!res || !Array.isArray(res.rows)) return console.error("Menu tab not readable (update apps-script.gs?):", String(res).slice(0, 120));
  if (res.v >= 2) sheetV2 = true; else if (!sheetV2) console.error("apps-script.gs is an older version: paste the new one so the daily report and profile photo can remember what they did.");
  const changed = [];
  for (const r of res.rows) {
    const d = findDish(String(r.id || "")); if (!d) continue;
    const before = `${d.price}|${d.available}`;
    d.available = !/^(no|n|false|0|not available|sold out)$/i.test(String(r.available).trim());
    if (Number(r.price) > 0) d.price = Number(r.price);
    if (!force && before !== `${d.price}|${d.available}`) changed.push(d);
  }
  if (changed.length) { console.log("Menu tab changed:", changed.map((d) => `${d.name} ₹${d.price}${d.available ? "" : " (not available)"}`).join(", ")); catalogBatch(changed); }
  // Discount box on the Menu tab (H2 "10%" or "200", H3 minimum, H4 the date it works on)
  if (res.discount) {
    const v = String(res.discount.value || "").trim(), m = v.match(/^(\d+(?:\.\d+)?)\s*(%)?$/);
    Object.assign(DISCOUNT, m ? { type: m[2] ? "percent" : "flat", value: +m[1], min: +res.discount.min || 0, day: res.discount.date || "" } : { value: 0 });
  }
}
async function setAvailable(d, on) {
  d.available = on;
  const res = await sheetCall({ action: "setAvailable", id: d.id, available: on ? "Yes" : "No" });
  if (SHEET_WEBHOOK_URL && !(res && res.ok)) console.error("Could not save availability to the sheet:", String(res).slice(0, 120));
  await catalogBatch([d]); // WhatsApp's list then shows it as out of stock
}

// Owner's stock screens: categories → dishes with ✅/🚫 → tap to switch.
const stockHome = () => ({
  text: "🧾 *Stock control*\nPick a category, then tap a dish to switch it between ✅ Available and 🚫 Not Available.\n\nShortcuts: *off crab sukka*, *on crab sukka*, *on all*. Send *report* for sales, *discount* for offers, *price crab sukka 450* to change a price.",
  list: { button: "Categories", rows: Object.entries(CATEGORIES).map(([k, c]) => {
    const off = c.dishes.filter((d) => !d.available).length;
    return { id: `stock:${k}`, title: `${c.emoji} ${c.title}`.slice(0, 24), description: off ? `${off} not available` : "All available" };
  }) },
});
const stockCat = (k) => ({
  text: `${CATEGORIES[k].emoji} *${CATEGORIES[k].title}*: tap a dish to switch it.`,
  list: { button: "Dishes", rows: CATEGORIES[k].dishes.map((d) => ({ id: `toggle:${d.id}`, title: d.name.slice(0, 24),
    description: d.available ? "✅ Available · tap to mark Not Available" : "🚫 Not Available · tap to make Available" })) },
});
function matchDish(q) {
  q = q.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  const all = allDishes();
  return all.find((d) => d.name.toLowerCase() === q) || all.filter((d) => d.name.toLowerCase().includes(q));
}
async function ownerCommand(kind, a, text) {
  if (kind === "stock") return say(owner, CATEGORIES[a] ? stockCat(a) : stockHome());
  if (kind === "toggle") {
    const d = findDish(a); if (!d) return say(owner, stockHome());
    await setAvailable(d, !d.available);
    await say(owner, { text: `${d.available ? "✅" : "🚫"} *${d.name}* is now ${d.available ? "Available" : "Not Available"}.` });
    return say(owner, stockCat(a.split("_")[0]));
  }
  const m = text.toLowerCase().match(/^(on|off|available|not available)\s+(.+)$/);
  if (!m) return false;
  const on = m[1] === "on" || m[1] === "available";
  if (m[2].trim() === "all") {
    for (const d of allDishes()) if (d.available !== on) await setAvailable(d, on);
    return say(owner, { text: on ? "✅ All dishes are Available again." : "🚫 All dishes are now Not Available." });
  }
  const found = matchDish(m[2]);
  const list = Array.isArray(found) ? found : [found];
  if (!list.length) return say(owner, { text: `I couldn't find a dish called "${m[2]}". Send *stock* to pick from the list.` });
  if (list.length > 1) return say(owner, { text: `Which one? ${list.map((d) => d.name).join(", ")}. Type the full name.` });
  await setAvailable(list[0], on);
  return say(owner, { text: `${on ? "✅" : "🚫"} *${list[0].name}* is now ${on ? "Available" : "Not Available"}.` });
}

// ---------- Conversation ----------
// Turn map coordinates into a street address (OpenStreetMap, free; fine for low volume).
async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&lat=${lat}&lon=${lng}`,
      { headers: { "User-Agent": "restaurant-whatsapp-bot/1.0", "Accept-Language": "en" }, signal: AbortSignal.timeout(5000) });
    return res.ok ? (await res.json()).display_name || null : null;
  } catch (e) { console.error("Reverse geocode failed:", e.message); return null; }
}

// Pay first: with PUBLIC_URL the customer only gets the Pay button; "I've paid" is sent once they open the
// pay link (or they type "paid" after paying by hand). Without PUBLIC_URL, the old message with buttons is used.
const carts = new Map(); // customer number → { dishId: quantity }
const cartOf = (n) => { if (!carts.has(n)) carts.set(n, {}); return carts.get(n); };
const lastOrder = new Map(); // customer number → latest order id
// Cart page links: a random token per customer, valid for 3 hours. The page only edits the cart;
// orders already placed are separate, so an old link can't change them.
const cartTokens = new Map(); // token → { from, exp }
const tokenOf = new Map();    // customer number → token
function cartLink(from) {
  const t = tokenOf.get(from), c = t && cartTokens.get(t);
  if (c && c.exp > Date.now() + 30 * 60000) return t;
  const tok = crypto.randomBytes(16).toString("base64url");
  cartTokens.set(tok, { from, exp: Date.now() + 3 * 3600000 }); tokenOf.set(from, tok);
  for (const [k, v] of cartTokens) if (v.exp < Date.now()) cartTokens.delete(k);
  return tok;
}
let botNumber = (process.env.BOT_NUMBER || "").replace(/\D/g, ""); // for the "back to WhatsApp" link
async function findBotNumber() {
  if (botNumber || !PHONE_NUMBER_ID || !WHATSAPP_TOKEN) return;
  const r = await graph("GET", `${PHONE_NUMBER_ID}?fields=display_phone_number`).catch(() => null);
  if (r && r.out && r.out.display_phone_number) botNumber = r.out.display_phone_number.replace(/\D/g, "");
}
// ---------- Razorpay (on when RAZORPAY_KEY_ID / _SECRET / _WEBHOOK_SECRET are set on Render) ----------
// The Pay button opens a Razorpay payment link for the exact amount. Razorpay tells the bot when it's paid
// (webhook "payment_link.paid"), so the customer never has to tap "I've paid".
const razorpayOn = !!(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET && RAZORPAY_WEBHOOK_SECRET);
const rzpTest = RAZORPAY_KEY_ID.startsWith("rzp_test_"); // test keys: no real money, orders are marked TEST
const seenEvents = new Set();
async function razorpayLink(o) {
  const n = (k, v) => [k, String(v || "").slice(0, 250)];
  const body = {
    amount: Math.round(o.price * 100), currency: "INR", accept_partial: false, reference_id: o.id,
    description: `${RESTAURANT} order #${o.id}`.slice(0, 2048),
    customer: { contact: "+" + o.from, ...(o.name ? { name: o.name.slice(0, 50) } : {}) },
    notify: { sms: false, email: false }, reminder_enable: false,
    expire_by: Math.floor(Date.now() / 1000) + 20 * 60, // Razorpay needs at least 15 minutes
    ...(PUBLIC_URL ? { callback_url: `${PUBLIC_URL}/paid/${o.id}`, callback_method: "get" } : {}),
    // Kept with the payment, so the order can be rebuilt if the bot restarted before the payment came in
    notes: Object.fromEntries([n("order_id", o.id), n("from", o.from), n("name", o.name), n("mode", o.mode), n("price", o.price),
      n("dish", o.dish), n("lines", o.lines), n("address", o.address), n("location", o.location), n("km", o.km || "")]),
  };
  try {
    const res = await fetch("https://api.razorpay.com/v1/payment_links", { method: "POST",
      headers: { Authorization: "Basic " + Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString("base64"), "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.short_url) { console.error("Razorpay link failed:", res.status, JSON.stringify(out).slice(0, 300)); return null; }
    o.rzpLinkId = out.id; return out.short_url;
  } catch (e) { console.error("Razorpay error:", e.message); return null; }
}
async function razorpayEvent(raw, sig, eventId) {
  const expected = crypto.createHmac("sha256", RAZORPAY_WEBHOOK_SECRET).update(raw).digest("hex");
  if (!sig || sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return 401;
  if (eventId && seenEvents.has(eventId)) return 200; // Razorpay retries: handle each event once
  if (eventId) { seenEvents.add(eventId); if (seenEvents.size > 5000) seenEvents.clear(); }
  let ev = {}; try { ev = JSON.parse(raw); } catch { return 400; }
  const link = ev.payload?.payment_link?.entity || {}, pay = ev.payload?.payment?.entity || {};
  const notes = link.notes || {}, id = String(link.reference_id || notes.order_id || "");
  if (!id) return 200;
  let o = orders.get(id);
  if (!o && notes.from) { // the bot restarted after the link was sent: rebuild the order from the payment's notes
    o = { id, from: String(notes.from), name: notes.name || "", mode: notes.mode || "Takeaway", price: Number(notes.price) || link.amount / 100,
          dish: notes.dish || "", lines: notes.lines || "", address: notes.address || "", location: notes.location || "", km: Number(notes.km) || 0,
          status: "awaiting_payment", created: new Date().toISOString(), rzpLinkId: link.id };
    orders.set(id, o);
  }
  if (!o) return 200;
  if (ev.event === "payment_link.paid") {
    const paid = Number(link.amount_paid || pay.amount || 0);
    if (paid < Math.round(o.price * 100)) { console.error("Razorpay: amount short for", id, paid); return 200; }
    o.paymentId = pay.id || ""; o.rzpPaid = true;
    if (rzpTest && !o.test) { o.test = true; o.dish = "[TEST] " + o.dish; } // shows in the sheet and the owner alert
    if (o.status === "awaiting_payment") { awaitingLocation.delete(o.from); awaitingAddress.delete(o.from);
      await markPaid(o.from, o, o.test ? "🧪 TEST payment (Razorpay test mode, no real money)" : `Paid online (Razorpay${o.paymentId ? " " + o.paymentId : ""})`); }
    else if (["cancelled", "expired", "rejected"].includes(o.status)) { // paid after the order ended: refund by hand
      await say(o.from, { text: `We received ₹${paid / 100} for order #${id}, but that order was already ${o.status}. The restaurant will refund it to you shortly.` });
      if (owner) await say(owner, { text: `⚠️ ₹${paid / 100} was paid for order #${id}, which was already ${o.status}.\nRefund it to +${o.from} (Razorpay payment ${o.paymentId}).` });
    }
  } else if (ev.event === "payment_link.expired" || ev.event === "payment_link.cancelled") {
    if (o.status === "awaiting_payment") { o.status = "expired"; awaitingLocation.delete(o.from); awaitingAddress.delete(o.from);
      await say(o.from, { text: `⌛ The payment link for order #${id} has expired, so the order is cancelled.\n\nSend *Hi* any time to order again.` }); }
  }
  return 200;
}
function paidPage() {
  const wa = botNumber ? `https://wa.me/${botNumber}` : "";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Thank you</title>
<style>body{font:17px system-ui;text-align:center;padding:50px 20px;color:#111}a{display:inline-block;background:#0a7d4f;color:#fff;padding:15px 28px;border-radius:30px;text-decoration:none;font-weight:600;margin-top:20px}</style></head>
<body><h2>🙏 Thank you!</h2><p>Your payment is being confirmed. You'll get the update on WhatsApp in a moment.</p>${wa ? `<a href="${wa}">Back to WhatsApp</a><script>setTimeout(()=>{location.href=${JSON.stringify(wa)}},2500)</script>` : ""}</body></html>`;
}

async function askPayment(to, o) {
  lastOrder.set(to, o.id);
  if (razorpayOn) {
    const url = await razorpayLink(o);
    if (url && await send({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "interactive", interactive: {
      type: "cta_url", body: { text: orderMsg.payOnline(o) },
      action: { name: "cta_url", parameters: { display_text: `Pay ₹${o.price}`.slice(0, 20), url } } } })) return;
    // Razorpay unreachable: fall back to the UPI payment below
  }
  if (PUBLIC_URL && await payButton(to, o)) return;
  return say(to, orderMsg.pay(o, UPI_ID, UPI_NAME));
}
// Paid: one confirmation to the customer, and the owner's alert right away (no cancel window any more).
async function markPaid(from, o, via) {
  o.status = "awaiting_owner"; o.payVia = via;
  await say(from, orderMsg.placedNow(o));
  if (!owner) return console.error("OWNER_NUMBER not set; order", o.id, "waits forever");
  const ok = await say(owner, orderMsg.owner(o));
  if (!ok) console.error("Could not reach the owner. They must message this number once every 24 hours.");
}
// Old messages may still carry the 20-second "Cancel order" button; a tap gets the "call us" reply in undoOrder.
async function undoOrder(from, o) {
  if (o.status !== "placed_hold" || Date.now() > o.holdUntil) return say(from, orderMsg.tooLate(o, callNumber));
  o.status = "cancelled"; o.cancelled = new Date().toISOString();
  await say(from, orderMsg.undone(o));
  if (owner) await say(owner, orderMsg.undoOwner(o));
  await saveToSheet({ ...o, status: "Cancelled" });
}
const GREETINGS = ["hi", "hii", "hello", "hey", "menu", "start", "hai"];
const TYPED = { veg: "veg", "1": "veg", "non veg": "nonveg", nonveg: "nonveg", "non-veg": "nonveg", "2": "nonveg",
                seafood: "seafood", fish: "seafood", chicken: "chicken", mutton: "mutton", cart: "cart", checkout: "checkout", clear: "clear", "clear cart": "clear",
                contact: "contact", table: "contact", call: "contact", "book table": "contact" };

async function handle(msg, name) {
  const from = msg.from;
  // Refresh prices/stock from the sheet in the background: the reply never waits for Google.
  loadMenu().catch((e) => console.error("Menu refresh failed:", e.message));
  const tapped = msg.type === "interactive" ? (msg.interactive.button_reply || msg.interactive.list_reply || {}).id
    : msg.type === "button" ? msg.button?.payload : null; // carousel quick replies may arrive either way
  const text = msg.type === "text" ? msg.text.body.trim() : "";
  const [kind, a, b] = (tapped || "").split(":");

  // Admin: reports with customer details (only this number gets them)
  if (admin && from === admin) {
    await sendMissedReports().catch((e) => console.error("Missed reports:", e.message));
    const m = text.toLowerCase().trim().match(/^(report|reports|sales|summary)\b\s*(.*)$/);
    if (m || kind === "report") return sendAdminReport(admin, reportPeriod(m ? m[2] : ""));
  }
  // Owner taps Accept / Reject
  if (owner && from === owner && (kind === "accept" || kind === "reject")) {
    const o = orders.get(a);
    if (!o) return say(owner, { text: `Order #${a} not found (the server may have restarted).` });
    if (o.status !== "awaiting_owner") return say(owner, { text: `Order #${a} is already ${o.status}.` });
    if (kind === "reject") {
      o.status = "rejected";
      await say(o.from, orderMsg.rejected(o));
      return say(owner, { text: `❌ Order #${o.id} rejected. The customer was told.` });
    }
    o.status = "paid"; o.accepted = new Date().toISOString();
    const saved = await saveToSheet(o);
    await say(o.from, orderMsg.confirmed(o));
    return say(owner, { text: saved ? `✅ Order #${o.id} accepted and added to the Google Sheet.` : `✅ Order #${o.id} accepted, but saving to the sheet FAILED. Please add it by hand.` });
  }

  // Owner controls dish availability
  if (owner && from === owner) {
    const tl = text.toLowerCase();
    if (kind === "stock" || kind === "toggle" || tl === "stock" || tl === "menu stock") {
      return ownerCommand(kind === "toggle" || kind === "stock" ? kind : "stock", a, text);
    }
    if (/^discount\b/i.test(text)) return say(owner, await discountCommand(text));
    if (/^(price|prices|rate)\b/i.test(text)) return say(owner, await priceCommand(text));
    if (kind === "report" || ["report", "reports", "sales", "summary"].includes(tl)) return say(owner, await salesReport());
    if (/^(on|off|available|not available)\s+\S/i.test(text) && await ownerCommand("", "", text) !== false) return;
  }

  // Outside opening hours: customers get the "not accepting orders" message.
  // An order that's already under way (paying, sharing the location) can still finish.
  const finishing = ["paid", "cancel", "undo", "relocate", "totake", "farcancel", "addr_ok", "addr_edit", "contact"].includes(kind)
    || awaitingLocation.has(from) || awaitingAddress.has(from) || /^(paid|i paid|i have paid|payment done|done)$/i.test(text);
  if (from !== owner && !isOpen() && !finishing) return say(from, closedScreen());

  // Customer sends the WhatsApp catalog cart (several dishes with quantities) → added to the cart
  if (msg.type === "order") {
    const cart = cartOf(from); const added = [], na = [];
    for (const it of (msg.order && msg.order.product_items) || []) {
      const d = findDish(String(it.product_retailer_id || "")); const n = Math.min(50, parseInt(it.quantity, 10) || 1);
      if (!d) continue;
      if (!d.available) { na.push(d.name); continue; }
      cart[d.id] = (cart[d.id] || 0) + n; added.push(`${n} × ${d.name}`);
    }
    if (na.length) await say(from, { text: `😔 Not available right now, so I left out: ${na.join(", ")}` });
    return say(from, added.length ? cartScreen(cart, `✅ Added ${added.join(", ")}`) : screen("main", cart));
  }

  // Customer submits the quantity form → add the dishes to the cart
  if (msg.type === "interactive" && msg.interactive.type === "nfm_reply") {
    let r = {}; try { r = JSON.parse(msg.interactive.nfm_reply.response_json || "{}"); } catch {}
    return say(from, fromFlow(cartOf(from), r));
  }

  // Customer picks Dine-in / Takeaway / Delivery → create order, ask for payment
  if (kind === "done") {
    const cart = cartOf(from);
    if (b === "deliv" && !canDeliver(cart) && Object.keys(cart).length) return say(from, screen("mindeliv", cart));
    const o = newOrder(cart, b, from, name); if (!o) return say(from, screen("cart", cart));
    orders.set(o.id, o);
    if (o.mode === "Delivery") { awaitingLocation.set(from, o.id); return say(from, orderMsg.location(o)); }
    return askPayment(from, o);
  }

  // Delivery: customer shares a location (pin on the map or current location) → show address to confirm
  const locId = awaitingLocation.get(from);
  if (locId && msg.type === "location") {
    const o = orders.get(locId); awaitingLocation.delete(from);
    const l = msg.location;
    if (shop) {
      const km = kmFromShop(+l.latitude, +l.longitude); o.km = Math.round(km * 10) / 10;
      if (km > maxKm) return say(from, orderMsg.tooFar(o, km, maxKm)); // no address or payment step
    }
    o.location = mapsLink(l.latitude, l.longitude); o.typedAddr = false;
    o.address = [l.name, l.address].filter(Boolean).join(", ") || await reverseGeocode(l.latitude, l.longitude) || "";
    return say(from, orderMsg.confirmAddress(o));
  }
  if (locId && !tapped && !GREETINGS.includes(text.toLowerCase())) return say(from, orderMsg.location(orders.get(locId)));

  // Pin outside the delivery area: another location, switch to Takeaway, or cancel
  if (["relocate", "totake", "farcancel"].includes(kind)) {
    const o = orders.get(a);
    if (!o || o.from !== from || o.status !== "awaiting_payment") return say(from, screen("main"));
    if (kind === "relocate") { awaitingLocation.set(from, o.id); return say(from, orderMsg.location(o)); }
    awaitingLocation.delete(from);
    if (kind === "totake") { o.mode = "Takeaway"; o.location = ""; o.address = ""; return askPayment(from, o); }
    o.status = "cancelled"; // the cart was emptied when the order was made, so nothing carries over
    return say(from, orderMsg.farCancelled(o, maxKm));
  }
  // Typed "location" while correcting the address: share a new pin instead
  if (awaitingAddress.has(from) && /^(location|send location|pin)$/i.test(text)) {
    const o = orders.get(awaitingAddress.get(from)); awaitingAddress.delete(from);
    if (o && o.status === "awaiting_payment") { awaitingLocation.set(from, o.id); return say(from, orderMsg.location(o)); }
  }

  // Confirm or update the address
  if (kind === "addr_ok" || kind === "addr_edit") {
    const o = orders.get(a);
    if (!o || o.from !== from || o.status !== "awaiting_payment") return say(from, screen("main"));
    if (kind === "addr_ok") { awaitingAddress.delete(from); return askPayment(from, o); }
    awaitingAddress.set(from, o.id);
    return say(from, orderMsg.typeAddress(o));
  }
  const addrId = awaitingAddress.get(from);
  if (addrId && text && !tapped && !GREETINGS.includes(text.toLowerCase())) {
    const o = orders.get(addrId); awaitingAddress.delete(from);
    // A typed address replaces the pin: the old map link would send the rider to the wrong place
    o.address = text.slice(0, 300); o.location = ""; o.km = 0; o.typedAddr = true;
    return say(from, orderMsg.confirmAddress(o));
  }
  if (kind === "undo") {
    const o = orders.get(a);
    if (!o || o.from !== from) return say(from, screen("main"));
    return undoOrder(from, o);
  }
  if (kind === "paid" || kind === "cancel") {
    const o = orders.get(a);
    if (!o || o.from !== from || o.status !== "awaiting_payment") return say(from, screen("main"));
    if (kind === "paid" && o.rzpLinkId) return say(from, orderMsg.rzpWait(o)); // Razorpay confirms it, not the button
    if (kind === "cancel") { o.status = "cancelled"; return say(from, orderMsg.cancelled(o)); }
    // "I've paid" goes straight to the owner. A UPI link can't report back, so the owner checks their UPI app.
    return markPaid(from, o, o.payOpened ? "Opened the UPI pay link, then tapped I've paid" : "Tapped I've paid");
  }

  // Typed "paid" after paying by hand to the UPI ID
  if (["paid", "i paid", "i have paid", "payment done", "done"].includes(text.toLowerCase())) {
    const o = orders.get(lastOrder.get(from));
    if (o && o.status === "awaiting_payment" && o.rzpLinkId) return say(from, orderMsg.rzpWait(o));
    if (o && o.status === "awaiting_payment") return markPaid(from, o, "Said they paid by hand to the UPI ID (typed paid)");
  }

  // Menu browsing
  if (tapped) return say(from, screen(tapped, cartOf(from)));
  const t = text.toLowerCase();
  // A typed number right after ➕ / ➖ sets that dish's quantity
  if (/^\d{1,2}$/.test(t)) { const r = screen(`setq:${t}`, cartOf(from)); if (r) return say(from, r); }
  if (TYPED[t]) return say(from, screen(TYPED[t], cartOf(from)));
  if (GREETINGS.includes(t)) return say(from, screen("main", cartOf(from)));
  // A typed order: "2 prawns ghee roast, 1 neer dosa"
  // A dish name without a quantity is a search: "crab" → matching dishes with + / −
  const found = text && searchScreen(text, cartOf(from));
  if (found) return say(from, found);
  const typedReply = text && typedOrder(cartOf(from), text);
  if (typedReply) return say(from, typedReply);
  // Anything else (address, guest count) is left for staff to read in the chat.
}

// ---------- UPI pay page (opens the customer's UPI app) ----------
function payPage(o) {
  const upi = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_NAME)}&am=${o.price}.00&cu=INR&tn=${encodeURIComponent("Order " + o.id)}`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pay ₹${o.price}</title>
<style>body{font:17px system-ui;text-align:center;padding:40px 20px;color:#111}a{display:inline-block;background:#0a7d4f;color:#fff;padding:16px 28px;border-radius:30px;text-decoration:none;font-weight:600;margin:20px 0}</style></head>
<body><h2>Order #${esc(o.id)}</h2><p>${esc(o.dish)}<br><b>₹${o.price}</b></p><a href="${esc(upi)}">Open UPI app</a>
<p>Or pay manually to UPI ID<br><b>${esc(UPI_ID)}</b></p><p>Then go back to WhatsApp and tap <b>I've paid</b>.</p>
<script>setTimeout(()=>{location.href=${JSON.stringify(upi)}},300)</script></body></html>`;
}

// ---------- Cart page: − / + beside each dish ----------
function cartPage(from, tok) {
  const cart = cartOf(from), esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const items = Object.entries(cart).map(([id, q]) => ({ d: findDish(id), q })).filter((x) => x.d)
    .map(({ d, q }) => ({ id: d.id, name: d.name, price: d.price, q, ok: d.available, img: photoUrl(d) || "" }));
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your cart</title>
<style>*{box-sizing:border-box}body{margin:0;font:16px system-ui,sans-serif;color:#111;background:#f4f4f2;padding-bottom:150px}
h1{font-size:19px;margin:0;padding:16px;background:#075e54;color:#fff}.it{display:flex;align-items:center;gap:12px;background:#fff;padding:12px 14px;border-bottom:1px solid #eee}
.it img{width:56px;height:56px;border-radius:8px;object-fit:cover;background:#ddd}.nm{flex:1}.nm b{display:block;font-size:15px}.nm small{color:#666}
.qt{display:flex;align-items:center;gap:10px}.qt button{width:36px;height:36px;border-radius:50%;border:1.5px solid #0a7d4f;background:#fff;color:#0a7d4f;font-size:22px;line-height:1}
.qt span{min-width:22px;text-align:center;font-weight:700;font-size:17px}.na{opacity:.5}.na .nm small{color:#b00}
.ft{position:fixed;left:0;right:0;bottom:0;background:#fff;padding:12px 14px;box-shadow:0 -2px 8px rgba(0,0,0,.08)}
.tot{display:flex;justify-content:space-between;font-weight:700;font-size:18px;margin-bottom:10px}.bt{display:flex;gap:10px}
.bt button{flex:1;padding:14px;border-radius:26px;font-size:16px;font-weight:600;border:1.5px solid #0a7d4f;background:#fff;color:#0a7d4f}
.bt .go{background:#0a7d4f;color:#fff}.empty{padding:40px 20px;text-align:center;color:#555}</style></head><body>
<h1>🛒 Your cart</h1><div id="list"></div><div class="ft"><div class="tot"><span>Total</span><span id="tot"></span></div>
<div class="bt"><button onclick="go('add')">➕ Add Dish</button><button class="go" id="co" onclick="go('checkout')">✅ Checkout</button></div></div>
<script>const items=${JSON.stringify(items).replace(/</g, "\\u003c")};
function draw(){const L=document.getElementById('list');const live=items.filter(x=>x.q>0);
 L.innerHTML=live.length?items.map((x,i)=>x.q>0?'<div class="it'+(x.ok?'':' na')+'"><img alt="" src="'+x.img+'"><div class="nm"><b></b><small></small></div><div class="qt"><button onclick="ch('+i+',-1)">−</button><span>'+x.q+'</span><button onclick="ch('+i+',1)"'+(x.ok?'':' disabled')+'>+</button></div></div>':'').join(''):'<div class="empty">Your cart is empty. Tap <b>Add Dish</b> to pick dishes.</div>';
 let k=0;L.querySelectorAll('.it').forEach(e=>{const x=live[k++];e.querySelector('b').textContent=x.name;e.querySelector('small').textContent=x.ok?'₹'+x.price+' each · ₹'+x.price*x.q:'Not available right now'});
 document.getElementById('tot').textContent='₹'+live.filter(x=>x.ok).reduce((s,x)=>s+x.q*x.price,0);document.getElementById('co').disabled=!live.some(x=>x.ok)}
function ch(i,d){items[i].q=Math.max(0,Math.min(50,items[i].q+d));draw()}
async function go(next){document.querySelectorAll('button').forEach(b=>b.disabled=true);
 const q={};items.forEach(x=>q[x.id]=x.q);let wa='';
 try{const r=await fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:q,next})});wa=(await r.json()).wa||''}catch(e){}
 if(wa)location.href=wa;else document.body.innerHTML='<div class="empty">✅ Saved. Go back to WhatsApp.</div>'}
draw()</script></body></html>`;
}

// ---------- HTTP server ----------
http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");

  if (url.pathname === "/health") { res.writeHead(200); return res.end("ok"); }

  if (req.method === "GET" && url.pathname === "/webhook") {
    const ok = url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === VERIFY_TOKEN;
    res.writeHead(ok ? 200 : 403);
    return res.end(ok ? url.searchParams.get("hub.challenge") : "Forbidden");
  }

  if (req.method === "GET" && url.pathname.startsWith("/images/")) {
    const file = path.basename(decodeURIComponent(url.pathname.slice(8)));
    const ext = path.extname(file).toLowerCase();
    const full = path.join(IMG_DIR, file);
    if (![".jpg", ".jpeg", ".png"].includes(ext) || !fs.existsSync(full)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": ext === ".png" ? "image/png" : "image/jpeg", "Cache-Control": "public, max-age=86400" });
    return fs.createReadStream(full).pipe(res);
  }

  if (url.pathname.startsWith("/c/")) {
    const tok = url.pathname.slice(3), link = cartTokens.get(tok);
    if (!link || link.exp < Date.now()) { res.writeHead(410, { "Content-Type": "text/html; charset=utf-8" });
      return res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><p style="font:17px system-ui;padding:30px">This cart link has expired. Go back to WhatsApp and type <b>cart</b> for a new one.</p>'); }
    if (req.method === "GET") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }); return res.end(cartPage(link.from, tok)); }
    if (req.method === "POST") {
      let raw = ""; req.on("data", (c) => { raw += c; if (raw.length > 20000) req.destroy(); });
      req.on("end", async () => {
        let body = {}; try { body = JSON.parse(raw); } catch {}
        const cart = cartOf(link.from);
        // Only dishes already in the cart can change here, and prices always come from the server.
        for (const [id, q] of Object.entries(body.items || {})) {
          if (!(id in cart)) continue;
          const n = Math.max(0, Math.min(50, parseInt(q, 10) || 0)), d = findDish(id);
          if (!d || !n || !d.available) delete cart[id]; else cart[id] = n;
        }
        const wa = botNumber ? `https://wa.me/${botNumber}` : "";
        res.writeHead(200, { "Content-Type": "application/json" }); res.end(JSON.stringify({ ok: true, wa }));
        await say(link.from, body.next === "checkout" ? screen("checkout", cart) : body.next === "add" ? screen("main", cart) : cartScreen(cart, "✏️ Cart updated"));
      });
      return;
    }
  }

  if (req.method === "POST" && url.pathname === "/razorpay") {
    if (!razorpayOn) { res.writeHead(404); return res.end(); }
    let raw = ""; req.on("data", (c) => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on("end", async () => {
      let code = 500;
      try { code = await razorpayEvent(raw, String(req.headers["x-razorpay-signature"] || ""), String(req.headers["x-razorpay-event-id"] || "")); }
      catch (e) { console.error("Razorpay webhook error:", e); }
      res.writeHead(code); res.end();
    });
    return;
  }
  if (req.method === "GET" && url.pathname.startsWith("/paid/")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(paidPage());
  }

  if (req.method === "GET" && url.pathname.startsWith("/pay/")) {
    const o = orders.get(url.pathname.slice(5));
    if (!o) { res.writeHead(404); return res.end("Order not found"); }
    if (!o.payOpened) {
      o.payOpened = true;
      setTimeout(() => { if (o.status === "awaiting_payment") say(o.from, orderMsg.afterPay(o)); }, 15000);
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(payPage(o));
  }

  if (req.method === "POST" && url.pathname === "/webhook") {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", async () => {
      if (APP_SECRET) {
        const sig = req.headers["x-hub-signature-256"] || "";
        const expected = "sha256=" + crypto.createHmac("sha256", APP_SECRET).update(raw).digest("hex");
        if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
          res.writeHead(401); return res.end();
        }
      }
      res.writeHead(200); res.end(); // acknowledge fast so Meta doesn't retry
      try {
        const body = JSON.parse(raw);
        for (const entry of body.entry || [])
          for (const change of entry.changes || []) {
            const v = change.value || {};
            for (const msg of v.messages || []) {
              const name = (v.contacts || []).find((c) => c.wa_id === msg.from)?.profile?.name;
              // Timing log: how long WhatsApp took to deliver this message to us, and how long the reply took
              const lag = msg.timestamp ? Date.now() - Number(msg.timestamp) * 1000 : NaN, t0 = Date.now();
              console.log(`[time] IN from ${msg.from} ${msg.type}${msg.type === "text" ? ' "' + msg.text.body.slice(0, 20) + '"' : ""}: sent by the customer ${isNaN(lag) ? "?" : Math.round(lag / 1000)} s ago, bot up ${Math.round(process.uptime())} s`);
              await handle(msg, name);
              console.log(`[time] DONE ${msg.from} in ${Date.now() - t0} ms`);
            }
          }
      } catch (e) { console.error(e); }
    });
    return;
  }

  if (req.method === "GET" && url.pathname === "/privacy") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privacy policy</title></head>
<body style="font:16px/1.6 system-ui;max-width:680px;margin:40px auto;padding:0 16px"><h1>Privacy policy</h1>
<p>${UPI_NAME} uses this WhatsApp service only to show our menu and take your orders.</p>
<p><b>What we collect:</b> your WhatsApp name and number, the dishes you order, how you want them (dine-in, takeaway or delivery), any address you send, and the UPI reference of your payment.</p>
<p><b>Why:</b> to confirm your payment, prepare your order and contact you about it. We keep order records in our own order sheet. We do not sell or share your data with anyone else, apart from Meta (WhatsApp), which carries the messages.</p>
<p><b>Your choices:</b> reply on WhatsApp to ask us to delete your order records, and we will.</p></body></html>`);
  }

  res.writeHead(200); res.end("Coastal Vaibhava bot is running");
}).listen(PORT, () => {
  console.log(`Listening on ${PORT} (started ${Math.round(process.uptime())} s after launch)`);
  loadMenu(true).finally(() => { syncCatalog(); setupFlows(); findBotNumber(); ensureReportTemplate(); setProfilePhoto(); });
  setInterval(() => dailyReportTick().catch((e) => console.error("Daily report:", e.message)), 5 * 60000);
  // Render's free plan puts the bot to sleep after 15 idle minutes, and waking it makes the first "Hi" slow.
  // Pinging our own public address every 10 minutes keeps it awake (set KEEP_AWAKE=off to stop this).
  if (!PUBLIC_URL) console.error("PUBLIC_URL not set: the keep-awake ping is off, so Render may put the bot to sleep.");
  if (PUBLIC_URL && process.env.KEEP_AWAKE !== "off")
    setInterval(() => fetch(`${PUBLIC_URL}/health`, { signal: AbortSignal.timeout(10000) })
      .then((r) => { if (!r.ok) console.error("Keep-awake ping got", r.status); })
      .catch((e) => console.error("Keep-awake ping failed:", e.message)), 10 * 60000);
});
if (process.env.NODE_ENV === "test") global.__bot = { dailyReportTick, sendMissedReports }; // used by the local tests only
