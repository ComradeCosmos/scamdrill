import { describe, expect, it } from "vitest";
import {
  editDistance,
  highlight,
  otpCodes,
  registeredDomain,
  sampleMessages,
  scanMessage,
} from "@/lib/scanner";

const ids = (text: string) => scanMessage(text).findings.map((finding) => finding.id);

describe("links", () => {
  it.each([
    ["Log in at http://sbi-kyc-update.example/login", "lookalike"],
    ["Visit hdfcbank.secure-login.xyz", "lookalike"],
    ["Open https://paytrn.com", "lookalike"],
    ["Open https://paytmm.com", "lookalike"],
    ["Open https://amaz0n.in/offer", "lookalike"],
    ["Open https://flipkrat.com", "lookalike"],
    ["Go to http://192.0.2.10/pay", "ip-link"],
    ["Go to https://sbi.co.in@evil.example/x", "at-link"],
    ["Go to https://pаytm.com/x", "unicode-link"],
    ["Track: bit.ly/3abcd", "short-link"],
    ["Get https://files.example/bank.apk", "apk-link"],
  ])("flags %s", (text, id) => expect(ids(text)).toContain(id));

  it.each([
    "https://www.onlinesbi.sbi/",
    "https://sbi.bank.in/web/personal-banking",
    "https://netbanking.hdfcbank.com/login",
    "https://www.irctc.co.in/nget",
    "https://www.amazon.in/gp/your-orders",
    "https://cybercrime.gov.in",
    "https://uidai.gov.in/en/",
    "https://github.com/ComradeCosmos",
  ])("does not flag %s", (url) => expect(scanMessage(`See ${url}`).findings).toEqual([]));

  it("is not fooled by an official name used as a subdomain", () => {
    const [link] = scanMessage("https://sbi.co.in.verify-user.com/a").links;
    expect(link?.registeredDomain).toBe("verify-user.com");
    expect(link?.official).toBeNull();
    expect(link?.findings.map((finding) => finding.id)).toContain("lookalike");
  });
  it("ignores email addresses and trailing punctuation", () => {
    expect(scanMessage("Write to help@company.com").links).toEqual([]);
    expect(scanMessage("Go to example.com.").links[0]?.raw).toBe("example.com");
  });
  it("finds the registered domain", () => {
    expect(registeredDomain("a.b.sbi.bank.in")).toBe("sbi.bank.in");
    expect(registeredDomain("www.irctc.co.in")).toBe("irctc.co.in");
    expect(editDistance("flipkrat", "flipkart")).toBe(1);
  });
});

describe("message wording", () => {
  it.each([
    ["Please share the OTP you received", "secret-request"],
    ["Enter your UPI PIN to receive ₹500", "pay-to-receive"],
    ["You are under digital arrest", "digital-arrest"],
    ["Install AnyDesk so I can help", "remote-app"],
    ["Pay a refundable registration fee of ₹900", "fee-first"],
    ["Do not tell your family about this", "secrecy"],
    ["Your electricity connection will be disconnected tonight", "account-threat"],
    ["You have won a lucky draw", "prize"],
    ["Transfer funds to the RBI verification account", "safe-account"],
  ])("flags %s", (text, id) => expect(ids(text)).toContain(id));

  it.each([
    "482913 is your OTP to log in. Do not share it with anyone.",
    "Your OTP is 4821. Never share your OTP or PIN. Bank staff will not ask for it.",
    "Rs 500.00 debited from a/c XX1234 on 29-12-26. Not you? Call the number on your card.",
    "Never tell anyone your OTP or UPI PIN.",
    "Hey, are we still meeting for dinner at 8 tonight?",
    "Your order has shipped and will arrive on Thursday.",
    "Reminder: submit the lab report by Friday. Bring your ID card.",
  ])("does not raise a warning for %s", (text) => expect(scanMessage(text).verdict).toBe("none"));

  it("gives a strong verdict to the scam samples and none to the genuine one", () => {
    expect(sampleMessages.en.map((sample) => scanMessage(sample.text).verdict)).toEqual([
      "strong",
      "none",
      "strong",
    ]);
  });
  it("handles empty and very long input", () => {
    expect(scanMessage("").verdict).toBe("none");
    const started = performance.now();
    scanMessage("pay a.b-".repeat(625));
    scanMessage("a".repeat(5000));
    expect(performance.now() - started).toBeLessThan(1000);
  });
});

describe("OTP privacy", () => {
  it("hides codes in the highlighted copy and keeps other text", () => {
    const text = "482913 is your OTP. Order total Rs 1500.";
    const shown = highlight(text, scanMessage(text))
      .map((part) => part.text)
      .join("");
    expect(shown).toBe("•••••• is your OTP. Order total Rs 1500.");
  });
  it("finds spaced codes, and only near OTP wording", () => {
    expect(otpCodes("Your OTP is 123 456")).toHaveLength(1);
    expect(otpCodes("The room number is 4821")).toHaveLength(0);
  });
});
