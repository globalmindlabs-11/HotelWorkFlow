// Coastal Vaibhava demo menu. Prices are SAMPLE values for the demo: replace with the real menu.
// WhatsApp limits: list row title <= 24 chars, row description <= 72 chars, max 10 rows per list.
const RESTAURANT = "Coastal Vaibhava";
const TAGLINE = "Mangalorean seafood · Vijaya Bank Layout, Bengaluru";

const CATEGORIES = {
  veg: {
    title: "Veg Menu", emoji: "🥬", back: "main",
    dishes: [
      ["Paneer Ghee Roast", 220, "Paneer in fiery Byadgi chilli and ghee masala"],
      ["Mushroom Ghee Roast", 200, "Button mushrooms tossed in ghee roast masala"],
      ["Gobi Manchurian", 160, "Crispy cauliflower in Indo-Chinese sauce"],
      ["Veg Sukka", 150, "Mixed veg dry-cooked with coconut and spices"],
      ["Veg Biryani", 180, "Fragrant rice layered with vegetables"],
      ["Veg Meals", 140, "Rice, sambar, rasam, palya, curd and pickle"],
      ["Neer Dosa (4 pcs)", 60, "Soft, thin rice crepes"],
      ["Kadala Curry", 120, "Black chickpeas in roasted coconut gravy"],
    ],
  },
  seafood: {
    title: "Seafood", emoji: "🐟", back: "nonveg",
    dishes: [
      ["Prawns Ghee Roast", 380, "Signature Mangalorean ghee roast with prawns"],
      ["Anjal Tawa Fry", 450, "Seer fish slice, masala-marinated, tawa fried"],
      ["Pomfret Rava Fry", 420, "Whole pomfret, semolina-crusted and crisp"],
      ["Bangude Pulimunchi", 280, "Mackerel in tangy, spicy tamarind gravy"],
      ["Prawns Gassi", 340, "Prawns in coconut and red chilli curry"],
      ["Crab Sukka", 400, "Crab cooked dry with coconut and spices"],
      ["Squid Butter Garlic", 360, "Tender squid rings in butter garlic"],
      ["Prawns Biryani", 360, "Biryani rice with masala prawns"],
      ["Fish Biryani", 340, "Biryani rice with masala fish"],
      ["Fish Curry Meals", 220, "Rice, fish curry, fish fry, sides"],
    ],
  },
  chicken: {
    title: "Chicken", emoji: "🍗", back: "nonveg",
    dishes: [
      ["Chicken Ghee Roast", 300, "Kundapur-style ghee roast, rich and spicy"],
      ["Chicken Sukka", 260, "Dry chicken with roasted coconut masala"],
      ["Kori Rotti", 280, "Chicken curry with crisp rice wafers"],
      ["Chicken Gassi", 260, "Chicken in Mangalorean coconut curry"],
      ["Pepper Chicken Dry", 270, "Black pepper and curry leaf chicken"],
      ["Chilli Chicken", 240, "Indo-Chinese, dry or gravy"],
      ["Chicken Kabab", 220, "Crispy fried chicken kabab"],
      ["Chicken Biryani", 240, "Dum biryani with tender chicken"],
    ],
  },
  mutton: {
    title: "Mutton", emoji: "🐐", back: "nonveg",
    dishes: [
      ["Mutton Ghee Roast", 420, "Slow-cooked mutton in ghee roast masala"],
      ["Mutton Sukka", 380, "Dry mutton with coconut and spices"],
      ["Mutton Pepper Fry", 390, "Mutton tossed with crushed black pepper"],
      ["Mutton Chops", 400, "Tender chops in thick masala"],
      ["Mutton Biryani", 340, "Dum biryani with juicy mutton"],
      ["Mutton Curry Meals", 280, "Rice, mutton curry and sides"],
    ],
  },
};

