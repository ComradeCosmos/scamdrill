# ScamDrill

**Spot the scam. Hold the line.**

A safe simulator for practising how to resist scams. You face a realistic, fictional scam chat, choose your replies under pressure, then see which manipulation tactics were used and what a safer reply looks like.

It runs entirely in the browser, with no login, server or paid API.

## Features

- **Drills:** three branching scenarios (digital arrest, UPI refund and fake job offer), each with five decisions and a live pressure meter
- **Debrief:** a score out of 100 and a replay with each tactic highlighted: greed, urgency, fear, secrecy and authority
- **Check a message:** paste a suspicious message, or add a screenshot of one, to see its warning signs and why each one matters
- **Progress:** resistance by tactic, saved only on your device
- **Get help:** steps for a real scam in India, including the 1930 helpline and cybercrime.gov.in
- **Seven languages:** English, Hindi, Bengali, Marathi, Telugu, Tamil and Gujarati, chosen on the front page
- **Phone, tablet and PC layouts**, with keyboard controls and reduced-motion support

## What the message checker looks for

- **Links:** lookalike and misspelled brand addresses, hidden destinations, raw number addresses, short links and app downloads
- **Requests:** OTPs, PINs, passwords, card details, screen-sharing apps, upfront fees and "safe account" transfers
- **Stories:** digital arrest, mistaken payments, lotteries, paid "like" tasks, huge profits and relatives who urgently need money
- **Pressure:** deadlines, threats, secrecy and being told to stay on a call

It reads all seven languages, in pasted text and screenshots, whichever language the app is set to.

## Privacy

Messages and screenshots are checked on your device. They are not sent anywhere or saved, and OTP codes are hidden in the results. The screenshot reader's files are hosted with the app and download the first time you use it.

## Limits

The checker uses fixed rules. It can miss new scams, so it never calls a message safe.

## Future plans: keeping the rules up to date

1. **Collect:** let people choose to report a scam the checker missed, with personal details removed first.
2. **Review:** a person confirms the pattern and writes the rule, with a clear reason to show users.
3. **Test:** try each rule on scam and genuine messages in all seven languages, to avoid false alarms.
4. **Publish:** move the rules into a separate file that the app can update without a full new release. Messages would still be checked on the device.

To add a rule today, add it to `src/lib/scanner.ts`, its Indian-language wording to `language-rules.ts` and `indic-rules.ts`, its translated warning to `src/locales/`, and test messages to `src/test/`.

## Future plans: where AI could help

None of this is built yet. Today the drills are pre-written and the checker uses fixed rules.

- **New checker rules:** AI suggests rules from scams people choose to report, and a person approves each one.
- **New drills and translations:** AI writes first drafts, and people review them before they are published.
- **More realistic practice:** AI powers voice-call drills, or a scammer that replies to whatever you type.
- **Optional second opinion:** AI looks at messages the fixed rules can't judge. This could add running costs, and messages might leave the device, so it would be off by default and ask first.

## Run it

You need [Node.js](https://nodejs.org).

```sh
npm install
npm run dev      # start the app
npm test         # run the tests
npm run lint     # check the code
npm run build    # build the site into dist/
npm run preview  # open the built site
```

There are 1,733 automated tests, covering scoring, translations, screenshot text and the message checker.

## Structure

- `src/routes/`: one file per screen, starting with the language front page (`index.tsx`)
- `src/lib/scenarios.ts`: all scenario content
- `src/lib/scoring.ts`: scoring, pressure and tactic totals
- `src/lib/scanner.ts`: message and link checks
- `src/lib/language-rules.ts`, `src/lib/indic-rules.ts`: Indian-language wording for the message checks
- `src/lib/screenshot.ts`: reads text from a screenshot, using Tesseract.js
- `src/locales/`: translated text for the screens, drills and checker results
- `src/test/`: automated tests
- `ocr-assets.ts`: hosts the Tesseract files with the app, so nothing loads from another site

Built with React, TypeScript, Vite, TanStack Router and Tailwind CSS. The first version of the interface was generated with Lovable.
