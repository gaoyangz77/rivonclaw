import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkCheckbox,
  TkField,
  TkFormStack,
  TkGuidedFocus as GuidedFocus,
  TkPrivate,
  TkProductCard,
  TkRecipientPreview,
  TkStepIntro,
  TkTabs,
  TkText,
  TkTextArea,
  usePrivacyMode,
} from "../../../../components/design-system/index.js";
import {
  CAMPAIGN_INVITATION_TEXT_MAX_CODE_POINTS,
  campaignAiButtonLabelKey,
  campaignInvitationTextLength,
} from "../../affiliate-campaign-invitation-text.js";
import {
  CAMPAIGN_MESSAGE_PRODUCT_NAME_MAX_LENGTH,
  CAMPAIGN_MESSAGE_TEMPLATE_MAX_LENGTH,
  affiliateCampaignAiTemplateMissingCreatorPlaceholder,
  renderAffiliateCampaignTemplatePreview,
} from "../../affiliate-campaign-form.js";
import { maskedIfSensitive } from "../../affiliate-campaign-view.js";
import type {
  AffiliateCampaignWizard,
  MessageTab,
} from "../../hooks/useAffiliateCampaignWizard.js";

/**
 * Step 3: the two things a creator first receives. The invitation intro always goes out with the
 * TikTok collaboration invitation; the direct message before it is optional. One writing request
 * and one AI run serve both.
 */
