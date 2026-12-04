import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { ROUTES } from "../../routes.js";
import { LANGUAGE_OPTIONS, LANGUAGE_RESOURCES } from "../../i18n/languages.js";
import { getStepsForRoute } from "./index.js";

const SRC_ROOT = resolve(__dirname, "../..");
const TARGET_SELECTOR = /^\[data-tutorial-id="([^"]+)"\]$/;
const AFFILIATE_TUTORIAL_ROUTES = [
  "/commerce/affiliate/workbench",
  "/commerce/affiliate/attention",
  "/commerce/affiliate/manual-workbench",
  "/commerce/affiliate/team",
  "/commerce/affiliate/rules",
  "/commerce/product-knowledge",
  "/commerce/affiliate/campaigns",
  "/commerce/affiliate/analytics",
  "/commerce/affiliate/creators",
  "/commerce/affiliate/history",
  "/commerce/affiliate/intelligence",
] as const;

function walkSource(directory: string, files: string[] = []): string[] {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) walkSource(path, files);
    else if ([".ts", ".tsx"].includes(extname(entry.name))) files.push(path);
  }
  return files;
}

function hasTranslation(resource: object, key: string): boolean {
  return getTranslation(resource, key) !== undefined;
}

function getTranslation(resource: object, key: string): string | undefined {
  let value: unknown = resource;
  for (const segment of key.split(".")) {
    if (!value || typeof value !== "object" || !(segment in value)) return undefined;
    value = (value as Record<string, unknown>)[segment];
  }
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

const renderedSource = ["pages", "components"]
  .flatMap((directory) => walkSource(join(SRC_ROOT, directory)))
  .map((file) => readFileSync(file, "utf8"))
  .join("\n");
const renderedTargets = new Set(
  [...renderedSource.matchAll(/(?:data-tutorial-id=|"data-tutorial-id":\s*)"([^"]+)"/g)].map(
    ([, id]) => id,
  ),
);

