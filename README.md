# Mandi Price (Kannada + English APMC price app)

## Setup
1. Supabase > SQL Editor: paste all of `schema.sql`, Run.
2. Authentication > Users > Add user (tick Auto Confirm).
3. SQL Editor: run the last line of `schema.sql` with that email (remove the `--`).
4. Authentication settings: turn off new user sign-ups.
5. GitHub: upload all files to the repo root. Settings > Pages > Deploy from branch > main / root.
6. Open the Pages link, then `admin.html` to enter prices.

The publishable key is meant to be public; Row Level Security protects writes. Never put a secret or service_role key in these files.
After changing files, bump `mandi-v1` in `sw.js`.

## Differences from the SRS
Static HTML/JS + Supabase replaces Django + MySQL + Bootstrap + Chart.js. District is stored on the market, price history lives in `prices`, and there is no crop image, GPS or delete button for crops/markets (set them Inactive).
