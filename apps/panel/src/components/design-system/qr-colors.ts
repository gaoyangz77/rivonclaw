/**
 * Colours handed to the `qrcode` library. The library needs RGBA hex strings, so they are literals
 * here, in the Design System; they mirror `--tk-v1-qr-dark` / `--tk-v1-qr-light` in
 * `styles/tokens.css` (qr-colors.test.ts keeps the two in step). A QR code stays black on white in
 * every theme so scanners can read it.
 */
export const TK_QR_COLORS = {
  dark: "#000000FF",
  light: "#FFFFFFFF",
} as const;