describe("tutorial step registry", () => {
  it("keeps the audited Affiliate tutorials at their intended coverage", () => {
    const expectedStepCounts: Record<string, number> = {
      // The staff queues' steps, then the Agent's tabs' (the Agent steps that only introduced the page).
      "/commerce/affiliate/workbench": 13,
      "/commerce/affiliate/attention": 7,
      "/commerce/affiliate/manual-workbench": 8,
      "/commerce/affiliate/team": 5,
      "/commerce/affiliate/rules": 3,
      "/commerce/product-knowledge": 6,
      "/commerce/customer-service/after-sales": 4,
      "/commerce/customer-service/bad-reviews": 5,
      "/commerce/affiliate/campaigns": 8,
      "/commerce/affiliate/analytics": 11,
      "/commerce/affiliate/creators": 4,
      "/commerce/affiliate/history": 4,
      "/commerce/affiliate/intelligence": 4,
    };

    for (const [route, expectedCount] of Object.entries(expectedStepCounts)) {
      expect(getStepsForRoute(route), `${route} tutorial step count`).toHaveLength(expectedCount);
    }

    // A host that shows another page at these addresses (the browser) gets no Desktop walkthrough;
    // pages that are the same on every host keep theirs.
    const browser = { hostSupports: () => false };
    for (const route of ["/", "/connections/channels", "/automation/crons", "/account/settings"]) {
      expect(getStepsForRoute(route).length, `${route} on Desktop`).toBeGreaterThan(0);
      expect(getStepsForRoute(route, browser), `${route} in the browser`).toEqual([]);
    }
    expect(getStepsForRoute("/commerce/shops", browser)).toBe(getStepsForRoute("/commerce/shops"));

    expect(getStepsForRoute("/commerce/affiliate")).toBe(
      getStepsForRoute("/commerce/affiliate/creators"),
    );
  });

  it("walks the merged workbench through the staff queues first, then the Agent's tabs", () => {
    const merged = getStepsForRoute("/commerce/affiliate/workbench").map((step) => step.id);
    const manual = getStepsForRoute("/commerce/affiliate/manual-workbench").map((step) => step.id);
    const agent = getStepsForRoute("/commerce/affiliate/attention").map((step) => step.id);
    expect(merged.slice(0, manual.length)).toEqual(manual);
    // The Agent tour's own welcome and tab-bar steps would point at what the staff steps already did.
    expect(merged.slice(manual.length)).toEqual(
      agent.filter((id) => id !== "affiliate-attention-welcome" && id !== "affiliate-attention-scope"),
    );
    expect(new Set(merged).size).toBe(merged.length);
  });

  it("walks through the Customer Service rules page in three steps", () => {
    expect(getStepsForRoute("/commerce/customer-service/rules").map((step) => step.id)).toEqual([
      "rules-welcome",
      "rules-account",
      "rules-exceptions",
    ]);
  });

  it("only offers BD-accessible views and read-only knowledge instructions", () => {
    const options = { businessDeveloperOnly: true, isOwner: false };
    const analytics = getStepsForRoute("/commerce/affiliate/analytics", options);
    expect(analytics).toHaveLength(4);
    expect(
      analytics.every(
        (step) => step.id?.includes("details") || step.bodyKey.endsWith("bdWelcomeBody"),
      ),
    ).toBe(true);
    const knowledge = getStepsForRoute("/commerce/product-knowledge", options);
    expect(knowledge).toHaveLength(5);
    expect(knowledge.map((step) => step.id)).toContain("product-knowledge-export");
    expect(
      knowledge
        .filter((step) => step.id !== "product-knowledge-export")
        .every((step) => step.bodyKey.includes("readOnly")),
    ).toBe(true);
    for (const route of ["/commerce/affiliate/attention", "/commerce/affiliate/workbench"]) {
      const agent = getStepsForRoute(route, options);
      expect(agent.find((step) => step.id === "affiliate-attention-filters")?.bodyKey, route).toBe(
        "tutorial.ecommerceAffiliateAttention.bdFiltersBody",
      );
    }
    expect(getStepsForRoute("/account/members", options)).toEqual([]);
    expect(getStepsForRoute("/account/members").map((step) => step.id)).toEqual([
      "account-members",
      "account-roles",
    ]);
    expect(
      getStepsForRoute("/account/profile").some(
        (step) => step.id === "account-members" || step.id === "account-roles",
      ),
    ).toBe(false);
  });

  it("only adds workspace-tab guidance when tabs are enabled and the route is taught", () => {
    expect(getStepsForRoute("/commerce/affiliate/team", { workspaceTabsEnabled: true })[0].id).toBe(
      "workspace-page-tabs",
    );
    expect(getStepsForRoute("/commerce/affiliate/team")[0].id).not.toBe("workspace-page-tabs");
    expect(getStepsForRoute("/internal/not-a-page", { workspaceTabsEnabled: true })).toEqual([]);
  });

  it("covers every sidebar route with a tutorial", () => {
    const sidebarRoutes = ROUTES.filter(
      (route) => route.navLabelKey && !route.navHidden && !route.internal,
    );

    for (const route of sidebarRoutes) {
      expect(getStepsForRoute(route.path), `${route.path} tutorial`).not.toHaveLength(0);
    }
  });

  it("keeps all registered steps structurally usable", () => {
    const routesWithTutorials = ROUTES.filter((route) => !route.internal).map(
      (route) => route.path,
    );

    for (const route of routesWithTutorials) {
      for (const step of getStepsForRoute(route)) {
        expect(step.target, `${route} target`).toMatch(/\S/);
        expect(step.titleKey, `${route} title key`).toMatch(/^tutorial\./);
        expect(step.bodyKey, `${route} body key`).toMatch(/^tutorial\./);
      }
    }
  });

  it("uses stable, rendered targets for every audited tutorial", () => {
    const auditedRoutes = ROUTES.filter((route) => !route.internal);

    for (const route of auditedRoutes) {
      for (const options of [
        { workspaceTabsEnabled: true },
        { businessDeveloperOnly: true, isOwner: false },
      ]) {
        const stepIds = new Set<string>();
        for (const step of getStepsForRoute(route.path, options)) {
          expect(step.id, `${route.path} step id`).toMatch(/\S/);
          expect(stepIds.has(step.id!), `${route.path} duplicate step id ${step.id}`).toBe(false);
          stepIds.add(step.id!);

          const targetId = step.target.match(TARGET_SELECTOR)?.[1];
          expect(targetId, `${route.path} stable target for ${step.id}`).toBeDefined();
          expect(renderedTargets.has(targetId!), `${route.path} rendered target ${targetId}`).toBe(
            true,
          );
        }
      }
    }
  });

  it("provides English and Chinese copy for every audited step", () => {
    const english = LANGUAGE_OPTIONS.find((language) => language.code === "en");
    const chinese = LANGUAGE_OPTIONS.find((language) => language.code === "zh");
    expect(english).toBeDefined();
    expect(chinese).toBeDefined();

    const missing: string[] = [];
    for (const route of ROUTES.filter((entry) => !entry.internal)) {
      for (const step of getStepsForRoute(route.path)) {
        for (const language of [english!, chinese!]) {
          for (const key of [step.titleKey, step.bodyKey]) {
            if (!hasTranslation(LANGUAGE_RESOURCES[language.code].translation, key)) {
              missing.push(`${language.code} ${key}`);
            }
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("provides dedicated translations for every Affiliate tutorial locale", () => {
    const english = LANGUAGE_OPTIONS.find((language) => language.code === "en");
    expect(english).toBeDefined();

    const missingOrFallback: string[] = [];
    for (const route of AFFILIATE_TUTORIAL_ROUTES) {
      for (const step of [
        ...getStepsForRoute(route, { workspaceTabsEnabled: true }),
        ...getStepsForRoute(route, { businessDeveloperOnly: true, isOwner: false }),
      ]) {
        for (const language of LANGUAGE_OPTIONS.filter((entry) => entry.code !== "en")) {
          for (const key of [step.titleKey, step.bodyKey]) {
            const localized = getTranslation(LANGUAGE_RESOURCES[language.code].translation, key);
            const source = getTranslation(LANGUAGE_RESOURCES.en.translation, key);
            if (!localized || localized === source) {
              missingOrFallback.push(`${language.code} ${key}`);
            }
          }
        }
      }
    }

    expect(missingOrFallback).toEqual([]);
  });
});
