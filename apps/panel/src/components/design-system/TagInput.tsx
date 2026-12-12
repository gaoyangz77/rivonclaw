import { useRef, useState, type KeyboardEvent } from "react";
import { TkTag } from "./Tag.js";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export interface TkTagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  /** The accessible name of a tag's remove button ("Remove Summer"), worded by the caller. */
  removeLabel: (tag: string) => string;
  /** The accessible name of the text field. */
  "aria-label"?: string;
  className?: string;
}

/**
 * A field that turns typed words into tags (README 6.69): Enter or a comma adds one, leaving the
 * field adds what is typed, Backspace on an empty field removes the last tag. Duplicates are
 * ignored. For choosing among known tags use `TkTagPicker`.
 */
export function TkTagInput({
  tags,
  onChange,
  placeholder,
  removeLabel,
  "aria-label": ariaLabel,
  className,
}: TkTagInputProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function addTag(raw: string) {
    const value = raw.trim();
    if (value && !tags.includes(value)) onChange([...tags, value]);
    setInput("");
  }

  function removeTag(index: number) {
    onChange(tags.filter((_, i) => i !== index));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag(input);
    } else if (event.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  }

  return (
    <div className={cx("tk-v1-tag-input", className)} onClick={() => inputRef.current?.focus()}>
      {tags.map((tag, index) => (
        <TkTag
          key={tag}
          tone="neutral"
          onRemove={() => removeTag(index)}
          removeLabel={removeLabel(tag)}
        >
          {tag}
        </TkTag>
      ))}
      <input
        ref={inputRef}
        className="tk-v1-tag-input-field"
        aria-label={ariaLabel}
        value={input}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (input.trim()) addTag(input);
        }}
        placeholder={tags.length === 0 ? placeholder : ""}
      />
    </div>
  );
}
