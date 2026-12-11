import type { SVGAttributes } from "react";
import "./tk-v1.css";

export interface TkGoogleMarkProps extends Omit<SVGAttributes<SVGSVGElement>, "children"> {
  /** Width and height in px. Defaults to 18, the size Google's button guidance uses. */
  size?: number;
}

/**
 * The one Google "G" mark, for "Continue with Google". Decorative: the button's own text names the
 * action. The four fills are theme-independent brand tokens (`--tk-v1-brand-google-*`) painted by
 * `styles/brand.css`, never literals here.
 */
export function TkGoogleMark({ size = 18, className, ...rest }: TkGoogleMarkProps) {
  return (
    <svg
      viewBox="0 0 18 18"
      width={size}
      height={size}
      aria-hidden="true"
      className={["tk-v1-google-mark", className].filter(Boolean).join(" ")}
      {...rest}
    >
      <path
        className="tk-v1-google-mark-blue"
        d="M17.64 9.205c0-.638-.057-1.252-.164-1.841H9v3.482h4.844a4.14 4.14 0 0 1-1.797 2.715v2.258h2.909c1.702-1.567 2.684-3.875 2.684-6.614Z"
      />
      <path
        className="tk-v1-google-mark-green"
        d="M9 18c2.43 0 4.467-.806 5.956-2.181l-2.91-2.258c-.805.54-1.835.86-3.046.86-2.344 0-4.328-1.585-5.037-3.714H.955v2.332A9 9 0 0 0 9 18Z"
      />
      <path
        className="tk-v1-google-mark-yellow"
        d="M3.963 10.707A5.41 5.41 0 0 1 3.682 9c0-.592.102-1.168.281-1.707V4.961H.955A9 9 0 0 0 0 9c0 1.452.347 2.827.955 4.039l3.008-2.332Z"
      />
      <path
        className="tk-v1-google-mark-red"
        d="M9 3.58c1.322 0 2.508.454 3.441 1.346l2.582-2.582C13.463.892 11.426 0 9 0A9 9 0 0 0 .955 4.961l3.008 2.332C4.672 5.164 6.656 3.58 9 3.58Z"
      />
    </svg>
  );
}
