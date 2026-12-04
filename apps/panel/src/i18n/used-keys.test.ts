import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { LANGUAGE_RESOURCES } from "./languages.js";

/**
 * Keys that code reads statically must exist in the English resources. i18next has no language
 * fallback here, so a key that no locale defines shows the call site's English `defaultValue` in
 * every language (or the bare key when there is none), and `languages.test.ts` cannot notice
 * because it only compares locales with each other.
 *
 * What is extracted (all by AST, no type information):
 *  - `t("a.b")`, `i18n.t("a.b")`, `t(["a.b", "c.d"])`, and the same with a no-substitution template
 *  - `<Trans i18nKey="a.b" />`
 *  - properties named `*Key` (`titleKey: "a.b"`) whose value is a dotted string: these are helper
 *    constants that are later handed to `t`
 * Template literals with `${}` and other computed keys cannot be checked and are reported as dynamic.
 */

const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Key-shaped strings that are not (or deliberately never are) translation keys. Keep each entry
 * commented.
 */
const NOT_TRANSLATION_KEYS = new Set<string>([
  // Gateway RPC method names in ChatGatewayController, which also imports the i18n module.
  "chat.history",
  "chat.abort",
  // Deliberately undefined: the call site's `defaultValue` is the shop's own name, used as the
  // label. Defining the key would replace the name with fixed text.
  "ecommerce.shopDrawer.title",
  "tiktokShops.modal.title",
]);

type ResourceNode = { [key: string]: ResourceNode | string };

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "node_modules" ? [] : sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) && !name.endsWith(".d.ts")
      ? [path]
      : [];
  });
}

function literalText(node: ts.Node): string | undefined {
  return ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)
    ? node.text
    : undefined;
}

