import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Phone } from "lucide-react";
import { pageHead } from "@/lib/meta";
import { useI18n, usePageTitle } from "@/components/i18n";
export const Route = createFileRoute("/help")({
  head: () =>
    pageHead(
      "Get help now",
      "Calm steps if you may be facing a scam in India: stop contact, contact your bank, call 1930 and report at cybercrime.gov.in.",
    ),
  component: Help,
});
function Help() {
  usePageTitle("Get help now");
  const { t } = useI18n();
  return (
    <div className="help-page">
      <div className="page-heading">
        <div className="eyebrow muted">{t("IF THIS IS HAPPENING NOW")}</div>
        <h1>
          {t("Take a breath.")}
          <br />
          {t("You have options.")}
        </h1>
        <p>
          {t(
            "If someone is threatening you, demanding money, or telling you to keep a secret, you can stop the conversation. You do not have to solve this alone.",
          )}
        </p>
      </div>
      <div className="help-emphasis">
        <p>
          {t("Being targeted is not your fault.")}
          <br />
          {t("A scammer’s urgency does not have to become yours.")}
        </p>
      </div>
      <ol className="help-steps">
        <li>
          <div>
            <h2>{t("Stop the contact")}</h2>
            <p>
              {t(
                "End the call or chat. Do not send money, share an OTP or PIN, install an app, or give remote access. Do not use contact details the suspected scammer sent you. A “digital arrest” is a scam claim.",
              )}
            </p>
          </div>
        </li>
        <li>
          <div>
            <h2>{t("Protect your money")}</h2>
            <p>
              {t(
                "If you sent money or shared account information, contact your bank or payment provider immediately using your official app, the number on your card, or an independently verified contact. Ask them to secure the account and report the transaction.",
              )}
            </p>
          </div>
        </li>
        <li>
          <div>
            <h2>{t("Report it promptly")}</h2>
            <p>
              {t(
                "In India, call the national cybercrime helpline 1930 for financial cyber fraud. File a report at cybercrime.gov.in. Acting quickly can help, but recovery is not guaranteed.",
              )}
            </p>
            <div className="help-contact">
              <a href="tel:1930" className="btn">
                <Phone size={18} />
                {t("Call 1930")}
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                cybercrime.gov.in <ArrowUpRight size={18} />
                <span className="sr-only"> {t("(opens in a new tab)")}</span>
              </a>
            </div>
          </div>
        </li>
        <li>
          <div>
            <h2>{t("Keep the evidence")}</h2>
            <p>
              {t(
                "Save screenshots, transaction references, messages, and the time of contact. Do not delete the conversation before saving it. Keep evidence private and share it only through official reporting channels.",
              )}
            </p>
          </div>
        </li>
        <li>
          <div>
            <h2>{t("Tell someone you trust")}</h2>
            <p>
              {t(
                "Tell a friend or family member what happened. If you shared a password, change it using the genuine app or website and secure any other account using that password. Be cautious of anyone charging a fee to “recover” your lost money.",
              )}
            </p>
          </div>
        </li>
      </ol>
      <p className="help-note">
        {t(
          "ScamDrill is a practice tool, not an emergency or reporting service. We do not receive reports or contact the authorities for you. If you are in immediate physical danger, contact local emergency services.",
        )}
      </p>
    </div>
  );
}
