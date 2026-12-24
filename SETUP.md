# Coastal Vaibhava WhatsApp menu bot: demo and setup guide

## What the customer sees
The customer says **Hi** and then just taps. No typing needed.

```
Hi
└─ Welcome to Coastal Vaibhava       [🥬 Veg] [🍗 Non-Veg] [📞 Contact / Table]
   ├─ 🥬 Veg ─────────── list: Paneer Ghee Roast, Mushroom Ghee Roast, Veg Biryani, Neer Dosa ...
   ├─ 🍗 Non-Veg                     [🐟 Seafood] [🍗 Chicken] [🐐 Mutton]
   │   ├─ 🐟 Seafood ─── list: Prawns Ghee Roast, Anjal Tawa Fry, Pomfret Rava Fry,
   │   │                       Bangude Pulimunchi, Prawns Gassi, Crab Sukka, Prawns/Fish Biryani ...
   │   ├─ 🍗 Chicken ─── list: Chicken Ghee Roast, Sukka, Kori Rotti, Gassi, Biryani ...
   │   └─ 🐐 Mutton ──── list: Mutton Ghee Roast, Sukka, Pepper Fry, Chops, Biryani ...
   └─ 📞 Contact / Table: address, timings, table booking
Tap a dish → description + price     [➕ Add to cart] [⬅️ More Seafood] [🏠 Main menu]
Add to cart → How many? (1–10) → cart with total [➕ Add more dishes] [✅ Checkout] [🗑️ Clear cart]
Checkout →                           [🍽️ Dine-in] [🥡 Takeaway] [🛵 Delivery (total ₹500 or more)]
Delivery → [📍 Send location] (WhatsApp map) → bot shows the address  [✅ Confirm] [✏️ Update address] → Maps link + address saved
Pick one → payment: [Pay ₹380 via UPI] opens GPay/PhonePe/Paytm with the amount filled in
           (UPI ID also shown; paying by hand? customer types "paid")
After the pay link is opened → [✅ I've paid] [❌ Cancel order] appear (pay first, then confirm)
I've paid → customer: "being checked by the restaurant"; owner's WhatsApp gets the order  [✅ Accept] [❌ Reject]
Accept → row added to the Google Sheet + customer gets "✅ Order #CV… confirmed"
Reject → customer is told the payment couldn't be confirmed
```

**Why the owner confirms by hand:** money sent to a personal UPI ID or phone number can't be checked automatically, because there's no payment notification a bot can read. So the owner checks their UPI app and taps Accept. To make it automatic later, use a payment gateway like Razorpay or Cashfree, which confirm payments by themselves.

Typed shortcuts also work: `veg`, `non veg`, `seafood`, `chicken`, `mutton`, `1`, `2`, `menu`.

**Prices and dishes are samples.** Edit them in `menu.js` (one line per dish: name, price, short description) once the owner gives the real menu.

## Files
| File | What it is |
|---|---|
| `demo.html` | Clickable preview of the bot. Open it in any browser (phone or laptop) to show the owner, no setup needed. |
| `menu.js` | The menu and the whole flow. The only file to edit for dishes and prices. |
| `server.js` | The bot itself. Connects the flow to WhatsApp (Cloud API). |
| `package.json` | Needed by the host to run it. |
| `apps-script.gs` | The small script that lets the bot add rows to your Google Sheet. |

---

## Setting it up on WhatsApp (about 30 to 45 minutes)
Tapping buttons and lists only works through Meta's **WhatsApp Cloud API**. The WhatsApp Business phone app can't do it by itself.

The bot now runs on the restaurant's own number: see **Going live on the restaurant's number** below for the settings that number needs. Steps 1 to 4 are the original first-time setup.

### Step 1. Create a Meta app
1. **developers.facebook.com > My Apps > Create App**, choose **Business**, link it to a Meta Business account.
2. Add the **WhatsApp** product, click **Set up**.
3. Open **WhatsApp > API Setup** for the **Phone number ID** and **WhatsApp Business Account ID**. Use a permanent token (see Going live below); the token shown on API Setup expires in 24 hours.

