# NYTO Venue Portal (`nyto-venue-web`)

Partner floor for approved venues: **Tonight · Door · Nights · Menus**.

- Port **3002**
- Auth: email OTP · role `VENUE_STAFF` (or `ADMIN`)
- Tenancy: only venues assigned via `VenueStaff`
- Staff roles: `OWNER` / `MANAGER` (publish) · `STAFF` (Tonight / Door)
- API: `GET/POST /venue/*` including `/venue/access-check?venueId=`

## Live against backend (default)

```bash
# backend .env — add venue OTP destination:
# OTP_TEST_DESTINATIONS="...,venue@nyto.app:123456"

cd ../nyto-backend && npm run seed   # attaches venue@nyto.app → Ameerpet Kitchen (PARTNER)
cd ../nyto-venue-web
cp .env.example .env.local   # NEXT_PUBLIC_AUTH_MODE=live
npm install
npm run dev
```

Open http://localhost:3002

## Mock demo (opt-in only)

```bash
# .env.local
NEXT_PUBLIC_AUTH_MODE=mock
npm run dev
```

Login: `venue@nyto.app` · code `123456`  
Door demo codes: `AK7M2P`, `CX1N8T`, `DH3W5Y`

A persistent **MOCK DATA** banner appears. Never deploy with mock auth.
