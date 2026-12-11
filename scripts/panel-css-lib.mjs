/**
 * Pure helpers for the Panel CSS guards (ADR-169): stylesheet parsing and the scope of each guard.
 * Imported by `check-panel-architecture.mjs`; no file or git access here.
 *
 * Scope vocabulary, all paths relative to `apps/panel/src`:
 *   - design system   `components/design-system/`: the only place a look may be declared
 *   - theme tokens    `theme-*.css`: per-theme brand token values (colour literals live here)
 *   - feature CSS     every other `.css`; the layout-only rule covers it except `styles/` and the
 *                     bridges, which the legacy-bridge rule counts instead
 *   - bridge CSS      a file whose name contains "legacy" (`styles/legacy-*.css`, `ModalLegacy.css`)
 */

export const DESIGN_SYSTEM_DIR = "components/design-system/";

const basename = (relPath) => relPath.slice(relPath.lastIndexOf("/") + 1);

export const isDesignSystemPath = (relPath) => relPath.startsWith(DESIGN_SYSTEM_DIR);
export const isThemeTokenCss = (relPath) => /^theme-[^/]+\.css$/.test(relPath);
export const isBridgeCss = (relPath) => /legacy/i.test(basename(relPath));

/** Feature stylesheets for rule `feature-css-layout-only`: page and component CSS, not global layers. */
export function isFeatureCssInScope(relPath) {
  if (isDesignSystemPath(relPath)) return false;
  if (relPath.startsWith("styles/")) return false;
  if (isThemeTokenCss(relPath)) return false;
  if (isBridgeCss(relPath)) return false;
  return true;
}

/** Stylesheets that must not name a Design System class: everything that is not the design system. */
export function isDesignSystemSelectorScope(relPath) {
  return !isDesignSystemPath(relPath) && !isThemeTokenCss(relPath);
}

/** Stylesheets and sources that must not carry a literal colour: everything except the design system and theme token files. */
export function isLiteralColourScope(relPath) {
  if (isDesignSystemPath(relPath)) return false;
  if (isThemeTokenCss(relPath)) return false;
  if (/\.test\.tsx?$/.test(relPath)) return false;
  return true;
}

function blankComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "));
}

/** Every declaration of a stylesheet at any depth (media, container, keyframes included). */
export function cssDeclarations(source) {
  const css = blankComments(source);
  const declarations = [];
  let buffer = "";
  let bufferLine = 1;
  let line = 1;
  let depth = 0;
  let quote = null;
  let parens = 0;
  const flush = () => {
    const text = buffer.trim();
    buffer = "";
    const colon = text.indexOf(":");
    if (depth > 0 && colon > 0) {
      declarations.push({
        property: text.slice(0, colon).trim().toLowerCase(),
        value: text.slice(colon + 1).trim(),
        line: bufferLine,
      });
    }
  };
  for (const char of css) {
    if (char === "\n") line += 1;
    if (quote) {
      buffer += char;
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      buffer += char;
      continue;
    }
    if (char === "(") parens += 1;
    if (char === ")") parens = Math.max(0, parens - 1);
    if (parens > 0) {
      buffer += char;
      continue;
    }
    if (char === "{") {
      buffer = "";
      depth += 1;
    } else if (char === "}") {
      flush();
      depth = Math.max(0, depth - 1);
    } else if (char === ";") {
      flush();
    } else {
      if (buffer.trim() === "" && char.trim() !== "") bufferLine = line;
      buffer += char;
    }
  }
  return declarations;
}

/**
 * The selector lines of a stylesheet: one entry per source line of a rule prelude (the text before
 * `{`), at-rule preludes excluded. A selector list over three lines is three entries.
 */
export function cssSelectorLines(source) {
  const css = blankComments(source);
  const lines = [];
  let buffer = "";
  let bufferLine = 1;
  let line = 1;
  let quote = null;
  let parens = 0;
  let bracket = 0;
  for (const char of css) {
    if (char === "\n") line += 1;
    if (quote) {
      buffer += char;
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      buffer += char;
      continue;
    }
    if (char === "(") parens += 1;
    if (char === ")") parens = Math.max(0, parens - 1);
    if (char === "[") bracket += 1;
    if (char === "]") bracket = Math.max(0, bracket - 1);
    if (char === "{" && parens === 0 && bracket === 0) {
      const prelude = buffer.replace(/^\s+/, "");
      if (prelude && !prelude.startsWith("@")) {
        const leading = buffer.length - prelude.length;
        const firstLine = bufferLine + (buffer.slice(0, leading).match(/\n/g) ?? []).length;
        prelude.split("\n").forEach((text, index) => {
          if (text.trim()) lines.push({ line: firstLine + index, selector: text.trim() });
        });
      }
      buffer = "";
      continue;
    }
    if (char === "}" || (char === ";" && parens === 0)) {
      buffer = "";
      continue;
    }
    if (buffer.trim() === "" && char.trim() !== "") bufferLine = line;
    buffer += char;
  }
  return lines;
}

/** Selector lines that name a Design System class (`.tk-v1-*`). */
export function designSystemSelectorLines(source) {
  return cssSelectorLines(source).filter(({ selector }) => selector.includes(".tk-v1-"));
}

const COLOUR_FUNCTION = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/;
const COLOUR_HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/;

function hasLiteralColour(value) {
  // `url(#gradient)` is an SVG fragment reference, not a colour.
  const text = value.replace(/url\([^)]*\)/g, "url()");
  return COLOUR_FUNCTION.test(text) || COLOUR_HEX.test(text);
}

/** Declarations whose value contains a hex, `rgb()`, `hsl()` or similar literal colour. */
export function cssLiteralColours(source) {
  return cssDeclarations(source)
    .filter((declaration) => hasLiteralColour(declaration.value))
    .map(({ line, property, value }) => ({ line, text: `${property}: ${value}` }));
}

const TS_HEX_LITERAL = /(["'`])\s*(#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8}))\s*\1/g;
const TS_HEX_INSIDE = /(?<=[\s"'`(,])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6})\b/;

/**
 * Literal colours in TS/TSX: a string that is a hex colour, a 6/8-digit hex inside a longer string,
 * or a colour function. HTML entities (`&#9656;`) and `#123` ticket numbers are not colours.
 */
export function tsLiteralColours(source) {
  const hits = [];
  source.split("\n").forEach((text, index) => {
    const trimmed = text.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;
    const code = text.replace(/\/\/.*$/, (comment) => (/["'`]/.test(comment) ? comment : ""));
    TS_HEX_LITERAL.lastIndex = 0;
    if (TS_HEX_LITERAL.test(code) || TS_HEX_INSIDE.test(code) || COLOUR_FUNCTION.test(code)) {
      hits.push({ line: index + 1, text: trimmed });
    }
  });
  return hits;
}
