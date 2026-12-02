=====================================
FastWay Shipping - Starter Project
(HTML + CSS + JavaScript only - demo data)
=====================================

How to run:
1) Extract the zip anywhere.
2) Double-click index.html (it opens in your browser).
3) Try everything: create an account, request a shipment,
   track it from the Tracking page, and try the calculator.

Ready demo accounts:
- Admin:    admin@fastway.com  / admin123   (opens the admin dashboard)
- Customer: ahmed@test.com     / 123456     (opens the customer page)
- Courier:  courier@fastway.com / courier123 (opens the courier page)

Pages:
- index.html      Home (hero, services, numbers, contact summary)
- calculator.html Shipping price calculator + price guide
- rates.html      Delivery rates for all 27 governorates (with search)
- tracking.html   Track a shipment (timeline: Received, On the way, Delivered)
- about.html      About the company (story, promise, how it works)
- contact.html    Contact info, map, and a message form
- signup.html     Sign in / create account
- customer.html   Customer page (request a shipment, my shipments, waybill)
- courier.html    Courier page (assigned deliveries, update status)
- admin.html      Admin dashboard (stats, all shipments, assign courier,
                  change status, users, contact messages)
- waybill.html    Printable waybill (opened from the customer/admin tables)

Extras:
- Arabic / English button in the top bar: switches the whole site
  (right-to-left in Arabic) and remembers your choice.
- The top menu (three lines) opens the site links. The logo opens home.
- Logo files are in the img folder (svg and png). The favicon uses them too.
- The map on the Contact page and the "Open in Google Maps" links work
  without any API key. (Real address autocomplete needs a paid Google
  Places API key, so this project uses a simple keyless map instead.)

Where is the data?
All data is fake and stored in your browser (localStorage).
To reset the site: open DevTools (F12) > Application >
Local Storage > clear everything, then refresh.
