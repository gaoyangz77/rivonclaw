import { useEffect, useState, type ReactNode } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { BarChart3, Headset, Users } from "lucide-react";
import {
  TkActionCard,
  TkAiBubble,
  TkBadge,
  TkButton,
  TkCluster,
  TkGuideImage,
  TkPersonaBadge,
  TkSandboxStage,
  TkSandboxStep,
  TkSection,
  TkStack,
  TkTabs,
  TkText,
} from "../../components/design-system/index.js";
import {
  GOAL_SANDBOX,
  SANDBOX_GUIDE,
  onboardingPersona,
  type OnboardingPersonaId,
} from "../../components/onboarding/onboarding-catalog.js";
import { onboardingRouteAvailable } from "../../components/onboarding/onboarding-routes.js";
import {
  ONBOARDING_SANDBOX_KEYS,
  completeOnboardingMilestone,
  completeOnboardingSandbox,
  countCompletedSandboxes,
  requestOnboardingWizard,
  useOnboardingState,
  type OnboardingSandboxKey,
  type OnboardingWizardTarget,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";
import "./OnboardingTryoutSandbox.css";

type CsDecision = "partial" | "return" | "escalate";
type OpsPrompt = "checkup" | "ads" | "report";

const SANDBOX_PERSONA: Record<OnboardingSandboxKey, OnboardingPersonaId> = {
  cs: "lin",
  affiliate: "lu",
  ops: "zhiwei",
};

function go(path: string, wizard?: OnboardingWizardTarget) {
  if (wizard) requestOnboardingWizard(wizard);
  openPanelRoute(path);
}

/** One jump out of a tryout; hidden when this host cannot open the page. */
function RouteButton({
  path,
  wizard,
  variant = "secondary",
  children,
}: {
  path: string;
  wizard?: OnboardingWizardTarget;
  variant?: "primary" | "secondary";
  children: ReactNode;
}) {
  if (!onboardingRouteAvailable(path)) return null;
  return (
    <TkButton size="sm" variant={variant} onClick={() => go(path, wizard)}>
      {children}
    </TkButton>
  );
}

/**
 * The 30-second tryouts (module B): one tab per business specialist, each a practice run on
 * sample data where the owner makes one or two real decisions and sees the AI close the case.
 * Finishing a run is remembered; in the demo store without a real shop, Vera's run also completes
 * the chat step of the guide, since the real assistant has no shop to look up there.
 */
export const OnboardingTryoutSandbox = observer(function OnboardingTryoutSandbox({
  hasRealShop,
}: {
  hasRealShop: boolean;
}) {
  const { t } = useTranslation();
  const onboarding = useOnboardingState();
  const [active, setActive] = useState<OnboardingSandboxKey>(GOAL_SANDBOX[onboarding.selectedGoal]);
  const [csDecision, setCsDecision] = useState<CsDecision | null>(null);
  const [creatorA, setCreatorA] = useState(false);
  const [creatorB, setCreatorB] = useState(false);
  const [opsPrompt, setOpsPrompt] = useState<OpsPrompt | null>(null);

  // Picking a specialist above brings their tryout to the front.
  useEffect(() => {
    setActive(GOAL_SANDBOX[onboarding.selectedGoal]);
  }, [onboarding.selectedGoal]);

  const done = countCompletedSandboxes(onboarding);
  const total = ONBOARDING_SANDBOX_KEYS.length;

  function finish(key: OnboardingSandboxKey) {
    completeOnboardingSandbox(key);
    if (key === "ops" && onboarding.demoModeActive && !hasRealShop) {
      completeOnboardingMilestone("chatDiagnosisDone");
    }
  }

  function decideCs(decision: CsDecision) {
    setCsDecision(decision);
    finish("cs");
  }

  function decideCreators(a: boolean, b: boolean) {
    setCreatorA(a);
    setCreatorB(b);
    if (a && b) finish("affiliate");
  }

  function pickOps(prompt: OpsPrompt) {
    setOpsPrompt(prompt);
    finish("ops");
  }

  function header(key: OnboardingSandboxKey, onReset: (() => void) | null) {
    const persona = onboardingPersona(SANDBOX_PERSONA[key]);
    const tried = onboarding.sandboxCompleted[key];
    return (
      <>
        <TkPersonaBadge
          src={persona.portrait}
          name={t(persona.nameKey)}
          title={t(persona.titleKey)}
          status={
            <TkBadge tone={tried ? "success" : "neutral"}>
              {tried ? t("onboardingHub.sandbox.triedBadge") : t("onboardingHub.sandbox.sampleBadge")}
            </TkBadge>
          }
        />
        {onReset ? (
          <TkButton size="sm" variant="ghost" onClick={onReset}>
            {t("onboardingHub.sandbox.resetCta")}
          </TkButton>
        ) : null}
      </>
    );
  }

  function guide(key: OnboardingSandboxKey, altKey: string) {
    return (
      <TkGuideImage
        src={SANDBOX_GUIDE[key]}
        alt={t(altKey)}
        enlargeLabel={t("onboardingHub.sandbox.guideEnlarge")}
        closeLabel={t("onboardingHub.sandbox.guideClose")}
      />
    );
  }

  const csReply = csDecision
    ? {
        partial: {
          replyKey: "onboardingHub.sandboxCs.replyPartial",
          badgeKey: "onboardingHub.sandboxCs.badgePartial",
        },
        return: {
          replyKey: "onboardingHub.sandboxCs.replyReturn",
          badgeKey: "onboardingHub.sandboxCs.badgeReturn",
        },
        escalate: {
          replyKey: "onboardingHub.sandboxCs.replyEscalate",
          badgeKey: "onboardingHub.sandboxCs.badgeEscalate",
        },
      }[csDecision]
    : null;

  const csRun = (
    <TkSandboxStage
      data-testid="onboarding-sandbox-cs"
      header={header("cs", csDecision ? () => setCsDecision(null) : null)}
      aside={guide("cs", "onboardingHub.sandboxCs.guideAlt")}
    >
      <TkSandboxStep agency="input" label={t("onboardingHub.sandboxCs.inputLabel")} status={<TkBadge tone="neutral">$58</TkBadge>}>
        <TkText as="p">{t("onboardingHub.sandboxCs.buyerMessage")}</TkText>
        <TkText as="p" tone="muted" size="supporting">
          {t("onboardingHub.sandboxCs.orderFacts")}
        </TkText>
      </TkSandboxStep>
      <TkSandboxStep
        agency="ai"
        label={t("onboardingHub.sandboxCs.aiLabel")}
        status={<TkBadge tone="warning">{t("onboardingHub.sandboxCs.aiStatus")}</TkBadge>}
      >
        <TkText as="p" tone="secondary">
          {t("onboardingHub.sandboxCs.aiFinding")}
        </TkText>
      </TkSandboxStep>
      <TkSandboxStep agency="seller" label={t("onboardingHub.sandboxCs.decisionLabel")}>
        <TkCluster gap="sm">
          {(
            [
              ["partial", "onboardingHub.sandboxCs.optionPartial"],
              ["return", "onboardingHub.sandboxCs.optionReturn"],
              ["escalate", "onboardingHub.sandboxCs.optionEscalate"],
            ] as const
          ).map(([decision, labelKey]) => (
            <TkButton
              key={decision}
              size="sm"
              variant={csDecision === decision ? "primary" : "secondary"}
              aria-pressed={csDecision === decision}
              onClick={() => decideCs(decision)}
              data-testid={`onboarding-sandbox-cs-${decision}`}
            >
              {t(labelKey)}
            </TkButton>
          ))}
        </TkCluster>
      </TkSandboxStep>
      <div aria-live="polite">
        {csReply ? (
          <TkSandboxStep
            agency="outcome"
            label={t("onboardingHub.sandboxCs.outcomeLabel")}
            status={<TkBadge tone="success">{t(csReply.badgeKey)}</TkBadge>}
            data-testid="onboarding-sandbox-cs-outcome"
          >
            <TkAiBubble role="assistant">{t(csReply.replyKey)}</TkAiBubble>
            <TkCluster gap="sm">
              <TkBadge tone="accent">{t("onboardingHub.sandboxCs.aiReplyBadge")}</TkBadge>
              <TkBadge tone="info">{t("onboardingHub.sandboxCs.badgeOneClick")}</TkBadge>
            </TkCluster>
            <TkCluster gap="sm">
              <RouteButton path="/commerce/customer-service/conversations" wizard="cs" variant="primary">
                {t("onboardingHub.sandboxCs.setupCta")} →
              </RouteButton>
            </TkCluster>
          </TkSandboxStep>
        ) : null}
      </div>
    </TkSandboxStage>
  );

  const affiliateDecided = creatorA || creatorB;
  const affiliateRun = (
    <TkSandboxStage
      data-testid="onboarding-sandbox-affiliate"
      header={header("affiliate", affiliateDecided ? () => decideCreators(false, false) : null)}
      aside={guide("affiliate", "onboardingHub.sandboxAffiliate.guideAlt")}
    >
      <TkSandboxStep agency="input" label={t("onboardingHub.sandboxAffiliate.inputLabel")}>
        <div className="onboarding-sandbox-creators">
          <TkActionCard
            headingLevel={4}
            title={t("onboardingHub.sandboxAffiliate.creatorAName")}
            description={t("onboardingHub.sandboxAffiliate.creatorAMeta")}
            status={creatorA ? <TkBadge tone="accent">92%</TkBadge> : undefined}
            body={
              creatorA ? (
                <TkText as="p" tone="secondary" size="supporting">
                  {t("onboardingHub.sandboxAffiliate.aiFindingA")}
                </TkText>
              ) : undefined
            }
          >
            <TkButton
              size="sm"
              variant={creatorA ? "primary" : "secondary"}
              aria-pressed={creatorA}
              onClick={() => decideCreators(true, creatorB)}
              data-testid="onboarding-sandbox-affiliate-approve"
            >
              {t("onboardingHub.sandboxAffiliate.approveCta")}
            </TkButton>
          </TkActionCard>
          <TkActionCard
            headingLevel={4}
            title={t("onboardingHub.sandboxAffiliate.creatorBName")}
            description={t("onboardingHub.sandboxAffiliate.creatorBMeta")}
            status={creatorB ? <TkBadge tone="warning">$80</TkBadge> : undefined}
            body={
              <TkStack gap="sm">
                <TkText as="p" size="supporting">
                  {t("onboardingHub.sandboxAffiliate.creatorBMessage")}
                </TkText>
                {creatorB ? (
                  <TkText as="p" tone="secondary" size="supporting">
                    {t("onboardingHub.sandboxAffiliate.aiFindingB")}
                  </TkText>
                ) : null}
              </TkStack>
            }
          >
            <TkButton
              size="sm"
              variant={creatorB ? "primary" : "secondary"}
              aria-pressed={creatorB}
              onClick={() => decideCreators(creatorA, true)}
              data-testid="onboarding-sandbox-affiliate-pause"
            >
              {t("onboardingHub.sandboxAffiliate.pauseCta")}
            </TkButton>
          </TkActionCard>
        </div>
      </TkSandboxStep>
      <TkSandboxStep agency="ai" label={t("onboardingHub.sandboxAffiliate.aiLabel")}>
        <TkCluster gap="sm">
          <TkButton
            size="sm"
            variant={creatorA && creatorB ? "secondary" : "primary"}
            onClick={() => decideCreators(true, true)}
            data-testid="onboarding-sandbox-affiliate-run"
          >
            {t("onboardingHub.sandboxAffiliate.runAllCta")}
          </TkButton>
        </TkCluster>
      </TkSandboxStep>
      <div aria-live="polite">
        {affiliateDecided ? (
          <TkSandboxStep
            agency="outcome"
            label={t("onboardingHub.sandboxAffiliate.outcomeLabel")}
            data-testid="onboarding-sandbox-affiliate-outcome"
          >
            {creatorA ? (
              <TkCluster gap="sm" align="start" nowrap>
                <TkBadge tone="success">{t("onboardingHub.sandboxAffiliate.badgeApproved")}</TkBadge>
                <TkText tone="secondary">{t("onboardingHub.sandboxAffiliate.outcomeA")}</TkText>
              </TkCluster>
            ) : null}
            {creatorB ? (
              <TkCluster gap="sm" align="start" nowrap>
                <TkBadge tone="info">{t("onboardingHub.sandboxAffiliate.badgePaused")}</TkBadge>
                <TkText tone="secondary">{t("onboardingHub.sandboxAffiliate.outcomeB")}</TkText>
              </TkCluster>
            ) : null}
            {creatorA && creatorB ? (
              <TkCluster gap="sm">
                <RouteButton path="/commerce/affiliate/campaigns" wizard="affiliate" variant="primary">
                  {t("onboardingHub.sandboxAffiliate.campaignCta")} →
                </RouteButton>
                <RouteButton path="/commerce/affiliate/workbench">
                  {t("onboardingHub.sandboxAffiliate.workbenchCta")}
                </RouteButton>
              </TkCluster>
            ) : null}
          </TkSandboxStep>
        ) : null}
      </div>
    </TkSandboxStage>
  );

  const opsLines: Record<OpsPrompt, readonly string[]> = {
    checkup: [
      "onboardingHub.sandboxOps.checkupLine1",
      "onboardingHub.sandboxOps.checkupLine2",
      "onboardingHub.sandboxOps.checkupLine3",
    ],
    ads: [
      "onboardingHub.sandboxOps.adsLine1",
      "onboardingHub.sandboxOps.adsLine2",
      "onboardingHub.sandboxOps.adsLine3",
    ],
    report: [
      "onboardingHub.sandboxOps.reportLine1",
      "onboardingHub.sandboxOps.reportLine2",
      "onboardingHub.sandboxOps.reportLine3",
    ],
  };
  const opsRun = (
    <TkSandboxStage
      data-testid="onboarding-sandbox-ops"
      header={header("ops", opsPrompt ? () => setOpsPrompt(null) : null)}
      aside={guide("ops", "onboardingHub.sandboxOps.guideAlt")}
    >
      <TkSandboxStep agency="seller" label={t("onboardingHub.sandboxOps.inputLabel")}>
        <TkCluster gap="sm">
          {(
            [
              ["checkup", "onboardingHub.sandboxOps.promptCheckup"],
              ["ads", "onboardingHub.sandboxOps.promptAds"],
              ["report", "onboardingHub.sandboxOps.promptReport"],
            ] as const
          ).map(([prompt, labelKey]) => (
            <TkButton
              key={prompt}
              size="sm"
              variant={opsPrompt === prompt ? "primary" : "secondary"}
              aria-pressed={opsPrompt === prompt}
              onClick={() => pickOps(prompt)}
              data-testid={`onboarding-sandbox-ops-${prompt}`}
            >
              {t(labelKey)}
            </TkButton>
          ))}
        </TkCluster>
      </TkSandboxStep>
      <div aria-live="polite">
        {opsPrompt ? (
          <TkSandboxStep
            agency="ai"
            label={t("onboardingHub.sandboxOps.aiLabel")}
            status={<TkBadge tone="neutral">{t("onboardingHub.sandbox.sampleBadge")}</TkBadge>}
            data-testid="onboarding-sandbox-ops-outcome"
          >
            <TkAiBubble role="assistant">
              <TkStack gap="sm">
                {opsLines[opsPrompt].map((line) => (
                  <TkText key={line} as="p">
                    {t(line)}
                  </TkText>
                ))}
              </TkStack>
            </TkAiBubble>
            <TkText as="p" tone="muted" size="micro">
              {t("onboardingHub.sandboxOps.sampleNote")}
            </TkText>
            <TkCluster gap="sm">
              <RouteButton path="/automation/crons" variant={opsPrompt === "report" ? "primary" : "secondary"}>
                {t("onboardingHub.sandboxOps.cronsCta")}
              </RouteButton>
              <RouteButton path="/" variant={opsPrompt === "report" ? "secondary" : "primary"}>
                {t("onboardingHub.sandboxOps.chatCta")}
              </RouteButton>
            </TkCluster>
          </TkSandboxStep>
        ) : null}
      </div>
    </TkSandboxStage>
  );

  const tabs: Array<{ id: OnboardingSandboxKey; label: string; icon: ReactNode }> = [
    { id: "cs", label: t("onboardingHub.sandboxCs.tab"), icon: <Headset size={16} aria-hidden="true" /> },
    { id: "affiliate", label: t("onboardingHub.sandboxAffiliate.tab"), icon: <Users size={16} aria-hidden="true" /> },
    { id: "ops", label: t("onboardingHub.sandboxOps.tab"), icon: <BarChart3 size={16} aria-hidden="true" /> },
  ];

  return (
    <TkSection
      id="onboarding-tryout"
      title={t("onboardingHub.sandbox.title")}
      description={t("onboardingHub.sandbox.description")}
      headingLevel={2}
      action={
        <span data-testid="onboarding-sandbox-progress">
          <TkBadge tone={done === total ? "success" : "accent"}>
            {t("onboardingHub.sandbox.progress", { done, total })}
          </TkBadge>
        </span>
      }
    >
      <TkStack gap="sm">
        <TkTabs
          label={t("onboardingHub.sandbox.tabsLabel")}
          value={active}
          onChange={(value) => setActive(value as OnboardingSandboxKey)}
          idPrefix="onboarding-sandbox"
          scrollable
          items={tabs.map((tab) => ({
            id: tab.id,
            label: tab.label,
            icon: tab.icon,
            tone: onboarding.sandboxCompleted[tab.id] ? "success" : "default",
          }))}
        />
        <div role="tabpanel" aria-labelledby={`onboarding-sandbox-${active}`}>
          {active === "cs" ? csRun : active === "affiliate" ? affiliateRun : opsRun}
        </div>
      </TkStack>
    </TkSection>
  );
});
