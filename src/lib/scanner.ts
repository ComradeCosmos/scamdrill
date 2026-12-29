import type { Lang } from "@/locales/types";
import { languageRules } from "./language-rules";
import type { Tactic } from "./scenarios";

/**
 * On-device message checker. Pure functions, no network calls and nothing stored.
 * It reports known warning signs. It can never prove that a message is safe.
 */
export type Category = Tactic | "technical";
export type Verdict = "strong" | "some" | "none";
export interface Finding {
  id: string;
  category: Category;
  title: string;
  why: string;
  weight: 1 | 2 | 4;
  /** Values for the {placeholders} in the title and explanation. */
  params?: Record<string, string>;
  /** Position of the matched text in the message, when there is one. */
  start?: number;
  end?: number;
}
export interface LinkReport {
  raw: string;
  host: string;
  registeredDomain: string;
  start: number;
  end: number;
  official: string | null;
  findings: Finding[];
}
export interface ScanResult {
  verdict: Verdict;
  findings: Finding[];
  links: LinkReport[];
  hasOtp: boolean;
}

interface Brand {
  name: string;
  tokens: string[];
  domains: string[];
}
const brands: Brand[] = [
  {
    name: "SBI",
    tokens: ["sbi", "onlinesbi"],
    domains: ["sbi.co.in", "onlinesbi.sbi", "bank.sbi", "onlinesbi.com"],
  },
  {
    name: "HDFC Bank",
    tokens: ["hdfc", "hdfcbank"],
    domains: ["hdfcbank.com", "hdfcbank.net", "hdfc.com"],
  },
  { name: "ICICI Bank", tokens: ["icici", "icicibank"], domains: ["icicibank.com"] },
  { name: "Axis Bank", tokens: ["axisbank"], domains: ["axisbank.com"] },
  { name: "Paytm", tokens: ["paytm"], domains: ["paytm.com", "paytm.in"] },
  { name: "PhonePe", tokens: ["phonepe"], domains: ["phonepe.com"] },
  { name: "Amazon", tokens: ["amazon"], domains: ["amazon.in", "amazon.com", "amazonaws.com"] },
  { name: "Flipkart", tokens: ["flipkart"], domains: ["flipkart.com"] },
  { name: "IRCTC", tokens: ["irctc"], domains: ["irctc.co.in", "irctc.com"] },
  { name: "India Post", tokens: ["indiapost"], domains: [] },
  { name: "UIDAI (Aadhaar)", tokens: ["uidai", "aadhaar", "aadhar"], domains: [] },
  { name: "Income Tax Department", tokens: ["incometax"], domains: [] },
  { name: "WhatsApp", tokens: ["whatsapp"], domains: ["whatsapp.com", "whatsapp.net"] },
  { name: "Airtel", tokens: ["airtel"], domains: ["airtel.in", "airtel.com"] },
  { name: "Blue Dart", tokens: ["bluedart"], domains: ["bluedart.com"] },
  { name: "Netflix", tokens: ["netflix"], domains: ["netflix.com"] },
  { name: "Instagram", tokens: ["instagram"], domains: ["instagram.com"] },
  { name: "Facebook", tokens: ["facebook"], domains: ["facebook.com", "facebookmail.com"] },
  { name: "Google", tokens: ["google"], domains: ["google.com", "google.co.in"] },
];
/** Suffixes that only verified Indian banks or government bodies can register under. */
const restrictedSuffixes = ["bank.in", "gov.in", "nic.in"];
const twoPartSuffixes = new Set([
  ...restrictedSuffixes,
  "co.in",
  "org.in",
  "net.in",
  "ac.in",
  "edu.in",
  "firm.in",
  "gen.in",
  "ind.in",
  "co.uk",
  "org.uk",
  "com.au",
]);
const shorteners = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  "ow.ly",
  "shorturl.at",
  "t.ly",
  "tiny.cc",
  "rebrand.ly",
]);
const riskyEndings = new Set([
  "xyz",
  "top",
  "click",
  "buzz",
  "icu",
  "cyou",
  "live",
  "loan",
  "win",
  "vip",
  "rest",
  "monster",
  "sbs",
  "cfd",
  "zip",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
]);
const urlPattern =
  /\bhttps?:\/\/[^\s<>"'’”]+|\b(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+(?:com|in|net|org|info|biz|co|io|me|ly|gl|gd|cc|at|app|dev|online|site|shop|store|tech|link|support|sbi|xyz|top|click|buzz|icu|cyou|live|loan|win|vip|rest|monster|sbs|cfd|zip|tk|ml|ga|cf|gq)\b(?:[:/?#][^\s<>"'’”]*)?/giu;

export function registeredDomain(host: string): string {
  const labels = host.toLowerCase().split(".").filter(Boolean);
  if (labels.length <= 2) return labels.join(".");
  return labels.slice(twoPartSuffixes.has(labels.slice(-2).join(".")) ? -3 : -2).join(".");
}

/** Edit distance, counting a swap of two neighbouring letters as one edit. */
export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  const at = (i: number, j: number) => d[i]?.[j] ?? 0;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      let best = Math.min(
        at(i - 1, j) + 1,
        at(i, j - 1) + 1,
        at(i - 1, j - 1) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        best = Math.min(best, at(i - 2, j - 2) + 1);
      const row = d[i];
      if (row) row[j] = best;
    }
  }
  return at(a.length, b.length);
}

