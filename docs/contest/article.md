# Tahadhari: a flood plan for one household in Uvira

*Category: #social-good. Tags: #social-good #aws-amplify*

- Live app: https://tahadhari.amplify.app
- Code (MIT): https://github.com/bitamala/tahadhari
- Demo video: https://youtu.be/hEcP82Dy8UY

## The problem

Uvira is a town in the east of DR Congo, pressed between steep hills and Lake Tanganyika. Rivers run down through the neighbourhoods to the lake. When heavy rain comes, water and mud reach houses fast, and a family may leave without having agreed where to go, who carries the youngest child, or where the birth certificates are.

Alerts can say that rain is coming. The step before is missing: one household sitting down, on a dry day, and preparing. *Tahadhari* (Swahili for "warning") is a small web app for that.

## What I built

The app walks a family through four screens, in Swahili, French, Lingala or English:

1. **Home.** They touch the map where the house is. The position stays on the phone.
2. **Risk.** A cautious flood and landslide level, with the reasons: distance to the nearest mapped stream, distance to the lake, slope of the ground. All of it is computed in the browser from open data (OpenStreetMap, NASA SRTM).
3. **Where to go.** The nearest public places on higher or drier ground, with the walking time and a warning when the straight way crosses a river.
4. **Plan.** Who takes the children, who takes the papers, up to five people to alert, the bag by the door, and the signs that mean "leave now". One button then prepares an SMS or WhatsApp message to those people, sent from the family's own phone.

The family can also photograph its papers and, with an optional account, save the copies online so they survive the loss of the phone. A service worker keeps the app, its data and the map tiles already seen, so the plan opens without a network.

## How Amplify is used

I built it with the `aws-amplify` skill of the AWS Agent Toolkit (install and deploy logs are in the repository under `docs/`). The app is Vite, React and TypeScript on Amplify Gen 3:

- **Hosting**, with a preview and a production environment, and **sign-in** for the optional account.
- **Postgres with row level security** for one table of paper copies, so each account reads only its own rows.
- **The Node.js adapter** for a small server under `/api`. It reads the MET Norway forecast for three fixed points in Uvira (so the house position is never sent), and can relay an alert SMS for a signed-in account, with the provider keys kept as Amplify secrets, never in the code.

## The "aha" moment

I expected the backend to be the slow part. Instead, the skill took me from a static site to accounts and a protected table the same evening: a SQL migration with the policies, one deploy, and the table was there with row level security on.

That changed the design. With the backend so quick to add, I could spend my effort on what it should *not* know. Each copy is encrypted in the browser with AES-GCM, with a key derived from the family's passcode by PBKDF2. The passcode never leaves the phone; a second value derived from it signs in. The database holds only unreadable bytes. Row level security is then the second lock, not the only one.

## A tip

Amplify's skew protection keeps a visitor on the deployment their page first loaded from, for up to a day by default. It is a good feature, but after a new deploy my own browser kept showing the old version while `curl` showed the new one. Check a fresh deployment in a private window or with `curl` before you conclude that the deploy failed.

A smaller one: a policy on my AWS account blocks `us-east-1`. The app runs in `us-east-2` without any other change.

## What I learned, and what I would do differently

- **The risk rules are assumptions.** The thresholds (for example, "high" under 60 m from a stream) come from open maps and have not been calibrated against past floods in Uvira. The app therefore never says a home is safe; its lowest level is "no sign on our map". I would start the next version with residents and the record of past floods, not with the map.
- **The places to go have not been checked on the ground.** They are public places from OpenStreetMap, mostly schools, and the map is incomplete in Uvira. The screen says so.
- **The Swahili and Lingala texts need review by native speakers**, and recorded audio for people who do not read.
- **A forgotten passcode cannot be reset**, and the phone number of an account is not verified. I would add a recovery path that does not weaken the encryption.
- I have not yet tested the app with families in Uvira. That is the real test, and it comes next.

## What it costs to run

The app runs on the Amplify free plan, and I have paid nothing for it so far. Two things to know. On the free plan, a backend that nobody uses for seven days is paused until it is resumed; the site and the plan on the phone keep working, only accounts wait. And the optional SMS relay is the one part that costs money per message, so it is limited to three alerts a day per account, five numbers per alert, and fixed texts. The default way, an SMS from the family's own phone, costs the project nothing.
