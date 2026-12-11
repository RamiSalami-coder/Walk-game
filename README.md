# Fieldquest

[Play Fieldquest on GitHub Pages](https://ramisalami-coder.github.io/Walk-game/)

An Expo / React Native outdoor puzzle game for private groups. A host chooses a park and a boundary, generates a seeded Treasure Hunt from mapped landmarks, reviews the board and opens a lobby. The local prototype runs on one device without credentials.

## Start

Use Node 24 and npm. From this folder:

```sh
npm ci --legacy-peer-deps
npm run web
```

Open the local URL printed by Expo. For iOS or Android, run `npm start` and open the project in an Expo SDK 54-compatible client. For a native development build with the platform SDK installed, use `npx expo run:android` or `npx expo run:ios` (macOS/Xcode). Web GPS needs localhost or HTTPS and foreground location permission. Native WebView renders the same bundled Leaflet map. The postinstall step embeds Leaflet's installed JS and CSS.

## Play the first hunt

1. Select **Create a game**. The initial 300 m area uses a saved OpenStreetMap extract of the Jardin du Luxembourg, Paris. Search, tap a pin, or change the radius to query current map data for another area.
2. Choose Treasure Hunt, length, player limit and shared or individual collections. Generate and inspect the landmarks. Change the area or regenerate if any approach looks unsuitable.
3. Approve the trail, mark yourself ready, and start the hunt. Local testing is explicitly single-device. It requires no Supabase account.
4. Tap a marker and enable location. A fix within 45 m, no older than 25 seconds and with reported accuracy of 25 m or better opens the puzzle. A safe-stop alternative lets you skip the physical location and earn the same item by solving a different puzzle. This also makes the full game playable at a desk.
5. Open mystery boxes for compass shards, collect keys and solve the final chest. Each discovery earns 100 points. A clue slip in a mystery box unlocks an optional inventory cipher worth 50 extra points. Extra time has no score penalty. Profile achievements and the last session persist on the device.

## Map data and selection

Text search uses submitted Nominatim queries. Map tiles come from OpenStreetMap. Custom areas use a bounded request to the OSM map API. Public endpoints may throttle requests or reject dense areas. Change the area or retry. The supplied map snapshot supports gameplay when the feature service is unavailable; map imagery still requires connectivity.

The generator accepts tagged landmark nodes close to connected pedestrian paths in mapped, closed park polygons. It excludes restricted ways, shared road nodes and mapped hazardous polygons, spaces stops apart and budgets walking plus puzzle time. The seed varies the starting point and puzzle rotation. The remaining-time display is advisory. Map coverage, temporary closures and accessibility vary. Host review is required. Generation does not provide turn-by-turn directions or certify an accessible route. Multipolygon-only parks and incompletely mapped parks may yield no board.

Snapshot source: [OpenStreetMap map extract](https://api.openstreetmap.org/api/0.6/map.json?bbox=2.3278,48.8431,2.3416,48.8500), retrieved 2026-12-11. Filtered graph and landmarks in `src/starter.json` are © OpenStreetMap contributors, distributed under the [Open Database License](https://www.openstreetmap.org/copyright). See Leaflet's license in its npm distribution.

## Optional private multiplayer

1. Create a Supabase project and enable **anonymous sign-ins** in Authentication.
2. Run `supabase/schema.sql` once in that project's SQL editor.
3. Copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` to the project URL and public anon/publishable key. Keep service-role keys out of clients.
4. Restart Expo. Configure all devices for the same backend. To use web invite links on two devices, both must be able to open the host URL. A localhost link is device-local. Alternatively enter the room code in **Join with a code**.
5. Host and guest ready up. Only the host starts the game. The server serializes room updates. Devices poll every 3.5 seconds for the shared collection or individual progress and retry after interruptions. Local room and anonymous identity survive reloads. Clearing app storage resets that identity.

Rooms expire for access after 24 hours. For a hosted pilot schedule deletion of expired rows (for example, a daily database job deleting from `public.quest_rooms` where `created_at < now() - interval '1 day'`). No chat, public directory, background tracking or player-location broadcasts. The server stores the approved public board, anonymous member IDs, generated scout aliases, readiness and completed checkpoint IDs. Map providers receive map bounds, tile requests or submitted searches. Raw GPS fixes stay in foreground memory. Pause suspends location checks on the device. Online puzzle validation trusts the client in this friends-only prototype.

## Structure and checks

- `app/` contains Expo Router screens for home, creation, play and profile.
- `src/engine.ts` and `src/filter.ts` implement graph-based selection and geographic filtering.
- `src/geography.ts`, `src/BoardMap*` and `src/usePosition.ts` handle geographic services, display and GPS.
- `src/puzzles.ts` and `src/Challenge.tsx` provide six reusable puzzle types.
- `src/session.ts`, `src/rooms.ts` and `supabase/schema.sql` manage local persistence and private-room actions.
- `src/catalog.ts` reserves future modes and proposed host-only prices. Treasure Hunt is free. No checkout or subscriptions are active.

```sh
npm test
npm run typecheck
npm run lint
npx expo export --platform web
```

Before a public release, field-test GPS and landmark approaches on both mobile platforms, test hosted anonymous authentication and reconnect on two devices, and provision geographic services for expected traffic.

## GitHub Pages

The web build uses the project path `/Walk-game`. Pages serves the exported index, route fallback, JavaScript and assets from the root of the main branch. To update the site, export the web build, copy its index and asset directories to the publishing root, copy `index.html` to `404.html`, and retain `.nojekyll`.
