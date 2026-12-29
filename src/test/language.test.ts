import { describe, expect, it } from "vitest";
import { localizedScenario, scenarioLocales } from "@/lib/localize";
import { highlight, sampleMessages, scanMessage } from "@/lib/scanner";
import { scenarios } from "@/lib/scenarios";
import { hasTranslation, translate } from "@/lib/translate";
import { scannerText } from "@/locales/scanner";
import { ui } from "@/locales/ui";

const ids = (text: string) => scanMessage(text).findings.map((finding) => finding.id);
const scripts = {
  hi: /\p{Script=Devanagari}/u,
  bn: /\p{Script=Bengali}/u,
  mr: /\p{Script=Devanagari}/u,
  te: /\p{Script=Telugu}/u,
  ta: /\p{Script=Tamil}/u,
  gu: /\p{Script=Gujarati}/u,
};
const translated = ["hi", "bn", "mr", "te", "ta", "gu"] as const;
const keys = [...Object.keys(ui), ...Object.keys(scannerText)];
const placeholders = (text: string) => [...new Set(text.match(/\{\w+\}/g))].toSorted();

describe.each(translated)("%s text", (lang) => {
  const script = scripts[lang];
  /** True if a line contains letters from another Indian script. */
  const mixed = (line: string) =>
    Object.values(scripts).some(
      (item) => item.source !== script.source && item.test(line.replaceAll("।", "")),
    );

  it.each(keys)("translates %s", (key) => {
    const text = translate(lang, key);
    expect(text).toMatch(script);
    expect(mixed(text), text).toBe(false);
    expect(placeholders(text)).toEqual(placeholders(key));
  });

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
        expect(line).toMatch(script);
        expect(mixed(line), line).toBe(false);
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
        node.marks?.some((mark) => text.includes(mark.text)) ??
          node.tactics.some((tactic) => [...text.matchAll(phrases[tactic])].length > 0),
        text,
      ).toBe(true);
    }
    // Marked phrases must carry the same tactics in every language.
    for (const node of Object.values(local.nodes))
      expect(node.marks?.map((mark) => mark.tactic).toSorted()).toEqual(
        english.nodes[node.id]?.marks?.map((mark) => mark.tactic).toSorted(),
      );
    for (const line of [local.shortTitle, local.description, local.intro, local.duration])
      expect(line).toMatch(script);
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

