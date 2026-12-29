import { describe, expect, it } from "vitest";
import { localizedScenario, scenarioLocales } from "@/lib/localize";
import { highlight, sampleMessages, scanMessage } from "@/lib/scanner";
import { scenarios } from "@/lib/scenarios";
import { hasTranslation, translate } from "@/lib/translate";
import { scannerText } from "@/locales/scanner";
import { ui } from "@/locales/ui";

const ids = (text: string) => scanMessage(text).findings.map((finding) => finding.id);
const script = { hi: /\p{Script=Devanagari}/u, gu: /\p{Script=Gujarati}/u };
const other = { hi: script.gu, gu: script.hi };
const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}/g))].toSorted();

describe.each(["hi", "gu"] as const)("%s text", (lang) => {
  const position = lang === "hi" ? 0 : 1;

  it.each([...Object.entries(ui), ...Object.entries(scannerText)])(
    "translates %s",
    (key, entry) => {
      expect(entry[position]).toMatch(script[lang]);
      expect(entry[position].replaceAll("।", "")).not.toMatch(other[lang]);
      expect(placeholders(entry[position])).toEqual(placeholders(key));
    },
  );

  it.each(scenarios.map((scenario) => scenario.id))("translates every line of %s", (id) => {
    const english = scenarios.find((scenario) => scenario.id === id);
    const local = localizedScenario(id, lang);
    if (!english || !local) throw new Error(`Missing ${id}`);
    expect(Object.keys(local.nodes)).toEqual(Object.keys(english.nodes));
    for (const node of Object.values(local.nodes)) {
      const source = english.nodes[node.id];
      expect(node.messages).toHaveLength(source?.messages.length ?? 0);
      const lines = [...node.messages, node.explanation, ...node.choices.map((item) => item.text)];
      for (const line of lines) {
        expect(line).toMatch(script[lang]);
        expect(line.replaceAll("।", "")).not.toMatch(other[lang]);
        expect(line).not.toMatch(/https?:|www\.|\d{6,}/);
      }
      // Choice ids and points must match, so saved scores mean the same in every language.
      expect(node.choices.map(({ id: choice, points, next }) => [choice, points, next])).toEqual(
        source?.choices.map(({ id: choice, points, next }) => [choice, points, next]),
      );
      // The debrief should have something to underline for each decision.
      const phrases = scenarioLocales[lang].phrases;
      const text = node.messages.join("\n");
      expect(
        node.tactics.some((tactic) => [...text.matchAll(phrases[tactic])].length > 0),
        text,
      ).toBe(true);
    }
    for (const line of [
      local.shortTitle,
      local.description,
      local.intro,
      local.difficulty,
      local.duration,
    ])
      expect(line).toMatch(script[lang]);
  });

  it("gives the sample messages the right verdicts", () => {
    expect(sampleMessages[lang].map((sample) => scanMessage(sample.text).verdict)).toEqual([
      "strong",
      "none",
      "strong",
    ]);
  });

  it("hides the code in a genuine OTP message", () => {
    const text = sampleMessages[lang][1]?.text ?? "";
    const shown = highlight(text, scanMessage(text))
      .map((part) => part.text)
      .join("");
    expect(shown).not.toContain("482913");
  });
});

describe("scanner findings", () => {
  it("has a translation for every finding it can produce", () => {
    const messages = [
      ...Object.values(sampleMessages)
        .flat()
        .map((sample) => sample.text),
      "http://192.0.2.1/a https://sbi.co.in@evil.example/x https://pаytm.com https://paytmm.com bit.ly/abc https://a.xyz/b.apk",
      "Digital arrest. Install the app AnyDesk. Approve to receive money. Pay the registration fee. Transfer to a safe account. You have won. Guaranteed returns. Act now. Your card is blocked. Legal action. Inspector. Keep this secret. Update KYC. Share your PIN.",
    ];
    const findings = messages.flatMap((text) => scanMessage(text).findings);
    expect(new Set(findings.map((finding) => finding.id)).size).toBe(23);
    for (const finding of findings) {
      expect(hasTranslation(finding.title), finding.title).toBe(true);
      expect(hasTranslation(finding.why), finding.why).toBe(true);
    }
  });
  it("fills in placeholders", () => {
    expect(translate("en", "Link imitates {brand}", { brand: "SBI" })).toBe("Link imitates SBI");
    expect(translate("hi", "Link imitates {brand}", { brand: "SBI" })).toBe(
      "लिंक SBI की नकल करता है",
    );
  });
});

describe("Hindi and Gujarati scams", () => {
  it.each([
    ["आप डिजिटल अरेस्ट में हैं।", "digital-arrest"],
    ["તમે ડિજિટલ અરેસ્ટમાં છો.", "digital-arrest"],
    ["रिफंड पाने के लिए अपना UPI पिन डालें।", "pay-to-receive"],
    ["રિફંડ મેળવવા માટે QR સ્કેન કરો.", "pay-to-receive"],
    ["कृपया अपना ओटीपी बताएं।", "secret-request"],
    ["कृपया अपना ओटीपी भेजें।", "secret-request"],
    ["મહેરબાની કરીને ઓટીપી મોકલો.", "secret-request"],
    ["તમારો પાસવર્ડ જણાવો.", "secret-request"],
    ["बिजली का कनेक्शन आज रात काट दिया जाएगा।", "account-threat"],
    ["તમારું વીજળી કનેક્શન આજે કપાઈ જશે.", "account-threat"],
    ["₹500 प्रोसेसिंग फीस जमा करें।", "fee-first"],
    ["₹500 પ્રોસેસિંગ ફી ભરો.", "fee-first"],
    ["पैसे वेरिफिकेशन अकाउंट में भेजिए।", "safe-account"],
    ["પૈસા સુરક્ષિત ખાતામાં મોકલો.", "safe-account"],
    ["आपके ख़िलाफ़ कानूनी कार्रवाई होगी।", "legal-threat"],
    ["તમારી ધરપકડ થશે.", "legal-threat"],
    ["परिवार में किसी को मत बताइए।", "secrecy"],
    ["આ વાત કોઈને કહેશો નહીં.", "secrecy"],
    ["यह ऐप डाउनलोड कीजिए।", "install-app"],
    ["આ એપ ડાઉનલોડ કરો.", "install-app"],
    ["30 मिनट के अंदर जवाब दें।", "deadline"],
    ["30 મિનિટની અંદર જવાબ આપો.", "deadline"],
  ])("flags %s", (text, id) => expect(ids(text)).toContain(id));

  it.each([
    "अपना OTP किसी को न बताएं।",
    "आपका ओटीपी 482913 है। इसे किसी को न बताएं।",
    "आपके नंबर पर OTP भेजा गया है।",
    "તમારો OTP કોઈને કહેશો નહીં.",
    "તમારા નંબર પર OTP મોકલવામાં આવ્યો છે.",
    "माँ, आज शाम जल्दी घर आ जाना।",
    "મમ્મી, આજે સાંજે જલદી ઘરે આવજો.",
    "आपका ऑर्डर कल पहुँच जाएगा।",
    "તમારો ઓર્ડર કાલે પહોંચી જશે.",
    "हमारे इलाके का पिन कोड 380001 है, पार्सल यहीं भेजें।",
  ])("does not flag %s", (text) => expect(ids(text)).toEqual([]));

  it("reads both ways of encoding a dotted letter", () => {
    const text = "आपको गिरफ़्तार किया जाएगा।";
    expect(ids(text.normalize("NFD"))).toEqual(ids(text));
    expect(ids(text)).toContain("legal-threat");
  });
});
