import type { Lang } from "@/locales/types";
import { replyRules, type ReplyRules } from "./reply-rules";

export const maxReplyLength = 200;
/** Matches the ready-made choice ids, so points and branches stay the same. */
export type Outcome = "safe" | "middle" | "risky";

/** One spelling for look-alike forms: curly quotes, dotted letters, nasal signs, joiners. */
function normalize(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replaceAll(/[‘’]/g, "'")
    .replaceAll(/[\u093C\u09BC\u200C\u200D]/g, "")
    .replaceAll("ँ", "ं")
    .replaceAll(/\s+/g, " ")
    .trim();
}
type Compiled = Record<keyof ReplyRules, RegExp>;
function compile(rules: ReplyRules): Compiled {
  return Object.fromEntries(
    Object.entries(rules).map(([name, source]) => [
      name,
      new RegExp(
        source.normalize("NFC").replaceAll(/[\u093C\u09BC]/g, ""),
        name === "join" ? "gu" : "u",
      ),
    ]),
  ) as Compiled;
}
const compiled = {
  latin: compile(replyRules.latin),
  hindi: compile(replyRules.hindi),
  bengali: compile(replyRules.bengali),
  marathi: compile(replyRules.marathi),
  telugu: compile(replyRules.telugu),
  tamil: compile(replyRules.tamil),
  gujarati: compile(replyRules.gujarati),
};
/** Follows the script typed, not the app language, so people can switch keyboards. */
function rulesFor(text: string, lang: Lang): Compiled {
  if (/\p{Script=Devanagari}/u.test(text)) return lang === "mr" ? compiled.marathi : compiled.hindi;
  if (/\p{Script=Bengali}/u.test(text)) return compiled.bengali;
  if (/\p{Script=Telugu}/u.test(text)) return compiled.telugu;
  if (/\p{Script=Tamil}/u.test(text)) return compiled.tamil;
  if (/\p{Script=Gujarati}/u.test(text)) return compiled.gujarati;
  return compiled.latin;
}
/** Phrases whose "not" would otherwise be read backwards. */
function untangle(text: string): string {
  return text
    .replaceAll(
      /\b(?:won't|will not|can't|cannot|doesn't) (?:stop|scare|fool) me(?: from)?\b/g,
      "i will",
    )
    .replaceAll(
      /\b(?:don't|do not|never|stop) (?:contact|call|message|text)(?:ing)? me\b/g,
      "block",
    )
    .replaceAll(/\b(?:don't|do not) give away my\b/g, "i want my")
    .replaceAll(/\bno (?:problem|worries|issue)\b/g, "okay");
}
const code = /(?<![\d₹,.]|rs\.? ?)\d(?:[ -]?\d){3,}(?!\d|,\d)/gi;
/** Hides anything that looks like a real code or account number before it is shown or saved. */
export function hideDigits(text: string): string {
  return text.replaceAll(code, (match) => (match === "1930" ? match : "••••"));
}

/** Typing out a code or account number is risky, whatever the words around it say. */
export function sharesCode(text: string): boolean {
  return (
    /\b(?:otp|pin|cvv|password|code|card|account|aadhaar)\b|ओटीपी|पिन|কোড|ওটিপি|পিন|ఓటీపీ|పిన్|ஓடிபி|பின்|ઓટીપી|પિન/iu.test(
      text,
    ) && hideDigits(text) !== text
  );
}

/**
 * Reads a typed reply with fixed rules: what does each clause agree to or refuse?
 * Returns null when it cannot tell.
 */
export function readReply(input: string, lang: Lang): Outcome | null {
  const text = untangle(normalize(input));
  const rules = rulesFor(text, lang);
  let safe = false;
  let risky = false;
  let agreed = false;
  let unsure = false;
  let open = false;
  const add = (refused: boolean) => {
    if (refused) safe = true;
    else risky = true;
  };
  const clauses = (text.match(/[^.!?।,;\n]+[.!?।,;]*/gu) ?? []).flatMap((sentence) => {
    const asked = sentence.includes("?");
    return sentence.split(rules.join).map((words) => ({ words, asked }));
  });
  for (const { words, asked } of clauses) {
    const has = (name: keyof ReplyRules) => rules[name].test(words);
    if (has("orders")) {
      risky = true;
      agreed = true;
      continue;
    }
    if (asked) {
      unsure = true;
      continue;
    }
    if (has("doubt")) unsure = true;
    if (has("stay")) open = true;
    if (has("scam") || has("refuse")) {
      safe = true;
      continue;
    }
    const negative = has("negative");
    if (negative && has("later")) open = true;
    const give = has("give");
    if (give || has("comply")) {
      add(negative);
      if (!negative) agreed = true;
    }
    if (has("secret")) add(negative);
    if (has("leave") || has("verify")) {
      add(!negative);
      if (negative) agreed = true;
    }
    // "I won't give my OTP to anyone" refuses the scammer; it does not promise secrecy.
    if (has("tell") && !(give && negative)) add(!negative);
  }
  if (safe) return risky || open ? "middle" : "safe";
  if (risky) return unsure && !agreed ? "middle" : "risky";
  if (unsure || open) return "middle";
  if (rules.no.test(text)) return "safe";
  return rules.yes.test(text) ? "risky" : null;
}