### Step 2. Put the bot online for free (Render)
1. Create a GitHub repo and upload `server.js`, `menu.js` and `package.json`.
2. On **render.com**: **New > Web Service**, connect the repo. Build command `npm install`, start command `npm start`, instance **Starter** ($7/month, always on).
3. Under **Environment**, add:
   | Name | Value |
   |---|---|
   | `VERIFY_TOKEN` | any word you make up, e.g. `coastal-verify-123` |
   | `WHATSAPP_TOKEN` | the access token from Step 1 |
   | `PHONE_NUMBER_ID` | the Phone number ID from Step 1 |
   | `APP_SECRET` | App dashboard > **App settings > Basic > App secret** |
   | `OWNER_NUMBER` | owner's WhatsApp number with country code, no + (e.g. `919876543210`) |
   | `UPI_ID` | the UPI ID to receive money, e.g. `9876543210@ybl` (find it in PhonePe/GPay > Profile) |
   | `UPI_NAME` | name to show on the payment, as on the bank account |
   | `WABA_ID` | WhatsApp Business Account ID (API Setup) |
   | `PUBLIC_URL` | your Render URL, e.g. `https://coastal-bot.onrender.com` (add it after the first deploy) |
   | `SHEET_WEBHOOK_URL` | the Web app URL from Step 2b |
   | `SHEET_SECRET` | the same word you set as `SECRET` in the Apps Script |
4. Deploy. Opening the Render URL should show "Coastal Vaibhav bot is running".

### Step 2b. Connect the Google Sheet (about 5 minutes)
1. Create a new Google Sheet, e.g. "Coastal Vaibhava orders".
2. **Extensions > Apps Script**. Delete what's there and paste everything from `apps-script.gs`. Change `SECRET` to a word of your own.
3. **Deploy > New deployment**, type **Web app**. Execute as **Me**, Who has access **Anyone**. Click **Deploy** and allow access.
4. Copy the **Web app URL** (ends in `/exec`) into `SHEET_WEBHOOK_URL` on Render.

Each accepted order adds a row: Order ID, time, customer name, phone, dish, amount, mode, status, and the Google Maps link of the delivery location (column "Address Location"). The header row is added on the first order.

The script also keeps a **Menu** tab (created by itself the first time the bot starts) with every dish, its price and an **Available** column. You can change a price or type `No` under Available right in the sheet; the bot picks it up within a minute.

**Already deployed the old script?** Paste the new `apps-script.gs`, then **Deploy > Manage deployments > ✏️ Edit > Version: New version > Deploy**. The `/exec` URL stays the same.

### Step 3. Connect the webhook
1. Meta app: **WhatsApp > Configuration > Webhook > Edit**.
   - Callback URL: `https://<your-render-url>/webhook`
   - Verify token: the same `VERIFY_TOKEN`.
2. **Verify and save**, then **Subscribe** next to **messages**.

### Step 4. Demo
1. **Owner first:** from the `OWNER_NUMBER` WhatsApp, send **Hi** to the bot. WhatsApp only lets a business message someone who wrote to it in the last 24 hours, so the owner must message the bot once a day (e.g. when the restaurant opens). Otherwise the Accept/Reject message can't reach them.
2. From another WhatsApp number, send **Hi** and tap: Non-Veg > Seafood > View dishes > Prawns Ghee Roast > Add to cart > Checkout > Takeaway. (Typing **cart** shows the cart any time.)
3. Tap **Pay ₹… via UPI**, pay (₹1 dishes are handy for testing: set a price to 1 in `menu.js`), go back, tap **I've paid**.
4. On the owner's phone, tap **Accept**. The row appears in the Google Sheet and the customer gets the confirmation.

**UPI note:** some UPI apps (especially GPay) refuse a payment link to a *personal* UPI ID with a "limit exceeded" or "risk" error. If that happens, the customer can still pay by hand to the UPI ID shown in the message. A free merchant UPI ID (PhonePe Business, Paytm for Business, BharatPe) avoids the problem.

If nothing comes back, check **Logs** on Render. `401` or `190` means the token is wrong or expired. `133010` means the number isn't registered yet (Going live, step 4).

---

## Step 5. WhatsApp catalog: menu with photos and + / − inside WhatsApp (about 15 minutes)
With a catalog, each category (Veg, Seafood…) opens as a WhatsApp list instead of the photo cards; everything else stays the same. Customers add dishes with **+ / −**, open the cart and tap **Send**. The bot receives the whole cart and goes on to Checkout. The bot fills the catalog itself (names, prices, photos) every time it starts, so there's no file to upload.

