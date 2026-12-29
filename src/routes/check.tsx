import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ScanSearch } from "lucide-react";
import { TacticLabel } from "@/components/brand";
import { pageHead } from "@/lib/meta";
import { useI18n, usePageTitle } from "@/components/i18n";
import {
  highlight,
  sampleMessages,
  scanMessage,
  type Category,
  type ScanResult,
} from "@/lib/scanner";

export const Route = createFileRoute("/check")({
  head: () =>
    pageHead(
      "Check a message",
      "Paste a suspicious message to see warning signs in its links and wording. Checked on your device.",
    ),
  component: Check,
});

const verdicts = {
  strong: {
    title: "Strong warning signs",
    text: "Do not open links, reply, pay or share a code. Contact the company using its official app or a number you already trust.",
  },
  some: {
    title: "Some warning signs",
    text: "Pause before you act. Verify using the official app or a number you find yourself, not one from the message.",
  },
  none: {
    title: "No known warning signs found",
    text: "This does not mean the message is safe. New scams may not match our checks. If it asks for money, a code or urgency, verify it yourself.",
  },
} as const;

function CategoryLabel({ category }: { category: Category }) {
  const { t } = useI18n();
  if (category !== "technical") return <TacticLabel tactic={category} />;
  return (
    <span className="tactic-label ink-technical">
      <span className="tactic-dot fill-technical" />
      {t("Link or data risk")}
    </span>
  );
}

function Check() {
  usePageTitle("Check a message");
  const { t, lang } = useI18n();
  const [text, setText] = useState("");
  const [scanned, setScanned] = useState<{ text: string; result: ScanResult } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (scanned) heading.current?.focus();
  }, [scanned]);

  function run(message: string) {
    setText(message);
    setScanned(message.trim() ? { text: message, result: scanMessage(message) } : null);
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    run(text);
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div className="eyebrow muted">{t("MESSAGE CHECK")}</div>
        <h1>{t("Check a message")}</h1>
        <p>
          {t(
            "Paste a suspicious SMS, email or chat. ScamDrill looks for risky links, requests for codes and pressure tactics.",
          )}
        </p>
      </div>
      <form className="check-form" onSubmit={submit}>
        <label htmlFor="message">{t("Message to check")}</label>
        <textarea
          id="message"
          value={text}
          maxLength={5000}
          aria-describedby="message-hint"
          placeholder={t("Paste the message here")}
          onChange={(event) => {
            setText(event.target.value);
            setScanned(null);
          }}
        />
        <p className="check-hint" id="message-hint">
          {t(
            "Checked on this device. Not sent or saved. Remove real OTPs, PINs and account numbers before pasting.",
          )}
        </p>
        <div className="page-actions">
          <button className="btn" type="submit" disabled={!text.trim()}>
            <ScanSearch size={17} /> {t("Check message")}
          </button>
          {text && (
            <button className="btn btn-secondary" type="button" onClick={() => run("")}>
              {t("Clear")}
            </button>
          )}
        </div>
        <div className="samples">
          <span>{t("Try an example:")}</span>
          {sampleMessages[lang].map((sample) => (
            <button
              className="text-button"
              type="button"
              key={sample.label}
              onClick={() => run(sample.text)}
            >
              {t(sample.label)}
            </button>
          ))}
        </div>
      </form>
      {scanned && <Results text={scanned.text} result={scanned.result} heading={heading} />}
    </div>
  );
}

function Results({
  text,
  result,
  heading,
}: {
  text: string;
  result: ScanResult;
  heading: RefObject<HTMLHeadingElement | null>;
}) {
  const { t, tx } = useI18n();
  const verdict = verdicts[result.verdict];
  return (
    <section className="check-results" aria-label={t("Check results")}>
      <div className={`verdict ${result.verdict}`}>
        <div className="eyebrow muted">
          {t("Signs found: {count}", { count: result.findings.length })}
        </div>
        <h2 ref={heading} tabIndex={-1}>
          {t(verdict.title)}
        </h2>
        <p>{t(verdict.text)}</p>
      </div>
      {result.hasOtp && (
        <div className="notice">
          {t(
            "This message seems to contain a one-time code, so it is hidden below. If anyone asks you to read it out, they are trying to get into your account.",
          )}
        </div>
      )}
      <h3>{t("The message")}</h3>
      <div className="scanned">
        {highlight(text, result).map((part, index) =>
          part.category ? (
            <mark key={index} className={`ink-${part.category}`}>
              {part.text}
            </mark>
          ) : (
            <span key={index}>{part.text}</span>
          ),
        )}
      </div>
      {result.findings.length > 0 && (
        <>
          <h3>{t("Why it was flagged")}</h3>
          <ul className="finding-list">
            {result.findings.map((finding, index) => (
              <li key={`${finding.id}-${index}`}>
                <CategoryLabel category={finding.category} />
                <div>
                  <strong>{tx(finding.title, finding.params)}</strong>
                  <p>{tx(finding.why, finding.params)}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {result.links.length > 0 && (
        <>
          <h3>{t("Where the links go")}</h3>
          <ul className="finding-list">
            {result.links.map((link) => (
              <li key={link.start}>
                <span className="link-host">{link.registeredDomain.replaceAll(".", "[.]")}</span>
                <p>
                  {link.official
                    ? t(
                        "This matches an official domain we know. Check the rest of the message too.",
                      )
                    : link.findings.length > 0
                      ? t("Warning signs on this link: {count}. Do not open it.", {
                          count: link.findings.length,
                        })
                      : t("We don’t recognise this site. Look it up yourself before opening it.")}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="page-actions">
        <Link className="btn btn-secondary" to="/help">
          {t("I already paid or shared a code")} <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
