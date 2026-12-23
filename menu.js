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
    title: "Seafood", emoji: "🐟", back: "main",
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
    title: "Chicken", emoji: "🍗", back: "main",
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
    title: "Mutton", emoji: "🐐", back: "main",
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
    const head = `🌊 *Welcome to ${RESTAURANT}!*\n${TAGLINE}\n\n`;
    const tail = (n ? `\n\n🛒 Your cart: ${n} item${n > 1 ? "s" : ""} · ₹${cartTotal(cart)} (type *cart* to see it)` : "") +
      "\n\n📞 To call us or book a table, type *contact*.";
    return {
      // The server sends WhatsApp's "View catalog": every dish, veg and non-veg, one cart
      fullMenu: true,
      text: head + "Tap *View catalog* for the full menu, veg and non-veg together. Add any dishes with *+* and *−*, then open your cart 🛒 and tap *Send to business* (that sends your cart to us)." +
        "\n\n🔍 Looking for something? Type its name, e.g. *crab* or *biryani*.\n🥬 Vegetarian? Type *veg* to see only the veg dishes." + tail,
      // Without the catalog: one list with every section
      textNoCatalog: head + "Tap *View menu* and pick a section." + tail,
      list: { button: "View menu", section: "Menu", rows: Object.entries(CATEGORIES).map(([k, c]) => ({ id: k,
        title: `${c.emoji} ${c.title}`.slice(0, 24), description: c.dishes.slice(0, 3).map((d) => d.name).join(", ").slice(0, 72) }))
        .concat(n ? [{ id: "cart", title: "🛒 View cart", description: `${n} item${n > 1 ? "s" : ""} · ₹${cartTotal(cart)}` }] : [])
        .concat([{ id: "contact", title: "📞 Contact / Table", description: "Call us or book a table" }]) },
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
      cards: { key: kind, title: `${cat.emoji} ${cat.title}`, text: `${cat.emoji} *${cat.title}*\nSwipe to see all dishes 👉 and tap *Add to cart* on the ones you like.` + ORDER_TIP,
               dishes: cat.dishes, back: cat.back },
      text: `${cat.emoji} *${cat.title}*\n\nTap *View dishes* and pick one to see details.` + ORDER_TIP,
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
    return addedScreen(cart, d, n);
  }
  if (kind === "inc" || kind === "dec") { // ➕ / ➖ on a dish card: changes the selection, not the cart yet
    const d = findDish(arg); if (!d) return screen("main", cart);
    if (!d.available) return naScreen(d);
    const sel = selOf(cart); sel.last = d.id;
    sel.q[d.id] = Math.max(0, Math.min(50, (sel.q[d.id] || 0) + (kind === "inc" ? 1 : -1)));
    if (!sel.q[d.id]) delete sel.q[d.id];
    return selScreen(cart, d);
  }
  if (kind === "setq") { // a typed number right after ➕ / ➖ sets that dish's quantity
    const sel = selOf(cart); const d = sel.last && findDish(sel.last); if (!d) return null;
    const n = Math.max(0, Math.min(50, parseInt(arg, 10) || 0));
    if (n) sel.q[d.id] = n; else delete sel.q[d.id];
    return selScreen(cart, d);
  }
  if (kind === "addsel") {
    const sel = selOf(cart); const added = [];
    for (const [id, n] of Object.entries(sel.q)) { const d = findDish(id); if (!d || !d.available || n <= 0) continue;
      cart[id] = (cart[id] || 0) + n; added.push(`${n} × ${d.name}`); }
    sel.q = {}; sel.last = "";
    if (!added.length) return cartScreen(cart);
    return cartScreen(cart, `✅ Added to cart: ${added.join(", ")}`);
  }
  if (kind === "clearsel") { const sel = selOf(cart); sel.q = {}; sel.last = "";
    return { text: "Selection cleared. Use ➕ on the dish cards above to pick again.", buttons: [{ id: "main", title: "🏠 Main menu" }] }; }
  if (kind === "add1") {
    const d = findDish(arg); if (!d) return screen("main", cart);
    if (!d.available) return naScreen(d);
    cart[d.id] = (cart[d.id] || 0) + 1;
    return addedScreen(cart, d, 1);
  }
  if (kind === "cart") return cartScreen(cart);
  if (kind === "editcart") return cartCount(cart) ? { cartLink: true, text: "✏️ Tap *Open cart* to change quantities with − / +. *Add Dish* on that page takes you back to the menu." } : cartScreen(cart);
  // ➖ / ➕ on a cart card: change that dish, then show it again with ➖ / ➕ so repeated taps stay on it
  if (kind === "cinc" || kind === "cdec") {
    const d = findDish(arg); if (!d) return cartScreen(cart);
    const q = Math.max(0, Math.min(50, (cart[d.id] || 0) + (kind === "cinc" ? 1 : -1)));
    if (!q) { delete cart[d.id]; return cartScreen(cart, `🗑️ Removed ${d.name}`); }
    cart[d.id] = q;
    if (cartItems(cart).length === 1) return cartScreen(cart, `✅ ${d.name}: now *${q}*`);
    return { text: `✅ *${d.name}*: now *${q}* · ₹${q * d.price}\n\n🛒 *Your cart*\n${cartLines(cart)}\n\n${totalLines(cartTotal(cart))}`,
      buttons: [{ id: `cdec:${d.id}`, title: "➖ One less" }, { id: `cinc:${d.id}`, title: "➕ One more" }, { id: "checkout", title: "✅ Checkout" }] };
  }
  // ✏️ Edit quantity: pick a dish in the cart → pick the new quantity (or Remove) → the updated cart
  if (kind === "edit") {
    const items = cartItems(cart);
    if (!items.length) return cartScreen(cart);
    return { text: "✏️ *Edit your cart*\nTap *Choose dish*, then pick the new quantity.",
      list: { button: "Choose dish", section: "Your cart", rows: items.slice(0, 9).map((x) => ({ id: `editq:${x.d.id}`,
        title: x.d.name.slice(0, 24), description: `Now ${x.qty} · ₹${x.qty * x.d.price}` }))
        .concat([{ id: "clear", title: "🗑️ Clear cart", description: "Remove every dish" }]) } };
  }
  if (kind === "editq") {
    const d = findDish(arg); if (!d || !cart[d.id]) return cartScreen(cart);
    return { text: `✏️ *${d.name}* · ₹${d.price} each\nYou have *${cart[d.id]}*. Tap *Quantity* and pick the new number.`,
      list: { button: "Quantity", section: d.name.slice(0, 24), rows: [{ id: `setcart:${d.id}:0`, title: "❌ Remove", description: "Take it out of the cart" }]
        .concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: `setcart:${d.id}:${n}`, title: `${n}${n === cart[d.id] ? " (now)" : ""}`,
          description: `₹${n * d.price}` }))) } };
  }
  if (kind === "setcart") {
    const d = findDish(arg), n = Math.max(0, Math.min(50, parseInt(arg2, 10) || 0));
    if (!d) return cartScreen(cart);
    if (n) cart[d.id] = n; else delete cart[d.id];
    return cartScreen(cart, n ? `✏️ ${d.name}: now ${n}` : `🗑️ Removed ${d.name}`);
  }
  if (kind === "clear") { for (const k of Object.keys(cart)) delete cart[k];
    return { text: "🗑️ Your cart is empty now.", buttons: [{ id: "main", title: "🏠 Main menu" }] }; }
  if (kind === "checkout") {
    const gone = dropUnavailable(cart);
    if (!cartCount(cart)) return { text: (gone.length ? `😔 Sorry, ${gone.join(", ")} just became unavailable.\n\n` : "") + "🛒 Your cart is empty.",
      buttons: [{ id: "main", title: "🏠 Main menu" }] };
    return {
      text: (gone.length ? `😔 Removed (not available now): ${gone.join(", ")}\n\n` : "") +
        `🧾 *Your order*\n${cartLines(cart)}\n\n${totalLines(cartTotal(cart))}\n\nHow would you like it?` +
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
    text: `📞 *${RESTAURANT}*\n📍 Vijaya Bank Layout, Bilekahalli, Bengaluru\n🕛 ${fmtTime(HOURS.open)} – ${fmtTime(HOURS.close)}, every day\n\nTo reserve a table, reply with your name, date, time and number of guests. Our team will call you back.`,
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
// ---- Discount on big orders. The owner changes it on WhatsApp ("discount 10% 2000", "discount 200", "discount off");
// it's saved in the sheet's Settings tab. type: "percent" or "flat" (₹). min: order total needed. value 0 = off.
// It's off by default and lasts only for the day it was switched on (India time); next day it's off again.
const DISCOUNT = { type: "percent", value: 0, min: 2000, day: "" };
const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const discountOn = () => DISCOUNT.value > 0 && DISCOUNT.day === todayIST();
const discountName = () => discountOn() ? (DISCOUNT.type === "flat" ? `₹${DISCOUNT.value} off` : `${DISCOUNT.value}% off`) + ` on orders of ₹${DISCOUNT.min} or more` : "";
function discountFor(subtotal) {
  if (!discountOn() || subtotal < DISCOUNT.min) return 0;
  return Math.min(subtotal, Math.round(DISCOUNT.type === "flat" ? DISCOUNT.value : subtotal * DISCOUNT.value / 100));
}
// Lines under the cart total: the discount, or how much more to add to get it.
function totalLines(sub) {
  const off = discountFor(sub);
  if (off) return `*Total: ₹${sub}*\n🎉 Discount (${DISCOUNT.type === "flat" ? `₹${DISCOUNT.value}` : `${DISCOUNT.value}%`} on ₹${DISCOUNT.min}+): −₹${off}\n*To pay: ₹${sub - off}*`;
  return `*Total: ₹${sub}*` + (discountOn() && sub >= DISCOUNT.min / 2 ? `\n💡 Add ₹${DISCOUNT.min - sub} more to get ${DISCOUNT.type === "flat" ? `₹${DISCOUNT.value}` : `${DISCOUNT.value}%`} off.` : "");
}
const canDeliver = (cart) => cartTotal(cart) >= MIN_DELIVERY;
function dropUnavailable(cart) {
  const gone = [];
  for (const id of Object.keys(cart)) { const d = findDish(id); if (!d || !d.available) { if (d) gone.push(d.name); delete cart[id]; } }
  return gone;
}
// Dishes picked with ➕ / ➖ on the cards, before "Add to cart". Kept on the cart object, hidden from it.
function selOf(cart) {
  if (!cart.__sel) Object.defineProperty(cart, "__sel", { value: { q: {}, last: "" }, enumerable: false, writable: true });
  return cart.__sel;
}
function selScreen(cart, d) {
  const sel = selOf(cart);
  const items = Object.entries(sel.q).map(([id, n]) => [findDish(id), n]).filter(([x]) => x);
  const total = items.reduce((s, [x, n]) => s + x.price * n, 0);
  if (!items.length) return { text: `*${d.name}*: 0\n\nNothing selected yet. Tap *➕* on any dish card above to choose it.`, buttons: [{ id: "cart", title: "🛒 View cart" }] };
  return {
    text: `*${d.name}*: *${sel.q[d.id] || 0}*\n\n🧾 *Selected*\n${items.map(([x, n]) => `${n} × ${x.name} · ₹${n * x.price}`).join("\n")}\n*₹${total}*\n\n` +
      `Use *➕* / *➖* on the cards above, or type a number to set ${d.name}. When you're done, tap *Add to cart*.`,
    buttons: [{ id: "addsel", title: "🛒 Add to cart" }, { id: "clearsel", title: "🗑️ Clear selection" }],
  };
}

// Short reply after adding from a photo card: the cards stay above, so customers keep tapping Add there.
function addedScreen(cart, d, n) {
  const key = d.id.split("_")[0];
  return {
    text: `✅ Added ${n} × *${d.name}* · now *${cart[d.id]}* in cart\n🛒 ${cartCount(cart)} item${cartCount(cart) > 1 ? "s" : ""} · *₹${cartTotal(cart)}*\n\n` +
      `Tap *➕ Add 1* again on any dish card above to add more.`,
    buttons: [{ id: "checkout", title: "✅ Checkout" }, { id: "cart", title: "🛒 View cart" }, { id: key, title: "🔄 Show dishes" }],
  };
}
// The cart: Edit cart (opens the − / + page), Checkout, Clear cart.
function cartScreen(cart, head) {
  const n = cartCount(cart);
  if (!n) return { text: "🛒 Your cart is empty. Pick a dish to add it.", buttons: [{ id: "main", title: "🏠 Main menu" }] };
  return {
    text: (head ? head + "\n\n" : "") + `🛒 *Your cart*\n${cartLines(cart)}\n\n${totalLines(cartTotal(cart))}`,
    // The server sends this with one "Edit cart / Checkout" link button (the − / + page).
    // WhatsApp can't mix a link button with reply buttons; these buttons are only the fallback.
    cartPage: true,
    hint: "Tap *Review My Oota* to change quantities with − / + and check out. Or type *checkout* to order as it is, *clear* to empty the cart.",
    buttons: [{ id: "editcart", title: "✏️ Edit cart" }, { id: "checkout", title: "✅ Checkout" }, { id: "clear", title: "🗑️ Clear cart" }],
  };
}

// ---- Quantity form (WhatsApp Flow): one form per category, a quantity box (0–10) for each dish.
// Dish names are fixed in the form; prices and availability are sent fresh each time the form opens.
const FLOW_SCREEN = "DISHES";
function flowJson(catKey) {
  const cat = CATEGORIES[catKey];
  const data = { na: { type: "string", __example__: "" }, has_na: { type: "boolean", __example__: false } };
  const children = [{ type: "TextBody", text: "Pick how many of each dish you want. Leave the rest at 0." },
                    { type: "TextBody", text: "${data.na}", visible: "${data.has_na}" }];
  const payload = { cat: catKey };
  cat.dishes.forEach((d, i) => {
    data[`s${i}`] = { type: "boolean", __example__: true };
    data[`o${i}`] = { type: "array", items: { type: "object", properties: { id: { type: "string" }, title: { type: "string" } } },
                      __example__: [{ id: "0", title: "0" }, { id: "1", title: "1 · ₹100" }] };
    children.push({ type: "Dropdown", name: `q${i}`, label: d.name.slice(0, 20), "data-source": `\${data.o${i}}`,
                    required: false, visible: `\${data.s${i}}`, "init-value": "0" });
    payload[`q${i}`] = `\${form.q${i}}`;
  });
  children.push({ type: "Footer", label: "Add to cart", "on-click-action": { name: "complete", payload } });
  return { version: "7.3", screens: [{ id: FLOW_SCREEN, title: cat.title.slice(0, 30), terminal: true, success: true, data,
           layout: { type: "SingleColumnLayout", children } }] };
}
function flowData(catKey) {
  const cat = CATEGORIES[catKey]; const off = cat.dishes.filter((d) => !d.available).map((d) => d.name);
  const data = { na: off.length ? `${NA}: ${off.join(", ")}` : " ", has_na: off.length > 0 };
  cat.dishes.forEach((d, i) => {
    data[`s${i}`] = d.available;
    data[`o${i}`] = [{ id: "0", title: "0" }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ id: String(n), title: `${n} · ₹${n * d.price}` }))];
  });
  return data;
}
// The submitted form → add the quantities to the cart and show it.
function fromFlow(cart, r) {
  const cat = CATEGORIES[r && r.cat]; if (!cat) return screen("main", cart);
  let added = 0; const skipped = [];
  cat.dishes.forEach((d, i) => {
    const n = Math.min(50, parseInt(r[`q${i}`], 10) || 0); if (n <= 0) return;
    if (!d.available) { skipped.push(d.name); return; }
    cart[d.id] = (cart[d.id] || 0) + n; added += n;
  });
  const sorry = skipped.length ? `😔 ${skipped.join(", ")} ${skipped.length > 1 ? "are" : "is"} not available right now, so I left ${skipped.length > 1 ? "them" : "it"} out.\n\n` : "";
  if (!added) return { text: sorry + "No dishes were picked. Set a quantity above 0 to add a dish.", buttons: [{ id: catKeyOf(cat), title: `⬅️ ${cat.title}`.slice(0, 20) }, { id: "main", title: "🏠 Main menu" }] };
  return cartScreen(cart, sorry + `✅ Added ${added} item${added > 1 ? "s" : ""}`);
}
// ---- Typed orders: "2 prawns ghee roast, 1 neer dosa" or "crab sukka x2 and 3 chapati"
const NUMWORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const norm = (s) => s.toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
function findByName(q) {
  const all = allDishes(); const words = q.split(" ").filter((w) => w.length >= 3);
  if (!words.length) return [];
  const exact = all.filter((d) => norm(d.name) === q); if (exact.length) return exact;
  // every typed word must start a word of the dish name ("prawn" finds "Prawns")
  return all.filter((d) => { const dw = norm(d.name).split(" "); return words.every((w) => dw.some((x) => x.startsWith(w) || w.startsWith(x) && x.length >= 4)); });
}
function parseOrder(text) {
  const out = { items: [], unclear: [] };
  for (let part of text.split(/,|\n|;|\band\b|&|\+/i)) {
    part = norm(part); if (!part) continue;
    let n = 1; let m;
    if ((m = part.match(/^(\d{1,2})\s*x?\s+(.*)$/)) || (m = part.match(/^(\d{1,2})x(.*)$/))) { n = +m[1]; part = m[2]; }
    else if ((m = part.match(/^(.*?)\s*x?\s*(\d{1,2})$/)) && m[1]) { n = +m[2]; part = m[1].replace(/\s*x$/, ""); }
    else if ((m = part.match(/^(one|two|three|four|five|six|seven|eight|nine|ten)\s+(.*)$/))) { n = NUMWORDS[m[1]]; part = m[2]; }
    part = part.replace(/\b(plate|plates|pcs|pc|nos|no|of|please|pls|i want|want|order)\b/g, " ").replace(/\s+/g, " ").trim();
    const found = findByName(part);
    if (found.length === 1 && n > 0) out.items.push([found[0], Math.min(n, 50)]);
    else out.unclear.push({ text: part, options: found.slice(0, 5) });
  }
  return out;
}
// Returns a reply screen, or null when the text doesn't look like an order at all.
function typedOrder(cart, text) {
  const p = parseOrder(text);
  if (!p.items.length && !p.unclear.some((u) => u.options.length)) return null;
  const added = [], na = [];
  for (const [d, n] of p.items) {
    if (!d.available) { na.push(d.name); continue; }
    cart[d.id] = (cart[d.id] || 0) + n; added.push(`${n} × ${d.name}`);
  }
  const notes = [];
  if (na.length) notes.push(`😔 Not available right now: ${na.join(", ")}`);
  for (const u of p.unclear) notes.push(u.options.length ? `🤔 "${u.text}" could be: ${u.options.map((d) => d.name).join(", ")}. Please type the full name.` : `🤔 I couldn't find "${u.text}" on the menu.`);
  const note = notes.length ? "\n\n" + notes.join("\n") : "";
  if (!added.length) return { text: notes.join("\n") + `\n\nType like this: *2 prawns ghee roast, 1 neer dosa*`, buttons: [{ id: "main", title: "🏠 Main menu" }, ...(cartCount(cart) ? [{ id: "cart", title: "🛒 View cart" }] : [])] };
  return cartScreen(cart, `✅ Added ${added.join(", ")}${note}`);
}
// Typed search: "crab", "fish fry", "biryani" → the matching dishes, ready to add with + / −.
// A typed quantity ("2 crab sukka") is still a typed order instead.
function searchDishes(text) {
  const q = norm(String(text || "")).replace(/\b(search|find|show|me|any|do you have|have|the)\b/g, " ").replace(/\s+/g, " ").trim();
  const words = q.split(" ").filter((w) => w.length >= 3);
  if (!words.length || words.length > 4) return [];
  const hit = (str) => { const dw = norm(str).split(" "); return words.every((w) => dw.some((x) => x.startsWith(w) || (w.startsWith(x) && x.length >= 4))); };
  const byName = allDishes().filter((d) => hit(d.name));
  return (byName.length ? byName : allDishes().filter((d) => hit(`${d.name} ${d.desc}`))).slice(0, 10);
}
function searchScreen(text, cart = {}) {
  if (/[\d,;+&]/.test(text)) return null;
  const found = searchDishes(text); if (!found.length) return null;
  const label = text.trim().slice(0, 30);
  return {
    cards: { key: "search", title: `🔍 ${label}`, dishes: found, back: "main",
      text: `🔍 *${found.length} dish${found.length > 1 ? "es" : ""} for "${label}"*\nSwipe 👉 and tap *Add to cart*.` },
    text: `🔍 *${found.length} dish${found.length > 1 ? "es" : ""} for "${label}"*\n\nTap *View dishes* and pick one.`,
    list: { button: "View dishes", rows: found.map((d) => ({ id: `dish:${d.id}`, title: d.name.slice(0, 24),
      description: (d.available ? `₹${d.price} · ${d.desc}` : `${NA} · ₹${d.price}`).slice(0, 72) })) },
  };
}
const ORDER_TIP = "\n\n✍️ Want several dishes at once? Just type them, e.g. *2 prawns ghee roast, 1 neer dosa*";

