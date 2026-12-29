import { describe, expect, it } from "vitest";
import { localizedScenarios } from "@/lib/localize";
import { hideDigits, readReply, sharesCode } from "@/lib/reply";
import { languages } from "@/locales/types";

describe.each(languages)("typed replies in %s", (lang) => {
  const replies = localizedScenarios(lang)
    .slice(0, 3)
    .flatMap((scenario) =>
      Object.values(scenario.nodes)
        .filter((node) => !node.id.endsWith("compliant"))
        .flatMap((node) => node.choices.map((choice) => [choice.text, choice.id] as const)),
    );
  it.each(replies)("reads “%s” as %s", (text, id) => {
    expect(readReply(text, lang)).toBe(id);
  });
});

describe("typed codes and numbers", () => {
  it("treats sharing a code as risky and hides it", () => {
    expect(sharesCode("Fine, my OTP is 482913")).toBe(true);
    expect(sharesCode("मेरा पिन 4821 है")).toBe(true);
    expect(hideDigits("My OTP is 482913, card 4111 1111 1111 1111")).toBe(
      "My OTP is ••••, card ••••",
    );
  });
  it("leaves prices and the helpline alone", () => {
    expect(sharesCode("I won't pay ₹5,000 to any account")).toBe(false);
    expect(hideDigits("I am calling 1930")).toBe("I am calling 1930");
  });
});
