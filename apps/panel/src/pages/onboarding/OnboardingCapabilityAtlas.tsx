import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkActionCard,
  TkBadge,
  TkButton,
  TkCluster,
  TkGuideImage,
  TkPersonaBadge,
  TkSection,
  TkStack,
  TkTabs,
  TkText,
} from "../../components/design-system/index.js";
import {
  ONBOARDING_CAPABILITIES,
  ONBOARDING_PERSONAS,
  type OnboardingCapability,
  type OnboardingCapabilityRoute,
  type OnboardingPersonaId,
} from "../../components/onboarding/onboarding-catalog.js";
import { onboardingRouteAvailable } from "../../components/onboarding/onboarding-routes.js";
import {
  markCapabilityExplored,
  requestOnboardingWizard,
  useOnboardingState,
  type OnboardingMilestones,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";
import "./OnboardingCapabilityAtlas.css";

type AtlasFilter = "all" | OnboardingPersonaId;

/** The atlas groups in the brief's order: the base first, then creators, service, analytics. */
const GROUP_ORDER: readonly OnboardingPersonaId[] = ["jiang", "lu", "lin", "zhiwei"];

const FILTER_LABEL_KEY: Record<AtlasFilter, string> = {
  all: "onboardingHub.atlas.filterAll",
  jiang: "onboardingHub.atlas.filterJiang",
  lu: "onboardingHub.atlas.filterLu",
  lin: "onboardingHub.atlas.filterLin",
  zhiwei: "onboardingHub.atlas.filterZhiwei",
};

/**
 * The 16-capability atlas (module C): every core capability, grouped by the specialist who owns
 * it, with where it lives and a redrawn screen where one helps. Opening a capability is
 * remembered as explored; a capability already in use (its first-run milestone) says so. Routes
 * this host cannot open are left out, and a capability with none says it is not available here.
 */
export const OnboardingCapabilityAtlas = observer(function OnboardingCapabilityAtlas({
  milestones,
  hasRealShop,
  onConnectShop,
}: {
  milestones: OnboardingMilestones;
  hasRealShop: boolean;
  onConnectShop: () => void;
}) {
  const { t } = useTranslation();
  const onboarding = useOnboardingState();
  const [filter, setFilter] = useState<AtlasFilter>("all");

  const explored = new Set(onboarding.exploredCapabilities);
  const exploredCount = ONBOARDING_CAPABILITIES.filter((cap) => explored.has(cap.id)).length;
  const total = ONBOARDING_CAPABILITIES.length;

  function open(cap: OnboardingCapability, route: OnboardingCapabilityRoute) {
    markCapabilityExplored(cap.id);
    if (route.wizard) requestOnboardingWizard(route.wizard);
    openPanelRoute(route.path);
  }

  function actions(cap: OnboardingCapability) {
    if (cap.id === "shopOauth" && !hasRealShop) {
      return (
        <TkButton
          size="sm"
          variant="secondary"
          onClick={() => {
            markCapabilityExplored(cap.id);
            onConnectShop();
          }}
        >
          {t("onboardingHub.route.connect")}
        </TkButton>
      );
    }
    const routes = cap.routes.filter((route) => onboardingRouteAvailable(route.path));
    if (routes.length === 0) {
      return (
        <TkText tone="muted" size="supporting">
          {t("onboardingHub.atlas.unavailable")}
        </TkText>
      );
    }
    return (
      <TkCluster gap="sm">
        {routes.map((route, index) => (
          <TkButton
            key={route.path}
            size="sm"
            variant={index === 0 ? "secondary" : "ghost"}
            onClick={() => open(cap, route)}
          >
            {t(route.labelKey)}
          </TkButton>
        ))}
      </TkCluster>
    );
  }

  const groups = filter === "all" ? GROUP_ORDER : [filter];

  return (
    <TkSection
      title={t("onboardingHub.atlas.title")}
      description={t("onboardingHub.atlas.description")}
      headingLevel={2}
      action={
        <span data-testid="onboarding-atlas-progress">
          <TkBadge tone={exploredCount === total ? "success" : "info"}>
            {t("onboardingHub.atlas.progress", { explored: exploredCount, total })}
          </TkBadge>
        </span>
      }
    >
      <TkStack gap="md">
        <TkTabs
          label={t("onboardingHub.atlas.filterLabel")}
          value={filter}
          onChange={(value) => setFilter(value as AtlasFilter)}
          scrollable
          items={(["all", ...GROUP_ORDER] as AtlasFilter[]).map((id) => ({
            id,
            label: t(FILTER_LABEL_KEY[id]),
            count:
              id === "all"
                ? total
                : ONBOARDING_CAPABILITIES.filter((cap) => cap.persona === id).length,
          }))}
        />
        {groups.map((personaId) => {
          const persona = ONBOARDING_PERSONAS.find((item) => item.id === personaId)!;
          const caps = ONBOARDING_CAPABILITIES.filter((cap) => cap.persona === personaId);
          return (
            <section
              key={personaId}
              className="onboarding-atlas-group"
              aria-label={t(FILTER_LABEL_KEY[personaId])}
              data-testid={`onboarding-atlas-group-${personaId}`}
            >
              <TkPersonaBadge
                src={persona.portrait}
                name={t(FILTER_LABEL_KEY[personaId])}
                title={t(persona.titleKey)}
                size="sm"
              />
              <div className="onboarding-atlas-grid">
                {caps.map((cap) => {
                  const inUse = cap.milestone ? milestones[cap.milestone] : false;
                  const seen = explored.has(cap.id);
                  return (
                    <TkActionCard
                      key={cap.id}
                      headingLevel={3}
                      title={t(cap.titleKey)}
                      description={t(cap.descKey)}
                      data-testid={`onboarding-atlas-cap-${cap.id}`}
                      status={
                        inUse || seen ? (
                          <TkCluster gap="sm">
                            {inUse ? (
                              <TkBadge tone="success">{t("onboardingHub.atlas.enabledBadge")}</TkBadge>
                            ) : null}
                            {seen ? (
                              <TkBadge tone="neutral">{t("onboardingHub.atlas.exploredBadge")}</TkBadge>
                            ) : null}
                          </TkCluster>
                        ) : undefined
                      }
                      body={
                        cap.guide && cap.guideAltKey ? (
                          <TkGuideImage
                            src={cap.guide}
                            alt={t(cap.guideAltKey)}
                            enlargeLabel={t("onboardingHub.atlas.guideEnlarge")}
                            closeLabel={t("onboardingHub.atlas.guideClose")}
                          />
                        ) : undefined
                      }
                    >
                      {actions(cap)}
                    </TkActionCard>
                  );
                })}
              </div>
            </section>
          );
        })}
      </TkStack>
    </TkSection>
  );
});
