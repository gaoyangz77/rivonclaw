import "./tk-v1.css";

/**
 * The support rows under a field's control (README 6.2): the error first, in the danger tone, and
 * the hint under it in its usual tone. When both are given both show, so the seller keeps the
 * format or the limit at the moment they got it wrong. Internal to the Design System: `TkField`,
 * `TkSelect`, `TkChoiceSelect` and `TkTextArea` share it so their contract cannot drift apart.
 */
export function fieldSupportIds(baseId: string, error?: string, hint?: string) {
  return {
    errorId: error ? `${baseId}-error` : undefined,
    hintId: hint ? `${baseId}-hint` : undefined,
  };
}

/** `aria-describedby` value naming every present id, or `undefined` when there is none. */
export function describedBy(...ids: Array<string | undefined>): string | undefined {
  const present = ids.filter(Boolean);
  return present.length > 0 ? present.join(" ") : undefined;
}

export function FieldSupport({
  error,
  hint,
  errorId,
  hintId,
}: {
  error?: string;
  hint?: string;
  errorId?: string;
  hintId?: string;
}) {
  if (!error && !hint) return null;
  // One wrapper, so a field's children stay label / control / support however many messages show.
  return (
    <div className="tk-v1-field-support-group">
      {error ? (
        <div id={errorId} className="tk-v1-field-support tk-v1-field-support-error">
          {error}
        </div>
      ) : null}
      {hint ? (
        <div id={hintId} className="tk-v1-field-support">
          {hint}
        </div>
      ) : null}
    </div>
  );
}