const undoDigits = (word: string) =>
  word
    .replaceAll("0", "o")
    .replaceAll("1", "l")
    .replaceAll("3", "e")
    .replaceAll("4", "a")
    .replaceAll("5", "s")
    .replaceAll("rn", "m");

function lookalike(host: string): { brand: Brand; exact: boolean } | null {
  const words = host.toLowerCase().split(/[.-]/).filter(Boolean);
  for (const brand of brands) {
    for (const token of brand.tokens) {
      for (const word of words) {
        if (word === token || (token.length >= 5 && word.includes(token)))
          return { brand, exact: true };
        if (token.length >= 5 && (undoDigits(word) === token || editDistance(word, token) === 1))
          return { brand, exact: false };
      }
    }
  }
  return null;
}

function inspectLink(raw: string, start: number): LinkReport | null {
  const hasScheme = /^https?:\/\//i.test(raw);
  let url: URL;
  try {
    url = new URL(hasScheme ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/\.$/, "");
  const domain = registeredDomain(host);
  const end = start + raw.length;
  const findings: Finding[] = [];
  const add = (
    id: string,
    weight: Finding["weight"],
    title: string,
    why: string,
    params: Record<string, string> = {},
  ) => findings.push({ id, category: "technical", weight, title, why, params, start, end });

  const isIp = /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.startsWith("[");
  const restricted = restrictedSuffixes.some((suffix) => host.endsWith(`.${suffix}`));
  const owner = brands.find((brand) => brand.domains.includes(domain));
  if (isIp)
    add(
      "ip-link",
      4,
      "Link goes to a raw number address",
      "Real companies use named websites. A numeric address hides who runs the site.",
    );
  if (url.username)
    add(
      "at-link",
      4,
      "Link hides its real destination",
      "Everything before the @ is decoration. This link really opens {host}.",
      { host },
    );
  if (host.split(".").some((label) => label.startsWith("xn--")))
    add(
      "unicode-link",
      4,
      "Link uses look-alike characters",
      "Letters from other alphabets can imitate a familiar name. Type the address yourself instead.",
    );
  if (!isIp && !restricted && !owner) {
    const match = lookalike(host);
    if (match)
      add(
        "lookalike",
        4,
        "Link imitates {brand}",
        match.exact
          ? "It uses the name, but {domain} is not on our list of {brand} websites. Open the official app or type the address yourself."
          : "It uses a misspelling of the name, but {domain} is not on our list of {brand} websites. Open the official app or type the address yourself.",
        { domain, brand: match.brand.name },
      );
  }
  if (shorteners.has(domain))
    add("short-link", 2, "Shortened link", "A short link hides where it leads until you open it.");
  if (riskyEndings.has(domain.split(".").at(-1) ?? ""))
    add(
      "risky-ending",
      2,
      "Unusual web ending ({ending})",
      "Cheap endings like this are often used for short-lived scam sites.",
      { ending: `.${domain.split(".").at(-1)}` },
    );
  if (/\.apk(?:$|[?#])/i.test(url.pathname + url.search))
    add(
      "apk-link",
      4,
      "Link downloads an Android app",
      "Apps from messages can read your SMS and OTPs. Install only from the Play Store.",
    );
  if (hasScheme && url.protocol === "http:")
    add(
      "no-https",
      1,
      "Link is not encrypted",
      "The address starts with http, not https. Do not enter details on it.",
    );
  return {
    raw,
    host,
    registeredDomain: domain,
    start,
    end,
    official: restricted ? domain : owner ? owner.name : null,
    findings,
  };
}

interface Rule {
  id: string;
  category: Category;
  weight: Finding["weight"];
  pattern: RegExp;
  title: string;
  why: string;
}
const rules: Rule[] = [
  {
    id: "digital-arrest",
    category: "authority",
    weight: 4,
    pattern: /\bdigital(?:ly)?\s+arrest(?:ed)?\b/i,
    title: "Claims a “digital arrest”",
    why: "No Indian police force arrests people over a call or chat. This is always a scam.",
  },
  {
    id: "pay-to-receive",
    category: "greed",
    weight: 4,
    pattern:
      /\b(?:approve|accept|enter|scan)\b[^.!?\n]{0,50}\b(?:to|and)\s+(?:receive|get|claim|credit)\b/i,
    title: "Asks you to approve something to receive money",
    why: "You never need a UPI PIN, QR scan or approval to receive money. Those only send it.",
  },
  {
    id: "remote-app",
    category: "technical",
    weight: 4,
    pattern:
      /\b(?:any\s?desk|team\s?viewer|quick\s?support|rust\s?desk|screen[- ]?shar(?:e|ing))\b/i,
    title: "Mentions a screen-sharing app",
    why: "Screen sharing lets a stranger see your OTPs and control your phone.",
  },
  {
    id: "install-app",
    category: "technical",
    weight: 2,
    pattern: /\b(?:install|download)\b[^.!?\n]{0,30}\b(?:apk|app|application)\b/i,
    title: "Asks you to install an app",
    why: "Install apps only from the official store, after searching for them yourself.",
  },
  {
    id: "fee-first",
    category: "greed",
    weight: 4,
    pattern:
      /\b(?:pay|send|deposit|transfer)\b[^.!?\n]{0,40}\b(?:registration|processing|refundable|clearance|security|customs|verification)\s+(?:fee|charge|charges|deposit|amount)\b/i,
    title: "Asks for a fee up front",
    why: "Paying first to unlock a job, prize, loan or parcel is a classic scam pattern.",
  },
  {
    id: "safe-account",
    category: "authority",
    weight: 4,
    pattern:
      /\b(?:move|transfer|send)\b[^.!?\n]{0,50}\b(?:safe|verification|rbi|government|secure)\s+account\b/i,
    title: "Asks you to move money to a “safe” account",
    why: "No bank or agency asks you to transfer money to protect or verify it.",
  },
  {
    id: "mistaken-payment",
    category: "greed",
    weight: 4,
    pattern:
      /\b(?:sent|transferred|paid|credited|deposited)\b[^\n]{0,60}\b(?:by\s+mistake|mistakenly|accidentally|wrongly)\b[^\n]{0,80}\b(?:return|refund|send\s+(?:it\s+|the\s+money\s+)?back|give\s+(?:it\s+)?back)\b|\b(?:by\s+mistake|mistakenly|accidentally|wrongly)\b[^\n]{0,30}\b(?:sent|transferred|paid|credited|deposited)\b[^\n]{0,80}\b(?:return|refund|send\s+(?:it\s+|the\s+money\s+)?back|give\s+(?:it\s+)?back)\b|\bgalti\s+se\b[^\n]{0,80}\b(?:wapas|vapas|return)\b/i,
    title: "Asks you to return a “mistaken” payment",
    why: "Check your own bank statement first. If money really arrived, let your bank reverse it.",
  },
  {
    id: "too-good",
    category: "greed",
    weight: 4,
    pattern:
      /\b(?:won|lottery)\b[^\n]{0,60}(?:₹|\b(?:rs|inr|lakhs?|crores?)\b)|\b(?:earn|paid|pay|income|₹|rs)\b[^\n]{0,60}\b(?:lik(?:e|ing)|rating|reviewing|subscribing)\b[^\n]{0,30}\b(?:videos?|youtube|channels?|hotels?|posts?|products?)\b|\b(?:lik(?:e|ing)|subscrib(?:e|ing)|rat(?:e|ing))\b[^\n]{0,40}\b(?:videos?|youtube|channels?|hotels?)\b[^\n]{0,40}\bearn\b|\b\d{3,}\s?%\s*(?:profit|returns?|gains?)\b|\binvest\b[^\n]{0,40}\b(?:get|become|receive|earn)\b[^\n]{0,40}\bin\s+\d+\s+(?:days?|hours?|weeks?)\b|\bdouble\s+your\s+(?:money|investment)\b/i,
    title: "Promises money that is too good to be true",
    why: "Strangers do not give away prizes, sure profits or pay for likes. What you pay first is what they take.",
  },
  {
    id: "family-emergency",
    category: "fear",
    weight: 4,
    pattern:
      /\bnaya\s+(?:number|phone)\b[^\n]{0,120}\bbhej\w*|\bnew\s+(?:number|phone)\b[^\n]{0,120}\b(?:send|transfer|pay|lend)\b[^\n]{0,40}(?:₹|\d{3,}|\b(?:rs|money|cash)\b)|\b(?:accident|hospital|kidnapped|police\s+custody)\b[^\n]{0,80}\b(?:send|transfer|pay)\b[^\n]{0,30}(?:₹|\d{3,}|\b(?:rs|money|cash)\b)/i,
    title: "Says a relative urgently needs money",
    why: "Scammers pretend to be family in trouble. Call the person on the number you already have.",
  },
  {
    id: "stay-on-call",
    category: "secrecy",
    weight: 2,
    pattern:
      /\b(?:stay|remain|be)\s+on\s+(?:the\s+|this\s+)?(?:video\s+|phone\s+|whatsapp\s+|skype\s+)?(?:call|line)\b|\b(?:do\s*n(?:o|’|')?t|never)\s+(?:disconnect|cut|end|hang\s+up)\b|\bcall\s+mat\s+kaat\w*/i,
    title: "Tells you to stay on the call",
    why: "Keeping you on the line stops you from checking with anyone. You can always hang up.",
  },
  {
    id: "card-details",
    category: "technical",
    weight: 2,
    pattern:
      /\b(?:update|enter|confirm|verify|share|send|provide|submit)\b[^.!?\n]{0,30}\b(?:card|payment|billing|bank(?:\s+account)?|account)\s+(?:details?|info(?:rmation)?|numbers?)\b/i,
    title: "Asks for card or bank details",
    why: "Open the company’s own app to check. Do not enter details from a message.",
  },
  {
    id: "prize",
    category: "greed",
    weight: 2,
    pattern:
      /\b(?:you(?:'|’)?(?:ve| have)?\s+(?:won|been selected)|lottery|lucky\s+(?:draw|winner)|claim\s+your\s+(?:prize|reward|refund|gift|cashback)|unclaimed\s+(?:refund|reward|prize))\b/i,
    title: "Offers unexpected money or a prize",
    why: "A surprise reward is bait to stop you from checking.",
  },
  {
    id: "easy-income",
    category: "greed",
    weight: 2,
    pattern:
      /\b(?:earn|salary|income|paying|pays?)\b[^.!?\n]{0,30}(?:₹|rs\.?|inr)\s?[\d,]+\s*(?:\/|per|a|every|-)?\s*(?:day|daily|hour)\b|\bwork\s+from\s+home\b[^.!?\n]{0,60}\b(?:earn|daily)\b|\bguaranteed\s+(?:returns?|profit|income)\b/i,
    title: "Promises easy or guaranteed income",
    why: "High pay for little work, or guaranteed returns, is how job and investment scams start.",
  },
  {
    id: "deadline",
    category: "urgency",
    weight: 2,
    pattern:
      /\b(?:immediately|urgent(?:ly)?|turant|jaldi|act\s+now|last\s+chance|final\s+(?:warning|notice|reminder)|expir(?:es?|ing)\s+(?:today|soon|tonight)|within\s+(?:\d+|a\s+few|two|three|five)\s*(?:minutes?|mins?|hours?|hrs?)|(?:stop|expire)\w*\b[^.!?\n]{0,20}\bin\s+\d+\s*(?:minutes?|mins?|hours?|hrs?)|by\s+tonight|before\s+midnight)\b/i,
    title: "Creates a rush",
    why: "A short deadline is there to stop you from checking with someone.",
  },
  {
    id: "account-threat",
    category: "fear",
    weight: 2,
    pattern:
      /\b(?:account|khata|card|sim|number|kyc|electricity|bijli|power|connection|services?|parcel)\b[^.!?\n]{0,50}\b(?:blocked|suspended|deactivated|disconnected|frozen|terminated|seized|inactive|stop\s+working|band\s+ho|kat\s+ja\w*)\b/i,
    title: "Threatens to cut something off",
    why: "Fear of losing an account or service pushes people to act before verifying.",
  },
  {
    id: "legal-threat",
    category: "fear",
    weight: 2,
    pattern:
      /\b(?:legal\s+action|case\s+(?:has\s+been\s+)?(?:registered\s+|filed\s+)?against\s+you|arrest\s+warrant|fir\s+(?:has\s+been\s+)?(?:registered|filed)|will\s+be\s+arrested|money\s+laundering|court\s+(?:notice|case)|illegal\s+(?:items|parcel)|prohibited\s+items|(?:parcel|package|courier)\b[^.!?\n]{0,40}\b(?:drugs|narcotics|mdma|contraband))\b/i,
    title: "Threatens legal trouble",
    why: "Police and courts do not settle cases over chat. Verify at a station or on an official number.",
  },
  {
    id: "agency",
    category: "authority",
    weight: 1,
    pattern:
      /\b(?:cbi|narcotics|customs\s+(?:officer|department)|enforcement\s+directorate|cyber\s*crime\s+(?:officer|department|branch)|trai|police\s+(?:officer|station|department)|inspector|income\s+tax\s+department|reserve\s+bank|rbi)\b/i,
    title: "Uses an official name",
    why: "Anyone can type an official title. Contact the agency yourself to check.",
  },
  {
    id: "secrecy",
    category: "secrecy",
    weight: 4,
    pattern:
      /\b(?:do\s*n(?:o|’|')?t|never|kisi\s+ko\s+mat)\b[^.!?\n]{0,20}\b(?:tell|inform|discuss|speak\s+to|talk\s+to|bata\w*)\b(?:[^.!?\n]{0,40}\b(?:anyone|anybody|family|friends|parents|bank|police|others?)\b)?|\bkeep\s+(?:this|it)\b[^.!?\n]{0,20}\b(?:secret|private|confidential|between\s+us)\b/i,
    title: "Tells you to keep it secret",
    why: "Secrecy cuts you off from people who would spot the scam. Tell someone you trust.",
  },
  {
    id: "kyc",
    category: "authority",
    weight: 2,
    pattern:
      /\b(?:update|complete|verify|submit|pending|expired?)\b[^.!?\n]{0,25}\b(?:kyc|pan|aadhaar|aadhar)\b|\bkyc\b[^.!?\n]{0,25}\b(?:update|pending|expired?|verify|incomplete)\b/i,
    title: "Asks you to update KYC or ID",
    why: "Do KYC only inside your bank’s app or at a branch, never through a message.",
  },
];

const secretWord =
  /\b(?:otp|one[- ]time\s+(?:password|code|pin)|upi\s*pin|atm\s*pin|m?pin|cvv|password(?!\s+(?:file|manager|policy|field|page|protected))|passcode|(?:verification|login|whatsapp)\s+code|\d[- ]?digit\s+(?:code|pin)|code\s+(?:that\s+)?(?:you|u)(?:(?:’|')ve|\s+have)?\s+(?:just\s+)?(?:received|got|get))\b/i;
const askVerb =
  /\b(?:share|send|tell|give|forward|provide|reply\s+with|enter|confirm|submit|read\s+out|bata\w*|bhej\w*)\b/i;
const refusal =
  /\b(?:do\s*n(?:o|’|')t|never|not\s+to|nobody|no\s+one|will\s+not|won(?:’|')t|mat)\b/i;

/** "Enter OTP 482913 to log in" delivers a code. Only these verbs also ask for one to be handed over. */
const handOver =
  /\b(?:share|send|tell|give|forward|provide|reply\s+with|read\s+out|bata\w*|bhej\w*)\b/i;

const sentencePattern = /[^.!?।\n]+/g;
const mentionsSecret = (text: string) =>
  secretWord.test(text) || languageRules.some(({ secret }) => secret.test(text));
const isRefusal = (sentence: string) =>
  refusal.test(sentence) || languageRules.some((rules) => rules.refusal.test(sentence));
/** Ride and delivery codes really are shared, face to face. */
const inPerson = /\b(?:driver|rider|delivery\s+(?:partner|agent|executive))\b/i;
const deliversCode = (sentence: string) =>
  otpCodes(sentence).length > 0 &&
  (inPerson.test(sentence) || !handOver.test(sentence)) &&
  !languageRules.some(({ ask }) => ask.test(sentence));
const isSecretRequest = (sentence: string) =>
  mentionsSecret(sentence) &&
  !deliversCode(sentence) &&
  (askVerb.test(sentence) || languageRules.some(({ ask }) => ask.test(sentence))) &&
  !isRefusal(sentence);

/** Finds a sentence that asks for a secret, skipping genuine "do not share your OTP" advice. */
function secretRequest(text: string): Finding | null {
  for (const sentence of text.matchAll(sentencePattern)) {
    if (isSecretRequest(sentence[0])) {
      const lead = sentence[0].length - sentence[0].trimStart().length;
      return {
        id: "secret-request",
        category: "technical",
        weight: 4,
        title: "Asks for an OTP, PIN or password",
        why: "Nobody genuine needs these from you. Sharing one can empty your account.",
        start: sentence.index + lead,
        end: sentence.index + sentence[0].trimEnd().length,
      };
    }
  }
  return null;
}

/** Positions of code numbers that sit near an OTP word, so the page can hide them. */
export function otpCodes(text: string): { start: number; end: number }[] {
  if (
    !/\b(?:otp|one[- ]time|verification\s+code|passcode|login\s+code)\b/i.test(text) &&
    !languageRules.some(({ otp }) => otp.test(text))
  )
    return [];
  return [
    ...text.matchAll(
      /(?<![\d₹.,-])(?<!(?:rs\.?|inr)\s?)(?:\d{4,8}|\d{3}[ -]\d{3})(?![\d]|[,.]\d)/gi,
    ),
  ].map((match) => ({ start: match.index, end: match.index + match[0].length }));
}

function sentenceAt(text: string, index: number): string {
  for (const sentence of text.matchAll(sentencePattern))
    if (index < sentence.index + sentence[0].length) return sentence[0];
  return "";
}

/** The sentence at a position plus the one before it, for reading a match in context. */
function contextAt(text: string, index: number): string {
  let previous = "";
  for (const sentence of text.matchAll(sentencePattern)) {
    if (index < sentence.index + sentence[0].length) return `${previous} ${sentence[0]}`;
    previous = sentence[0];
  }
  return previous;
}

export function scanMessage(message: string): ScanResult {
  const text = message.normalize("NFC");
  const links: LinkReport[] = [];
  for (const match of text.matchAll(urlPattern)) {
    // An email address is not a link.
    if (text[match.index - 1] === "@") continue;
    const report = inspectLink(match[0].replace(/[.,;:!?)\]]+$/, ""), match.index);
    if (report) links.push(report);
  }
  const findings: Finding[] = [];
  const secret = secretRequest(text);
  if (secret) findings.push(secret);
  for (const link of links) findings.push(...link.findings);
  for (const { pattern, ...rule } of rules) {
    let match = pattern.exec(text);
    for (const { patterns } of languageRules) match ??= patterns[rule.id]?.exec(text) ?? null;
    // "Never tell anyone your OTP" is genuine safety advice, not a demand for secrecy.
    if (match && rule.id === "secrecy" && mentionsSecret(contextAt(text, match.index))) continue;
    // "Never share your card details" is advice too.
    if (match && rule.id === "card-details" && isRefusal(sentenceAt(text, match.index))) continue;
    if (match) findings.push({ ...rule, start: match.index, end: match.index + match[0].length });
  }
  findings.sort((a, b) => b.weight - a.weight);
  const total = findings.reduce((sum, finding) => sum + finding.weight, 0);
  return {
    verdict: total >= 4 ? "strong" : total >= 2 ? "some" : "none",
    findings,
    links,
    hasOtp: otpCodes(text).length > 0,
  };
}

export interface Segment {
  text: string;
  category: Category | null;
}
/** Splits a message into plain and highlighted parts, hiding OTP codes. */
export function highlight(message: string, result: ScanResult): Segment[] {
  const text = message.normalize("NFC");
  let safe = text;
  for (const code of otpCodes(text))
    safe = safe.slice(0, code.start) + "•".repeat(code.end - code.start) + safe.slice(code.end);
  const marks = result.findings
    .filter(
      (item): item is Finding & { start: number; end: number } =>
        item.start !== undefined && item.end !== undefined,
    )
    .toSorted((a, b) => a.start - b.start || b.end - a.end);
  const segments: Segment[] = [];
  let position = 0;
  for (const mark of marks) {
    if (mark.start < position) continue;
    if (mark.start > position)
      segments.push({ text: safe.slice(position, mark.start), category: null });
    segments.push({ text: safe.slice(mark.start, mark.end), category: mark.category });
    position = mark.end;
  }
  if (position < safe.length) segments.push({ text: safe.slice(position), category: null });
  return segments;
}

interface Sample {
  label: "Fake KYC alert" | "Genuine-style OTP" | "Job offer";
  text: string;
}
export const sampleMessages: Record<Lang, Sample[]> = {
  en: [
    {
      label: "Fake KYC alert",
      text: "Dear customer, your SBI account will be blocked today. Update KYC immediately at http://sbi-kyc-update.example/login and share the OTP with our officer.",
    },
    {
      label: "Genuine-style OTP",
      text: "482913 is your OTP to log in to CloudCart. It is valid for 10 minutes. Do not share it with anyone.",
    },
    {
      label: "Job offer",
      text: "Congratulations! You have been selected for a work from home job paying ₹6,000 per day. Pay a refundable registration fee of ₹900 within 30 minutes to confirm. Keep this offer private.",
    },
  ],
  hi: [
    {
      label: "Fake KYC alert",
      text: "प्रिय ग्राहक, आपका SBI खाता आज बंद हो जाएगा। तुरंत http://sbi-kyc-update.example/login पर KYC अपडेट करें और हमारे अधिकारी को OTP बताएं।",
    },
    {
      label: "Genuine-style OTP",
      text: "CloudCart में लॉगिन के लिए आपका OTP 482913 है। यह 10 मिनट तक मान्य है। इसे किसी के साथ साझा न करें।",
    },
    {
      label: "Job offer",
      text: "बधाई हो! आप घर से काम करने वाली नौकरी के लिए चुने गए हैं। रोज़ ₹6,000 कमाएं। 30 मिनट के अंदर ₹900 रजिस्ट्रेशन फीस जमा करें। इस ऑफर के बारे में किसी को मत बताइए।",
    },
  ],
  bn: [
    {
      label: "Fake KYC alert",
      text: "প্রিয় গ্রাহক, আপনার SBI অ্যাকাউন্ট আজ বন্ধ হয়ে যাবে। অবিলম্বে http://sbi-kyc-update.example/login এ KYC আপডেট করুন এবং আমাদের অফিসারকে OTP বলুন।",
    },
    {
      label: "Genuine-style OTP",
      text: "CloudCart এ লগইনের জন্য আপনার OTP হল 482913। এটি 10 মিনিট পর্যন্ত বৈধ। এটি কারও সঙ্গে শেয়ার করবেন না।",
    },
    {
      label: "Job offer",
      text: "অভিনন্দন! বাড়ি থেকে কাজের চাকরির জন্য আপনি নির্বাচিত হয়েছেন। প্রতিদিন ₹6,000 আয় করুন। 30 মিনিটের মধ্যে ₹900 রেজিস্ট্রেশন ফি জমা দিন। এই অফারের কথা কাউকে বলবেন না।",
    },
  ],
  mr: [
    {
      label: "Fake KYC alert",
      text: "प्रिय ग्राहक, तुमचे SBI खाते आज बंद होईल. ताबडतोब http://sbi-kyc-update.example/login वर KYC अपडेट करा आणि आमच्या अधिकाऱ्याला OTP सांगा.",
    },
    {
      label: "Genuine-style OTP",
      text: "CloudCart मध्ये लॉगिन करण्यासाठी तुमचा OTP 482913 आहे. तो 10 मिनिटांपर्यंत वैध आहे. तो कोणाशीही शेअर करू नका.",
    },
    {
      label: "Job offer",
      text: "अभिनंदन! घरून काम करण्याच्या नोकरीसाठी तुमची निवड झाली आहे. रोज ₹6,000 कमवा. 30 मिनिटांच्या आत ₹900 रजिस्ट्रेशन फी भरा. या ऑफरबद्दल कोणालाही सांगू नका.",
    },
  ],
  te: [
    {
      label: "Fake KYC alert",
      text: "ప్రియమైన కస్టమర్, మీ SBI ఖాతా ఈరోజు బ్లాక్ అవుతుంది. వెంటనే http://sbi-kyc-update.example/login లో KYC అప్‌డేట్ చేసి, మా అధికారికి OTP చెప్పండి.",
    },
    {
      label: "Genuine-style OTP",
      text: "CloudCart లో లాగిన్ కోసం మీ OTP 482913. ఇది 10 నిమిషాల వరకు చెల్లుతుంది. దీన్ని ఎవరితోనూ పంచుకోకండి.",
    },
    {
      label: "Job offer",
      text: "అభినందనలు! ఇంటి నుంచి పనిచేసే ఉద్యోగానికి మీరు ఎంపికయ్యారు. రోజుకు ₹6,000 సంపాదించండి. 30 నిమిషాల్లో ₹900 రిజిస్ట్రేషన్ ఫీజు చెల్లించండి. ఈ ఆఫర్ గురించి ఎవరికీ చెప్పకండి.",
    },
  ],
  ta: [
    {
      label: "Fake KYC alert",
      text: "அன்புள்ள வாடிக்கையாளரே, உங்கள் SBI கணக்கு இன்று முடக்கப்படும். உடனடியாக http://sbi-kyc-update.example/login இல் KYC புதுப்பித்து, எங்கள் அதிகாரியிடம் OTP சொல்லுங்கள்.",
    },
    {
      label: "Genuine-style OTP",
      text: "CloudCart உள்நுழைவுக்கான உங்கள் OTP 482913. இது 10 நிமிடங்கள் வரை செல்லுபடியாகும். இதை யாருடனும் பகிர வேண்டாம்.",
    },
    {
      label: "Job offer",
      text: "வாழ்த்துகள்! வீட்டிலிருந்து செய்யும் வேலைக்கு நீங்கள் தேர்வு செய்யப்பட்டுள்ளீர்கள். தினமும் ₹6,000 சம்பாதியுங்கள். 30 நிமிடங்களுக்குள் ₹900 பதிவுக் கட்டணம் செலுத்துங்கள். இந்த வாய்ப்பைப் பற்றி யாரிடமும் சொல்லாதீர்கள்.",
    },
  ],
  gu: [
    {
      label: "Fake KYC alert",
      text: "પ્રિય ગ્રાહક, તમારું SBI ખાતું આજે બંધ થઈ જશે. તરત http://sbi-kyc-update.example/login પર KYC અપડેટ કરો અને અમારા અધિકારીને OTP જણાવો.",
    },
    {
      label: "Genuine-style OTP",
      text: "CloudCartમાં લોગિન માટે તમારો OTP 482913 છે. તે 10 મિનિટ સુધી માન્ય છે. તેને કોઈની સાથે શેર કરશો નહીં.",
    },
    {
      label: "Job offer",
      text: "અભિનંદન! ઘરેથી કામ કરવાની નોકરી માટે તમારી પસંદગી થઈ છે. રોજ ₹6,000 કમાઓ. 30 મિનિટની અંદર ₹900 રજિસ્ટ્રેશન ફી ભરો. આ ઓફર વિશે કોઈને કહેશો નહીં.",
    },
  ],
};