// Stock photos from Unsplash (free to use under the Unsplash License). Representative, not the restaurant's own
// dishes: replace with real photos by putting e.g. images/prawns-ghee-roast.jpg in the repo (that wins).
const PHOTOS = {
  "paneer-ghee-roast": "1631452180519-c014fe946bc7",
  "mushroom-ghee-roast": "1683533738338-19b9a22c6405",
  "gobi-manchurian": "1676976197084-a7b35e0d2537",
  "veg-sukka": "1788621138183-dda1ef14b032",
  "veg-biryani": "1563379091339-03b21ab4a4f8",
  "veg-meals": "1742281257687-092746ad6021",
  "neer-dosa": "1694849789325-914b71ab4075",
  "kadala-curry": "1788602564560-9bcbf0f9acb6",
  "prawns-ghee-roast": "1781684081404-5c090011b53e",
  "anjal-tawa-fry": "1765265432607-cdc1060294ba",
  "pomfret-rava-fry": "1766556403793-04cd52cbf678",
  "bangude-pulimunchi": "1620894580123-466ad3a0ca06",
  "prawns-gassi": "1781332143666-5d02f0fe7865",
  "crab-sukka": "1570377622872-f35b21afd668",
  "squid-butter-garlic": "1778600731531-7d836a32704c",
  "prawns-biryani": "1589302168068-964664d93dc0",
  "fish-biryani": "1697155406055-2db32d47ca07",
  "fish-curry-meals": "1786227905994-235e1799292e",
  "chicken-ghee-roast": "1766567461692-32c352d198d4",
  "chicken-sukka": "1716551028663-eb6435eca4b4",
  "kori-rotti": "1736239093100-33b23cf16f54",
  "chicken-gassi": "1764304733301-3a9f335f0c67",
  "pepper-chicken-dry": "1680084564511-450d22500ce3",
  "chilli-chicken": "1658249499954-4aad343157f9",
  "chicken-kabab": "1757445060056-6d6aeec73de4",
  "chicken-biryani": "1782541370275-6761522e39d1",
  "mutton-ghee-roast": "1559203244-78de52adba0e",
  "mutton-sukka": "1545247181-516773cae754",
  "mutton-pepper-fry": "1750190624838-0ef2c58a67f0",
  "mutton-chops": "1692106914406-093b0df73a10",
  "mutton-biryani": "1633945274309-2c16c9682a8c",
  "mutton-curry-meals": "1606843046080-45bf7a23c39f",
};
const unsplash = (id) => `https://images.unsplash.com/photo-${id}?w=800&h=600&fit=crop&fm=jpg&q=70`;

