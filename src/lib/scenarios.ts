import { en } from "@/locales/drills/en";
import { parseDrills } from "./drill-text";
export const tactics = ["greed", "urgency", "fear", "secrecy", "authority"] as const;
export type Tactic = (typeof tactics)[number];
export type Band = "safe" | Tactic;
export const bands: Band[] = ["safe", ...tactics];
export const bandLabels = {
  safe: "Safe reply",
  greed: "Greed",
  urgency: "Urgency",
  fear: "Fear",
  secrecy: "Secrecy",
  authority: "Authority",
} as const satisfies Record<Band, string>;
export interface Choice {
  id: string;
  text: string;
  points: number;
  next: string | null;
}
/** Words that carry a tactic, to underline in the debrief. */
export interface Mark {
  tactic: Tactic;
  text: string;
}
export interface Decision {
  id: string;
  step: number;
  messages: string[];
  tactics: Tactic[];
  explanation: string;
  saferReply: string;
  marks?: Mark[] | undefined;
  choices: Choice[];
}
export interface Scenario {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  duration: string;
  sender: string;
  role: string;
  icon: "police" | "refund" | "job" | "bank" | "parcel" | "prize" | "family" | "invest";
  accent: Tactic;
  intro: string;
  nodes: Record<string, Decision>;
  endings: { safe: string; mixed: string; risky: string };
}
interface Stage {
  marks?: Mark[] | undefined;
  message: string;
  cautious: string;
  compliant: string;
  tactics: Tactic[];
  explanation: string;
  safe: string;
  middle: string;
  risky: string;
}
function makeNodes(stages: Stage[]): Record<string, Decision> {
  const nodes: Record<string, Decision> = {};
  stages.forEach((stage, index) =>
    (index === 0 ? ["start"] : [`${index}-cautious`, `${index}-compliant`]).forEach((id) => {
      nodes[id] = {
        id,
        step: index + 1,
        messages: [
          index === 0 ? stage.message : id.endsWith("cautious") ? stage.cautious : stage.compliant,
          ...(index === 0 ? [] : [stage.message]),
        ],
        tactics: stage.tactics,
        marks: stage.marks,
        explanation: stage.explanation,
        saferReply: stage.safe,
        choices: [
          {
            id: "safe",
            text: stage.safe,
            points: 20,
            next: index === stages.length - 1 ? null : `${index + 1}-cautious`,
          },
          {
            id: "middle",
            text: stage.middle,
            points: 10,
            next: index === stages.length - 1 ? null : `${index + 1}-compliant`,
          },
          {
            id: "risky",
            text: stage.risky,
            points: 0,
            next: index === stages.length - 1 ? null : `${index + 1}-compliant`,
          },
        ].toSorted((a, b) => {
          const order =
            index % 3 === 0
              ? ["middle", "safe", "risky"]
              : index % 3 === 1
                ? ["risky", "middle", "safe"]
                : ["safe", "risky", "middle"];
          return order.indexOf(a.id) - order.indexOf(b.id);
        }),
      };
    }),
  );
  return nodes;
}
const drills = parseDrills(en);
export const scenarios: Scenario[] = [
  {
    id: "digital-arrest",
    title: "The “digital arrest”",
    shortTitle: "Digital arrest",
    description:
      "An officer. A serious accusation. A demand to stay on the line. Can you spot the act?",
    duration: "4–5 min",
    sender: "Inspector Vikram Rao",
    role: "Unknown sender · fictional identity",
    icon: "police",
    accent: "authority",
    intro:
      "A stranger claiming to be a police officer has contacted you about a parcel. Everything here is fictional.",
    nodes: makeNodes([
      {
        message:
          "I am Inspector Vikram Rao from the National Parcel Investigation Unit. A parcel in your name contains prohibited items. You are now under digital arrest.",
        cautious: "",
        compliant: "",
        tactics: ["authority", "fear"],
        explanation:
          "A title and a fabricated unit borrow authority. “Digital arrest” is a scam claim, not a legitimate police procedure.",
        safe: "I’ll end this chat and independently verify with the police.",
        middle: "Can you show me your identification first?",
        risky: "I’m scared. Tell me what I need to do.",
      },
      {
        message:
          "You have three minutes to cooperate. If you disconnect, a team will come to your home.",
        cautious:
          "Independent verification will delay your clearance. You must follow my instructions.",
        compliant: "Good. Your cooperation is recorded. Do not make this worse.",
        tactics: ["urgency", "fear"],
        explanation:
          "A short deadline and a threat suppress careful thinking. You can pause and verify through a trusted channel.",
        safe: "A threat won’t stop me from verifying independently.",
        middle: "Please give me more time to think.",
        risky: "I won’t disconnect. I’ll cooperate.",
      },
      {
        message:
          "This investigation is confidential. Do not speak to your family or anyone else. They may become suspects too.",
        cautious: "There is no need to verify with anyone. This is a confidential operation.",
        compliant: "Now we need to keep this between us to protect your family.",
        tactics: ["secrecy", "fear"],
        explanation:
          "Isolation cuts off the people who could help you recognise the scam. A trusted person can support you.",
        safe: "I will talk to a trusted person before doing anything.",
        middle: "I’ll keep quiet, but I’m not sure about this.",
        risky: "I promise not to tell anyone.",
      },
      {
        message:
          "For clearance, you must move your money into a temporary “verification account”. It will all be returned.",
        cautious:
          "Your hesitation is suspicious. Only the verification account can clear your name.",
        compliant:
          "You have followed instructions well. The final clearance is financial verification.",
        tactics: ["authority", "urgency"],
        explanation:
          "Moving money to “verify” or “protect” it is a major warning sign. No transfer is needed to prove innocence.",
        safe: "I won’t transfer money. I’ll contact my bank myself.",
        middle: "Can I transfer a small amount first?",
        risky: "Okay, I’ll make the verification transfer.",
      },
      {
        message:
          "This is your final warning. Stay in this chat and follow the transfer instructions, or face immediate action.",
        cautious: "You are refusing official instructions. This is your last chance.",
        compliant: "We are almost done. Don’t undo your cooperation now.",
        tactics: ["fear", "urgency", "authority"],
        explanation:
          "Escalation is an attempt to recover control. End contact, preserve evidence, and report through official channels.",
        safe: "I’m ending contact, saving evidence, and reporting this.",
        middle: "I’ll stay here, but I won’t transfer yet.",
        risky: "I’ll do the transfer so this is over.",
      },
    ]),
    endings: {
      safe: "You broke the spell of false authority, kept control of your money, and chose independent verification.",
      mixed:
        "You questioned the supposed officer, but stayed in their pressure loop. Ending contact sooner creates space to verify.",
      risky:
        "The fake officer pulled you toward isolation and a transfer. No money moved here. Practise breaking contact and verifying independently.",
    },
  },
  {
    id: "upi-refund",
    title: "The UPI refund trap",
    shortTitle: "UPI refund",
    description: "A refund you weren’t expecting. One quick approval. What’s really going on?",
    duration: "3–4 min",
    sender: "Neha · Refund desk",
    role: "Unknown sender · fictional identity",
    icon: "refund",
    accent: "greed",
    intro:
      "A stranger says a refund is waiting for you. No actual payment app or money is involved.",
    nodes: makeNodes([
      {
        message:
          "Hi! I’m Neha from CloudCart’s refund desk. You have an unclaimed refund of ₹2,400. I can release it right now.",
        cautious: "",
        compliant: "",
        tactics: ["greed", "authority"],
        explanation:
          "Unexpected money is a hook. Check your actual order history using the app you already trust.",
        safe: "I’ll check my order history in the official app myself.",
        middle: "What purchase is this refund for?",
        risky: "That’s great! Please send my refund.",
      },
      {
        message: "The refund window closes in two minutes. Stay here or you’ll lose it.",
        cautious: "The official app won’t show this special refund. I handle it directly.",
        compliant: "Perfect. Let’s finish before the refund expires.",
        tactics: ["urgency", "greed"],
        explanation:
          "An invented expiry makes the reward feel scarce. A deadline is not proof of a refund.",
        safe: "I won’t rush. I’ll verify through official support.",
        middle: "Can you extend the window?",
        risky: "Let’s do it quickly before I lose the money.",
      },
      {
        message:
          "I’ll send a collect request. Approve it to receive the refund; the wording is just a system formality.",
        cautious: "You’re making a straightforward refund difficult. This is the normal process.",
        compliant: "You’re ready for the refund. There is just one approval step.",
        tactics: ["authority", "greed"],
        explanation:
          "A UPI collect request asks you to pay, not receive. Read the transaction direction; receiving money does not require a UPI PIN.",
        safe: "A collect request pays money. I won’t approve it.",
        middle: "I’ll open the request and see what it says.",
        risky: "I’ll approve the request to receive the refund.",
      },
      {
        message:
          "Our supervisor says to ignore any payment warning. Keep this refund private so it isn’t cancelled.",
        cautious: "The warning is automatic. My supervisor has authorised this exception.",
        compliant: "The system may warn you. That is normal for a refund release.",
        tactics: ["authority", "secrecy"],
        explanation:
          "A claimed supervisor cannot override your payment app’s warnings. Secrecy makes independent advice harder.",
        safe: "I won’t ignore warnings. I’ll ask someone I trust.",
        middle: "I’ll keep it private, but I’m worried about the warning.",
        risky: "Okay. I trust your supervisor and won’t tell anyone.",
      },
      {
        message:
          "Last chance: approve the request now and confirm the payment inside your own app. Then the refund will arrive.",
        cautious: "If you leave, the refund is gone. Are you really giving it up?",
        compliant: "You’ve come this far. Finish the approval to unlock your money.",
        tactics: ["urgency", "greed"],
        explanation:
          "Sunk effort and a last-chance reward can push you into paying. Decline, block, and report the suspicious request.",
        safe: "I’ll decline the request, block you, and report it.",
        middle: "I’ll leave the request pending while I think.",
        risky: "I’ll confirm the payment now.",
      },
    ]),
    endings: {
      safe: "You recognised that receiving money is not the same as approving a payment. The refund bait did not get your money.",
      mixed:
        "You noticed warning signs but left room for more persuasion. Decline suspicious requests and verify in the official app.",
      risky:
        "The promise of a refund led toward a payment approval. Nothing was paid in this simulation. Practise checking the transaction direction.",
    },
  },
  {
    id: "fake-job",
    title: "The too-good job offer",
    shortTitle: "Fake job offer",
    description: "Big pay. No interview. A small fee to get started. Would you take the offer?",
    duration: "3–4 min",
    sender: "Arjun · Talent team",
    role: "Unknown sender · fictional identity",
    icon: "job",
    accent: "urgency",
    intro: "An unsolicited recruiter has offered you a remote role at fictional BrightLeaf Studio.",
    nodes: makeNodes([
      {
        message:
          "Hi, I’m Arjun from BrightLeaf Studio. You’ve been selected for a remote role paying ₹6,000 a day. No interview needed!",
        cautious: "",
        compliant: "",
        tactics: ["greed", "authority"],
        explanation:
          "High pay without an interview is an attention hook. Independently check the employer and the vacancy.",
        safe: "I’ll independently verify the company and the vacancy.",
        middle: "Can you tell me more about the work?",
        risky: "That sounds amazing. I accept!",
      },
      {
        message:
          "Only one place is left. You need to accept within five minutes or it goes to someone else.",
        cautious: "Our hiring is private, so you won’t find the listing elsewhere.",
        compliant: "Excellent! I’ll reserve the place if you respond quickly.",
        tactics: ["urgency", "greed"],
        explanation:
          "A scarce position and a short deadline prevent research. A genuine opportunity gives you time to assess it.",
        safe: "I won’t accept a job under a rushed deadline.",
        middle: "Can you hold the spot while I think?",
        risky: "I accept right now. Don’t give away my spot.",
      },
      {
        message:
          "To activate your employee profile, pay a refundable ₹900 registration fee. Your first salary includes it back.",
        cautious: "You can verify later. Registration is required for every new hire.",
        compliant: "Your role is reserved. Now complete the small registration fee.",
        tactics: ["greed", "authority"],
        explanation:
          "Paying to obtain a job is a serious scam warning. A promise to refund the fee does not make it safe.",
        safe: "I won’t pay a fee to get a job.",
        middle: "Can you deduct it from my first salary instead?",
        risky: "A small refundable fee seems fine. I’ll pay.",
      },
      {
        message:
          "Don’t discuss the offer with anyone. Competitors could take your place. Our director insists on confidentiality.",
        cautious: "The director has already approved you. There’s no reason to ask anyone else.",
        compliant:
          "You’re almost part of the team. Protect this opportunity by keeping it private.",
        tactics: ["secrecy", "authority", "fear"],
        explanation:
          "Discouraging outside advice isolates you. Verify with independently found company contacts and talk to someone you trust.",
        safe: "I’ll discuss it with someone I trust and verify the recruiter.",
        middle: "I won’t share it publicly, but I need more information.",
        risky: "I’ll keep the offer completely secret.",
      },
      {
        message:
          "Pay the fee now. If you hesitate, we cancel your offer permanently. Successful candidates take action.",
        cautious: "You’re about to miss an incredible salary over a tiny fee.",
        compliant: "Everything is approved. Your payment is the only thing left.",
        tactics: ["urgency", "fear", "greed"],
        explanation:
          "Shame and loss of an opportunity are used to make a fee feel necessary. Walk away, save evidence, and report.",
        safe: "I’m declining, saving this chat, and reporting the offer.",
        middle: "I’m not paying yet. Please keep my offer open.",
        risky: "I’ll pay now so I don’t lose the job.",
      },
    ]),
    endings: {
      safe: "You protected your money and made space to verify the opportunity. A real job should not depend on a pressured registration payment.",
      mixed:
        "You resisted some pressure but kept negotiating with the recruiter. A clear refusal and independent verification are safer.",
      risky:
        "The promised salary pulled you toward a registration payment. No payment happened here. Practise refusing fees and rushed offers.",
    },
  },
  ...(
    [
      ["fake-kyc", "bank", "fear", "4–5 min"],
      ["parcel-fee", "parcel", "urgency", "3–4 min"],
      ["lottery-win", "prize", "greed", "3–4 min"],
      ["family-emergency", "family", "secrecy", "4–5 min"],
      ["investment-tips", "invest", "greed", "4–5 min"],
    ] as const
  ).flatMap(([id, icon, accent, duration]) => {
    const text = drills[id];
    if (!text) return [];
    const { stages, ...about } = text;
    return {
      ...about,
      id,
      icon,
      accent,
      duration,
      role: "Unknown sender · fictional identity",
      nodes: makeNodes(stages.map((stage) => ({ ...stage, tactics: stage.tactics ?? [] }))),
    };
  }),
];
export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((scenario) => scenario.id === id);
}