describe("scams in Indian languages", () => {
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
    ["আপনি ডিজিটাল অ্যারেস্টে আছেন।", "digital-arrest"],
    ["तुम्ही डिजिटल अटकेत आहात. ही डिजिटल अटक आहे.", "digital-arrest"],
    ["మీరు డిజిటల్ అరెస్ట్‌లో ఉన్నారు.", "digital-arrest"],
    ["நீங்கள் டிஜிட்டல் அரெஸ்டில் இருக்கிறீர்கள்.", "digital-arrest"],
    ["রিফান্ড পেতে আপনার UPI পিন দিন।", "pay-to-receive"],
    ["पैसे मिळवण्यासाठी QR स्कॅन करा.", "pay-to-receive"],
    ["డబ్బు పొందడానికి QR స్కాన్ చేయండి.", "pay-to-receive"],
    ["பணம் பெற QR ஸ்கேன் செய்யுங்கள்.", "pay-to-receive"],
    ["দয়া করে আপনার ওটিপি বলুন।", "secret-request"],
    ["আপনার ওটিপি দিন।", "secret-request"],
    ["कृपया तुमचा ओटीपी पाठवा.", "secret-request"],
    ["దయచేసి మీ ఓటీపీ చెప్పండి.", "secret-request"],
    ["మీ పాస్‌వర్డ్ పంపండి.", "secret-request"],
    ["உங்கள் ஓடிபி எண்ணைச் சொல்லுங்கள்.", "secret-request"],
    ["உங்கள் UPI பின் அனுப்பவும்.", "secret-request"],
    ["আজ রাতে আপনার বিদ্যুৎ সংযোগ কেটে দেওয়া হবে।", "account-threat"],
    ["आज रात्री तुमची वीज कापली जाईल.", "account-threat"],
    ["ఈ రాత్రి మీ విద్యుత్ కనెక్షన్ కట్ చేస్తాం.", "account-threat"],
    ["இன்று இரவு உங்கள் மின்சார இணைப்பு துண்டிக்கப்படும்.", "account-threat"],
    ["₹500 প্রসেসিং ফি জমা দিন।", "fee-first"],
    ["₹500 प्रोसेसिंग फी भरा.", "fee-first"],
    ["₹500 ప్రాసెసింగ్ ఫీజు చెల్లించండి.", "fee-first"],
    ["₹500 பதிவுக் கட்டணம் செலுத்துங்கள்.", "fee-first"],
    ["টাকা নিরাপদ অ্যাকাউন্টে পাঠান।", "safe-account"],
    ["पैसे सुरक्षित खात्यात पाठवा.", "safe-account"],
    ["డబ్బును సురక్షిత ఖాతాకు పంపండి.", "safe-account"],
    ["பணத்தைப் பாதுகாப்பான கணக்கிற்கு அனுப்புங்கள்.", "safe-account"],
    ["আপনার বিরুদ্ধে আইনি ব্যবস্থা নেওয়া হবে।", "legal-threat"],
    ["तुमच्यावर कायदेशीर कारवाई होईल.", "legal-threat"],
    ["మీపై చట్టపరమైన చర్యలు తీసుకుంటాం.", "legal-threat"],
    ["உங்கள் மீது சட்ட நடவடிக்கை எடுக்கப்படும்.", "legal-threat"],
    ["এই কথা কাউকে বলবেন না।", "secrecy"],
    ["हे कोणालाही सांगू नका.", "secrecy"],
    ["ఈ విషయం ఎవరికీ చెప్పకండి.", "secrecy"],
    ["இதை யாரிடமும் சொல்லாதீர்கள்.", "secrecy"],
    ["এই অ্যাপ ডাউনলোড করুন।", "install-app"],
    ["हे ॲप डाउनलोड करा.", "install-app"],
    ["ఈ యాప్ డౌన్‌లోడ్ చేయండి.", "install-app"],
    ["இந்தச் செயலியை நிறுவுங்கள்.", "install-app"],
    ["30 মিনিটের মধ্যে উত্তর দিন।", "deadline"],
    ["30 मिनिटांच्या आत उत्तर द्या.", "deadline"],
    ["30 నిమిషాల్లో జవాబు ఇవ్వండి.", "deadline"],
    ["30 நிமிடங்களுக்குள் பதிலளியுங்கள்.", "deadline"],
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
    "আপনার ওটিপি 482913। এটি কাউকে বলবেন না।",
    "আপনার নম্বরে OTP পাঠানো হয়েছে।",
    "মা, আজ সন্ধ্যায় তাড়াতাড়ি বাড়ি এসো।",
    "আমাদের পিন কোড 700001, পার্সেল এখানে পাঠান।",
    "तुमचा OTP कोणालाही सांगू नका.",
    "तुमच्या नंबरवर OTP पाठवला आहे.",
    "आई, आज संध्याकाळी लवकर घरी ये.",
    "आमचा पिन कोड 411001 आहे, पार्सल इथे पाठवा.",
    "మీ OTP ఎవరికీ చెప్పకండి.",
    "మీ నంబర్‌కు OTP పంపించాం.",
    "అమ్మా, ఈరోజు సాయంత్రం త్వరగా ఇంటికి రా.",
    "మా పిన్ కోడ్ 500001, పార్సెల్ ఇక్కడికి పంపండి.",
    "உங்கள் OTPஐ யாரிடமும் சொல்லாதீர்கள்.",
    "உங்கள் எண்ணுக்கு OTP அனுப்பப்பட்டுள்ளது.",
    "அம்மா, இன்று மாலை சீக்கிரம் வீட்டுக்கு வா.",
    "சாப்பிட்ட பின் எனக்குச் செய்தி அனுப்புங்கள்.",
  ])("does not flag %s", (text) => expect(ids(text)).toEqual([]));

  it("reads both ways of encoding a dotted letter", () => {
    const text = "आपको गिरफ़्तार किया जाएगा।";
    expect(ids(text.normalize("NFD"))).toEqual(ids(text));
    expect(ids(text)).toContain("legal-threat");
  });
});

