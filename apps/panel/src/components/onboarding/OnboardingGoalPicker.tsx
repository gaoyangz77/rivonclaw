import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkBadge, TkPersonaCard, TkSegmented } from "../design-system/index.js";
import { setOnboardingGoal, useOnboardingState } from "../../lib/onboarding-state.js";
import { ONBOARDING_PERSONAS } from "./onboarding-catalog.js";
import "./OnboardingGoalPicker.css";

/**
 * "Who should start first?": the owner picks one AI specialist and the onboarding pins that
 * specialist's tryout and setup steps first (persisted as `selectedGoal`). `cards` shows the four
 * portraits with what each does; `segmented` is the compact switch for a dialog.
 */
export const OnboardingGoalPicker = observer(function OnboardingGoalPicker({
  variant = "cards",
}: {
  variant?: "cards" | "segmented";
}) {
  const { t } = useTranslation();
  const onboarding = useOnboardingState();
  const goal = onboarding.selectedGoal;
  const label = t("onboardingHub.team.goalLabel");

  if (variant === "segmented") {
    return (
      <TkSegmented
        label={label}
        size="sm"
        value={goal}
        onChange={(value) => setOnboardingGoal(value as typeof goal)}
        items={ONBOARDING_PERSONAS.map((persona) => ({
          id: persona.goal,
          label: t(persona.nameKey),
        }))}
        data-testid="onboarding-goal-segmented"
      />
    );
  }

  return (
    <div className="onboarding-goal-picker" role="group" aria-label={label}>
      {ONBOARDING_PERSONAS.map((persona) => {
        const selected = goal === persona.goal;
        const tried = persona.sandbox ? onboarding.sandboxCompleted[persona.sandbox] : false;
        return (
          <TkPersonaCard
            key={persona.id}
            src={persona.portrait}
            name={t(persona.nameKey)}
            title={t(persona.titleKey)}
            summary={t(persona.summaryKey)}
            selected={selected}
            onSelect={() => setOnboardingGoal(persona.goal)}
            data-testid={`onboarding-goal-${persona.goal}`}
            status={
              selected || tried ? (
                <>
                  {selected ? (
                    <TkBadge tone="info">
                      {persona.goal === "all"
                        ? t("onboardingHub.team.goalAllStatus")
                        : t("onboardingHub.team.pinnedBadge")}
                    </TkBadge>
                  ) : null}
                  {tried ? <TkBadge tone="success">{t("onboardingHub.team.triedBadge")}</TkBadge> : null}
                </>
              ) : undefined
            }
          />
        );
      })}
    </div>
  );
});
