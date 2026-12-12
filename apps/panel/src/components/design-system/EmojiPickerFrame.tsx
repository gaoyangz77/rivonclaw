import type { HTMLAttributes } from "react";
import "./tk-v1.css";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * The wrapper that dresses the third-party emoji picker (`emoji-picker-react`) in the Panel's
 * colours (README 6.69): surface, text, search box, hover and focus all read the design tokens, so
 * the picker follows the light and dark themes. Put the picker inside it; the popover that holds
 * both sets the size.
 */
export function TkEmojiPickerFrame({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("tk-v1-emoji-picker", className)} {...props}>
      {children}
    </div>
  );
}
