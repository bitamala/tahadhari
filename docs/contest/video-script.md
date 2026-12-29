# Tahadhari: demo video script

Target length: about 2 min 40 (must stay under 3 minutes). Nine scenes.
Pictures: screenshots or screen recording of the live app at phone width
(about 390 px), https://tahadhari.amplify.app. Narration: plain English, read
calmly. Lines starting with `>` are the narration, one sentence per line.

Do not press "SMS to all", "WhatsApp" or "Create my account" while recording
with real numbers. Use an invented name and number for the person to alert.

## Scene 1. What this is (about 25 s)

**Screen:** Welcome screen in English: the house above the water, the headline
"Prepare your household before the flood comes", the Start button. Then a slow
scroll to the "How it works" list (Home, Risk, Where to go, Plan).

> This is Tahadhari, my entry for the Amplify Your Ideas competition.
> Tahadhari is the Swahili word for warning.
> I built it with AWS Amplify and the aws-amplify agent skill.
> Amplify hosts the site.
> It also gives the app its sign-in, a Postgres database with row level security, a small server under slash A P I, and a safe place for secrets.

## Scene 2. The problem (about 20 s)

**Screen:** Language menu opened, switch from English to Kiswahili, then to
Français: the welcome screen changes language. End on the dark "Climate"
block with the three communes (Kalundu, Kavimvira, Mulongwe).

> Uvira is a town in eastern Congo, between steep hills and Lake Tanganyika.
> Rivers come down through the houses, and floods and landslides destroy homes there.
> When the water comes, a family has little time to leave.
> Tahadhari helps one household prepare before the rain.
> It speaks Swahili, French, Lingala and English.

## Scene 3. Mark the home (about 15 s)

**Screen:** English. Tap Start. The map of Uvira opens with the rivers drawn in
blue. Tap one point in the town (near the Songo neighbourhood): an orange dot
appears and the map zooms in. Tap Continue.

> First, the family touches the map where its home is.
> The position stays on the phone.
> It is never sent to a server.

## Scene 4. The risk for this home (about 25 s)

**Screen:** Risk screen: the coloured banner "Medium danger at this house",
then the Flood card ("A river or stream is about 80 m away") and the Landslide
card, then "What to do now". Scroll to the dashed caution note at the bottom.

> The app gives a cautious level for flood and for landslide, with the reasons.
> Here, a stream runs about eighty metres away.
> All of this is worked out on the phone, from open maps and elevation data.
> These rules are first assumptions.
> They are not yet checked against past floods.
> So the app never says a home is safe.

## Scene 5. Where to go (about 20 s)

**Screen:** "Where to go": the list of three places with walking minutes. Show
the red line "The straight way crosses a river or goes downhill" on one of
them. Tap Choose on the first place: the map draws a dotted line from the home
to the place.

> Next, it shows public places on higher or drier ground, with the walking time.
> It warns when the straight way crosses a river.
> No place has been checked on the ground yet, and the screen says so.
> The family chooses a place it knows.

## Scene 6. The family plan (about 20 s)

**Screen:** Plan form: the counters for people and children, "Who takes the
children?" filled with a first name, one person to alert added (invented name
and number), two boxes ticked in "The bag by the door". Tap "Save the plan".

> Then comes the plan.
> Who takes the children.
> Who carries the papers.
> Who to alert.
> What is in the bag by the door.

## Scene 7. Our plan and the alert (about 20 s)

**Screen:** "Our plan": the dark card "We go to" with the chosen place, the
list "Leave at once if", then the block "Alert a relative or friend" with the
ready message and the "SMS to all" button (shown, not pressed). End on the
seven-day rain and wind list.

> The plan stays on the phone and works without a network.
> One button prepares a message for up to five relatives.
> It is sent from the family's own phone.
> A rain and wind forecast comes from the Norwegian weather service, through the small server on Amplify.

## Scene 8. Copies of the papers (about 20 s)

**Screen:** Back in the plan form, the card "Copies of your papers (optional)"
and below it "Keep the copies in an account (optional)" with the phone number
and passcode fields (left empty). Then a short view of the repository file
`migrations/20261229214734_create_papers.sql` showing the row level security
lines.

> A flood also takes birth certificates and land titles.
> A family can photograph them.
> With an optional account, each copy is encrypted in the browser before it leaves the phone.
> The key is made from the passcode.
> The database holds only locked bytes, and each account reads only its own rows.

## Scene 9. Honest limits and close (about 15 s)

**Screen:** The GitHub repository page (README, "Known limits of this
version"), then back to the welcome screen with the address
tahadhari.amplify.app visible.

> This is a first version.
> The Swahili and Lingala texts still need a native reader.
> The risk rules still need testing with people in Uvira.
> The code is open, under the MIT licence.
> Thank you for watching.

---

## Video description (paste as is; the hashtag must come first)

```
#AWSAmplifyCompetition

Tahadhari ("warning" in Swahili) helps one household in Uvira, DR Congo, prepare for floods and landslides before the rain: the risk for its home, a place to go, a family plan, and optional encrypted copies of its papers. In Swahili, French, Lingala and English.

Made for the AWS "Amplify Your Ideas" competition. Built with AWS Amplify and the aws-amplify skill of the AWS Agent Toolkit. Category: #social-good

Live app: https://tahadhari.amplify.app
Code (MIT): https://github.com/bitamala/tahadhari

The risk levels are first assumptions from open maps (OpenStreetMap, NASA SRTM) and are not calibrated yet. The places to go have not been checked on the ground. Narration: synthetic voice.
```

Suggested title: `Tahadhari: a flood plan for one household in Uvira (AWS Amplify Your Ideas)`

## Notes for the edit

- No music, or music you have the right to use. No third-party logos in the
  picture apart from what the app and GitHub show by themselves.
- The competition name is spoken in the first sentence; keep that sentence.
- "slash A P I" is written that way so a synthetic voice reads `/api` clearly.