const catKeyOf = (cat) => Object.keys(CATEGORIES).find((k) => CATEGORIES[k] === cat);

// ---- Opening hours (India time). Change here, or set OPEN_TIME / CLOSE_TIME on the server.
const HOURS = { open: "12:00", close: "24:00" }; // "24:00" = midnight
const toMin = (hm) => { const [h, m] = String(hm).split(":").map(Number); return h * 60 + (m || 0); };
const fmtTime = (hm) => { const m = toMin(hm), h = Math.floor(m / 60) % 24, mm = m % 60;
  return `${h % 12 || 12}${mm ? ":" + String(mm).padStart(2, "0") : ""} ${h < 12 ? "AM" : "PM"}`; };
function isOpen(date = new Date()) {
  const ist = new Date(date.getTime() + 330 * 60000); const now = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const o = toMin(HOURS.open), c = toMin(HOURS.close);
  return o <= c ? now >= o && now < c : now >= o || now < c; // also works when closing is after midnight
}
const closedScreen = () => ({
  text: `🕒 *Currently the restaurant is not accepting orders, as it's outside our working hours.*\n\nWe take orders every day from *${fmtTime(HOURS.open)} to ${fmtTime(HOURS.close)}*. Please message us again then. See you soon! 🙏`,
  buttons: [{ id: "contact", title: "📞 Contact us" }],
});

