# Coastal Vaibhava WhatsApp ordering bot

Customers browse the menu on WhatsApp (Veg / Non-Veg → Seafood, Chicken, Mutton → dishes), order for dine-in, takeaway or delivery, and pay by UPI. The owner accepts the payment on WhatsApp, and the order is saved to Google Sheets.

- `server.js`: the bot (WhatsApp Cloud API webhook, Node 18+, no dependencies)
- `menu.js`: menu, prices and all message texts
- `apps-script.gs`: Google Sheets script
- `demo.html`: clickable preview
- `SETUP.md`: deployment guide
