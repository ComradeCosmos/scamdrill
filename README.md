# ScamDrill

A safe simulator for practising how to resist scams. You face a realistic, fictional scam chat, choose your replies under pressure, then see which manipulation tactics were used and what a safer reply looks like.

- **Drills:** three branching scenarios (digital arrest, UPI refund, fake job offer)
- **Debrief:** a score out of 100 and a replay with each tactic highlighted
- **Check a message:** paste a suspicious message, or add a screenshot of one, to see warning signs in its links and wording. It runs on your device and hides OTP codes. It cannot prove that a message is safe.
- **Progress:** resistance by tactic, saved only on your device
- **Get help:** steps for a real scam in India, including 1930 and cybercrime.gov.in

It runs entirely in the browser, with no login, server or paid API.

## Run it

```sh
npm install
npm run dev
npm test
npm run build
```

## Structure

- `src/lib/scenarios.ts`: all scenario content
- `src/lib/scoring.ts`: scoring, pressure and tactic totals (pure functions)
- `src/lib/scanner.ts`: on-device message and link checks (pure functions)
- `src/lib/screenshot.ts`: reads text from a screenshot in the browser, using Tesseract.js
- `ocr-assets.ts`: hosts the Tesseract files with the app, so nothing loads from another site
- `src/lib/language-rules.ts`, `src/lib/indic-rules.ts`: Indian-language wording for the message checks
- `src/locales/`: translated text for the screens, drills and scanner results
- `src/routes/`: one file per screen, starting with the language front page (`index.tsx`)

Built with React, TypeScript, Vite, TanStack Router and Tailwind CSS. The first version of the interface was generated with Lovable.

## Languages

The whole app works in English, Hindi, Bengali, Marathi, Telugu, Tamil and Gujarati. The message checker reads all seven, in pasted text and screenshots, whichever language the app is set to. The translations have not yet been reviewed by a native speaker.