describe("newer scam rules in every language", () => {
  it.each([
    ["mistaken-payment", "मैंने गलती से आपको ₹5,000 भेज दिए, कृपया वापस भेजिए"],
    ["mistaken-payment", "મેં ભૂલથી તમને ₹5,000 મોકલી દીધા, મહેરબાની કરીને પાછા મોકલો"],
    ["mistaken-payment", "আমি ভুল করে আপনাকে ₹5,000 পাঠিয়েছি, দয়া করে ফেরত দিন"],
    ["mistaken-payment", "मी चुकून तुम्हाला ₹5,000 पाठवले, कृपया परत करा"],
    ["mistaken-payment", "నేను పొరపాటున మీకు ₹5,000 పంపాను, దయచేసి తిరిగి పంపండి"],
    ["mistaken-payment", "நான் தவறுதலாக உங்களுக்கு ₹5,000 அனுப்பிவிட்டேன், தயவுசெய்து திருப்பி அனுப்புங்கள்"],
    ["too-good", "आपने 25 लाख की लॉटरी जीती है"],
    ["too-good", "તમે 25 લાખની લોટરી જીતી છે"],
    ["too-good", "আপনি 25 লাখ টাকার লটারি জিতেছেন"],
    ["too-good", "तुम्ही 25 लाखांची लॉटरी जिंकली आहे"],
    ["too-good", "మీరు 25 లక్షల లాటరీ గెలిచారు"],
    ["too-good", "நீங்கள் 25 லட்சம் லாட்டரி வென்றுள்ளீர்கள்"],
    ["family-emergency", "आपके बेटे का एक्सीडेंट हो गया है, तुरंत पैसे भेजिए"],
    ["family-emergency", "તમારા દીકરાનો અકસ્માત થયો છે, તરત પૈસા મોકલો"],
    ["family-emergency", "আপনার ছেলের দুর্ঘটনা হয়েছে, এখনই টাকা পাঠান"],
    ["family-emergency", "तुमच्या मुलाचा अपघात झाला आहे, लगेच पैसे पाठवा"],
    ["family-emergency", "మీ అబ్బాయికి యాక్సిడెంట్ అయింది, వెంటనే డబ్బు పంపండి"],
    ["family-emergency", "உங்கள் மகனுக்கு விபத்து ஏற்பட்டுள்ளது, உடனே பணம் அனுப்புங்கள்"],
    ["stay-on-call", "वीडियो कॉल मत काटिए"],
    ["stay-on-call", "વીડિયો કોલ કાપશો નહીં"],
    ["stay-on-call", "ভিডিও কল কাটবেন না"],
    ["stay-on-call", "व्हिडिओ कॉल कट करू नका"],
    ["stay-on-call", "వీడియో కాల్ కట్ చేయకండి"],
    ["stay-on-call", "வீடியோ அழைப்பைத் துண்டிக்க வேண்டாம்"],
    ["card-details", "अपने कार्ड की जानकारी अपडेट करें"],
    ["card-details", "તમારા કાર્ડની વિગતો અપડેટ કરો"],
    ["card-details", "আপনার কার্ডের তথ্য আপডেট করুন"],
    ["card-details", "तुमच्या कार्डची माहिती अपडेट करा"],
    ["card-details", "మీ కార్డ్ వివరాలు అప్‌డేట్ చేయండి"],
    ["card-details", "உங்கள் கார்டு விவரங்களைப் புதுப்பிக்கவும்"],
  ])("finds %s in: %s", (id, text) =>
    expect(scanMessage(text).findings.map((finding) => finding.id)).toContain(id),
  );
  it.each([
    "अपने कार्ड की जानकारी किसी को न दें",
    "તમારા કાર્ડની વિગતો કોઈને આપશો નહીં",
    "আপনার কার্ডের তথ্য কাউকে দেবেন না",
    "तुमच्या कार्डची माहिती कोणालाही देऊ नका",
    "మీ కార్డ్ వివరాలు ఎవరికీ ఇవ్వకండి",
    "உங்கள் கார்டு விவரங்களை யாருக்கும் கொடுக்காதீர்கள்",
    "मेरा नया नंबर सेव कर लो",
    "મારો નવો નંબર સેવ કરી લેજો",
    "আমার নতুন নম্বর সেভ করে রাখো",
    "माझा नवीन नंबर सेव्ह कर",
    "నా కొత్త నంబర్ సేవ్ చేసుకో",
    "என் புதிய எண்ணைச் சேமித்துக்கொள்",
  ])("leaves genuine message alone: %s", (text) => expect(scanMessage(text).verdict).toBe("none"));
});