1. **Create the catalog:** business.facebook.com > **Commerce Manager** > **Add catalog** > type **Ecommerce** > **Upload product info** > pick your business > Create. Don't add any items.
2. **Connect it to WhatsApp:** WhatsApp Manager > **Account tools > Catalog** > **Choose a catalog** > pick it > **Connect catalog**. Turn on **Show catalog icon in chat header** and **Show add to cart button**.
3. **Give the token access:** Business settings > **Users > System users** > your user > **Assign assets** > **Catalogs** > tick the catalog > **Full control**. Then **Generate new token** with `whatsapp_business_messaging`, `whatsapp_business_management` and `catalog_management` ticked. Put it in `WHATSAPP_TOKEN` on Render.
4. **Catalog ID:** Commerce Manager > your catalog > **Settings**. Add `CATALOG_ID` on Render. Render restarts.
5. Render **Logs** should show `Catalog …: 32 dishes sent`. The dishes appear in Commerce Manager within a few minutes (Meta reviews new items, which can take up to an hour the first time).

**Owner stock with the catalog:** `stock`, `off crab sukka`, `on crab sukka` work as before. The bot also marks the dish **Out of stock** in the catalog (WhatsApp's own wording, it can't be changed) and never accepts it in an order. Price changes in the Menu tab reach the catalog the next time the bot restarts.

Without `CATALOG_ID`, the bot uses the photo cards, *How many?*, and typed orders.

## Typing several dishes at once
Customers can type their order in one message, e.g. **2 prawns ghee roast, 1 neer dosa** or **crab sukka x2 and 3 chicken biryani**. Part of a name is enough. If it matches several dishes (e.g. just "biryani"), the bot lists them and asks for the full name. Not Available dishes are left out with a note. The photo cards' **➕ Add to cart** still asks *How many?* for one dish.

## Optional later: quantity form (WhatsApp Flow)
The code can also open a quantity form inside WhatsApp (set `WABA_ID` and `FORMS` = `on` on Render). Meta only allows it once the business passes its integrity checks, which usually means **Business verification** (Business settings > Security Centre). Until then Meta answers "Blocked by Integrity" and the bot quietly uses the photo cards and typed orders instead. Leave `FORMS` unset until the business is verified. (`WABA_ID` alone is fine: it's used for the admin's daily report template.)

## Opening hours
Orders are taken from **12 PM to 12 AM (midnight)** (India time) every day. Outside those hours customers get: *"Currently the restaurant is not accepting orders, as it's outside our working hours. We take orders every day from 12 PM to 12 AM."* An order that's already being paid or delivered can still finish, and the owner's commands always work.

To change the hours, add `OPEN_TIME` and `CLOSE_TIME` on Render in 24-hour form, e.g. `11:30` and `22:45`. Closing after midnight works too (e.g. `01:00`).

## Keeping replies fast

On Render's paid **Starter** plan the bot never sleeps, so replies come in a second or two. (On the free plan it sleeps after 15 idle minutes; the bot pings itself every 10 minutes through `PUBLIC_URL` to stay awake. On the paid plan that ping isn't needed: add `KEEP_AWAKE` = `off` on Render, or leave it, it does no harm.) Price and stock changes from the sheet are read in the background, so a reply never waits for Google Sheets.

## Razorpay: payment confirmed automatically (no "I've paid")

With Razorpay keys on Render, the payment message has one **Pay ₹…** button that opens a Razorpay page for the exact amount (UPI, card, net banking). When the customer pays, Razorpay tells the bot, and the order goes straight to the owner's alert, marked "✅ Paid online". Without the keys, the old UPI button and "I've paid" keep working. If Razorpay can't be reached, the bot falls back to the UPI button for that order.

- The link works for 20 minutes. If it expires unpaid, the customer is told the order is cancelled.
- A payment for an order that was already cancelled tells the owner to refund it.
- Refunds (owner Reject, or a payment for a cancelled order) are done by hand: Razorpay Dashboard → Transactions → Payments → open the payment → **Issue Refund**. (Razorpay can refund automatically through its API; that is switched off.)
- Every Razorpay event is checked with the webhook secret; a fake or repeated event is ignored. If the bot restarted after sending the link, the order is rebuilt from the payment's details.

### Test mode (works before your business is approved)

1. Sign in at dashboard.razorpay.com. At the top, switch the mode to **Test Mode**.
2. Left menu → **Account & Settings** → **API Keys** → **Generate Test Key**. Copy the **Key Id** (starts with `rzp_test_`) and the **Key Secret** (shown only once) straight into Render (step 5). Don't paste them anywhere else.
3. **Account & Settings** → **Webhooks** → **+ Add New Webhook**.
   - Webhook URL: `https://hotelworkflow.onrender.com/razorpay`
   - Secret: make up a long password and copy it (this is the webhook secret).
   - Active events: tick **payment_link.paid**, **payment_link.expired**, **payment_link.cancelled**.
   - Click **Create Webhook**.