// Give every dish a short stable id: veg_0, seafood_3 ...
for (const [key, cat] of Object.entries(CATEGORIES)) {
  cat.dishes = cat.dishes.map(([name, price, desc, img], i) => ({ id: `${key}_${i}`, name, price, desc, img, available: true,
    // Photo file name in the images/ folder, e.g. "prawns-ghee-roast.jpg". A 4th value in the dish line
    // (a full https link to a .jpg or .png) overrides it.
    slug: name.toLowerCase().replace(/\(.*?\)/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }));
  for (const d of cat.dishes) if (!d.img && PHOTOS[d.slug]) d.img = unsplash(PHOTOS[d.slug]);
}

const NA = "🚫 Not Available";
const allDishes = () => Object.values(CATEGORIES).flatMap((c) => c.dishes);
// Unsplash photos turn grey with "NOT AVAILABLE" written across them (imgix image settings).
function photoFor(d) {
  if (!d.img || d.available || !d.img.startsWith("https://images.unsplash.com/")) return d.img;
  return d.img + "&sat=-100&exp=-15&txt=NOT%20AVAILABLE&txt-size=64&txt-color=ffffff&txt-align=middle%2Ccenter" +
    "&txt-font=Helvetica%20Neue%2CBold&txt-shad=12&txt-pad=30";
}
const naScreen = (d) => {
  const cat = CATEGORIES[d.id.split("_")[0]];
  return { text: `😔 Sorry, *${d.name}* is not available right now.\nPlease pick another dish.`,
           buttons: [{ id: cat ? d.id.split("_")[0] : "main", title: `⬅️ More ${cat ? cat.title : "dishes"}`.slice(0, 20) }, { id: "main", title: "🏠 Main menu" }] };
};

function findDish(id) {
  const key = id.split("_")[0];
  return CATEGORIES[key] && CATEGORIES[key].dishes.find((d) => d.id === id);
}

// ---- The flow. Each screen returns a platform-neutral message:
// { text, buttons?: [{id,title}] (max 3), list?: {button, rows:[{id,title,description}]} }
// cart: the customer's cart, { dishId: quantity }. "order:<id>" adds one of that dish to it.
function screen(id, cart = {}) {
  const [kind, arg, arg2] = id.split(":");
  if (kind === "main" || !kind) {
    const n = cartCount(cart);
    return {
      text: `🌊 *Welcome to ${RESTAURANT}!*\n${TAGLINE}\n\nWhat would you like to have today?` +
        (n ? `\n\n🛒 Your cart: ${n} item${n > 1 ? "s" : ""} · ₹${cartTotal(cart)}` : ""),
      buttons: [{ id: "veg", title: "🥬 Veg" }, { id: "nonveg", title: "🍗 Non-Veg" },
        n ? { id: "cart", title: "🛒 View cart" } : { id: "contact", title: "📞 Contact / Table" }],
    };
  }
  if (kind === "nonveg") return {
    text: "🍗 *Non-Veg Menu*\n\nChoose a category:",
    buttons: [{ id: "seafood", title: "🐟 Seafood" }, { id: "chicken", title: "🍗 Chicken" }, { id: "mutton", title: "🐐 Mutton" }],
  };
  if (CATEGORIES[kind]) {
    const cat = CATEGORIES[kind];
    return {
      // Photo cards (carousel). The server sends these when every dish has a photo, else the list below.
      cards: { title: `${cat.emoji} ${cat.title}`, text: `${cat.emoji} *${cat.title}*\nSwipe to see all dishes 👉 and tap *Add to cart* on the ones you like.`,
               dishes: cat.dishes, back: cat.back },
      text: `${cat.emoji} *${cat.title}*\n\nTap *View dishes* and pick one to see details.`,
      list: { button: "View dishes", rows: cat.dishes.map((d) => ({ id: `dish:${d.id}`, title: d.name,
        description: (d.available ? `₹${d.price} · ${d.desc}` : `${NA} · ₹${d.price}`).slice(0, 72) })) },
    };
  }
  if (kind === "dish") {
    const d = findDish(arg); if (!d) return screen("main");
    const cat = CATEGORIES[arg.split("_")[0]];
    if (!d.available) return { image: d, text: `${cat.emoji} *${d.name}*\n${d.desc}\n\n💰 ₹${d.price}\n\n*${NA}* right now.`,
      buttons: [{ id: arg.split("_")[0], title: `⬅️ More ${cat.title}`.slice(0, 20) }, { id: "main", title: "🏠 Main menu" }] };
    return {
      image: d, // the server adds the dish photo on top of this message when one exists
      text: `${cat.emoji} *${d.name}*\n${d.desc}\n\n💰 Price: *₹${d.price}*`,
      buttons: [{ id: `order:${d.id}`, title: "➕ Add to cart" }, { id: arg.split("_")[0], title: `⬅️ More ${cat.title}`.slice(0, 20) }, { id: "main", title: "🏠 Main menu" }],
    };
  }
  if (kind === "order") { // ask how many, then "qty:<id>:<n>" adds them to the cart
    const d = findDish(arg); if (!d) return screen("main", cart);
    if (!d.available) return naScreen(d);
    return {
      text: `🛒 *${d.name}* · ₹${d.price} each\n\nHow many would you like?`,
      list: { button: "Choose quantity", rows: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({
        id: `qty:${d.id}:${n}`, title: `${n} × ${d.name}`.slice(0, 24), description: `₹${n * d.price}` })) },
    };
  }
  if (kind === "qty") {
    const d = findDish(arg); const n = Math.max(1, Math.min(50, parseInt(arg2, 10) || 1));
    if (!d) return screen("main", cart);
    if (!d.available) return naScreen(d);
    cart[d.id] = (cart[d.id] || 0) + n;
    return cartScreen(cart, `✅ Added ${n} × *${d.name}*${cart[d.id] > n ? ` (now ${cart[d.id]})` : ""}`);
  }
  if (kind === "cart") return cartScreen(cart);
  if (kind === "clear") { for (const k of Object.keys(cart)) delete cart[k];
    return { text: "🗑️ Your cart is empty now.", buttons: [{ id: "main", title: "🏠 Main menu" }] }; }
  if (kind === "checkout") {
    const gone = dropUnavailable(cart);
    if (!cartCount(cart)) return { text: (gone.length ? `😔 Sorry, ${gone.join(", ")} just became unavailable.\n\n` : "") + "🛒 Your cart is empty.",
      buttons: [{ id: "main", title: "🏠 Main menu" }] };
    return {
      text: (gone.length ? `😔 Removed (not available now): ${gone.join(", ")}\n\n` : "") +
        `🧾 *Your order*\n${cartLines(cart)}\n\n*Total: ₹${cartTotal(cart)}*\n\nHow would you like it?` +
        (canDeliver(cart) ? "" : `\n_(Delivery is for orders of ₹${MIN_DELIVERY} or more.)_`),
      buttons: [{ id: "done:cart:dine", title: "🍽️ Dine-in" }, { id: "done:cart:take", title: "🥡 Takeaway" }, { id: "done:cart:deliv", title: "🛵 Delivery" }],
    };
  }
  if (kind === "mindeliv") {
    const total = cartTotal(cart);
    return {
      text: `🛵 *Delivery is for orders of ₹${MIN_DELIVERY} or more.*\n\nYour cart total is *₹${total}*. Add dishes worth ₹${MIN_DELIVERY - total} or more to get it delivered, or pick *Takeaway* or *Dine-in*.`,
      buttons: [{ id: "main", title: "➕ Add more dishes" }, { id: "done:cart:take", title: "🥡 Takeaway" }, { id: "done:cart:dine", title: "🍽️ Dine-in" }],
    };
  }
  if (kind === "na") { const d = findDish(arg); return d ? naScreen(d) : screen("main"); }
  if (kind === "contact") return {
    text: `📞 *${RESTAURANT}*\n📍 Vijaya Bank Layout, Bilekahalli, Bengaluru\n🕛 12 noon – 4 pm, 7 pm – 10:45 pm\n\nTo reserve a table, reply with your name, date, time and number of guests. Our team will call you back.`,
    buttons: [{ id: "main", title: "🏠 Main menu" }],
  };
  return screen("main");
}

