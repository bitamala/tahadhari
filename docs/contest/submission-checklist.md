# Amplify Your Ideas: submission checklist

Competition page: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas
(rules read on 30 December 2026; "Last Updated: December 9, 2026").

Deadline: **15 January 2027, 11:59 p.m. PT**. Judging runs 16 January to
12 February 2027; winners announced the week of 22 February. The app must stay
live and reachable the whole time, also during the finalist revision week
(week of 1 February).

Status words: **done**, **to do** (by the entrant), **to check**.

## Entry and eligibility

| Requirement | Status | Note |
|---|---|---|
| 18 or older, with a builder.aws.com profile | to check | The competition page showed "Join" and "Sign in" in the browser used for this check: joining is still to do. |
| Not living in an excluded country | to check | DR Congo is not in the list of excluded countries. The country is self-declared and may be verified against public profiles (Builder Center, LinkedIn) at the finalist stage. |
| Not an Amazon or AWS employee or household member | to check | |
| One entry per person or team (a team is up to 5 people) | to check | Enter Tahadhari once only. |
| Press "Join" on the competition page | to do | |

## What the submission must contain

| Requirement | Status | Note |
|---|---|---|
| AWS Agent Toolkit with the `aws-amplify` skill installed and used to build the app | done | Proof: [`docs/skill-install.log`](../skill-install.log), [`docs/first-deploy.log`](../first-deploy.log), [`docs/production-deploy.log`](../production-deploy.log); README section "Built with the Amplify skill". |
| Web app with an Amplify front end, built on the Amplify free tier | done / to check | Deployed with Amplify Gen 3 in us-east-2. Check in the AWS console that the app is on the free plan and that billing shows no Amplify charge. |
| Live at a public URL, reachable by judges and by the AI scoring system | done | https://tahadhari.amplify.app answers without sign-in. Ship gate is pass/fail: a project that is not live does not reach judging. |
| One category, with the matching tag on the project | to do | Social Good: `#social-good`. |
| Public GitHub repository with the code and a README | done | https://github.com/bitamala/tahadhari |
| Approved OSI open source licence | done | MIT, [`LICENSE`](../../LICENSE). |
| Demo video, under 3 minutes | to do | Script: [`video-script.md`](video-script.md). |
| Video says the competition's name aloud | to do | First sentence of the script. |
| `#AWSAmplifyCompetition` at the beginning of the video description | to do | Description text is at the end of the script. |
| Video public on YouTube, Vimeo, Facebook Video or Youku; link given in the submission | to do | Must be public, not unlisted-private. |
| No third-party trademarks or copyrighted music in the video without permission | to check | Use no music, or music with a licence. |
| Article of at least 500 words, published on AWS Builder Center | to do | Draft: [`article.md`](article.md). Replace `VIDEO_LINK_HERE` at the top before publishing. |
| Article covers: (a) overview, why it matters, the problem | done in draft | Sections "The problem", "What I built". |
| (b) a key insight or "aha" moment | done in draft | Read it and make sure it is your own experience; change it if not. |
| (c) a tip or resource for the community | done in draft | Skew protection tip. |
| (d) what was learned and what would be done differently | done in draft | |
| (e) the cost of running the app | done in draft / to check | Draft says nothing has been paid so far: confirm in the billing console, and in the Twilio console if the SMS relay is switched on. |
| (f) the chosen category | done in draft | First line. |
| (g) links to the live app, the repository and the demo video | to do | Video link is missing until the video is published. |
| Original application, not previously published | to check | The rules require "an original application that has not been previously published". Any other public copy of this app published before judging ends is a risk for this entry. |

## Where to submit

The competition page has a "Your project" tab and a "Create post" button. Both
need a signed-in Builder Center account, so the submission form itself could
not be read for this checklist. After joining, open "Your project" and check
which fields it asks for (live URL, repository, video link, article, category
tag) before the last day.

## Keep the app passing the ship gate until mid-February

- **The backend pauses after 7 days without use on the free plan.** The site,
  the map, the risk and the plan still work, but accounts and online copies do
  not until the backend is resumed. Once a week until judging ends, check
  `aws amplifygen3 app get --app tahadhari --output json` (`Backend.Status`)
  and run `aws amplifygen3 backend resume` if it shows `PAUSED`; signing in to
  a test account in the app also counts as use.
- **Skew protection** keeps a browser on the deployment it first loaded for up
  to 24 hours. After a deploy, check the new version in a private window.
- **Production still runs the build of 29 December.** The fixes of
  30 December are on the preview environment only
  (https://preview-l7qn--tahadhari.amplify.app). Deploy them to production
  with `caffeinate -i aws amplifygen3 deploy -e production` when you agree.
- The production deploy log ends with "Security lint NOT run". Running
  `aws amplifygen3 db lint --env production` once would confirm the row level
  security claim made in the README and the article.

## How it is judged (25 % each)

Technical innovation and originality; craft and execution; usefulness and
impact; creativity and storytelling. Gate 1 (AI and human scoring) keeps 100
entries, gate 2 keeps 50 finalists, who get feedback and one week to revise;
gate 3 picks two winners per category. A tie is broken by the technical
innovation score.
