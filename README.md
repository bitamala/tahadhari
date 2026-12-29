# Tahadhari

*Tahadhari* is Swahili for "warning". It helps one household in a flood-prone
neighbourhood prepare before the rains, in three steps:

1. **The risk for this home.** The family touches the map where its home is and
   sees a cautious flood and landslide level, with the reasons.
2. **Where to go.** The nearest public places on higher or drier ground, with
   the walking time, and a warning when the straight way crosses a river.
3. **A family plan.** Who takes the children, who takes the papers, whom to
   call, what is in the bag by the door, and the signs that mean "leave now".

4. **Copies of the family's papers (optional).** A birth certificate, a diploma,
   a land title: the family can photograph each one and keep the copy on the
   phone, so it is not lost with the house.

Live: https://tahadhari.amplify.app (preview: https://preview-l7qn--tahadhari.amplify.app)

The first version covers the town of Uvira (South Kivu, DR Congo), in Swahili,
French, Lingala and English.

## Design choices

- **The phone first.** The plan never leaves the phone. Paper copies stay on
  the phone too, unless the person opens an account and turns syncing on.
- **Optional account: a phone number and a passcode.** Syncing is the person's
  choice and can be switched off at any time. Copies are encrypted in the
  browser (AES-GCM) with a key made from the passcode, so the backend stores
  only unreadable bytes. The passcode itself is never sent: a separate value
  derived from it signs in.
- **Alert relatives and friends.** The plan holds up to 5 phone numbers. One
  button opens the phone's own SMS app with a ready message ("we are leaving
  for …" or "we have arrived at …") addressed to all of them; WhatsApp and the
  phone's share menu are offered too. This way needs no SMS gateway: the
  message goes from the person's own phone, so it works without the Internet
  and costs nothing to run.
- **Automatic location.** When the map opens, the browser asks for the
  position by itself and places the house; the person can always correct it by
  touching the map. The position never leaves the phone.
- **SMS through Tahadhari (optional).** For a signed-in account, a small
  server (`server/index.mjs`, Amplify Node.js adapter, `/api/alert`) can send
  the alert through Twilio at the project's cost: 3 alerts a day per account, 5 DR
  Congo numbers at most, fixed texts only. It stays off until the secrets
  `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_FROM` are set with
  `aws amplifygen3 var set <NAME> --secret`.
- **Climate block and forecast.** Rain, wind and temperature for the three
  communes of Uvira (Kalundu, Kavimvira, Mulongwe): today and tomorrow on the
  welcome screen, seven days for the commune of the house on the risk screen
  and the plan. First source: MET Norway, read by the app's server
  (`/api/weather`, which names itself and keeps a copy for an hour, as MET
  asks). Second source when the server does not answer: Open-Meteo. Rain
  steps as on ClimateCheck (30 mm a day = watch, 50 = alert, 100 = very high;
  wind steps are assumptions). Three fixed points are asked, so the house's
  position stays on the phone. The last forecast is kept for offline use; one
  older than 12 hours is marked old and raises no warning. Three buttons open
  ClimateCheck: get the alerts, report a disaster, real-time data.
- **Works without a network.** The app, its rivers, its elevation grid and the
  map tiles already seen are kept on the phone by a service worker.
- **A website, not an app to install.** It opens in any browser, on a phone or
  a computer.
- **One layout for computer and phone.** On a computer: navigation in the top
  bar and two columns. On a phone (checked at 360 px wide): large touch
  targets, a bottom tab bar, no sideways scrolling.
- **Listen.** Where the phone has a voice for the chosen language, a button
  reads the risk and the plan aloud.
- **Look.** White rounded cards, pill buttons, marine and amber colours, with Plus Jakarta Sans and Figtree (both under
  the SIL Open Font License), served from the app itself.
- **Cautious wording.** The app never says a home is safe. The lowest level is
  "no sign on our map", with a note that water can come where no river is drawn.

## How the risk is estimated

All of it is computed on the phone from open data shipped with the app:

| Sign | Source | First-version rule |
|---|---|---|
| Distance to a river or stream | OpenStreetMap waterways | high under 60 m, medium under 200 m |
| Distance to Lake Tanganyika | OpenStreetMap lake outline | high under 150 m, medium under 400 m |
| Slope of the ground | NASA SRTM (about 90 m) through Open Topo Data | high from 20°, medium from 10° or under a steep slope |

These thresholds are working assumptions. They have not yet been calibrated
against past floods in Uvira, and the elevation data is coarse.

Places to go are public places from OpenStreetMap (mostly schools) that stand
at least 100 m from any mapped stream, 400 m from the lake and off steep
ground. **None has been checked on the ground yet.** The family can also write
its own place.

## Known limits of this version

- OpenStreetMap is incomplete in Uvira: some streams, drains and public places
  are missing, so some homes get places that are far away.
- Paper copies on the phone itself are not encrypted, and do not replace the
  originals. Without an account they are lost with the phone.
- The phone number of an account is not checked by SMS, and a forgotten
  passcode cannot be reset: the online copies then stay locked for good.
- A short passcode is weak protection if the database were ever stolen; a
  longer one is safer.
- The Swahili and Lingala texts still need review by native speakers.
- Spoken reading depends on the phone's own voices: few phones have a
  Swahili voice and none has a Lingala one, so recorded audio is still needed.

## Run it

```bash
npm ci
npm run dev      # local development
npm run build    # production build in dist/
npm run data     # rebuild the open data for Uvira (slow: rate-limited APIs)
```

Requires Node.js 22 or later.

## Deployment

The site is static and runs on AWS Amplify (Gen 3). The Amplify backend holds
the optional accounts and one table of encrypted copies
(`migrations/`), protected by row level security so that each account reads
only its own rows. `amplify.jsonc` holds the settings. With AWS credentials:

```bash
aws amplifygen3 create --name tahadhari
aws amplifygen3 deploy            # preview environment
```

The log of the first deployment is in [`docs/first-deploy.log`](docs/first-deploy.log).

## Built with the Amplify skill

Tahadhari is built with the `aws-amplify` skill of the Agent Toolkit for AWS.
The install log is in [`docs/skill-install.log`](docs/skill-install.log).

## Data credits

Map data © OpenStreetMap contributors (ODbL). Elevation: NASA SRTM through
Open Topo Data. Fonts: Plus Jakarta Sans and Figtree (OFL).

## Licence

MIT, see [LICENSE](LICENSE).