const MODES = { dine: "Dine-in", take: "Takeaway", deliv: "Delivery" };
// Turns the cart into an order and empties the cart. null if nothing in it can be ordered.
// Order number: India date and time ddMMyyyyHHmmss + a 2-digit counter for orders in the same second.
// Example: 21 Dec 2026, 11:07:10 PM, first order of that second → "2112202623071001".
let idSecond = "", idCount = 0;
function orderId(now = Date.now()) {
  const t = new Date(now + 330 * 60000), p = (n) => String(n).padStart(2, "0");
  const sec = p(t.getUTCDate()) + p(t.getUTCMonth() + 1) + t.getUTCFullYear()
    + p(t.getUTCHours()) + p(t.getUTCMinutes()) + p(t.getUTCSeconds());
  idCount = sec === idSecond ? idCount + 1 : 1; idSecond = sec;
  return sec + p(idCount);
}
function newOrder(cart, modeKey, from, name) {
  dropUnavailable(cart);
  if (!cartCount(cart)) return null;
  const id = orderId();
  const o = { id, from, name: name || "", dish: cartItems(cart).map((x) => `${x.qty} × ${x.d.name}`).join(", "),
           lines: cartLines(cart), price: cartTotal(cart), mode: MODES[modeKey] || "Dine-in",
           status: "awaiting_payment", location: "", address: "", created: new Date().toISOString() };
  const sub = o.price, off = discountFor(sub);
  if (off) { o.subtotal = sub; o.discount = off; o.price = sub - off;
    o.lines += `\nSubtotal ₹${sub} · Discount −₹${off}`; o.dish += ` (discount −₹${off})`; }
  o.items = { ...cart }; // kept so the cart can come back if the order is called off before paying
  for (const k of Object.keys(cart)) delete cart[k];
  return o;
}
const mapsLink = (lat, lng) => `https://maps.google.com/?q=${lat},${lng}`;
const UNDO_SECS = 20;
const orderMsg = {
  // Pay first: shown with the "Pay via UPI" button; "I've paid" only comes after the pay link is opened.
  payFirst: (o, upiId, payee) =>
    `💳 *Order #${o.id}* · ${o.mode}\n${o.lines || o.dish}\n\n*Amount: ₹${o.price}*\n\nTap *Pay ₹${o.price} via UPI* below to pay in GPay, PhonePe or Paytm.\n\nPaying by hand to UPI ID *${upiId}* (${payee})? Type *paid* here after paying.`,
  afterPay: (o) => ({
    text: `Done paying ₹${o.price} for order #${o.id}? Tap *✅ I've paid* and the restaurant will check it.`,
    buttons: [{ id: `paid:${o.id}`, title: "✅ I've paid" }],
  }),
  pay: (o, upiId, payee) => ({
    text: `💳 *Order #${o.id}* · ${o.mode}\n${o.lines || o.dish}\n\n*Amount: ₹${o.price}*\n\nPay from any UPI app (GPay, PhonePe, Paytm) to:\nUPI ID: *${upiId}*\nName: ${payee}\n\nAfter paying, tap *✅ I've paid*.`,
    buttons: [{ id: `paid:${o.id}`, title: "✅ I've paid" }],
  }),
  payOnline: (o) =>
    `💳 *Order #${o.id}* · ${o.mode}\n${o.lines || o.dish}\n\n*Amount: ₹${o.price}*\n\nTap *Pay ₹${o.price}* below to pay with UPI (GPay, PhonePe, Paytm), card or net banking. Your order goes through automatically once the payment is done.\n\n⏳ The link works for 20 minutes.`,
  rzpWait: (o) => ({ text: `No need to tell us. Once you pay with the *Pay ₹${o.price}* button for order #${o.id}, it's confirmed here automatically.` }),
  waiting: (o) => ({ text: o.rzpPaid ? `🙏 Thank you! Order #${o.id} has gone to the restaurant. You'll get a confirmation here in a few minutes.` : `🙏 Thank you! Your payment for order #${o.id} is being checked by the restaurant. You'll get a confirmation here in a few minutes.` }),
  location: (o) => ({
    text: `🛵 *Delivery for order #${o.id}*\n\nTap *Send location* below and pick your delivery spot on the map (or share your current location).`,
    locationRequest: true,
  }),
  confirmAddress: (o) => ({
    text: `📍 *Delivery address*\n${o.address || "(no street address found for this pin)"}` + (o.location ? `\n\n🗺️ ${o.location}` : "") + `\n\nIs this address correct?`,
    buttons: [{ id: `addr_ok:${o.id}`, title: "✅ Confirm" }, { id: `addr_edit:${o.id}`, title: "✏️ Update address" }],
  }),
  // Delivery area check (pin farther than the delivery radius)
  tooFar: (o, km, maxKm) => ({
    text: `😔 Sorry, that location is about *${km.toFixed(1)} km* away. We deliver within *${maxKm} km* of the restaurant.\n\nYou can send a different location, pick it up yourself (Takeaway), or cancel.`,
    buttons: [{ id: `relocate:${o.id}`, title: "📍 Other location" }, { id: `totake:${o.id}`, title: "🥡 Takeaway" }, { id: `farcancel:${o.id}`, title: "❌ Cancel" }],
  }),
  farCancelled: (o, maxKm) => ({ text: `❌ Order #${o.id} is cancelled, as your location is outside our ${maxKm} km delivery area.\n\nSend *Hi* any time to order again.` }),
  typeAddress: (o) => ({
    text: `✏️ Please type your full delivery address: house/flat no., street, area and a landmark.\n(To share a map pin instead, type *location*.)` +
      (o.address ? `\n\nCurrent: ${o.address}` : ""),
  }),
  owner: (o) => ({
    text: (o.test ? "🧪 *TEST ORDER: no real money was paid*\n" : "") + `🔔 *New order #${o.id}*\n👤 ${o.name || "Customer"} (+${o.from})\n🍽️ ${o.lines || o.dish}\n📦 ${o.mode}\n💰 ₹${o.price}` + (o.payVia ? `\n💳 ${o.payVia}` : "") +
      (o.typedAddr ? `\n📍 ${o.address}\n⚠️ Address typed by the customer (no map pin, distance not checked)` :
       o.location ? `\n📍 ${o.km ? o.km + " km away · " : ""}${o.address ? o.address + "\n" : ""}${o.location}` : "") + (o.rzpPaid ? `\n\n✅ Paid online. Accept to start cooking, or reject (refund by hand).` : `\n\nThe customer says they've paid. Check your UPI app for ₹${o.price}, then accept or reject.`),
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
  // After paying: the order and the amount, and that the restaurant will confirm (one message, no buttons).
  placedNow: (o) => ({
    text: (o.test ? "🧪 *TEST ORDER* (test payment, no real money)\n" : "") + `✅ *Order #${o.id} placed*\n${o.lines || o.dish}\n\n*Paid: ₹${o.price}* · ${o.mode}\n\n` +
      (o.rzpPaid ? "🙏 Thank you! It has gone to the restaurant. You'll get a confirmation here in a few minutes."
                 : "🙏 Thank you! The restaurant is checking your payment. You'll get a confirmation here in a few minutes."),
  }),
  // (no longer used) 20-second window after paying
  placed: (o, secs) => ({
    text: (o.test ? "🧪 *TEST ORDER* (test payment, no real money)\n" : "") + `✅ *Order #${o.id} placed*\n${o.lines || o.dish}\n\n*Paid: ₹${o.price}* · ${o.mode}\n\n⏳ Changed your mind? Tap *Cancel* within ${secs} seconds.`,
    buttons: [{ id: `undo:${o.id}`, title: "❌ Cancel order" }],
  }),
  undone: (o) => ({ text: `Order #${o.id} cancelled. Your ₹${o.price} will be refunded to your UPI by the restaurant shortly.`,
    buttons: [{ id: "main", title: "🏠 Main menu" }] }),
  undoOwner: (o) => ({ text: `❌ Order #${o.id} cancelled by the customer before it reached you.\nRefund ₹${o.price} to +${o.from}${o.name ? " (" + o.name + ")" : ""}.` }),
  tooLate: (o, phone) => ({ text: `Sorry, order #${o.id} has already gone to the kitchen. Please call us${phone ? " on +" + phone : ""} to change it.` }),
  cancelled: (o) => ({ text: `Order #${o.id} cancelled.`, buttons: [{ id: "main", title: "🏠 Main menu" }] }),
};

if (typeof module !== "undefined") module.exports = { screen, RESTAURANT, newOrder, orderMsg, CATEGORIES, mapsLink, findDish, allDishes, photoFor, NA, MIN_DELIVERY, canDeliver, cartTotal, DISCOUNT, discountName, discountFor, todayIST, flowJson, flowData, fromFlow, FLOW_SCREEN, HOURS, isOpen, closedScreen, fmtTime, typedOrder, parseOrder, cartScreen, UNDO_SECS, orderId, searchScreen, searchDishes };
