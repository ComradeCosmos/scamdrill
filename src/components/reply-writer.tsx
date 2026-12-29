import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/components/i18n";
import { hideDigits, maxReplyLength, type Outcome } from "@/lib/reply";
import { aiStatus, judgeReply, watchAi } from "@/lib/reply-ai";

/** Lets people answer in their own words. The reading decides points like a ready-made reply. */
export function ReplyWriter({ onReply }: { onReply: (outcome: Outcome, text: string) => void }) {
  const { t, lang } = useI18n();
  const ai = useSyncExternalStore(watchAi, aiStatus);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [unclear, setUnclear] = useState(false);
  const id = useId();
  const loading = ai.state === "loading";
  async function send(event?: FormEvent) {
    event?.preventDefault();
    const reply = text.trim();
    if (!reply || busy || loading) return;
    setBusy(true);
    const outcome = await judgeReply(reply, lang);
    setBusy(false);
    if (outcome) onReply(outcome, hideDigits(reply));
    else setUnclear(true);
  }
  return (
    <form className="reply-writer" onSubmit={send}>
      <label className="sr-only" htmlFor={id}>
        {t("Your reply")}
      </label>
      <textarea
        id={id}
        value={text}
        maxLength={maxReplyLength}
        autoComplete="off"
        placeholder={t("Your reply")}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          setText(event.target.value);
          setUnclear(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
          event.preventDefault();
          void send();
        }}
      />
      <div role="status">
        {loading && (
          <>
            <p>{t("Getting the AI ready: {percent}%", { percent: ai.percent })}</p>
            <div className="ai-track">
              <span style={{ width: `${ai.percent}%` }} />
            </div>
          </>
        )}
        {ai.state === "failed" && (
          <p>{t("The AI didn’t load, so simple rules will read your reply.")}</p>
        )}
        {unclear && (
          <p className="reply-problem">
            {t("I’m not sure what you mean. Reword it or pick a ready-made reply.")}
          </p>
        )}
      </div>
      <button className="btn" disabled={!text.trim() || busy || loading}>
        {busy ? t("Reading your reply…") : t("Send reply")} <ArrowRight size={16} />
      </button>
      <p id={`${id}-hint`}>
        {t("Type what you would really say. Never enter real codes or bank details.")}{" "}
        {t("Typed replies are read on your device and never sent anywhere.")}
      </p>
    </form>
  );
}