/** Every string literal an expression can evaluate to, looking through `?:`, `??`, `||`, `as` and parentheses. */
function literalBranches(expr: ts.Expression): { literals: string[]; computed: ts.Expression[] } {
  const literal = literalText(expr);
  if (literal !== undefined) return { literals: [literal], computed: [] };
  const parts: ts.Expression[] = [];
  if (ts.isConditionalExpression(expr)) parts.push(expr.whenTrue, expr.whenFalse);
  else if (
    ts.isParenthesizedExpression(expr) ||
    ts.isAsExpression(expr) ||
    ts.isNonNullExpression(expr) ||
    ts.isSatisfiesExpression(expr)
  )
    parts.push(expr.expression);
  else if (
    ts.isBinaryExpression(expr) &&
    [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(
      expr.operatorToken.kind,
    )
  )
    parts.push(expr.left, expr.right);
  else if (ts.isArrayLiteralExpression(expr)) parts.push(...expr.elements);
  else return { literals: [], computed: [expr] };
  const results = parts.map(literalBranches);
  return {
    literals: results.flatMap((r) => r.literals),
    computed: results.flatMap((r) => r.computed),
  };
}

function isTranslateCallee(expr: ts.Expression): boolean {
  if (ts.isIdentifier(expr)) return expr.text === "t";
  return ts.isPropertyAccessExpression(expr) && expr.name.text === "t";
}

/**
 * Key-shaped literals that share a namespace name with the translations but are something else:
 * telemetry event names (`trackEvent("settings.x")`) and REST contract entries (`API["auth.session"]`).
 */
function isNonTranslationUse(node: ts.Node): boolean {
  let child = node;
  let parent = node.parent;
  // A property name (`"stt.enabled": value`) is a setting name, not a key being read.
  if (ts.isPropertyAssignment(parent) && parent.name === child) return true;
  while (ts.isConditionalExpression(parent) || ts.isParenthesizedExpression(parent)) {
    child = parent;
    parent = parent.parent;
  }
  if (ts.isElementAccessExpression(parent) && parent.argumentExpression === child) return true;
  return (
    ts.isCallExpression(parent) &&
    ts.isIdentifier(parent.expression) &&
    parent.expression.text === "trackEvent"
  );
}

const DOTTED_KEY = /^[A-Za-z][\w-]*(\.[\w-]+)+$/;

interface UsedKeys {
  /** key -> files that read it */
  statics: Map<string, Set<string>>;
  /** key-shaped literals found outside a translate call; a namespace prefix of a dynamic key is fine */
  literals: Map<string, Set<string>>;
  /** "file: source text" of keys that are computed at runtime */
  dynamics: string[];
}

function collectUsedKeys(namespaces: ReadonlySet<string>): UsedKeys {
  const statics = new Map<string, Set<string>>();
  const literals = new Map<string, Set<string>>();
  const dynamics: string[] = [];
  const addLiteral = (key: string, file: string) => {
    if (!literals.has(key)) literals.set(key, new Set());
    literals.get(key)!.add(file);
  };
  const addStatic = (key: string, file: string) => {
    if (!statics.has(key)) statics.set(key, new Set());
    statics.get(key)!.add(file);
  };

  for (const path of sourceFiles(SRC_DIR)) {
    const file = relative(SRC_DIR, path);
    const text = readFileSync(path, "utf8");
    const sf = ts.createSourceFile(
      path,
      text,
      ts.ScriptTarget.Latest,
      true,
      path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );

    const usesTranslations = /react-i18next|i18n/.test(text);
    const visitKeyArg = (arg: ts.Expression) => {
      const { literals, computed } = literalBranches(arg);
      literals.forEach((literal) => addStatic(literal, file));
      computed.forEach((expr) =>
        dynamics.push(`${file}: ${expr.getText(sf).replace(/\s+/g, " ")}`),
      );
    };

    const visit = (node: ts.Node) => {
      if (
        ts.isCallExpression(node) &&
        isTranslateCallee(node.expression) &&
        node.arguments.length > 0
      ) {
        visitKeyArg(node.arguments[0]);
      } else if (
        ts.isJsxAttribute(node) &&
        node.name.getText(sf) === "i18nKey" &&
        node.initializer
      ) {
        const init = ts.isJsxExpression(node.initializer)
          ? node.initializer.expression
          : node.initializer;
        if (init) visitKeyArg(init as ts.Expression);
      } else if (
        (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
        DOTTED_KEY.test(node.text) &&
        usesTranslations &&
        !isNonTranslationUse(node) &&
        !ts.isImportDeclaration(node.parent) &&
        !ts.isExportDeclaration(node.parent) &&
        !NOT_TRANSLATION_KEYS.has(node.text)
      ) {
        // Any key-shaped literal that starts with a translation namespace: keys kept in lookup
        // tables, `labelKey: "…"` fields, ternaries, and so on. A literal that names a whole
        // namespace object (a prefix that code extends at runtime) is not a missing key.
        const isKeyProperty =
          ts.isPropertyAssignment(node.parent) && /Key$/.test(node.parent.name.getText(sf));
        if (isKeyProperty || namespaces.has(node.text.split(".")[0])) addLiteral(node.text, file);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  return { statics, literals, dynamics };
}

function lookup(resource: ResourceNode, key: string): ResourceNode | string | undefined {
  let node: ResourceNode | string | undefined = resource;
  for (const part of key.split(".")) {
    if (!node || typeof node === "string") return undefined;
    node = node[part];
  }
  return node;
}

/** A key resolves when the leaf exists, or when i18next plural forms of it exist. */
function resolves(resource: ResourceNode, key: string): boolean {
  if (typeof lookup(resource, key) === "string") return true;
  return PLURAL_FORMS.some((form) => typeof lookup(resource, `${key}_${form}`) === "string");
}

const PLURAL_FORMS = ["zero", "one", "two", "few", "many", "other"];

describe("translation keys used in code", () => {
  const en = LANGUAGE_RESOURCES.en.translation as ResourceNode;
  const { statics, literals, dynamics } = collectUsedKeys(new Set(Object.keys(en)));

  const missingEntries = () => {
    const missing = new Map<string, Set<string>>();
    const add = (key: string, files: Set<string>) =>
      missing.set(key, new Set([...(missing.get(key) ?? []), ...files]));
    for (const [key, files] of statics) {
      if (!resolves(en, key) && !NOT_TRANSLATION_KEYS.has(key)) add(key, files);
    }
    for (const [key, files] of literals) {
      if (!resolves(en, key) && lookup(en, key) === undefined) add(key, files);
    }
    return [...missing];
  };

  it("finds keys to check", () => {
    expect(statics.size).toBeGreaterThan(1000);
  });

  it("defines every statically readable key in the English resources", () => {
    const missing = missingEntries()
      .map(([key, files]) => `${key}  (${[...files].join(", ")})`)
      .sort();
    expect(missing, "add these keys to every locale in an i18n/*-translations.ts overlay").toEqual(
      [],
    );
  });
});
