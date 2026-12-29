import { describe, expect, it } from "vitest";
import { scanMessage } from "@/lib/scanner";
import { joinLines } from "@/lib/screenshot";

describe("text read from a screenshot", () => {
  it("joins wrapped lines and keeps separate messages apart", () => {
    expect(joinLines("Your account will\nbe blocked today.\n\n  Reply now \n")).toBe(
      "Your account will be blocked today.\nReply now",
    );
  });
  it("rejoins a link that wrapped after a separator", () => {
    expect(joinLines("Visit http://sbi-kyc-\nupdate.example/login now")).toBe(
      "Visit http://sbi-kyc-update.example/login now",
    );
  });
  it("does not glue the next sentence onto a finished link", () => {
    expect(joinLines("Visit https://sbi.co.in/\nThank you")).toBe(
      "Visit https://sbi.co.in/ Thank you",
    );
  });
  it("restores the Hindi full stop", () => {
    expect(joinLines("OTP बताएं |\nधन्यवाद| A | B")).toBe("OTP बताएं । धन्यवाद। A | B");
  });
  it("lets rules match across a wrapped line", () => {
    const ids = scanMessage(joinLines("Your account will\nbe blocked")).findings.map(
      (finding) => finding.id,
    );
    expect(ids).toContain("account-threat");
  });
});