// ---- Order + payment messages (the server keeps the order state).
// ---- Cart
const MIN_DELIVERY = 500; // delivery only when the cart total is at least this (₹)
const cartItems = (cart) => Object.entries(cart).map(([id, qty]) => ({ d: findDish(id), qty })).filter((x) => x.d && x.qty > 0);
const cartCount = (cart) => cartItems(cart).reduce((n, x) => n + x.qty, 0);
const cartTotal = (cart) => cartItems(cart).reduce((s, x) => s + x.qty * x.d.price, 0);
const cartLines = (cart) => cartItems(cart).map((x) => `${x.qty} × ${x.d.name} · ₹${x.qty * x.d.price}`).join("\n");
const canDeliver = (cart) => cartTotal(cart) >= MIN_DELIVERY;
function dropUnavailable(cart) {
  const gone = [];
  for (const id of Object.keys(cart)) { const d = findDish(id); if (!d || !d.available) { if (d) gone.push(d.name); delete cart[id]; } }
  return gone;
}
function cartScreen(cart, head) {
  const n = cartCount(cart);
  if (!n) return { text: "🛒 Your cart is empty. Pick a dish to add it.", buttons: [{ id: "main", title: "🏠 Main menu" }] };
  return {
    text: (head ? head + "\n\n" : "") + `🛒 *Your cart*\n${cartLines(cart)}\n\n*Total: ₹${cartTotal(cart)}*`,
    buttons: [{ id: "main", title: "➕ Add more dishes" }, { id: "checkout", title: "✅ Checkout" }, { id: "clear", title: "🗑️ Clear cart" }],
  };
}

// A WhatsApp catalog cart arrives as an order message: [{ product_retailer_id, quantity }].
// It replaces the bot's cart. Returns the names of dishes that couldn't be added (not available).
function cartFromOrder(cart, items) {
  for (const k of Object.keys(cart)) delete cart[k];
  const skipped = [];
  for (const it of items || []) {
    const d = findDish(String(it.product_retailer_id || ""));
    if (!d) continue;
    if (!d.available) { skipped.push(d.name); continue; }
    cart[d.id] = (cart[d.id] || 0) + Math.max(1, parseInt(it.quantity, 10) || 1);
  }
  return skipped;
}