export const WizardMessageStep = observer(function WizardMessageStep({
  wizard,
}: {
  wizard: AffiliateCampaignWizard;
}) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const { form, refs, isGuidedActive, skipDirectMessage, shop, products } = wizard;
  const key = (suffix: string) => `ecommerce.affiliateCampaign.${suffix}`;
  const facts = shop.shopFacts;
  const invitationText = form.collaborationInvitationText.trim();
  const messageHasProblem = Boolean(wizard.templateError) || wizard.messageProductNameTooLong;
  const productPreview = products.productPreview;

  return (
    <TkFormStack data-testid="affiliate-wizard-step-3">
      <TkStepIntro title={t(key("stepMessageTitle"))}>{t(key("stepMessageDescription"))}</TkStepIntro>

      {/* Shared by both texts below: one writing request, one AI run. */}
      <div className="tk-v1-form-action-row">
        <TkField
          width="lg"
          label={t(key("templateGuidance"))}
          value={form.templateGuidance}
          hint={t(key("templateGuidanceHint"))}
          onChange={(event) => wizard.updateForm("templateGuidance", event.target.value)}
          placeholder={t(key("templateGuidancePlaceholder"))}
        />
        <GuidedFocus
          active={isGuidedActive && !wizard.step3Ready}
          label={t("onboardingAssistant.coachStep3GenerateAi")}
          placement="bottom"
          className="affiliate-wizard-guided-below"
          align="end"
          inline
        >
          <TkButton
            type="button"
            variant="secondary"
            onClick={() => void wizard.generateMessage()}
            disabled={wizard.generatingTemplate}
          >
            {wizard.generatingTemplate
              ? t(key("generating"))
              : t(campaignAiButtonLabelKey(form))}
          </TkButton>
        </GuidedFocus>
      </div>

      <TkTabs
        label={t("ecommerce.affiliateCampaign.wizardUi.tabsLabel")}
        value={wizard.messageTab}
        onChange={(tab) => wizard.setMessageTab(tab as MessageTab)}
        items={[
          {
            id: "invitation",
            label: t(key("collaborationInvitationText")),
            tone: wizard.invitationTextIssue ? "warning" : "default",
          },
          {
            id: "message",
            label: t(key("dmBlockTitle")),
            tone: messageHasProblem ? "warning" : "default",
          },
        ]}
      />

      {/* 1. What every invited creator sees first, on the TikTok invitation itself (ADR-108). */}
      <div
        className="affiliate-wizard-editor-pair"
        role="tabpanel"
        hidden={wizard.messageTab !== "invitation"}
      >
        <TkTextArea
          ref={refs.invitationTextRef}
          label={t(key("collaborationInvitationText"))}
          rows={7}
          value={form.collaborationInvitationText}
          error={
            wizard.invitationTextIssue
              ? t(`ecommerce.affiliateCampaign.errors.${wizard.invitationTextIssue}`)
              : undefined
          }
          hint={`${campaignInvitationTextLength(form.collaborationInvitationText)}/${CAMPAIGN_INVITATION_TEXT_MAX_CODE_POINTS} · ${t(key("collaborationInvitationTextHint"))}`}
          onChange={(event) =>
            wizard.updateForm("collaborationInvitationText", event.target.value)
          }
          placeholder={t(key("collaborationInvitationTextPlaceholder"))}
        />
        <GuidedFocus
          active={isGuidedActive && wizard.step3Ready}
          label={t("onboardingAssistant.coachStep3InvitationPreview")}
          placement="bottom"
          className="affiliate-wizard-guided-below"
          autoScroll
        >
          <TkRecipientPreview
            label={t(key("invitationPreviewLabel"))}
            data-testid="affiliate-invitation-preview"
          >
            <TkPrivate as="strong">{facts?.shopName || t(key("previewShop"))}</TkPrivate>
            {"\n"}
            {invitationText || t(key("invitationPreviewEmpty"))}
          </TkRecipientPreview>
        </GuidedFocus>
      </div>

      {/* 2. The optional per-creator direct message. The switch lives here because it governs this
          text only. */}
      <div
        className="affiliate-wizard-editor-pair"
        role="tabpanel"
        hidden={wizard.messageTab !== "message"}
      >
        <TkFormStack>
          <TkCheckbox
            label={t(key("noDirectMessage"))}
            description={t(key("noDirectMessageHint"))}
            checked={skipDirectMessage}
            onChange={(checked) =>
              wizard.updateForm(
                "firstTouchMode",
                checked
                  ? GQL.AffiliateCampaignFirstTouchMode.CollaborationOnly
                  : GQL.AffiliateCampaignFirstTouchMode.DirectMessage,
              )
            }
          />
          {!skipDirectMessage && (
            <>
              <TkText as="p" size="supporting" tone="muted">
                {t(key("supportedVariables"))}: {"{{creator_name}} · {{product_name}} · {{shop_name}}"}
              </TkText>
              <TkField
                ref={refs.messageProductNameRef}
                label={t(key("messageProductName"))}
                width="lg"
                value={form.messageProductName}
                maxLength={CAMPAIGN_MESSAGE_PRODUCT_NAME_MAX_LENGTH}
                error={
                  wizard.messageProductNameTooLong
                    ? t(key("messageProductNameTooLong"))
                    : undefined
                }
                hint={t(key("messageProductNameHint"))}
                onChange={(event) => wizard.updateForm("messageProductName", event.target.value)}
                placeholder={t(key("messageProductNamePlaceholder"))}
              />
              <TkTextArea
                label={t(key("messageTemplate"))}
                rows={6}
                maxLength={CAMPAIGN_MESSAGE_TEMPLATE_MAX_LENGTH}
                value={form.templateText}
                error={wizard.templateError}
                hint={`${form.templateText.length}/${CAMPAIGN_MESSAGE_TEMPLATE_MAX_LENGTH} · ${
                  form.templateSource === GQL.AffiliateCampaignMessageTemplateSource.AiGenerated
                    ? t(key("aiDraftReviewRequired"))
                    : t(key("userAuthored"))
                }`}
                onChange={(event) => {
                  const nextText = event.target.value;
                  wizard.setForm((current) => ({
                    ...current,
                    templateText: nextText,
                    templateSource:
                      current.templateSource ===
                        GQL.AffiliateCampaignMessageTemplateSource.AiGenerated &&
                      affiliateCampaignAiTemplateMissingCreatorPlaceholder(nextText)
                        ? GQL.AffiliateCampaignMessageTemplateSource.AiGenerated
                        : GQL.AffiliateCampaignMessageTemplateSource.UserAuthored,
                  }));
                }}
                placeholder={t(key("messagePlaceholder"))}
              />
            </>
          )}
        </TkFormStack>
        {!skipDirectMessage && (
          <GuidedFocus
            active={isGuidedActive && wizard.step3Ready}
            label={t("onboardingAssistant.coachStep3Preview")}
            placement="bottom"
            className="affiliate-wizard-guided-below"
          >
            <TkRecipientPreview
              label={t(key("preview"))}
              data-testid="affiliate-dm-preview"
              attachment={
                productPreview ? (
                  <TkProductCard
                    size="sm"
                    cover={privacyMode ? null : productPreview.coverImage}
                    title={form.messageProductName || productPreview.title}
                    meta={[
                      `$${productPreview.minimumPriceUsdAmount.toFixed(2)} · ${t(key("productCardAttached"))}`,
                    ]}
                  />
                ) : undefined
              }
            >
              {/* The two nouns are substituted rather than marked: the surrounding template is the
                  seller's own copy and must stay readable, and the preview mirrors the message the
                  creator receives, which carries the platform shop name, never the alias. */}
              {renderAffiliateCampaignTemplatePreview(
                form.templateText,
                maskedIfSensitive(
                  wizard.previewProductName || t(key("previewProduct")),
                  wizard.previewProductName !== "",
                  privacyMode,
                ),
                maskedIfSensitive(
                  facts?.shopName || t(key("previewShop")),
                  Boolean(facts?.shopName),
                  privacyMode,
                ),
              ) || t(key("previewEmpty"))}
            </TkRecipientPreview>
          </GuidedFocus>
        )}
      </div>

      {isGuidedActive && (
        <TkAlert
          tone="info"
          data-testid="affiliate-guided-step3-pacing-tip"
          title={t("onboardingAffiliate.step3PacingTitle")}
        >
          {t("onboardingAffiliate.step3PacingBody")}
        </TkAlert>
      )}
    </TkFormStack>
  );
});
