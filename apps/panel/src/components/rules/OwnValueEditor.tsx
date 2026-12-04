import { TkAlert } from "../design-system/index.js";
import type { SettingGroupDescriptor } from "./rules-types.js";

interface OwnValueEditorProps<TValue> {
  descriptor: SettingGroupDescriptor<TValue>;
  value: TValue;
  onChange: (value: TValue) => void;
  disabled: boolean;
  /** One shop's own value, or the same own value of several shops. */
  scope: "shop" | "shops";
  /** Why the draft cannot be saved, or null. */
  problem: string | null;
}

/**
 * The editor of a shop's own value, with the reason a draft cannot be saved. The one place both
 * the single-shop dialog and the bulk dialog render it, so a shop's value is edited the same way
 * wherever it is edited.
 */
export function OwnValueEditor<TValue>({
  descriptor,
  value,
  onChange,
  disabled,
  scope,
  problem,
}: OwnValueEditorProps<TValue>) {
  const { Editor, Note } = descriptor;
  return (
    <>
      {Note && <Note />}
      <Editor value={value} onChange={onChange} disabled={disabled} scope={scope} />
      {problem && (
        <TkAlert tone="warning" role="alert">
          {problem}
        </TkAlert>
      )}
    </>
  );
}