const MODES = { dine: "Dine-in", take: "Takeaway", deliv: "Delivery" };
// Turns the cart into an order and empties the cart. null if nothing in it can be ordered.
function newOrder(cart, modeKey, from, name) {
  dropUnavailable(cart);
  if (!cartCount(cart)) return null;
  const id = "CV" + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
  const o = { id, from, name: name || "", dish: cartItems(cart).map((x) => `${x.qty} × ${x.d.name}`).join(", "),
           lines: cartLines(cart), price: cartTotal(cart), mode: MODES[modeKey] || "Dine-in",
           status: "awaiting_payment", location: "", address: "", created: new Date().toISOString() };
  for (const k of Object.keys(cart)) delete cart[k];
  return o;
}
const mapsLink = (lat, lng) => `https://maps.google.com/?q=${lat},${lng}`;
const orderMsg = {
  // Pay first: shown with the "Pay via UPI" button; "I've paid" only comes after the pay link is opened.
  payFirst: (o, upiId, payee) =>
    `💳 *Order #${o.id}* · ${o.mode}\n${o.lines || o.dish}\n\n*Amount: ₹${o.price}*\n\nTap *Pay ₹${o.price} via UPI* below to pay in GPay, PhonePe or Paytm.\n\nPaying by hand to UPI ID *${upiId}* (${payee})? Type *paid* here after paying.`,
  afterPay: (o) => ({
    text: `Done paying ₹${o.price} for order #${o.id}? Tap *✅ I've paid* and the restaurant will check it.`,
    buttons: [{ id: `paid:${o.id}`, title: "✅ I've paid" }, { id: `cancel:${o.id}`, title: "❌ Cancel order" }],
  }),
  pay: (o, upiId, payee) => ({
    text: `💳 *Order #${o.id}* · ${o.mode}\n${o.lines || o.dish}\n\n*Amount: ₹${o.price}*\n\nPay from any UPI app (GPay, PhonePe, Paytm) to:\nUPI ID: *${upiId}*\nName: ${payee}\n\nAfter paying, tap *✅ I've paid*.`,
    buttons: [{ id: `paid:${o.id}`, title: "✅ I've paid" }, { id: `cancel:${o.id}`, title: "❌ Cancel order" }],
  }),
  waiting: (o) => ({ text: `🙏 Thank you! Your payment for order #${o.id} is being checked by the restaurant. You'll get a confirmation here in a few minutes.` }),
  location: (o) => ({
    text: `🛵 *Delivery for order #${o.id}*\n\nTap *Send location* below and pick your delivery spot on the map (or share your current location).`,
    locationRequest: true,
  }),
  confirmAddress: (o) => ({
    text: `📍 *Delivery address*\n${o.address || "(no street address found for this pin)"}\n\n🗺️ ${o.location}\n\nIs this address correct?`,
    buttons: [{ id: `addr_ok:${o.id}`, title: "✅ Confirm" }, { id: `addr_edit:${o.id}`, title: "✏️ Update address" }],
  }),
  typeAddress: (o) => ({
    text: `✏️ Please type your full delivery address: house/flat no., street, area and a landmark.` +
      (o.address ? `\n\nCurrent: ${o.address}` : ""),
  }),
  owner: (o) => ({
    text: `🔔 *New order #${o.id}*\n👤 ${o.name || "Customer"} (+${o.from})\n🍽️ ${o.lines || o.dish}\n📦 ${o.mode}\n💰 ₹${o.price}` + (o.payVia ? `\n💳 ${o.payVia}` : "") +
      (o.location ? `\n📍 ${o.address ? o.address + "\n" : ""}${o.location}` : "") + `\n\nThe customer says they've paid. Check your UPI app for ₹${o.price}, then accept or reject.`,
    buttons: [{ id: `accept:${o.id}`, title: "✅ Accept" }, { id: `reject:${o.id}`, title: "❌ Reject" }],
  }),
  confirmed: (o) => ({
    text: `✅ *Payment received. Order #${o.id} confirmed!*\n\n${o.lines || o.dish}\n*Total: ₹${o.price}* · ${o.mode}` +
      (o.mode === "Delivery" ? "\n\n🛵 We'll deliver to the address you confirmed." : o.mode === "Takeaway" ? "\n\n🥡 Ready in about 20 minutes. Show this order number at the counter." : "\n\n🪑 Show this order number to our staff when you arrive.") +
      `\n\nThank you for choosing ${RESTAURANT}! 🙏`,
    buttons: [{ id: "main", title: "🏠 Order more" }],
  }),
  rejected: (o) => ({
    text: `⚠️ We couldn't confirm the payment for order #${o.id}. If money was deducted, please reply here with the UTR number and our team will check.`,
    buttons: [{ id: "main", title: "🏠 Main menu" }],
  }),
  cancelled: (o) => ({ text: `Order #${o.id} cancelled.`, buttons: [{ id: "main", title: "🏠 Main menu" }] }),
};

if (typeof module !== "undefined") module.exports = { screen, RESTAURANT, newOrder, orderMsg, CATEGORIES, mapsLink, findDish, allDishes, photoFor, NA, MIN_DELIVERY, canDeliver, cartTotal, cartFromOrder };
