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

Live preview: https://preview-l7qn--tahadhari.amplify.app

The first version covers the town of Uvira (South Kivu, DR Congo), in Swahili,
French, Lingala and English.

## Design choices

- **Nothing leaves the phone.** No account, no server, no analytics. The plan
  and the paper copies are kept in the browser's own storage and can be erased
  in two touches.
- **Works without a network.** The app, its rivers, its elevation grid and the
  map tiles already seen are kept on the phone by a service worker.
- **A website, not an app to install.** It opens in any browser, on a phone or
  a computer.
- **One layout for computer and phone.** On a computer: navigation in the top
  bar and two columns. On a phone (checked at 360 px wide): large touch
  targets, a bottom tab bar, no sideways scrolling.
- **Listen.** Where the phone has a voice for the chosen language, a button
  reads the risk and the plan aloud.
- **CERC brand.** The look of GovCheck's new interface and CERC colours, with Plus Jakarta Sans and Figtree (both under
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
- Paper copies are not encrypted, are lost if the phone is lost or its browser
  data is cleared, and do not replace the originals.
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

The app is a static site for AWS Amplify (Gen 3); `amplify.jsonc` holds the
build settings. With AWS credentials:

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