4. Render → your service → **Environment** → **Add Environment Variable**, three times:
   - `RAZORPAY_KEY_ID` = the Key Id
   - `RAZORPAY_KEY_SECRET` = the Key Secret
   - `RAZORPAY_WEBHOOK_SECRET` = the secret you made up in step 3
5. Click **Save, rebuild and deploy**.

Test payments (no real money): on the Razorpay page pick **UPI** and type the UPI ID `success@razorpay` (or `failure@razorpay` to see a failed payment), or pick **Netbanking**, any bank, then **Success**. Scanning a QR or opening GPay/PhonePe doesn't work in test mode.

With test keys every order is marked **🧪 TEST**: in the customer's message, the owner's alert, the dish column and the Status column of the sheet ("TEST"). TEST orders are left out of the sales report.

### Going live (after Razorpay approves the business)

1. In the dashboard switch to **Live Mode**, then **API Keys** → **Generate Live Key**.
2. Add the webhook again in Live Mode (webhooks are separate per mode), same URL and events, with a new secret.
3. On Render replace the three values with the live ones and click **Save, rebuild and deploy**. The TEST marks stop automatically.

## After paying

Once the customer has paid (Razorpay confirms it, or they tap *I've paid* in the UPI flow), they get one "✅ Order #… placed" message with the dishes and the amount, and the owner gets the Accept / Reject alert straight away. (The earlier 20-second Cancel button is gone; tapping it on an old message just says the order has gone to the kitchen and to call the restaurant. That message uses `OWNER_NUMBER`, or `RESTAURANT_PHONE` if set.)

## Order numbers

Order numbers are the India date and time of the order, then a 2-digit counter: `ddMMyyyyHHmmss` + `01`. An order at 11:07:10 PM on 21 Dec 2026 is **2112202623071001**; a second order in that same second is **2112202623071002**. The counter starts again at 01 every second. The sheet stores the number as text so Google Sheets doesn't round it.

## Cart
Customers set quantities with − / + in WhatsApp's own catalog cart and tap **Send to business**. The bot then goes straight to checkout: the order with the total, and **Dine-in / Takeaway / Delivery**. Everything stays inside WhatsApp (only the payment opens UPI / Razorpay).
- Change a quantity afterwards: type **edit** → pick the dish → pick the new number or Remove → back at checkout with the new total.
- More dishes: type **menu** (the catalog again). Start over: type **clear**.

## Display name
The name on the catalog banner (and at the top of the chat) is the number's WhatsApp display name. Change it in business.facebook.com → **WhatsApp Manager** → **Account tools → Phone numbers** → click the number → **Profile** → **Display name** → ✏️ **Edit** → type the new name → **Next** → **Submit**. Meta reviews it (usually 1–3 days).

## Catalog banner and button
- The grey banner at the top of the catalog is the WhatsApp **profile photo** and **display name** of the bot's number. The bot sets the photo itself when it starts: `images/profile.jpg` if you add one to the repo, else `PROFILE_PHOTO_URL` on Render, else a seafood thali photo (Unsplash, free for commercial use). It does this once per photo (needs the new apps-script.gs to remember it). The Render log says "Profile photo set on WhatsApp." or why it couldn't. By hand instead: business.facebook.com → **WhatsApp Manager** → **Account tools → Phone numbers** → click the number → **Profile** → **Profile picture** → upload a square photo (640×640 or bigger) → **Save**. The name can be changed there too (Meta reviews it), but not hidden.
- WhatsApp's own cart button always says **Send to business**; bots can't rename it. The bot's messages tell customers to tap it to send their cart.

## Delivery area (5 km)

Delivery is only for map pins within 5 km (straight line) of the restaurant's Google Maps pin (12.8951011, 77.6094234). A pin farther away gets "Sorry, that location is about 8.9 km away" with three buttons: 📍 Other location, 🥡 Takeaway, ❌ Cancel (a short "order cancelled" message; the cart is empty). No address or payment step is shown for it. If the customer taps **Update address** and types an address, the old map pin is dropped everywhere (customer message, owner alert, sheet). The owner alert says the address was typed and its distance was not checked; the sheet marks it "(typed by customer, no map pin)". To use a map pin again the customer types *location*. The owner's order alert shows how far away the pin is.

To change it, add on Render: `DELIVERY_KM` (e.g. `7`), or `RESTAURANT_LAT` / `RESTAURANT_LNG` for a different pin.

## Delivery minimum
Delivery is only offered when the cart total is ₹500 or more. Below that, the customer is told how much more to add, or can pick Takeaway or Dine-in. Change `MIN_DELIVERY` in `menu.js` to move the limit. In the Google Sheet, the Dish column lists every dish with its quantity, e.g. `2 × Crab Sukka, 1 × Neer Dosa (4 pcs)`, and Amount is the total.

## Owner: marking dishes Not Available
From the owner's WhatsApp (the `OWNER_NUMBER`), send the bot:

| Send | What happens |
|---|---|
| `stock` | Pick a category, then tap a dish to switch it between ✅ Available and 🚫 Not Available |
| `off crab sukka` | Marks Crab Sukka Not Available (part of the name is enough; the bot asks if it matches several) |
| `on crab sukka` | Makes it available again |
| `on all` / `off all` | Every dish on / off |

Customers then see the dish photo in grey with **NOT AVAILABLE** on it, the card says 🚫 Not Available, and there is no Order button. A setting stays until the owner changes it (there is no automatic reset each morning). Your own photos in `images/` show Not Available in the card text only, not on the photo.

## The Google Sheet is the control panel
After the latest `apps-script.gs` is deployed, the sheet has two tabs (both made by themselves):

**Menu (first tab):** one row per dish: Dish ID, Dish, Category, **Price (₹)**, **Available** (Yes / No dropdown). Anyone with access (e.g. the cashier) can change a price or availability at any time; customers see it within about a minute. Don't change the Dish ID column.

**Discount box** on the same tab (columns G–H):
| Cell | What to type |
|---|---|
| H2 Discount | `10%` for 10% off, or `200` for ₹200 off. Leave empty = no discount |
| H3 Minimum order (₹) | e.g. `2000` |
| H4 Works on date | fills in by itself with today's date when you type in H2 |

The discount works **only on the date in H4** and stops by itself at midnight. Next day, type it again in H2 to switch it on.

**Orders:** one row per accepted order (your old first tab is renamed "Orders" automatically).

The owner can do the same from WhatsApp, and it writes into the same cells:
| Send | What happens |
|---|---|
| `price crab sukka 450` | Changes the price (stays until changed again) |
| `prices` | Lists every dish with its price |
| `discount 10% 2000` / `discount 200 2000` | Discount for today only |
| `discount off` | Stops today's discount |
| `discount` | Shows today's discount |

## Admin reports (ADMIN_NUMBER)

A second number, separate from the owner, that gets sales reports with customer details. It never gets Accept / Reject alerts. Without `ADMIN_NUMBER` nothing changes.

- The admin types **report** (today), **report yesterday**, **report week** or **report month**. The reply has the number of paid orders, the total and average, then every order: order number, time, customer name and phone, dishes, amount, Dine-in / Takeaway / Delivery and the delivery address with map link. Cancelled and TEST orders are listed separately and not counted. Long reports come in several messages.
- **Daily report:** 15 minutes after closing time (12:15 AM with the current hours) the admin gets that day's report by itself. It is sent once a day, even if the bot restarts (the sheet remembers it).
- WhatsApp delivers ordinary messages only within 24 hours of the admin's last message to the bot. If the daily report can't be delivered, a short approved message ("Daily sales report for 23 Dec: 12 paid orders, total ₹8,450. Reply report…") goes out instead, and the full report follows as soon as the admin sends anything (remembered in the sheet, so a restart doesn't lose it; up to 2 days back). The bot creates that message template itself (`daily_sales_report`) and Meta usually approves it within minutes to a few hours; see WhatsApp Manager → Message templates. Each such template message costs a small Meta fee.
- Customer details go only to `ADMIN_NUMBER` (and the owner's own `report` stays a summary). Anyone else typing *report* gets nothing.

Set it up:
1. Render → your service → **Environment** → **Add Environment Variable**: `ADMIN_NUMBER` = the number with country code, digits only (e.g. `919876543210`). Also check `WABA_ID` is there (your WhatsApp Business Account ID, shown on API Setup; it lets the bot create the daily report template). → **Save, rebuild and deploy**.
2. Paste the new `apps-script.gs` into the sheet (Extensions → Apps Script). **Keep your own SECRET word** on the `const SECRET = ...` line (the one that matches `SHEET_SECRET` on Render). Save → **Deploy** → **Manage deployments** → ✏️ → Version: **New version** → **Deploy**.
3. From the admin phone, send **hi** to the bot once (this opens the 24-hour window), then **report**.

## Owner: sales report
From the owner's WhatsApp, send **report**. The bot replies with the number of accepted orders and the total amount for **today**, **this week** (from Monday), **this month** and **all time**, counted from the Google Sheet (India time). Tap **🔄 Refresh** for fresh numbers.

This needs the latest `apps-script.gs` deployed as a **New version** (see Step 2b).

## Going live on the restaurant's number
**Which number is the bot on?** Render > the service > **Logs**, search for `[number]`. After each deploy the bot logs e.g. `[number] Bot number +91 98xxx xxxxx, name "Coastal Vaibhav", status CONNECTED, account_mode LIVE`. Meta's test number shows a US `+1 555…` number.

1. **Register the number** (only if WhatsApp Manager shows it as *Pending*): business.facebook.com > **WhatsApp Manager > Account tools > Phone numbers** > the number. Follow the prompt to verify it and set a 6-digit PIN. Its status should become **Connected**.
2. **Permanent token:** business.facebook.com > **Settings > Users > System users** > **Add** (role Admin) > **Assign assets**: the app (Full control) and the WhatsApp account (Full control) > **Generate new token** > the app, expiry **Never**, permissions `whatsapp_business_messaging`, `whatsapp_business_management` and `catalog_management` > **Generate**. Copy it straight into Render.
3. **Render > the service > Environment > Edit**, then **Save, rebuild and deploy**:
   - `WHATSAPP_TOKEN`: the permanent token
   - `PHONE_NUMBER_ID`: developers.facebook.com > the app > **WhatsApp > API Setup** > **From**: pick the restaurant number > copy its **Phone number ID**
   - `WABA_ID`: the **WhatsApp Business Account ID** on the same page
   - Optional: `KEEP_AWAKE` = `off` on the paid plan
4. **Webhook:** the bot subscribes the WhatsApp account to its webhook by itself at startup (Logs: `[number] Webhook subscribed`). The callback URL and **messages** field from Step 3 stay as they are.
5. **Catalog:** WhatsApp Manager > **Account tools > Catalog** > **Choose a catalog** > pick the catalog (ID in `CATALOG_ID`) > **Connect**. Then turn on **Show catalog icon in chat header** and **Enable cart**. If the system user from step 2 doesn't see the catalog: business.facebook.com > **Settings > Data sources > Catalogs** > the catalog > **Assign people** > the system user > **Manage catalog**.
6. **Payment method:** WhatsApp Manager > **Account tools > Payment methods** (or Business settings > Billing) > **Add payment method**. Replies to customers who message first are free, but Meta needs a card on file for the owner and admin alerts it bills as templates.
7. **Test:** send **Hi** from any WhatsApp. No test-recipient list applies any more: everyone can message the real number.

**No longer needed:** the test number's **To** list, the 24-hour temporary token, opening the Render URL before a demo, and an outside pinger such as cron-job.org.

Turn off the WhatsApp Business app's own greeting and away messages if the number also runs on the phone app. Orders waiting for the owner are kept in memory, so a restart (each deploy) drops orders not yet accepted; accepted ones are safe in the sheet.

---

## Dish photos
When a customer opens Veg, Seafood, Chicken or Mutton, the dishes arrive as swipeable photo cards, each with name, price and **➕** / **➖** buttons. Each tap updates a "Selected" summary (customers can also type a number to set the dish they last tapped); **🛒 Add to cart** moves the whole selection into the cart. (If WhatsApp ever refuses the cards, the bot falls back to the plain list automatically.) Every dish already has a free stock photo from Unsplash.

To use the restaurant's real photos instead:
1. Name each photo as listed in `images/README.md`, e.g. `prawns-ghee-roast.jpg` (JPG or PNG, under 5 MB).
2. Put them in the `images/` folder of the repo (GitHub: open `images` > **Add file > Upload files**). Render redeploys by itself.
3. `PUBLIC_URL` must be set on Render (your Render URL), because WhatsApp downloads the photo from there.

Dishes without a photo still work, as text only. To use a photo hosted elsewhere, add its direct https link as a 4th value on the dish line in `menu.js`.
