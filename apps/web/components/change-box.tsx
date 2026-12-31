import type { PolicyState } from "@/lib/policy-state";

interface Props {
  examples: PolicyState["examples"];
  language: string;
  message: string;
  reading: boolean;
  disabled: boolean;
  onMessage: (message: string) => void;
  onRead: () => void;
  onByHand: () => void;
}

export function ChangeBox({ examples, language, message, reading, disabled, onMessage, onRead, onByHand }: Props) {
  return (
    <form
      className="card"
      onSubmit={(event) => {
        event.preventDefault();
        onRead();
      }}
    >
      <label htmlFor="change" className="font-heading text-3xl font-bold text-deep">
        What changed?
      </label>
      <p id="change-help" className="mt-1 text-sm">
        Write it your way, in Dutch, German, French or English.
      </p>
      <textarea
        id="change"
        aria-describedby="change-help"
        className="input mt-3 min-h-28 resize-y"
        maxLength={500}
        value={message}
        onChange={(event) => onMessage(event.target.value)}
      />

      <p className="mt-4 text-sm font-semibold text-deep">Or try an example</p>
      <ul className="mt-2 space-y-2">
        {examples.map((example) => (
          <li key={example.text}>
            <button
              type="button"
              className="w-full cursor-pointer rounded-button border border-line px-4 py-2.5 text-left hover:border-purple"
              onClick={() => onMessage(example.text)}
            >
              <span lang={language} className="block">
                {example.text}
              </span>
              <span className="block text-sm text-purple">{example.english}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" className="button-primary" disabled={disabled || message.trim().length < 3}>
          {reading && (
            <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-ink border-t-transparent" />
          )}
          {reading ? "Reading your change..." : "Read my change"}
        </button>
        <button type="button" className="link" disabled={disabled} onClick={onByHand}>
          Fill it in myself
        </button>
      </div>
    </form>
  );
}
