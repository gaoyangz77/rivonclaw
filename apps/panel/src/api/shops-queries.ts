import { gql } from "@apollo/client/core";

export const SHOP_FIELDS_FRAGMENT = gql`
  fragment ShopFields on Shop {
    id
    platform
    platformAppId
    platformShopId
    collectionKey
    shopName
    shopCode
    alias
    authStatus
    promotionPriceAccess
    region
    timezone
    timezoneSource
    accessTokenExpiresAt
    refreshTokenExpiresAt
    supplementaryAuthorizations {
      features
      status
      authorizedAt
      expiresAt
    }
    settingSources {
      group
      mode
      addition
      appliedRevision
      failedAt
      failureCode
      failureMessage
    }
    services {
      customerService {
        enabled
        pickupReminderEnabled
        deliveryFailureReminderEnabled
        closeOutReviewRequestEnabled
        aiAfterSaleDecisionsEnabled
        afterSaleDecisionModes {
          cancellation
          returnOrReplacement
          refundOnly
        }
        messageAutoTranslation
        unpaidOrderReachoutEnabled
        unpaidOrderReachoutStages {
          id
          enabled
          delayMinutes
          messageTemplate
        }
        unpaidOrderReachoutExperiment {
          enabled
          holdoutPercent
          experimentId
          startedAt
        }
        businessPrompt
        afterSaleRules
        csDeviceId
        executor
        escalationChannelId
        escalationRecipientId
        platformSystemPrompt
        reviewOptimization {
          enabled
          badReviewReachout {
            enabled
            mode
            stars
            recentDays
            maxAttempts
          }
        }
      }
      wms {
        enabled
      }
      affiliateService {
        enabled
        disabledScopes
        contentFollowUpDirectSend
        deviceId
        executor
        businessPrompt
        sampleReviewInstructions
        campaignDailyCreatorOutreachLimit
        campaignDailyCreatorOutreachLimitRevision
        campaignDailyCreatorOutreachLimitUpdatedAt
        decisionThresholds {
          minExpectedSalesUnits
        }
        samplePerformanceFollowUp {
          enabled
          lowOrderThreshold
          stages {
            id
            delayDays
          }
          revision
          updatedAt
        }
      }
    }
  }
`;

export const SHOPS_QUERY = gql`
  ${SHOP_FIELDS_FRAGMENT}
  query Shops {
    shops {
      ...ShopFields
    }
  }
`;

export const SHOP_QUERY = gql`
  ${SHOP_FIELDS_FRAGMENT}
  query Shop($id: ID!) {
    shop(id: $id) {
      ...ShopFields
    }
  }
`;

export const SHOP_AUTH_STATUS_QUERY = gql`
  query ShopAuthStatus($id: ID!) {
    shopAuthStatus(id: $id) {
      hasToken
      accessTokenExpiresAt
      refreshTokenExpiresAt
    }
  }
`;

export const PLATFORM_APPS_QUERY = gql`
  query PlatformApps {
    platformApps {
      id
      platform
      market
      sellerType
      status
      label
      apiBaseUrl
      authLinkUrl
    }
  }
`;

export const UPDATE_SHOP_MUTATION = gql`
  ${SHOP_FIELDS_FRAGMENT}
  mutation UpdateShop($id: ID!, $input: UpdateShopInput!) {
    updateShop(id: $id, input: $input) {
      ...ShopFields
    }
  }
`;

export const ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION = gql`
  ${SHOP_FIELDS_FRAGMENT}
  mutation AssignShopServiceToBackend($shopId: ID!, $service: BackendAssignableService!) {
    assignShopServiceToBackend(shopId: $shopId, service: $service) {
      ...ShopFields
    }
  }
`;

export const VIEWER_SERVICE_EXECUTORS_QUERY = gql`
  query ViewerServiceExecutors {
    viewerServiceExecutors {
      customerService
      affiliate
    }
  }
`;

export const ECOMMERCE_UPDATE_SHOP_MUTATION = gql`
  mutation EcommerceUpdateShop($shopId: String!, $alias: String) {
    ecommerceUpdateShop: ecommercePatchShopSettings(
      shopId: $shopId
      alias: $alias
      updateMask: ["alias"]
    ) {
      shopId
      message
    }
  }
`;

export const DELETE_SHOP_MUTATION = gql`
  mutation DeleteShop($id: ID!) {
    deleteShop(id: $id)
  }
`;

export const START_SHOP_AUTHORIZATION_MUTATION = gql`
  mutation StartShopAuthorization($market: PlatformMarket!, $sellerType: PlatformSellerType) {
    ecommerceStartShopAuthorization(market: $market, sellerType: $sellerType) {
      authorizationUrl
      expiresAt
    }
  }
`;

export const REAUTHORIZE_TIKTOK_SHOP_MUTATION = gql`
  mutation ReauthorizeTikTokShop($shopId: ID!) {
    reauthorizeTikTokShop(shopId: $shopId) {
      authorizationUrl
      expiresAt
    }
  }
`;

export const START_SHOP_SUPPLEMENTARY_AUTHORIZATION_MUTATION = gql`
  mutation StartShopSupplementaryAuthorization($shopId: ID!) {
    ecommerceStartShopSupplementaryAuthorization(shopId: $shopId) {
      authorizationUrl
      expiresAt
    }
  }
`;

export const PRESET_SKILLS_QUERY = gql`
  query PresetSkills($serviceIds: [ServiceId!]) {
    presetSkills(serviceIds: $serviceIds)
  }
`;

export const PRESET_SKILL_MANIFEST_QUERY = gql`
  query PresetSkillManifest($serviceIds: [ServiceId!]) {
    presetSkillManifest(serviceIds: $serviceIds) {
      serviceId
      slug
      localSlug
      displayName
      currentHash
      previousHashes
      autoUpdatePolicy
      version
      updatedAt
    }
  }
`;

export const ECOMMERCE_GET_PRODUCT_QUERY = gql`
  query EcommerceGetProduct($shopId: String!, $productId: String!) {
    ecommerceGetProduct(shopId: $shopId, productId: $productId) {
      productId
      title
      status
      description
      createTime
      updateTime
      images {
        url
        width
        height
      }
      brand {
        id
        name
      }
      categoryChains {
        id
        localName
        parentId
        isLeaf
      }
      productTypes
      skus {
        id
        sellerSku
        price {
          salePrice
          currency
          taxExclusivePrice
        }
        listPrice {
          amount
          currency
        }
        statusInfo {
          status
          deactivationSource
        }
        inventory {
          warehouseId
          quantity
          backorderQuantity
        }
      }
    }
  }
`;

export const ECOMMERCE_SEARCH_PRODUCTS_QUERY = gql`
  query EcommerceSearchProducts($shopId: String!, $status: EcomProductStatus, $limit: Int) {
    ecommerceSearchProducts(shopId: $shopId, status: $status, limit: $limit) {
      productId
      title
      coverImage
      status
      priceMin
      priceMax
    }
  }
`;

// One user-level request. Authentication, shop fan-out, pagination and matching are backend-owned.
export const ECOMMERCE_PRODUCT_FILTER_OPTIONS_QUERY = gql`
  query EcommerceProductFilterOptions($keywordOrId: String!) {
    searchProductsForUser(keywordOrId: $keywordOrId) {
      products {
        shopId
        productId
        title
      }
      totalShops
      failedShopIds
    }
  }
`;

const AFFILIATE_CAMPAIGN_FIELDS = gql`
  fragment AffiliateCampaignFields on AffiliateCampaign {
    id
    userId
    shopId
    name
    status
    productSnapshotId
    productSnapshotHash
    productSnapshot {
      id
      productId
      title
      sellerSkus
      description
      status
      coverImage
      originalCurrency
      minimumPriceUsdAmount
      maximumPriceUsdAmount
      categoryPathIds
      categoryPathNames
      brandId
      brandName
      observedAt
      snapshotHash
    }
    searchPlanGuidance
    searchPlanExplanationLocale
    searchPlanning {
      state
      generationSequence
      activePlanId
      lastPlanCompletedAt
      generationRequest {
        id
        generation
        reason
        configRevision
        requestedAt
        nextAttemptAt
        desktopAttemptCount
        cloudAttemptCount
        generating
        blocked
        errorCode
      }
    }
    market
    resolvedTimeZone
    dailyOutreachTarget
    products {
      productId
      commissionRatePercent
      shopAdsCommissionRatePercent
    }
    endDays
    isSampleApprovalExempt
    sellerContactEmail
    sellerContactWhatsapp
    selectionPolicy {
      strategy
    }
    firstTouchMode
    reachProtectedCreators
    excludeOtherBusinessDevelopersCreators
    verticalCreatorsOnly
    outreachPacingMode
    searchYield {
      needsAttention
      zeroYieldRounds
      streakStartedAt
      scanned
      matched
      slowedUntil
    }
    messageTemplateText
    collaborationInvitationText
    messageTemplateSource
    messageProductName
    templateVersion
    templateTextHash
    configRevision
    needsReconfiguration
    nextTickAt
    activatedAt
    pausedAt
    completedAt
    createdAt
    updatedAt
    createdByBusinessDeveloperId
    createdBy {
      kind
      displayName
      businessDeveloperId
    }
  }
`;

const AFFILIATE_CAMPAIGN_EXECUTION_FIELDS = gql`
  fragment AffiliateCampaignExecutionFields on AffiliateCampaignDailyExecution {
    id
    campaignId
    shopId
    market
    timezone
    marketLocalDate
    configRevision
    templateVersion
    selectionStrategy
    counterSchemaVersion
    modelVersion
    requestedTarget
    allocatedTarget
    effectiveTarget
    status
    searchPlanExecutions {
      searchPlanId
      generation
      phraseKey
      phrase
      startPageSequence
      endPageSequence
      scanned
      matched
      qualified
      scheduled
      startedAt
      lastSearchedAt
      completedAt
    }
    riskState
    riskReason
    counters {
      scanned
      matched
      protected
      outreachPolicyBlocked
      evaluated
      qualificationFailed
      qualified
      scheduled
      submitted
      sent
      replied
      failed
      uncertain
      cancelled
    }
    nextTickAt
    stopReason
    completionReason
    completedAt
    underDeliveryReason
    createdAt
    updatedAt
  }
`;

export const AFFILIATE_CAMPAIGNS_QUERY = gql`
  ${AFFILIATE_CAMPAIGN_FIELDS}
  query AffiliateCampaigns($input: ReadAffiliateCampaignsInput!) {
    affiliateCampaigns(input: $input) {
      ...AffiliateCampaignFields
    }
  }
`;

// One page of the Campaign list: the Backend filters, sorts and counts, so the list never
// downloads the whole portfolio.
export const AFFILIATE_CAMPAIGN_PAGE_QUERY = gql`
  ${AFFILIATE_CAMPAIGN_FIELDS}
  query AffiliateCampaignPage($input: ReadAffiliateCampaignPageInput!) {
    affiliateCampaignPage(input: $input) {
      items {
        ...AffiliateCampaignFields
      }
      outcomeTotals {
        campaignId
        reachedOut
        sampleApplications
        approvedSampleApplications
      }
      totalCount
      offset
      limit
      hasMore
    }
  }
`;

// Whole-portfolio facts for the summary cards and the new-Campaign defaults, independent of the
// list's filters and page.
export const AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY = gql`
  query AffiliateCampaignPortfolio {
    affiliateCampaignPortfolio {
      totalCount
      activeCount
      activeShopCount
      activeDailyOutreachTarget
      sellerContactDefaults {
        shopId
        email
      }
    }
  }
`;

// Detail-only (ADR-097): the stored interpretation costs two reads per Campaign,
// so it is deliberately absent from AffiliateCampaignFields and the list query.
// It reads the same `affiliateCampaigns` field filtered to one id.
export const AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_QUERY = gql`
  query AffiliateCampaignGuidanceInterpretation($input: ReadAffiliateCampaignsInput!) {
    affiliateCampaigns(input: $input) {
      id
      guidanceInterpretation {
        id
        checklist {
          requirement
          treatment
          note
        }
        restatement
        softDirections
        interpretedAt
      }
    }
  }
`;

// ADR-106. Detail-only: the summary is one aggregation per Campaign, so it is never part of the list fragment.
export const AFFILIATE_CAMPAIGN_CREATOR_LIST_SUMMARY_QUERY = gql`
  query AffiliateCampaignCreatorListSummary($input: ReadAffiliateCampaignsInput!) {
    affiliateCampaigns(input: $input) {
      id
      creatorList {
        total
        resolved
        pendingLookup
        notFound
        ambiguous
        lookupFailed
        fed
      }
    }
  }
`;

export const AFFILIATE_CAMPAIGN_CREATOR_LIST_ENTRIES_QUERY = gql`
  query AffiliateCampaignCreatorListEntries($input: ReadAffiliateCampaignCreatorListEntriesInput!) {
    affiliateCampaignCreatorListEntries(input: $input) {
      items {
        id
        username
        rawUsername
        rowNumber
        status
        resolvedVia
        creatorId
        lookedUpAt
        errorCode
      }
      nextCursor
    }
  }
`;

export const PREVIEW_AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_MUTATION = gql`
  mutation PreviewAffiliateCampaignGuidanceInterpretation(
    $input: PreviewAffiliateCampaignGuidanceInterpretationInput!
  ) {
    previewAffiliateCampaignGuidanceInterpretation(input: $input) {
      id
      checklist {
        requirement
        treatment
        note
      }
      restatement
      softDirections
      interpretedAt
    }
  }
`;

// Independent query: an older Backend must not break the existing daily funnel.
export const AFFILIATE_CAMPAIGN_SCREENING_BREAKDOWN_QUERY = gql`
  query AffiliateCampaignScreeningBreakdown($campaignId: ID!) {
    affiliateCampaignScreeningBreakdown(campaignId: $campaignId) {
      marketLocalDate
      aiRejectedCount
      otherRejectedCount
      unattributedRejectedCount
    }
  }
`;

export const AFFILIATE_CAMPAIGN_SUMMARY_QUERY = gql`
  ${AFFILIATE_CAMPAIGN_EXECUTION_FIELDS}
  query AffiliateCampaignSummary($campaignId: ID!) {
    affiliateCampaignSummary(campaignId: $campaignId) {
      campaignId
      totalCreators
      lifetimeReachedOut
      activeDayCount
      deliveryFailureReasons {
        code
        count
      }
      deliveryRetryReasons {
        reason
        count
        lastFailedAt
        nextRetryAt
      }
      counters {
        scanned
        matched
        protected
        outreachPolicyBlocked
        evaluated
        qualificationFailed
        qualified
        scheduled
        submitted
        sent
        replied
        failed
        uncertain
        cancelled
      }
      shopDailyCapacity {
        marketLocalDate
        effectiveDailyLimit
        countedOutreachCount
        remainingOutreachCapacity
        activeCampaignDailyTargetSum
        targetToLimitRatio
        nextSlotAt
        circuitOpenUntil
        circuitReason
      }
      targetCollaborationCreateQuota {
        active
        firstObservedAt
        lastObservedAt
        lastSuccessfulCreateAt
        liveQuotaErrorCountToday
        affectedDeliveryCountToday
        waitingDeliveryCount
        nextRetryAt
        recentEvents {
          occurredAt
          outcome
          affectedDeliveryCount
          inferredFromLegacy
        }
      }
      latestExecution {
        ...AffiliateCampaignExecutionFields
      }
    }
  }
`;

// Independent query (ADR-162 §2): the backend reads TikTok's quota at most once per 5 minutes per
// shop, so polling it with the summary costs no extra Provider calls, and an older Backend or a
// failed read must not break the summary above.
export const AFFILIATE_CAMPAIGN_QUOTA_STATUS_QUERY = gql`
  query AffiliateCampaignQuotaStatus($campaignId: ID!) {
    affiliateCampaignQuotaStatus(campaignId: $campaignId) {
      campaignId
      timeZone
      quota {
        kind
        unavailableReason
        quotaType
        gmvTier
        periodStart
        periodEnd
        totalLimit
        totalUsed
        groups {
          levels
          periodLimit
          periodUsed
          bonusLimit
          bonusUsed
          limit
          used
          remaining
          targetedByCampaign
        }
        newConnectCount
        pairConnectCount
        nextTier {
          gmvTier
          gmvFloor {
            amount
            currency
          }
          groups {
            levels
            limit
          }
        }
        bonusPercentileThreshold
        fetchedAt
      }
      checks {
        code
        status
        evidence {
          campaignStatus
          limit
          used
          remaining
          target
          sent
          levels
          resumeAt
          errorCodes
          refusalsToday
          refusalsYesterday
          waitingCount
          otherCampaignCount
          otherDailyTargetSum
          zeroYieldRounds
          scanned
          matched
        }
        fix {
          kind
          levels
          remaining
        }
      }
    }
  }
`;

// ADR-162 §3: the AI check on the wizard's last step. A mutation because it costs one model call
// (10–60 s) and the Panel decides when to ask; the quota block is the same answer the detail page
// reads, trimmed to what the wizard summary shows.
export const ANALYZE_AFFILIATE_CAMPAIGN_DRAFT_MUTATION = gql`
  mutation AnalyzeAffiliateCampaignDraft($input: AnalyzeAffiliateCampaignDraftInput!) {
    analyzeAffiliateCampaignDraft(input: $input) {
      verdict
      sellerKind
      sellerKindSummary
      findings {
        title
        detail
        factIds
      }
      suggestions {
        field
        value
        reason
      }
      advice {
        destination
        text
      }
      quota {
        kind
        gmvTier
        periodEnd
        totalLimit
        totalUsed
        groups {
          levels
          limit
          used
          remaining
          targetedByCampaign
        }
        fetchedAt
      }
      shopDailyLimit
      otherActiveCampaignCount
      otherActiveDailyTargetSum
      modelVersion
      analyzedAt
    }
  }
`;

export const AFFILIATE_CAMPAIGN_EXECUTIONS_QUERY = gql`
  ${AFFILIATE_CAMPAIGN_EXECUTION_FIELDS}
  query AffiliateCampaignDailyExecutions($input: ReadAffiliateCampaignDailyExecutionsInput!) {
    affiliateCampaignDailyExecutions(input: $input) {
      ...AffiliateCampaignExecutionFields
    }
  }
`;

export const AFFILIATE_CAMPAIGN_AI_READINESS_QUERY = gql`
  query AffiliateCampaignAiReadiness {
    affiliateCampaignAiReadiness {
      ready
      status
      modelVersion
      contractVersion
      checkedAt
    }
  }
`;

export const AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY = gql`
  query AffiliateCampaignCreatorStates($input: ReadAffiliateCampaignCreatorStatesInput!) {
    affiliateCampaignCreatorStates(input: $input) {
      nextCursor
      items {
        id
        campaignId
        shopId
        creatorId
        productId
        market
        status
        firstSeenAt
        lastSeenAt
        searchOccurrenceCount
        eligibilityCategory
        eligibilityReasonCode
        eligibilityPolicyVersion
        eligibilityEvaluatedAt
        sourceSearchPlanIds
        latestSearchDailyExecutionId
        latestSearchPlanId
        latestSearchPlanGeneration
        latestSearchProviderOrdinal
        latestSearchMatchedAt
        followerCount
        decisionReason
        selectionStrategy
        predictionStatus
        filterResult
        decisionReasonCodes
        providerOrdinal
        providerPageSequence
        evaluationAttemptCount
        nextEvaluationAt
        evaluationFailureStage
        preApprovalProbability
        preApprovalCutoff
        preApproved
        preApprovalModelVersion
        preApprovalContractVersion
        preApprovalObservedAt
        qualificationDecision
        qualifiedAt
        scheduledAt
        reachedOutAt
        repliedAt
        outreachErrorCode
        creatorProfile {
          id
          platform
          creatorOpenId
          username
          nickname
          avatarUrl
          bioDescription
          lastObservedAt
        }
        creatorPerformance {
          market
          observedAt
          sourceType
          followerCount
          categoryIds
        }
        creatorRelationship {
          id
          shopStates {
            shopId
          }
          lastInboundAt
          lastOutboundAt
          activeAffiliateCollaborationIds
          blocked
          workSummary {
            agentRequiredCount
            staffRequiredCount
            externalWaitingCount
          }
        }
      }
    }
  }
`;

export const AFFILIATE_CAMPAIGN_SEARCH_PLAN_CREATOR_STATES_QUERY = gql`
  query AffiliateCampaignSearchPlanCreatorStates(
    $input: ReadAffiliateCampaignSearchPlanCreatorStatesInput!
  ) {
    affiliateCampaignSearchPlanCreatorStates(input: $input) {
      nextCursor
      items {
        id
        campaignId
        shopId
        creatorId
        productId
        market
        status
        firstSeenAt
        lastSeenAt
        searchOccurrenceCount
        eligibilityCategory
        eligibilityReasonCode
        eligibilityPolicyVersion
        eligibilityEvaluatedAt
        sourceSearchPlanIds
        latestSearchDailyExecutionId
        latestSearchPlanId
        latestSearchPlanGeneration
        latestSearchProviderOrdinal
        latestSearchMatchedAt
        followerCount
        decisionReason
        selectionStrategy
        predictionStatus
        filterResult
        decisionReasonCodes
        providerOrdinal
        providerPageSequence
        evaluationAttemptCount
        nextEvaluationAt
        evaluationFailureStage
        preApprovalProbability
        preApprovalCutoff
        preApproved
        preApprovalModelVersion
        preApprovalContractVersion
        preApprovalObservedAt
        qualificationDecision
        qualifiedAt
        scheduledAt
        reachedOutAt
        repliedAt
        outreachErrorCode
        creatorProfile {
          id
          platform
          creatorOpenId
          username
          nickname
          avatarUrl
          bioDescription
          lastObservedAt
        }
        creatorPerformance {
          market
          observedAt
          sourceType
          followerCount
          categoryIds
        }
        creatorRelationship {
          id
          shopStates {
            shopId
          }
          lastInboundAt
          lastOutboundAt
          activeAffiliateCollaborationIds
          blocked
          workSummary {
            agentRequiredCount
            staffRequiredCount
            externalWaitingCount
          }
        }
      }
    }
  }
`;

export const AFFILIATE_MARKETPLACE_RULE_CAPABILITIES_QUERY = gql`
  query AffiliateMarketplaceCreatorRuleCapabilities($shopId: ID!) {
    affiliateMarketplaceCreatorRuleCapabilities(shopId: $shopId) {
      shopId
      market
      apiVersion
      ageRanges
      genders
      gmvRanges
      unitsSoldRanges
      languages
      creatorLevels
      categoryPros
      fetchedAt
      capabilityHash
    }
  }
`;

export const AFFILIATE_CAMPAIGN_SELECTION_READINESS_QUERY = gql`
  query AffiliateCampaignSelectionReadiness($campaignId: ID!) {
    affiliateCampaignSelectionReadiness(campaignId: $campaignId) {
      campaignId
      strategy
      ready
      reasonCode
      message
    }
  }
`;

export const AFFILIATE_CAMPAIGN_SEARCH_PLANS_QUERY = gql`
  query AffiliateCampaignSearchPlans($input: ReadAffiliateCampaignSearchPlansInput!) {
    affiliateCampaignSearchPlans(input: $input) {
      nextCursor
      items {
        id
        campaignId
        shopId
        productId
        generation
        configRevision
        status
        generatedBy {
          source
          requestedModel
          resolvedModel
          completedAt
        }
        phrase {
          key
          text
          explanation
          explanationLocale
        }
        searchMode
        searchScope {
          categoryPros
          creatorLevels
          followerCount {
            minimum
            maximum
          }
        }
        discoveryRules {
          followerCount {
            minimum
            maximum
          }
          audience {
            ageRanges
            genderDistribution {
              gender
              minimumPercentage
            }
          }
          salesPerformance30d {
            gmvRanges
            unitsSoldRanges
          }
          categories {
            parentCategoryId
          }
          contentPerformance30d {
            averageVideoViews
            averageShoppableVideoViews
            averageEngagementRate
            averageShoppableEngagementRate
            averageLiveViewers
            averageShoppableLiveViewers
          }
          affiliatePerformance30d {
            averageCommissionRate
            postRate
            creatorAgencyStatus
            fastGrowingOnly
            notInvitedLast90Days
          }
          marketSpecific {
            languages
            creatorLevels
            categoryPros
          }
        }
        guidanceInterpretation {
          sourceGuidanceHash
          softDirections
          hardConstraints {
            followerCount {
              minimum
              maximum
            }
            audience {
              ageRanges
              genderDistribution {
                gender
                minimumPercentage
              }
            }
            salesPerformance30d {
              gmvRanges
              unitsSoldRanges
            }
            categories {
              parentCategoryId
            }
            contentPerformance30d {
              averageVideoViews
              averageShoppableVideoViews
              averageEngagementRate
              averageShoppableEngagementRate
              averageLiveViewers
              averageShoppableLiveViewers
            }
            affiliatePerformance30d {
              averageCommissionRate
              postRate
              creatorAgencyStatus
              fastGrowingOnly
              notInvitedLast90Days
            }
            marketSpecific {
              languages
              creatorLevels
              categoryPros
            }
          }
        }
        pageSequence
        totals {
          scanned
          matched
          protected
          outreachPolicyBlocked
          qualificationFailed
          qualified
          scheduled
        }
        providerFailureCount
        blockStage
        errorCode
        completionReason
        generatedAt
        startedAt
        lastSearchedAt
        completedAt
      }
    }
  }
`;

export const AFFILIATE_CAMPAIGN_SEARCH_PLAN_SUMMARIES_QUERY = gql`
  query AffiliateCampaignSearchPlanSummaries($input: ReadAffiliateCampaignSearchPlansInput!) {
    affiliateCampaignSearchPlanSummaries(input: $input) {
      nextCursor
      items {
        duplicateCount
        delivery {
          submitted
          sent
          failed
          failureReasons {
            code
            count
          }
        }
        plan {
          id
          campaignId
          shopId
          productId
          generation
          configRevision
          status
          generatedBy {
            source
            requestedModel
            resolvedModel
            completedAt
          }
          phrase {
            key
            text
            explanation
            explanationLocale
          }
          searchMode
          searchScope {
            categoryPros
            creatorLevels
            followerCount {
              minimum
              maximum
            }
          }
          discoveryRules {
            followerCount {
              minimum
              maximum
            }
            audience {
              ageRanges
              genderDistribution {
                gender
                minimumPercentage
              }
            }
            salesPerformance30d {
              gmvRanges
              unitsSoldRanges
            }
            categories {
              parentCategoryId
            }
            contentPerformance30d {
              averageVideoViews
              averageShoppableVideoViews
              averageEngagementRate
              averageShoppableEngagementRate
              averageLiveViewers
              averageShoppableLiveViewers
            }
            affiliatePerformance30d {
              averageCommissionRate
              postRate
              creatorAgencyStatus
              fastGrowingOnly
              notInvitedLast90Days
            }
            marketSpecific {
              languages
              creatorLevels
              categoryPros
            }
          }
          guidanceInterpretation {
            sourceGuidanceHash
            softDirections
            hardConstraints {
              followerCount {
                minimum
                maximum
              }
              audience {
                ageRanges
                genderDistribution {
                  gender
                  minimumPercentage
                }
              }
              salesPerformance30d {
                gmvRanges
                unitsSoldRanges
              }
              categories {
                parentCategoryId
              }
              contentPerformance30d {
                averageVideoViews
                averageShoppableVideoViews
                averageEngagementRate
                averageShoppableEngagementRate
                averageLiveViewers
                averageShoppableLiveViewers
              }
              affiliatePerformance30d {
                averageCommissionRate
                postRate
                creatorAgencyStatus
                fastGrowingOnly
                notInvitedLast90Days
              }
              marketSpecific {
                languages
                creatorLevels
                categoryPros
              }
            }
          }
          pageSequence
          totals {
            scanned
            matched
            protected
            outreachPolicyBlocked
            qualificationFailed
            qualified
            scheduled
          }
          providerFailureCount
          blockStage
          errorCode
          completionReason
          generatedAt
          startedAt
          lastSearchedAt
          completedAt
        }
      }
    }
  }
`;

export const RETRY_AFFILIATE_CAMPAIGN_SEARCH_PLAN_MUTATION = gql`
  mutation RetryAffiliateCampaignSearchPlan($campaignId: ID!) {
    retryAffiliateCampaignSearchPlanGeneration(campaignId: $campaignId)
  }
`;

export const WRITE_AFFILIATE_CAMPAIGN_MUTATION = gql`
  ${AFFILIATE_CAMPAIGN_FIELDS}
  mutation WriteAffiliateCampaign($input: WriteAffiliateCampaignInput!) {
    writeAffiliateCampaign(input: $input) {
      ...AffiliateCampaignFields
    }
  }
`;

export const SET_AFFILIATE_CAMPAIGN_STATUS_MUTATION = gql`
  ${AFFILIATE_CAMPAIGN_FIELDS}
  mutation SetAffiliateCampaignStatus($input: SetAffiliateCampaignStatusInput!) {
    setAffiliateCampaignStatus(input: $input) {
      ...AffiliateCampaignFields
    }
  }
`;

/** The seller keeps a low-yield Campaign as it is: the notice returns only after another 20 rounds. */
export const ACKNOWLEDGE_AFFILIATE_CAMPAIGN_LOW_YIELD_MUTATION = gql`
  ${AFFILIATE_CAMPAIGN_FIELDS}
  mutation AcknowledgeAffiliateCampaignLowYield($input: AcknowledgeAffiliateCampaignLowYieldInput!) {
    acknowledgeAffiliateCampaignLowYield(input: $input) {
      ...AffiliateCampaignFields
    }
  }
`;

export const DUPLICATE_AFFILIATE_CAMPAIGN_MUTATION = gql`
  ${AFFILIATE_CAMPAIGN_FIELDS}
  mutation DuplicateAffiliateCampaign($input: DuplicateAffiliateCampaignInput!) {
    duplicateAffiliateCampaign(input: $input) {
      ...AffiliateCampaignFields
    }
  }
`;

export const DELETE_AFFILIATE_CAMPAIGN_DRAFT_MUTATION = gql`
  mutation DeleteAffiliateCampaignDraft($input: DeleteAffiliateCampaignDraftInput!) {
    deleteAffiliateCampaignDraft(input: $input)
  }
`;

export const GENERATE_AFFILIATE_CAMPAIGN_TEMPLATE_MUTATION = gql`
  mutation GenerateAffiliateCampaignMessageTemplate(
    $input: GenerateAffiliateCampaignMessageTemplateInput!
  ) {
    generateAffiliateCampaignMessageTemplate(input: $input) {
      text
      source
      productShortName
    }
  }
`;

/**
 * Backend one-shot (ADR-123): product preview, model call and Campaign
 * validation in one call, on the Desktop host and a web host alike.
 */
export const SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION = gql`
  mutation SuggestAffiliateCampaignMessageTemplate(
    $input: SuggestAffiliateCampaignMessageTemplateInput!
  ) {
    suggestAffiliateCampaignMessageTemplate(input: $input) {
      text
      source
      productShortName
      collaborationInvitationText
    }
  }
`;

export const AFFILIATE_CAMPAIGN_PRODUCT_PREVIEW_QUERY = gql`
  query AffiliateCampaignProductPreview($input: ResolveAffiliateCampaignProductInput!) {
    affiliateCampaignProductPreview(input: $input) {
      productId
      title
      description
      status
      coverImage
      originalCurrency
      minimumPriceUsdAmount
      maximumPriceUsdAmount
      categoryLeafId
      categoryLeafName
      categoryPathIds
      categoryPathNames
      brandId
      brandName
      observedAt
      snapshotHash
    }
  }
`;

export const CS_ESCALATION_BY_ID_QUERY = gql`
  query CsEscalationById($filter: CsOpenEscalationFilterInput) {
    csOpenEscalationsPage(filter: $filter) {
      items {
        id
        shopId
        conversationId
        buyerUserId
        buyerNickname
        orderId
        reason
        context
        status
        version
        updatedAt
        result {
          decision
          instructions
          resolved
          resolvedAt
        }
      }
    }
  }
`;

// One selection for every operation that returns an inbox row, so the list query and the
// start-from-order mutation cannot drift apart.
export const CS_CONVERSATION_INBOX_ITEM_FIELDS_FRAGMENT = gql`
  fragment CustomerServiceConversationInboxItemFields on CustomerServiceConversationInboxItem {
    shopId
    platformShopId
    conversationId
    status
    isOpen
    platformConversationStatus
    aiEnabled
    buyerUserId
    buyerImUserId
    buyerNickname
    orderId
    latestMessageTime
    latestMessageId
    latestMessageIndex
    latestMessageType
    latestSenderRole
    latestMessagePreview
    lastPendingAt
    resolvedAt
    updatedAt
    openEscalationCount
    latestOpenEscalationId
    latestOpenEscalationStatus
    latestOpenEscalationUpdatedAt
    recentBadReviews {
      id
      platformReviewId
      orderId
      productId
      sellerSkus
      rating
      title
      content
      reviewCreateTime
      reviewUpdateTime
      followUpStatus
      handlingStatus
      handlingStatus
    }
    openAfterSaleRequests {
      kind
      requestId
      orderId
      status
      needsReview
      createTime
    }
  }
`;

export const CS_CONVERSATION_INBOX_QUERY = gql`
  ${CS_CONVERSATION_INBOX_ITEM_FIELDS_FRAGMENT}
  query CustomerServiceInbox(
    $shopIds: [ID!]
    $status: CustomerServiceConversationStatus
    $aiEnabled: Boolean
    $escalation: CustomerServiceConversationEscalationFilter
    $search: String
    $hasBadReview: Boolean
    $hasOpenAfterSale: Boolean
    $limit: Int
    $offset: Int
  ) {
    ecommerceGetCustomerServiceInbox(
      shopIds: $shopIds
      status: $status
      aiEnabled: $aiEnabled
      escalation: $escalation
      search: $search
      hasBadReview: $hasBadReview
      hasOpenAfterSale: $hasOpenAfterSale
      limit: $limit
      offset: $offset
    ) {
      totalCount
      ordersWithoutConversation {
        shopId
        orderId
        buyerUserId
        status
        createTime
        totalAmount
        currency
      }
      items {
        ...CustomerServiceConversationInboxItemFields
      }
    }
  }
`;

export const CS_CONVERSATION_INBOX_COUNTS_QUERY = gql`
  query CustomerServiceInboxCounts(
    $shopIds: [ID!]
    $aiEnabled: Boolean
    $search: String
    $hasBadReview: Boolean
    $hasOpenAfterSale: Boolean
  ) {
    ecommerceGetCustomerServiceInboxCounts(
      shopIds: $shopIds
      aiEnabled: $aiEnabled
      search: $search
      hasBadReview: $hasBadReview
      hasOpenAfterSale: $hasOpenAfterSale
    ) {
      all
      escalated
      pending
      resolved
    }
  }
`;

export const CS_CONVERSATION_MESSAGES_QUERY = gql`
  query CustomerServiceConversationMessages(
    $shopId: String!
    $conversationId: String!
    $pageSize: Float!
    $pageToken: String
    $locale: String
  ) {
    ecommerceGetConversationMessages(
      shopId: $shopId
      conversationId: $conversationId
      pageSize: $pageSize
      pageToken: $pageToken
      locale: $locale
    ) {
      nextPageToken
      items {
        messageId
        index
        type
        text
        createTime
        sender {
          role
          nickname
        }
      }
    }
  }
`;

export const CS_TRANSLATE_MESSAGES_MUTATION = gql`
  mutation TranslateCustomerServiceMessages($input: TranslateCustomerServiceMessagesInput!) {
    translateCustomerServiceMessages(input: $input) {
      messageId
      sameLanguage
      translatedText
    }
  }
`;

const CS_CONVERSATION_SUMMARY_FIELDS = `
  shopId
  conversationId
  summary
  messageCount
  messageId
  messageIndex
  createTime
  updatedAt
`;

/** The stored AI summary of a conversation, generated on the backend (ADR-123). */
export const CS_CONVERSATION_SUMMARY_QUERY = gql`
  query CsConversationSummary($shopId: ID!, $conversationId: String!) {
    csConversationSummary(shopId: $shopId, conversationId: $conversationId) {
      ${CS_CONVERSATION_SUMMARY_FIELDS}
    }
  }
`;

export const CS_GENERATE_CONVERSATION_SUMMARY_MUTATION = gql`
  mutation CsGenerateConversationSummary($shopId: ID!, $conversationId: String!, $locale: String) {
    csGenerateConversationSummary(shopId: $shopId, conversationId: $conversationId, locale: $locale) {
      ${CS_CONVERSATION_SUMMARY_FIELDS}
    }
  }
`;

/** Prepares a translation of an operator's draft reply without sending it (ADR-123). */
export const CS_TRANSLATE_REPLY_MUTATION = gql`
  mutation TranslateCsReply($input: TranslateCsReplyInput!) {
    translateCsReply(input: $input) {
      language
      source
      text
    }
  }
`;

export const CS_CONVERSATION_ORDER_IDS_QUERY = gql`
  query CustomerServiceConversationOrderIds($shopId: String!, $conversationId: String!) {
    ecommerceGetConversationOrderIds(shopId: $shopId, conversationId: $conversationId)
  }
`;

export const CS_CONVERSATION_ORDER_CONTEXT_QUERY = gql`
  query CustomerServiceConversationOrderContext(
    $shopId: String!
    $orderId: String!
    $buyerUserId: String
  ) {
    order: ecommerceGetOrder(shopId: $shopId, orderId: $orderId, buyerUserId: $buyerUserId) {
      orderId
      buyerUserId
      status
      createTime
      updateTime
      paidTime
      deliveryTime
      totalAmount
      currency
      paymentMethodName
      shippingProvider
      trackingNumber
      recipientAddress {
        name
        fullAddress
        postalCode
        phone
        region
        city
        district
      }
      lineItems {
        orderLineItemId
        productId
        productName
        quantity
        sellerSku
        skuId
        skuName
        skuImage
        salePrice
        currency
        displayStatus
        packageStatus
        packageId
        trackingNumber
      }
    }
    returns: ecommerceSearchReturns(shopId: $shopId, limit: 20, orderIds: [$orderId]) {
      returnId
      orderId
      returnType
      returnStatus
      returnReason
      returnReasonText
      createTime
      updateTime
      returnMethod
      returnTrackingNumber
      isQuickRefund
      refundAmount {
        currency
        refundTotal
      }
      lineItems {
        returnLineItemId
        orderLineItemId
        productName
        sellerSku
        skuId
        skuName
        productImage {
          url
          width
          height
        }
        refundAmount {
          currency
          refundTotal
        }
      }
    }
  }
`;

export const CS_CONVERSATION_ORDER_CANCELLATIONS_QUERY = gql`
  query CustomerServiceConversationOrderCancellations($shopId: String!, $orderId: String!) {
    cancellations: ecommerceSearchCancellations(shopId: $shopId, orderIds: [$orderId], limit: 20) {
      cancelId
      orderId
      cancelType
      cancelStatus
      cancelReason
      cancelReasonText
      role
      createTime
      updateTime
      refundAmount {
        currency
        refundTotal
      }
    }
  }
`;

export const CS_CONVERSATION_PACKAGE_DETAIL_QUERY = gql`
  query CustomerServiceConversationPackageDetail(
    $shopId: String!
    $packageId: String!
    $buyerUserId: String
  ) {
    package: ecommerceGetPackageDetail(
      shopId: $shopId
      packageId: $packageId
      buyerUserId: $buyerUserId
    ) {
      packageId
      trackingNumber
      lastMileTrackingNumber
      shippingProviderName
    }
  }
`;

export const CS_CONVERSATION_ORDER_TRACKING_QUERY = gql`
  query CustomerServiceConversationOrderTracking(
    $shopId: String!
    $orderId: String!
    $buyerUserId: String
  ) {
    tracking: ecommerceGetFulfillmentTracking(
      shopId: $shopId
      orderId: $orderId
      buyerUserId: $buyerUserId
    ) {
      orderId
      shippingProvider
      trackingNumber
      events {
        actionCode
        description
        updateTimeMillis
      }
    }
  }
`;

export const CS_CONVERSATION_RETURN_RECORDS_QUERY = gql`
  query CustomerServiceConversationReturnRecords(
    $shopId: String!
    $returnId: String!
    $buyerUserId: String
  ) {
    records: ecommerceGetReturnRecords(
      shopId: $shopId
      returnId: $returnId
      buyerUserId: $buyerUserId
    ) {
      event
      role
      description
      reasonText
      note
      createTime
      images {
        url
        width
        height
      }
      videos {
        url
        coverUrl
        durationMillis
        width
        height
      }
    }
  }
`;

export const CS_SET_CONVERSATION_AI_ENABLED_MUTATION = gql`
  mutation SetCustomerServiceConversationAiEnabled(
    $shopId: String!
    $conversationId: String!
    $aiEnabled: Boolean!
  ) {
    ecommerceSetCustomerServiceConversationAiEnabled(
      shopId: $shopId
      conversationId: $conversationId
      aiEnabled: $aiEnabled
    ) {
      shopId
      platformShopId
      conversationId
      status
      isOpen
      platformConversationStatus
      aiEnabled
      buyerUserId
      buyerImUserId
      buyerNickname
      orderId
      latestMessageTime
      latestMessageId
      latestMessageIndex
      latestMessageType
      latestSenderRole
      latestMessagePreview
      lastPendingAt
      resolvedAt
      updatedAt
      openEscalationCount
      latestOpenEscalationId
      latestOpenEscalationStatus
      latestOpenEscalationUpdatedAt
      recentBadReviews {
        id
        platformReviewId
        orderId
        productId
        sellerSkus
        rating
        title
        content
        reviewCreateTime
        reviewUpdateTime
        followUpStatus
        handlingStatus
      }
      openAfterSaleRequests {
        kind
        requestId
        orderId
        status
        needsReview
        createTime
      }
    }
  }
`;

export const CS_START_CONVERSATION_FROM_ORDER_MUTATION = gql`
  ${CS_CONVERSATION_INBOX_ITEM_FIELDS_FRAGMENT}
  mutation StartCustomerServiceConversationFromOrder($shopId: ID!, $orderId: String!) {
    ecommerceStartCustomerServiceConversationFromOrder(shopId: $shopId, orderId: $orderId) {
      ...CustomerServiceConversationInboxItemFields
    }
  }
`;

export const CS_SEND_MANUAL_TEXT_REPLY_MUTATION = gql`
  mutation SendCustomerServiceManualTextReply(
    $shopId: String!
    $conversationId: String!
    $message: String!
  ) {
    ecommerceSendCustomerServiceTextReply(
      shopId: $shopId
      conversationId: $conversationId
      message: $message
    ) {
      messageId
    }
  }
`;

export const CS_SEND_CARD_MUTATION = gql`
  mutation SendCustomerServiceCard(
    $shopId: String!
    $conversationId: String!
    $type: EcomCustomerServiceCardType!
    $content: String!
    $idempotencyKey: String!
  ) {
    ecommerceSendCustomerServiceCard(
      shopId: $shopId
      conversationId: $conversationId
      type: $type
      content: $content
      idempotencyKey: $idempotencyKey
    ) {
      messageId
    }
  }
`;

export const CS_COUPONS_QUERY = gql`
  query CustomerServiceCoupons($shopId: String!) {
    ecommerceCustomerServiceCoupons(shopId: $shopId) {
      truncated
      coupons {
        id
        title
        displayType
        status
        targetBuyerSegment
        productScope
        discount {
          type
          percentage
          reductionAmount {
            amount
            currency
          }
          maxDiscount {
            amount
            currency
          }
        }
        threshold {
          type
          minSpend {
            amount
            currency
          }
        }
        claimStartTime
        claimEndTime
        singleBuyerClaimLimit
        sendable
        notSendableReason
      }
    }
  }
`;

export const CS_SEND_COUPON_MUTATION = gql`
  mutation SendCustomerServiceCoupon(
    $shopId: String!
    $conversationId: String!
    $couponId: String!
    $idempotencyKey: String!
  ) {
    ecommerceSendCustomerServiceCoupon(
      shopId: $shopId
      conversationId: $conversationId
      couponId: $couponId
      idempotencyKey: $idempotencyKey
    ) {
      messageId
    }
  }
`;

export const CS_END_CUSTOMER_SERVICE_SESSION_MUTATION = gql`
  mutation EndCustomerServiceSession($shopId: ID!, $conversationId: String!) {
    csEndCustomerServiceSession(shopId: $shopId, conversationId: $conversationId)
  }
`;

export const CS_RESPOND_ESCALATION_MUTATION = gql`
  mutation RespondToCustomerServiceEscalation(
    $escalationId: ID!
    $decision: String!
    $instructions: String!
    $resolved: Boolean!
  ) {
    csRespond(
      escalationId: $escalationId
      decision: $decision
      instructions: $instructions
      resolved: $resolved
    ) {
      ok
      escalationId
      status
      version
      error
    }
  }
`;

export const CS_DISMISS_ESCALATION_MUTATION = gql`
  mutation DismissCustomerServiceEscalation($escalationId: ID!) {
    csDismissEscalation(escalationId: $escalationId) {
      ok
      escalationId
      status
      version
      error
    }
  }
`;

export const CS_DISMISS_CONVERSATION_ESCALATIONS_MUTATION = gql`
  mutation DismissConversationEscalations($shopId: ID!, $conversationId: String!) {
    csDismissConversationEscalations(shopId: $shopId, conversationId: $conversationId) {
      shopId
      platformShopId
      conversationId
      status
      isOpen
      platformConversationStatus
      aiEnabled
      buyerUserId
      buyerImUserId
      buyerNickname
      orderId
      latestMessageTime
      latestMessageId
      latestMessageIndex
      latestMessageType
      latestSenderRole
      latestMessagePreview
      lastPendingAt
      resolvedAt
      updatedAt
      openEscalationCount
      latestOpenEscalationId
      latestOpenEscalationStatus
      latestOpenEscalationUpdatedAt
      recentBadReviews {
        id
        platformReviewId
        orderId
        productId
        sellerSkus
        rating
        title
        content
        reviewCreateTime
        reviewUpdateTime
        followUpStatus
        handlingStatus
      }
      openAfterSaleRequests {
        kind
        requestId
        orderId
        status
        needsReview
        createTime
      }
    }
  }
`;

export const AFFILIATE_ACTION_PROPOSALS_QUERY = gql`
  query AffiliateActionProposals($input: ReadActionProposalsInput!) {
    affiliateActionProposalPage(input: $input) {
      items {
        id
        userId
        focusShopId
        shopIds
        campaignId
        creatorId
        creatorRelationshipId
        businessDeveloperIdSnapshot
        viewerCanApprove
        viewerCanAccessCurrentCreator
        creatorRelationship {
          id
          creatorId
          shopStates {
            shopId
          }
        }
        creatorFollowerCount
        creatorAverageVideoViews
        creatorEngagementRate
        creatorShoppableVideoCount
        creatorGmv {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        creatorPostRate
        creatorProfile {
          id
          creatorOpenId
          creatorImId
          username
          nickname
          avatarUrl
          createdAt
          updatedAt
        }
        affiliateCollaborationId
        sampleApplicationRecordId
        productId
        sourceWorkBoundary {
          subjectType
          affiliateCollaborationId
          sampleApplicationRecordId
          productId
          creatorRelationshipId
          workKind
          workBundleKind
          versionAt
          triggerKind
          triggerId
          triggerChannel
          triggerShopId
          triggerLifecycleEventId
          recommendedActionTypes
        }
        affiliateCollaboration {
          id
          userId
          shopId
          creatorIds
          creatorOpenIds
          productIds
          type
          status
          platformCollaborationId
          campaignId
          commissionRate
          effectiveTime
          platformUpdatedAt
          firstObservedAt
          lastObservedAt
          projectionRevision
          lastSyncSource
          createdAt
          updatedAt
        }
        sampleApplicationRecord {
          id
          platformApplicationId
          creatorId
          creatorOpenId
          productId
          skuId
          skuName
          skuImageUrl
          affiliateCollaborationId
          collaborationType
          platformCollaborationId
          sampleWorkStatus
          partnerName
          sampleType
          sourceCollaboration {
            affiliateCollaborationId
            type
            platformCollaborationId
            name
            campaignId
            campaignName
          }
          reviewDisposition
          platformStatus
          trackingNumber
          carrier
          shippedAt
          deliveredAt
          observedContentCount
          latestObservedContentAt
          updatedAt
        }
        productSummary {
          productId
          title
          coverImage
          status
          priceMin
          priceMax
          totalAvailableQuantity
          skus {
            skuId
            skuName
            sellerSku
            price
            currency
            totalAvailableQuantity
          }
        }
        productSummaries {
          productId
          title
          coverImage
          status
          priceMin
          priceMax
          totalAvailableQuantity
          skus {
            skuId
            skuName
            sellerSku
            price
            currency
            totalAvailableQuantity
          }
        }
        type
        status
        operatorSummary
        requestedByActorType
        requestedByActorId
        revisionOfProposalId
        revisionRootProposalId
        revisionNumber
        supersededByProposalId
        revisionHistory {
          id
          type
          status
          operatorSummary
          requestedByActorType
          requestedByActorId
          revisionOfProposalId
          revisionRootProposalId
          revisionNumber
          supersededByProposalId
          decision {
            sampleReviewOverride {
              decision
              executionMode
            }
            decidedAt
            note
            actorType
            actorId
          }
          executionResult {
            executedAt
            errorMessage
            deliveryStatus
          }
          createdAt
          updatedAt
        }
        predictionCacheIds
        predictionSnapshots {
          sourceCacheId
          predictionType
          captureMode
          scenario
          status
          output
          model
          diagnostics
          message
          predictedAt
          capturedAt
          predictionEvidence {
            evidenceMode
            expectedSales {
              family
              status
              selection {
                requestedScope
                effectiveScope
                modelVersion
                evaluatedScopes {
                  tenantScope
                  tenantId
                  artifactFound
                  expectedSalesReliability
                  reliabilityReasons
                  reason
                }
              }
              error {
                code
                message
              }
              value {
                units
                percentile
                quality {
                  level
                  score
                }
                reliability
                reliabilityReasons
              }
            }
            humanDecision {
              family
              status
              selection {
                requestedScope
                effectiveScope
                modelVersion
                evaluatedScopes {
                  tenantScope
                  tenantId
                  artifactFound
                  expectedSalesReliability
                  reliabilityReasons
                  reason
                }
              }
              error {
                code
                message
              }
              value {
                wouldApprove
                approvalProbability
                approvalPercentile
                cutoff
                historicalApprovalRate
              }
            }
          }
          subject {
            sampleApplicationRecordId
            platformApplicationId
            creatorId
            creatorOpenId
            creatorCandidateId
            campaignId
            affiliateCollaborationId
            platformCollaborationId
            productId
          }
          resolvedContext {
            shopId
            campaignId
            affiliateCollaborationId
            platformCollaborationId
            sampleApplicationRecordId
            platformApplicationId
            creatorId
            creatorOpenId
            creatorUsername
            creatorNickname
            productId
            skuId
            productTitle
            source
          }
        }
        steps {
          stepId
          shopId
          campaignId
          affiliateCollaborationId
          sampleApplicationRecordId
          productId
          type
          predictionCacheIds
          messageIntent {
            creatorId
            creatorOpenId
            preferredChannel
            emailSubject
            subjectHash
            subjectLength
            parts {
              kind
              text
              textHash
              textLength
              draftAssetId
              caption
              captionHash
              captionLength
              emailDisposition
              fileName
              mimeType
              sizeBytes
              sha256
              productId
              targetCollaborationId
              sampleApplicationId
            }
          }
          sampleReviewIntent {
            sampleApplicationRecordId
            platformApplicationId
            reviewDispositionRevision
            executionMode
            decision
            rejectReason
            rejectReasonExplanation
          }
          sampleShipmentIntent {
            sampleApplicationRecordId
            platformApplicationId
            warehouseId
            skuId
            quantity
          }
          creatorTagIntent {
            operation
            manualTagId
            systemTag
            contextShopId
          }
        }
        createdAt
        updatedAt
        expiresAt
        policySnapshot {
          action
          requiresApproval
          matchedPolicyIds
          reasons
        }
        reviewSource
        humanReviewRequest {
          reason
          question
        }
        decision {
          sampleReviewOverride {
            decision
            executionMode
          }
          decidedAt
          note
          actorType
          actorId
        }
        decisionActor {
          kind
          displayName
          businessDeveloperId
        }
        messageIntent {
          creatorId
          creatorOpenId
          preferredChannel
          emailSubject
          subjectHash
          subjectLength
          parts {
            kind
            text
            textHash
            textLength
            draftAssetId
            caption
            captionHash
            captionLength
            emailDisposition
            fileName
            mimeType
            sizeBytes
            sha256
            productId
            targetCollaborationId
            sampleApplicationId
          }
        }
        sampleReviewIntent {
          sampleApplicationRecordId
          platformApplicationId
          reviewDispositionRevision
          executionMode
          decision
          rejectReason
          rejectReasonExplanation
        }
        sampleShipmentIntent {
          sampleApplicationRecordId
          platformApplicationId
          warehouseId
          skuId
          quantity
        }
        creatorTagIntent {
          operation
          manualTagId
          systemTag
          contextShopId
        }
        referencedManualTags {
          id
          name
          sensitive
          updatedAt
        }
        blockCreatorIntent {
          creatorId
          reason
        }
        campaignProductUpdateIntent {
          campaignId
          campaignProductId
          productId
          commissionRate
          maxCommissionRate
          sampleOfferMode
          sampleQuota
          sampleUnitCostAmount
          sampleUnitCostCurrency
          promotionPriority
        }
        approvalPolicyUpdateIntent {
          policyId
          action
          manualTagIds
          excludedManualTagIds
          sampleTiers
          excludedSampleTiers
          campaignIds
          productIds
          reason
          enabled
        }
        candidateDecisionIntent {
          candidateIds
          status
          rationale
        }
        executionResult {
          platformObjectId
          domainObjectId
          lifecycleEventIds
          executedAt
          errorMessage
          deliveryId
          deliveryStatus
          preferredChannel
          actualChannel
          channelSelectionSource
        }
        deliveredMessage {
          deliveryId
          status
          channel
          parts {
            sequence
            kind
            text
          }
        }
      }
      nextCursor
      hasMore
    }
  }
`;

export const AFFILIATE_WORK_ITEMS_QUERY = gql`
  query AffiliateWorkItems($input: ReadAffiliateWorkItemsInput) {
    affiliateWorkItems(input: $input) {
      id
      subjectType
      triggerShopId
      affiliateCollaborationId
      sampleApplicationRecordId
      triggerPlatformShopId
      routingShopIds
      routingPlatformShopIds
      processingStatus
      requiredAction
      processReasons
      workKind
      workBundleKind
      agentDispatchRecommended
      creatorProtected
      agentEligibilityReason
      staffReviewRequired
      recommendedActionTypes
      versionAt
      affiliateCollaboration {
        id
        userId
        shopId
        creatorIds
        creatorOpenIds
        productIds
        type
        status
        platformCollaborationId
        campaignId
        commissionRate
        effectiveTime
        platformUpdatedAt
        firstObservedAt
        lastObservedAt
        projectionRevision
        lastSyncSource
        createdAt
        updatedAt
      }
      sampleApplicationRecord {
        id
        platformApplicationId
        creatorId
        productId
        skuId
        skuName
        skuImageUrl
        sampleWorkStatus
        partnerName
        sampleType
        sourceCollaboration {
          affiliateCollaborationId
          type
          platformCollaborationId
          name
          campaignId
          campaignName
        }
        reviewDisposition
        platformStatus
        observedContentCount
        latestObservedContentAt
        shippedAt
        deliveredAt
        order {
          platformOrderId
          status
          trackingSyncedAt
          latestTrackingEventAt
          latestTrackingEventActionCode
          latestTrackingEventDescription
          trackingEvents {
            actionCode
            description
            updateTimeMillis
          }
          trackingNumber
          carrier
        }
        trackingNumber
        updatedAt
      }
      context {
        creatorProfile {
          id
          platform
          creatorOpenId
          creatorImId
          username
          nickname
          avatarUrl
          createdAt
          updatedAt
        }
        creatorRelation {
          id
          creatorId
          businessDeveloperId
          operationalConfigRevision
          blocked
          blockedShopIds
          shopStates {
            shopId
            sampleTier
            lastContactedAt
            lastInvitedAt
            lastQualifiedAt
          }
          updatedAt
        }
        activeCollaborations {
          id
          userId
          shopId
          creatorIds
          creatorOpenIds
          productIds
          type
          status
          platformCollaborationId
          campaignId
          commissionRate
          effectiveTime
          platformUpdatedAt
          firstObservedAt
          lastObservedAt
          projectionRevision
          lastSyncSource
          createdAt
          updatedAt
        }
        focusCollaboration {
          id
          userId
          shopId
          creatorIds
          creatorOpenIds
          productIds
          type
          status
          platformCollaborationId
          campaignId
          commissionRate
          effectiveTime
          platformUpdatedAt
          firstObservedAt
          lastObservedAt
          projectionRevision
          lastSyncSource
          createdAt
          updatedAt
        }
        ambiguousCollaborationCandidates {
          id
          userId
          shopId
          creatorIds
          creatorOpenIds
          productIds
          type
          status
          platformCollaborationId
          campaignId
          commissionRate
          effectiveTime
          platformUpdatedAt
          firstObservedAt
          lastObservedAt
          projectionRevision
          lastSyncSource
          createdAt
          updatedAt
        }
        primarySampleApplication {
          id
          platformApplicationId
          creatorId
          productId
          skuId
          skuName
          skuImageUrl
          sampleWorkStatus
          partnerName
          sampleType
          sourceCollaboration {
            affiliateCollaborationId
            type
            platformCollaborationId
            name
            campaignId
            campaignName
          }
          reviewDisposition
          platformStatus
          observedContentCount
          latestObservedContentAt
          shippedAt
          deliveredAt
          order {
            platformOrderId
            status
            trackingSyncedAt
            latestTrackingEventAt
            latestTrackingEventActionCode
            latestTrackingEventDescription
            trackingEvents {
              actionCode
              description
              updateTimeMillis
            }
            trackingNumber
            carrier
          }
          trackingNumber
          updatedAt
        }
        relatedSampleApplications {
          id
          platformApplicationId
          creatorId
          productId
          skuId
          skuName
          skuImageUrl
          sampleWorkStatus
          partnerName
          sampleType
          sourceCollaboration {
            affiliateCollaborationId
            type
            platformCollaborationId
            name
            campaignId
            campaignName
          }
          reviewDisposition
          platformStatus
          observedContentCount
          latestObservedContentAt
          shippedAt
          deliveredAt
          order {
            platformOrderId
            status
            trackingSyncedAt
            latestTrackingEventAt
            latestTrackingEventActionCode
            latestTrackingEventDescription
            trackingEvents {
              actionCode
              description
              updateTimeMillis
            }
            trackingNumber
            carrier
          }
          trackingNumber
          updatedAt
        }
        productContext {
          productId
          title
          imageUrl
          source
        }
        recommendedActionTypes
        missingContext {
          reason
          severity
          message
        }
      }
    }
  }
`;

export const AFFILIATE_COLLABORATION_FIELDS_FRAGMENT = gql`
  fragment AffiliateCollaborationFields on AffiliateCollaboration {
    id
    userId
    shopId
    creatorIds
    creatorOpenIds
    productIds
    type
    status
    platformCollaborationId
    campaignId
    name
    message
    collaborationSubType
    commissionRate
    commissionStartTime
    commissionEndTime
    effectiveTime
    startTime
    endTime
    creatorInvitedCount
    showcaseCreatorCount
    contentCreatorCount
    productCount
    sellerContactInfo {
      email
      phoneNumber
      whatsapp
      telegram
      line
    }
    freeSampleRule {
      hasFreeSample
      isSampleApprovalExempt
    }
    openSampleRule {
      productId
      status
      sampleQuota
      availableQuantity
      isSampleTimeUnlimited
      startTime
      endTime
      thresholds {
        minimumFollowerCount
        minimumGmv
        avgEcVideoViews
        categoryIds
        predictedFulfillmentRank
      }
    }
    products {
      id
      productId
      title
      imageUrl
      mainImageUrl
      status
      collaborationStatus
      commissionEffectiveStatus
      commission {
        rate
        shopAdsCommissionRate
        startTime
        endTime
      }
    }
    targetCreators {
      creatorOpenId
      username
      nickname
      collaborationStatus
      productEffectiveStatus
      selectionRegion
      showcaseProductCount
      contentProductCount
      avatar {
        url
        width
        height
      }
    }
    platformUpdatedAt
    firstObservedAt
    lastObservedAt
    projectionRevision
    lastSyncSource
    createdAt
    updatedAt
  }
`;

export const AFFILIATE_COLLABORATIONS_QUERY = gql`
  ${AFFILIATE_COLLABORATION_FIELDS_FRAGMENT}
  query AffiliateCollaborations($input: ReadAffiliateCollaborationsInput!) {
    affiliateCollaborations(input: $input) {
      ...AffiliateCollaborationFields
    }
  }
`;

export const AFFILIATE_COLLABORATION_DETAIL_QUERY = gql`
  ${AFFILIATE_COLLABORATION_FIELDS_FRAGMENT}
  query AffiliateCollaborationDetail($input: AffiliateCollaborationDetailInput!) {
    affiliateCollaborationDetail(input: $input) {
      collaboration {
        ...AffiliateCollaborationFields
      }
      creators {
        id
        platform
        creatorOpenId
        username
        nickname
        avatarUrl
      }
      sampleApplications {
        id
        platformApplicationId
        creatorId
        productId
        skuId
        skuName
        skuImageUrl
        sampleWorkStatus
        partnerName
        sampleType
        sourceCollaboration { affiliateCollaborationId type platformCollaborationId name campaignId campaignName }
        reviewDisposition
        reviewDispositionRevision
        merchantReviewDecision
        merchantReviewExecutionMode
        merchantReviewRejectReason
        merchantReviewRejectReasonExplanation
        merchantReviewNote
        merchantReviewDecidedAt
        merchantReviewActorType
        merchantReviewActor {
          kind
          displayName
          businessDeveloperId
        }
        merchantReviewByShopRules
        platformStatus
        platformFulfillmentStatus
        updatedAt
      }
      productSummaries {
        shopId
        product {
          productId
          title
          coverImage
          status
          priceMin
          priceMax
          skus { skuId skuName sellerSku price currency }
        }
      }
    }
  }
`;

export const EDIT_AFFILIATE_OPEN_COLLABORATION_SETTINGS_MUTATION = gql`
  mutation EditAffiliateOpenCollaborationSettings(
    $input: EditAffiliateOpenCollaborationSettingsInput!
  ) {
    editAffiliateOpenCollaborationSettings(input: $input) {
      settings {
        autoAddProduct {
          enable
          commissionRate
        }
      }
    }
  }
`;

export const AFFILIATE_OPEN_COLLABORATION_SETTINGS_QUERY = gql`
  query AffiliateOpenCollaborationSettings($shopId: ID!) {
    affiliateOpenCollaborationSettings(shopId: $shopId) {
      autoAddProduct {
        enable
        commissionRate
      }
    }
  }
`;

export const CREATE_AFFILIATE_OPEN_COLLABORATION_MUTATION = gql`
  ${AFFILIATE_COLLABORATION_FIELDS_FRAGMENT}
  mutation CreateAffiliateOpenCollaboration($input: CreateAffiliateOpenCollaborationInput!) {
    createAffiliateOpenCollaboration(input: $input) {
      collaboration { ...AffiliateCollaborationFields }
    }
  }
`;

export const EDIT_AFFILIATE_OPEN_COLLABORATION_SAMPLE_RULE_MUTATION = gql`
  ${AFFILIATE_COLLABORATION_FIELDS_FRAGMENT}
  mutation EditAffiliateOpenCollaborationSampleRule($input: EditAffiliateOpenCollaborationSampleRuleInput!) {
    editAffiliateOpenCollaborationSampleRule(input: $input) {
      collaboration { ...AffiliateCollaborationFields }
      sampleRule {
        productId
        status
        sampleQuota
        availableQuantity
        isSampleTimeUnlimited
        startTime
        endTime
        thresholds {
          minimumFollowerCount
          minimumGmv
          avgEcVideoViews
          categoryIds
          predictedFulfillmentRank
        }
      }
    }
  }
`;

export const REMOVE_AFFILIATE_OPEN_COLLABORATION_MUTATION = gql`
  ${AFFILIATE_COLLABORATION_FIELDS_FRAGMENT}
  mutation RemoveAffiliateOpenCollaboration($input: RemoveAffiliateOpenCollaborationInput!) {
    removeAffiliateOpenCollaboration(input: $input) {
      collaboration { ...AffiliateCollaborationFields }
      terminatedEffectiveTime
    }
  }
`;

export const CREATE_AFFILIATE_TARGET_COLLABORATION_MUTATION = gql`
  ${AFFILIATE_COLLABORATION_FIELDS_FRAGMENT}
  mutation CreateAffiliateTargetCollaboration($input: CreateAffiliateTargetCollaborationInput!) {
    createAffiliateTargetCollaboration(input: $input) {
      collaboration { ...AffiliateCollaborationFields }
      providerResult {
        targetCollaborationId
        invalidOpenIdList
        invalidProductIdList
        targetCollaborationConflicts { creatorUserOpenId productId }
      }
    }
  }
`;

export const UPDATE_AFFILIATE_TARGET_COLLABORATION_MUTATION = gql`
  ${AFFILIATE_COLLABORATION_FIELDS_FRAGMENT}
  mutation UpdateAffiliateTargetCollaboration($input: UpdateAffiliateTargetCollaborationInput!) {
    updateAffiliateTargetCollaboration(input: $input) {
      collaboration { ...AffiliateCollaborationFields }
      providerResult {
        targetCollaborationConflicts { creatorUserOpenId productId }
        updateFailed {
          removeCreatorOpenIds
          removeProductIds
          addCreatorOpenIds
          invalidOpenIdList
          invalidProductIdList
          name
          endTime
          addProducts { id productId commissionRate }
          changeCommissions { id productId commissionRate }
          sellerContactInfo { email phoneNumber whatsapp telegram line }
        }
      }
    }
  }
`;

export const REMOVE_AFFILIATE_TARGET_COLLABORATION_MUTATION = gql`
  ${AFFILIATE_COLLABORATION_FIELDS_FRAGMENT}
  mutation RemoveAffiliateTargetCollaboration($input: RemoveAffiliateTargetCollaborationInput!) {
    removeAffiliateTargetCollaboration(input: $input) {
      collaboration { ...AffiliateCollaborationFields }
    }
  }
`;

export const AFFILIATE_ML_INSIGHTS_QUERY = gql`
  query AffiliateMlInsights($input: AffiliateMlInsightsInput) {
    affiliateMlInsights(input: $input) {
      automaticExpectedSalesSelection {
        selectionBasis
        requestedTenantScope
        effectiveTenantScope
        outperformanceProbability
        dataFoundationLevel
        evaluationSampleCount
      }
      modelAvailability {
        modelFamily
        modelStage
        status
        featureTemporalBasis
        requestedTenantScope
        requestedTenantId
        effectiveTenantScope
        effectiveTenantId
        modelVersionKey
        bentomlTag
        contractHash
        contractStatus
        trainedAt
        reason
        evaluationSummary {
          comparisonAvailable
          historicalApplicationCount
          historicalSelectedCount
          modelSelectedCount
          selectionDifferenceCount
          historicalExpectedUnits
          modelExpectedUnits
          expectedSalesLiftRatio
          outperformanceProbability
          dataFoundationLevel
          expectedSalesLiftRatioPrimaryRangeLevel
          expectedSalesLiftRatioPrimaryRangeLowerBound
          expectedSalesLiftRatioPrimaryRangeUpperBound
          sameBudgetComparison {
            historicalApprovalRate
            historicalActualObservedCount
            modelSelectedHistoricalRejectedCount
            modelRejectedHistoricalSelectedCount
            historicalActualUnitsHistogram {
              key
              label
              count
            }
            historicalExpectedUnitsHistogram {
              key
              label
              count
            }
            modelExpectedUnitsHistogram {
              key
              label
              count
            }
          }
          sameThresholdComparison {
            minimumExpectedSalesUnits
            historicalQualifiedCount
            modelQualifiedCount
            modelQualifiedHistoricalRejectedCount
            belowThresholdCount
            qualifiedCreatorLiftRatio
            historicalExpectedUnitsHistogram {
              key
              label
              count
            }
            modelExpectedUnitsHistogram {
              key
              label
              count
            }
            belowThresholdModelExpectedUnitsHistogram {
              key
              label
              count
            }
          }
        }
      }
    }
  }
`;

export const AFFILIATE_ML_INSIGHTS_BULK_QUERY = gql`
  query AffiliateMlInsightsBulk($input: AffiliateMlInsightsBulkInput!) {
    affiliateMlInsightsBulk(input: $input) {
      items {
        shopId
        modelScope
        automaticExpectedSalesSelection {
          selectionBasis
          requestedTenantScope
          effectiveTenantScope
          outperformanceProbability
          dataFoundationLevel
          evaluationSampleCount
        }
        modelAvailability {
          modelFamily
          modelStage
          status
          featureTemporalBasis
          requestedTenantScope
          requestedTenantId
          effectiveTenantScope
          effectiveTenantId
          modelVersionKey
          bentomlTag
          contractHash
          contractStatus
          trainedAt
          reason
          evaluationSummary {
            comparisonAvailable
            historicalApplicationCount
            historicalSelectedCount
            modelSelectedCount
            selectionDifferenceCount
            historicalExpectedUnits
            modelExpectedUnits
            expectedSalesLiftRatio
            outperformanceProbability
            dataFoundationLevel
            expectedSalesLiftRatioPrimaryRangeLevel
            expectedSalesLiftRatioPrimaryRangeLowerBound
            expectedSalesLiftRatioPrimaryRangeUpperBound
            sameBudgetComparison {
              historicalApprovalRate
              historicalActualObservedCount
              modelSelectedHistoricalRejectedCount
              modelRejectedHistoricalSelectedCount
              historicalActualUnitsHistogram {
                key
                label
                count
              }
              historicalExpectedUnitsHistogram {
                key
                label
                count
              }
              modelExpectedUnitsHistogram {
                key
                label
                count
              }
            }
            sameThresholdComparison {
              minimumExpectedSalesUnits
              historicalQualifiedCount
              modelQualifiedCount
              modelQualifiedHistoricalRejectedCount
              belowThresholdCount
              qualifiedCreatorLiftRatio
              historicalExpectedUnitsHistogram {
                key
                label
                count
              }
              modelExpectedUnitsHistogram {
                key
                label
                count
              }
              belowThresholdModelExpectedUnitsHistogram {
                key
                label
                count
              }
            }
          }
        }
      }
    }
  }
`;

export const AFFILIATE_APPROVAL_POLICIES_QUERY = gql`
  query AffiliateApprovalPolicies($input: ReadAffiliateApprovalPoliciesInput!) {
    affiliateApprovalPolicies(input: $input) {
      id
      userId
      action
      sampleReviewDecisions
      manualTagIds
      excludedManualTagIds
      sampleTiers
      excludedSampleTiers
      campaignIds
      productIds
      reason
      enabled
      createdAt
      updatedAt
    }
  }
`;

export const AFFILIATE_POLICY_CONTEXT_QUERY = gql`
  query AffiliatePolicyContext {
    affiliateApprovalPolicyContext {
      shops {
        shopId
        shopName
        campaigns {
          id
          shopId
          name
          status
          updatedAt
        }
      }
    }
  }
`;

/** ADR-101 Creator performance snapshot fields, shared by the list, detail and export. */
export const AFFILIATE_CREATOR_PERFORMANCE_FRAGMENTS = gql`
  fragment AffiliateCreatorPerformanceRollupFields on AffiliateCreatorPerformanceRollup {
    lastContentDate
    lastOrderDate
    lastSampleShippedDate
    shippedSampleCount
    contentCount90d
    orderCount90d
    netGmvUsd90d
    shopCount
  }

  fragment AffiliateCreatorShopPerformanceFields on AffiliateCreatorShopPerformanceSnapshot {
    lastContentDate
    lastOrderDate
    lastSampleShippedDate
    shippedSampleCount
    contentCount90d
    orderCount90d
    netGmvUsd90d
    netGmvNative90d
    gmvNativeCurrency
  }
`;

/**
 * Per-shop "data as of" time of the Creator performance snapshot. A Creator's own
 * snapshot timestamp only says when its values last changed, so it is never the caption.
 */
export const AFFILIATE_CREATOR_PERFORMANCE_PROJECTION_STATES_QUERY = gql`
  query AffiliateCreatorPerformanceProjectionStates($shopIds: [ID!]) {
    affiliateCreatorPerformanceProjectionStates(shopIds: $shopIds) {
      shopId
      sourceCutoffAt
      windowEndDate
    }
  }
`;

export const AFFILIATE_CREATORS_QUERY = gql`
  ${AFFILIATE_CREATOR_PERFORMANCE_FRAGMENTS}
  query AffiliateCreators($input: ReadAffiliateCreatorsInput!) {
    affiliateCreators(input: $input) {
      offset
      limit
      hasMore
      items {
        creatorId
        market
        creatorPerformance {
          id
          market
          observedAt
          sourceType
          preciseDataAuthorized
          followerCount
          categoryIds
          gmv {
            amount
            currency
            minimumAmount
            maximumAmount
            window
            precision
          }
          videoGmv {
            amount
            currency
            minimumAmount
            maximumAmount
            window
            precision
          }
          liveGmv {
            amount
            currency
            minimumAmount
            maximumAmount
            window
            precision
          }
          gpm {
            amount
            currency
            minimumAmount
            maximumAmount
            window
            precision
          }
          unitsSold
          videoCount
          liveCount
          averageVideoViews
          engagementRate
          postRate
          pps
          ratingScore
          contentWindow
        }
        needsAttention
        activeCollaborationCount
        activeSampleApplicationCount
        lastInteractionAt
        shopState {
          shopId
          sampleTier
          lastContactedAt
          lastInvitedAt
          lastQualifiedAt
        }
        creatorRelation {
          id
          creatorId
          businessDeveloperId
          operationalConfigRevision
          blocked
          blockedShopIds
          manualTagIds
          systemTags
          manualTags {
            id
            name
            sensitive
            updatedAt
          }
          highestSampleTier
          committedCheckpointId
          committedEventCursor
          lifecycleEventSequence
          agendaItems {
            key
            owner
            sourceType
            workKind
            requiredAction
            shopId
            affiliateCollaborationId
            sampleApplicationRecordId
            proposalId
            reasons
            nextActionAt
            boundaryEventCursor
            updatedAt
          }
          workSummary {
            agentRequiredCount
            staffRequiredCount
            externalWaitingCount
            nextActionAt
          }
          performanceSnapshot {
            ...AffiliateCreatorPerformanceRollupFields
          }
          shopStates {
            shopId
            sampleTier
            lastContactedAt
            lastInvitedAt
            lastQualifiedAt
            performanceSnapshot {
              ...AffiliateCreatorShopPerformanceFields
            }
          }
          updatedAt
        }
        creatorProfile {
          id
          platform
          creatorOpenId
          creatorImId
          username
          nickname
          avatarUrl
          bioDescription
          profileTtUri
          firstObservedAt
          lastObservedAt
          updatedAt
        }
        latestAffiliateCollaboration {
          id
          userId
          shopId
          creatorIds
          creatorOpenIds
          productIds
          type
          status
          platformCollaborationId
          campaignId
          commissionRate
          effectiveTime
          platformUpdatedAt
          firstObservedAt
          lastObservedAt
          projectionRevision
          lastSyncSource
          updatedAt
        }
        latestPendingProposal {
          id
          type
          status
          operatorSummary
          updatedAt
          policySnapshot {
            requiresApproval
            matchedPolicyIds
            reasons
            action
          }
          reviewSource
          humanReviewRequest {
            reason
            question
          }
          messageIntent {
            creatorId
            creatorOpenId
            preferredChannel
            emailSubject
            subjectHash
            subjectLength
            parts {
              kind
              text
              textHash
              textLength
              draftAssetId
              caption
              captionHash
              captionLength
              emailDisposition
              fileName
              mimeType
              sizeBytes
              sha256
              productId
              targetCollaborationId
              sampleApplicationId
            }
          }
          sampleReviewIntent {
            sampleApplicationRecordId
            platformApplicationId
            reviewDispositionRevision
            executionMode
            decision
            rejectReason
            rejectReasonExplanation
          }
        }
        latestSampleApplicationRecord {
          id
          platformApplicationId
          creatorId
          productId
          skuId
          skuName
          skuImageUrl
          sampleWorkStatus
          partnerName
          sampleType
          sourceCollaboration { affiliateCollaborationId type platformCollaborationId name campaignId campaignName }
          reviewDisposition
          platformStatus
          observedContentCount
          latestObservedContentAt
          updatedAt
        }
      }
    }
  }
`;

export const AFFILIATE_CREATOR_RELATIONSHIP_DETAIL_QUERY = gql`
  ${AFFILIATE_CREATOR_PERFORMANCE_FRAGMENTS}
  query AffiliateCreatorRelationshipDetail($input: AffiliateCreatorRelationshipDetailInput!) {
    affiliateCreatorRelationshipDetail(input: $input) {
      viewerCanPerformDailyOperations
      viewerCanEditCreatorConfiguration
      includedShopIds
      lastContactedAt
      lastBusinessActivityAt
      counts {
        agendaItemCount
        activeSampleApplicationCount
        sampleApplicationCount
        activePlatformCollaborationCount
        platformCollaborationCount
        pendingProposalCount
        proposalCount
        lifecycleEventCount
        contentCount
      }
      shopActivitySummaries {
        shopId
        lastContactedAt
        lastBusinessActivityAt
        agendaItemCount
        sampleApplicationCount
        platformCollaborationCount
        pendingProposalCount
        contentCount
      }
      creator {
        id
        platform
        creatorOpenId
        creatorImId
        username
        nickname
        avatarUrl
        bioDescription
        profileTtUri
        firstObservedAt
        lastObservedAt
        updatedAt
      }
      performance {
        id
        market
        sourceShopId
        observedAt
        sourceType
        preciseDataAuthorized
        followerCount
        categoryIds
        gmv {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        videoGmv {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        liveGmv {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        gpm {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        unitsSold
        videoCount
        liveCount
        averageVideoViews
        engagementRate
        postRate
        pps
        ratingScore
        contentWindow
      }
      businessDeveloper {
        id
        displayName
        agentAssistanceMode
        archivedAt
      }
      protection {
        id
        creatorId
        creatorOpenId
        username
        businessDeveloperId
        note
        source
        createdAt
        updatedAt
      }
      creatorRelationship {
        id
        creatorId
        sellerProvidedUid
        sellerNote
        activeSampleApplicationRecordIds
        businessDeveloperId
        operationalConfigRevision
        blocked
        blockedShopIds
        manualTagIds
        systemTags
        manualTags {
          id
          name
          sensitive
          updatedAt
        }
        highestSampleTier
        lastInboundAt
        lastInboundChannel
        lastOutboundAt
        stateUpdatedAt
        committedCheckpointId
        committedEventCursor
        lifecycleEventSequence
        agendaItems {
          key
          owner
          sourceType
          workKind
          requiredAction
          shopId
          affiliateCollaborationId
          sampleApplicationRecordId
          productId
          proposalId
          reasons
          nextActionAt
          boundaryEventCursor
          updatedAt
        }
        workSummary {
          agentRequiredCount
          staffRequiredCount
          externalWaitingCount
          nextActionAt
        }
        performanceSnapshot {
          ...AffiliateCreatorPerformanceRollupFields
        }
        shopStates {
          shopId
          sampleTier
          lastContactedAt
          lastInvitedAt
          lastQualifiedAt
          performanceSnapshot {
            ...AffiliateCreatorShopPerformanceFields
          }
        }
        updatedAt
      }
    }
  }
`;

/** One posted TikTok content (video or LIVE) as every content read returns it. */
export const AFFILIATE_SAMPLE_CONTENT_FRAGMENT = gql`
  fragment AffiliateSampleContentFields on AffiliateSampleContent {
    id
    shopId
    sampleApplicationRecordId
    platformContentId
    productId
    contentFormat
    contentCreatedAt
    tiktokUrl
    coverImageUrl
    description
    viewCount
    likeCount
    commentCount
    paidOrderCount
    lastLookupObservedAt
  }
`;

export const AFFILIATE_RELATIONSHIP_SAMPLE_APPLICATIONS_QUERY = gql`
  ${AFFILIATE_SAMPLE_CONTENT_FRAGMENT}
  query AffiliateRelationshipSampleApplications($input: AffiliateRelationshipEntityPageInput!) {
    affiliateRelationshipSampleApplications(input: $input) {
      hasMore
      nextCursor
      contentPreviews {
        ...AffiliateSampleContentFields
      }
      productSummaries {
        shopId
        product {
          productId
          title
          coverImage
          status
          priceMin
          priceMax
          skus {
            skuId
            skuName
            sellerSku
            price
            currency
          }
        }
      }
      items {
        id
        userId
        shopId
        platformApplicationId
        creatorRelationshipId
        creatorId
        creatorOpenId
        productId
        skuId
        skuName
        skuImageUrl
        affiliateCollaborationId
        collaborationLinkBasis
        collaborationType
        platformCollaborationId
        platformTargetCollaborationId
        platformOpenCollaborationId
        commissionRate
        sampleWorkStatus
        partnerName
        sampleType
        sourceCollaboration {
          affiliateCollaborationId
          type
          platformCollaborationId
          name
          campaignId
          campaignName
        }
        platformStatus
        platformFulfillmentStatus
        approveExpirationAt
        firstObservedAt
        lastObservedAt
        providerEventAt
        projectionRevision
        reviewDisposition
        reviewDispositionRevision
        merchantReviewDecision
        merchantReviewExecutionMode
        merchantReviewRejectReason
        merchantReviewRejectReasonExplanation
        merchantReviewNote
        merchantReviewDecidedAt
        merchantReviewActorType
        merchantReviewActor {
          kind
          displayName
          businessDeveloperId
        }
        merchantReviewByShopRules
        order {
          platformOrderId
          status
          trackingSyncedAt
          latestTrackingEventAt
          latestTrackingEventActionCode
          latestTrackingEventDescription
          trackingEvents {
            actionCode
            description
            updateTimeMillis
          }
          trackingNumber
          carrier
        }
        trackingNumber
        carrier
        shippedAt
        deliveredAt
        observedContentCount
        latestObservedContentAt
        latestObservedContentId
        latestObservedContentFormat
        latestObservedContentUrl
        latestObservedContentViewCount
        latestObservedContentPaidOrderCount
        updatedAt
      }
    }
  }
`;

export const AFFILIATE_RELATIONSHIP_CONTENTS_QUERY = gql`
  ${AFFILIATE_SAMPLE_CONTENT_FRAGMENT}
  query AffiliateRelationshipContents($input: AffiliateRelationshipContentPageInput!) {
    affiliateRelationshipContents(input: $input) {
      hasMore
      nextCursor
      items {
        ...AffiliateSampleContentFields
      }
      productSummaries {
        shopId
        product {
          productId
          title
          coverImage
        }
      }
    }
  }
`;

export const AFFILIATE_SAMPLE_APPLICATION_STATE_QUERY = gql`
  query AffiliateSampleApplicationState(
    $creatorRelationshipId: ID!
    $sampleApplicationRecordId: ID!
  ) {
    affiliateSampleApplicationState(
      creatorRelationshipId: $creatorRelationshipId
      sampleApplicationRecordId: $sampleApplicationRecordId
    ) {
      found
      sampleApplication {
        id
        userId
        shopId
        platformApplicationId
        creatorRelationshipId
        creatorId
        creatorOpenId
        productId
        skuId
        skuName
        skuImageUrl
        affiliateCollaborationId
        collaborationLinkBasis
        collaborationType
        platformCollaborationId
        platformTargetCollaborationId
        platformOpenCollaborationId
        commissionRate
        sampleWorkStatus
        partnerName
        sampleType
        sourceCollaboration {
          affiliateCollaborationId
          type
          platformCollaborationId
          name
          campaignId
          campaignName
        }
        reviewDisposition
        platformStatus
        platformFulfillmentStatus
        approveExpirationAt
        firstObservedAt
        lastObservedAt
        providerEventAt
        projectionRevision
        merchantReviewDecidedAt
        merchantReviewActorType
        merchantReviewActor {
          kind
          displayName
          businessDeveloperId
        }
        merchantReviewByShopRules
        order {
          platformOrderId
          status
          trackingSyncedAt
          latestTrackingEventAt
          latestTrackingEventActionCode
          latestTrackingEventDescription
          trackingEvents {
            actionCode
            description
            updateTimeMillis
          }
          trackingNumber
          carrier
        }
        trackingNumber
        carrier
        shippedAt
        deliveredAt
        observedContentCount
        latestObservedContentAt
        latestObservedContentId
        latestObservedContentFormat
        latestObservedContentUrl
        latestObservedContentViewCount
        latestObservedContentPaidOrderCount
        updatedAt
      }
    }
  }
`;

export const AFFILIATE_RELATIONSHIP_PLATFORM_COLLABORATIONS_QUERY = gql`
  query AffiliateRelationshipPlatformCollaborations($input: AffiliateRelationshipEntityPageInput!) {
    affiliateRelationshipPlatformCollaborations(input: $input) {
      hasMore
      nextCursor
      productSummaries {
        shopId
        product {
          productId
          title
          coverImage
          status
          priceMin
          priceMax
          skus {
            skuId
            skuName
            sellerSku
            price
            currency
          }
        }
      }
      items {
        sources
        collaboration {
          id
          userId
          shopId
          campaignId
          type
          platformCollaborationId
          status
          name
          creatorIds
          creatorOpenIds
          productIds
          commissionRate
          products {
            productId
            collaborationStatus
            commission {
              rate
              shopAdsCommissionRate
            }
          }
          effectiveTime
          platformUpdatedAt
          firstObservedAt
          lastObservedAt
          lastSyncSource
          projectionRevision
          createdAt
          updatedAt
        }
      }
    }
  }
`;

export const AFFILIATE_PRODUCT_SUMMARIES_QUERY = gql`
  query AffiliateProductSummaries($input: AffiliateProductSummaryBatchInput!) {
    affiliateProductSummaries(input: $input) {
      shopId
      product {
        productId
        title
        coverImage
        status
        priceMin
        priceMax
        skus {
          skuId
          skuName
          sellerSku
          price
          currency
        }
      }
    }
  }
`;

/**
 * The products of a Campaign's shop (ADR-118). Campaign access, not `VIEW`, is
 * what the Campaign page needs: a BD or a region admin holding `CAMPAIGN` reads
 * its Campaigns' products through this query and never through
 * `affiliateProductSummaries`.
 */
export const AFFILIATE_CAMPAIGN_PRODUCT_SUMMARIES_QUERY = gql`
  query AffiliateCampaignProductSummaries($input: AffiliateProductSummaryBatchInput!) {
    affiliateCampaignProductSummaries(input: $input) {
      shopId
      product {
        productId
        title
        coverImage
        status
        priceMin
        priceMax
        skus {
          skuId
          skuName
          sellerSku
          price
          currency
        }
      }
    }
  }
`;

export const AFFILIATE_CREATOR_PROFILE_QUERY = gql`
  query AffiliateCreatorProfile($input: AffiliateCreatorProfileInput!) {
    affiliateCreatorProfile(input: $input) {
      freshnessStatus
      market
      dataUpdatedAt
      refreshAttemptedAt
      refreshShopId
      refreshErrorCode
      refreshErrorMessage
      creator {
        id
        platform
        creatorOpenId
        creatorImId
        username
        nickname
        avatarUrl
        bioDescription
        profileTtUri
        firstObservedAt
        lastObservedAt
        updatedAt
      }
      performance {
        details {
          observedAt
          followerAge {
            key
            share
          }
          followerGender {
            key
            share
          }
          followerLocation {
            key
            share
          }
          categoryGmvDistribution {
            key
            share
          }
          contentGmvDistribution {
            key
            share
          }
          brandCollaborationCount
          promotedProductCount
          averageCommissionRate
          averageVideoLikeCount
          averageVideoCommentCount
          averageVideoShareCount
          averageLiveViewCount
          averageLiveLikeCount
          averageLiveCommentCount
          averageLiveShareCount
          liveEngagementRate
          videoEngagementRate
          averageGmvPerBuyer {
            amount
            currency
            minimumAmount
            maximumAmount
          }
          productOriginalPriceRange {
            amount
            currency
            minimumAmount
            maximumAmount
          }
          liveGpm {
            amount
            currency
            minimumAmount
            maximumAmount
          }
          videoGpm {
            amount
            currency
            minimumAmount
            maximumAmount
          }
        }
        id
        market
        observedAt
        sourceType
        preciseDataAuthorized
        followerCount
        categoryIds
        gmv {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        videoGmv {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        liveGmv {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        gpm {
          amount
          currency
          minimumAmount
          maximumAmount
          window
          precision
        }
        unitsSold
        videoCount
        liveCount
        averageVideoViews
        engagementRate
        postRate
        pps
        ratingScore
        contentWindow
      }
    }
  }
`;

export const AFFILIATE_CREATOR_CONTACT_STATE_QUERY = gql`
  query AffiliateCreatorContactState($input: AffiliateCreatorContactStateInput!) {
    affiliateCreatorContactState(input: $input) {
      defaultOutboundChannel
      hasUsableEmailContact
      hasUsableWhatsAppContact
      businessDeveloper {
        id
        displayName
      }
      whatsAppAccounts {
        id
        displayName
        phoneNumber
        status
        provider
        outboundSendBlockedUntil
      }
      emailAccounts {
        id
        displayName
        emailAddress
        sharedMailboxAddress
        status
        provider
      }
      preferredWhatsAppAccount {
        id
      }
      preferredEmailAccount {
        id
      }
      channelContacts {
        id
        accountLabel
        creatorRelationshipId
        accountBindingId
        businessDeveloperId
        channel
        creatorEmail
        creatorPhone
        customAlias
        effectiveAlias
        source
        status
        verifiedAt
        lastInboundAt
        lastOutboundAt
        lastObservedAt
      }
      creatorRelationship {
        id
      }
    }
  }
`;

export const SET_AFFILIATE_CREATOR_EMAIL_MUTATION = gql`
  mutation SetAffiliateCreatorEmail($input: SetCreatorEmailContactInput!) {
    setAffiliateCreatorEmail(input: $input) {
      id
    }
  }
`;

export const SET_AFFILIATE_CREATOR_WHATSAPP_MUTATION = gql`
  mutation SetAffiliateCreatorWhatsApp($input: SetCreatorWhatsAppContactInput!) {
    setAffiliateCreatorWhatsApp(input: $input) {
      creatorPhone
      creatorRegion
      creatorRegionSource
      creatorRelationship {
        id
      }
    }
  }
`;

export const CREATOR_MANUAL_TAGS_QUERY = gql`
  query CreatorManualTags($input: ReadCreatorManualTagsInput) {
    creatorManualTags(input: $input) {
      id
      name
      sensitive
      updatedAt
    }
  }
`;

export const AFFILIATE_CREATOR_SYSTEM_TAG_DEFINITIONS_QUERY = gql`
  query AffiliateCreatorSystemTagDefinitions {
    affiliateCreatorSystemTagDefinitions {
      tag
      name
      description
      agentCanAdd
      agentCanRemove
      blocksCampaignOutreach
    }
  }
`;

export const CREATE_CREATOR_MANUAL_TAG_MUTATION = gql`
  mutation CreateCreatorManualTag($input: CreateCreatorManualTagInput!) {
    createCreatorManualTag(input: $input) {
      id
      name
      sensitive
      updatedAt
    }
  }
`;

export const RENAME_CREATOR_MANUAL_TAG_MUTATION = gql`
  mutation RenameCreatorManualTag($input: RenameCreatorManualTagInput!) {
    renameCreatorManualTag(input: $input) {
      id
      name
      sensitive
      updatedAt
    }
  }
`;

/**
 * Read-only cost of deleting one tag. Deletion cascades across creators and
 * approval policies, so the confirmation needs these counts before the seller
 * commits — never after.
 */
export const CREATOR_MANUAL_TAG_USAGE_QUERY = gql`
  query CreatorManualTagUsage($tagId: ID!) {
    creatorManualTagUsage(tagId: $tagId) {
      manualTagId
      creatorRelationshipCount
      approvalPolicyMatchCount
      approvalPolicyExclusionCount
      approvalPolicyDisableCount
    }
  }
`;

export const DELETE_CREATOR_MANUAL_TAG_MUTATION = gql`
  mutation DeleteCreatorManualTag($tagId: ID!) {
    deleteCreatorManualTag(tagId: $tagId) {
      manualTagId
      creatorRelationshipsDetached
      approvalPolicyMatchesStripped
      approvalPolicyExclusionsStripped
      approvalPoliciesDisabled
    }
  }
`;

const CREATOR_RELATIONSHIP_MANUAL_TAG_RESULT = `
    id
    creatorId
    manualTagIds
    systemTags
    manualTags {
      id
      name
      sensitive
      updatedAt
    }
    highestSampleTier
    updatedAt
`;

export const ASSIGN_CREATOR_RELATIONSHIP_TAG_MUTATION = gql`
  mutation AssignCreatorRelationshipTag($input: CreatorRelationshipManualTagInput!) {
    assignCreatorRelationshipTag(input: $input) {
      ${CREATOR_RELATIONSHIP_MANUAL_TAG_RESULT}
    }
  }
`;

export const REMOVE_CREATOR_RELATIONSHIP_TAG_MUTATION = gql`
  mutation RemoveCreatorRelationshipTag($input: CreatorRelationshipManualTagInput!) {
    removeCreatorRelationshipTag(input: $input) {
      ${CREATOR_RELATIONSHIP_MANUAL_TAG_RESULT}
    }
  }
`;

export const ASSIGN_CREATOR_RELATIONSHIP_SYSTEM_TAG_MUTATION = gql`
  mutation AssignCreatorRelationshipSystemTag($input: CreatorRelationshipSystemTagInput!) {
    assignCreatorRelationshipSystemTag(input: $input) {
      ${CREATOR_RELATIONSHIP_MANUAL_TAG_RESULT}
    }
  }
`;

export const REMOVE_CREATOR_RELATIONSHIP_SYSTEM_TAG_MUTATION = gql`
  mutation RemoveCreatorRelationshipSystemTag($input: CreatorRelationshipSystemTagInput!) {
    removeCreatorRelationshipSystemTag(input: $input) {
      ${CREATOR_RELATIONSHIP_MANUAL_TAG_RESULT}
    }
  }
`;

export const WRITE_AFFILIATE_APPROVAL_POLICY_MUTATION = gql`
  mutation WriteAffiliateApprovalPolicy($input: WriteAffiliateApprovalPolicyInput!) {
    writeAffiliateApprovalPolicy(input: $input) {
      id
      userId
      action
      sampleReviewDecisions
      manualTagIds
      excludedManualTagIds
      sampleTiers
      excludedSampleTiers
      campaignIds
      productIds
      reason
      enabled
      createdAt
      updatedAt
    }
  }
`;

export const DELETE_AFFILIATE_APPROVAL_POLICY_MUTATION = gql`
  mutation DeleteAffiliateApprovalPolicy($id: String!) {
    deleteAffiliateApprovalPolicy(id: $id)
  }
`;

export const AFFILIATE_MESSAGE_TARGET_COLLABORATION_FRAGMENT = gql`
  fragment AffiliateMessageTargetCollaboration on AffiliateMessageTargetCollaboration {
    id
    shopId
    type
    status
    platformCollaborationId
    productIds
    name
    message
    startTime
    endTime
    lastObservedAt
    platformUpdatedAt
    freeSampleRule {
      hasFreeSample
      isSampleApprovalExempt
    }
    sellerContactInfo {
      email
    }
    products {
      id
      productId
      title
      mainImageUrl
      imageUrl
      status
      collaborationStatus
      commission {
        rate
        shopAdsCommissionRate
      }
    }
  }
`;

export const AFFILIATE_MESSAGE_CARD_ENTITY_FRAGMENT = gql`
  fragment AffiliateMessageCardEntities on AffiliateHistoryPart {
    platformSampleApplicationId
    cardRefreshToken
    productSummary {
      productId
      title
      coverImage
      status
      priceMin
      priceMax
      skus {
        skuId
        skuName
        sellerSku
        price
        currency
      }
    }
    sampleApplication {
      id
      shopId
      creatorRelationshipId
      platformApplicationId
      productId
      skuId
      skuName
      skuImageUrl
      sampleWorkStatus
      partnerName
      sampleType
      sourceCollaboration {
        affiliateCollaborationId
        type
        platformCollaborationId
        name
        campaignId
        campaignName
      }
      reviewDisposition
      platformStatus
      commissionRate
      observedContentCount
      updatedAt
      lastObservedAt
      firstObservedAt
      shippedAt
      deliveredAt
      carrier
      trackingNumber
      latestObservedContentId
      latestObservedContentAt
      latestObservedContentViewCount
      affiliateCollaborationId
      platformCollaborationId
      platformTargetCollaborationId
      platformOpenCollaborationId
      order {
        platformOrderId
        trackingNumber
        carrier
        status
        trackingSyncedAt
        latestTrackingEventAt
        latestTrackingEventDescription
        latestTrackingEventActionCode
        trackingEvents {
          actionCode
          description
          updateTimeMillis
        }
      }
    }
  }
`;

export const REFRESH_AFFILIATE_MESSAGE_CARDS_MUTATION = gql`
  mutation RefreshAffiliateMessageCards($input: RefreshAffiliateMessageCardsInput!) {
    refreshAffiliateMessageCards(input: $input)
  }
`;

export const REFRESH_AFFILIATE_MESSAGE_TARGET_COLLABORATION_MUTATION = gql`
  ${AFFILIATE_MESSAGE_TARGET_COLLABORATION_FRAGMENT}
  mutation RefreshAffiliateMessageTargetCollaboration($input: RefreshAffiliateMessageTargetCollaborationInput!) {
    refreshAffiliateMessageTargetCollaboration(input: $input) { ...AffiliateMessageTargetCollaboration }
  }
`;

export const AFFILIATE_RELATIONSHIP_TIMELINE_QUERY = gql`
  ${AFFILIATE_MESSAGE_TARGET_COLLABORATION_FRAGMENT}
  ${AFFILIATE_MESSAGE_CARD_ENTITY_FRAGMENT}
  query AffiliateRelationshipTimeline($input: AffiliateRelationshipTimelineInput!) {
    affiliateRelationshipTimeline(input: $input) {
      limit
      readAt
      realItemCount
      hasOlder
      olderCursor
      items {
        id
        kind
        occurredAt
        actorType
        actorRole
        actor {
          kind
          displayName
          businessDeveloperId
        }
        sentBy {
          kind
          displayName
          businessDeveloperId
        }
        summary
        relatedIds {
          shopId
          creatorId
          affiliateCollaborationId
          sampleApplicationRecordId
          platformApplicationId
          actionProposalId
          lifecycleEventId
          productId
        }
        message {
          channel
          direction
          textPreview
          messageRef
          parts {
            ...AffiliateMessageCardEntities
            kind
            text
            attachmentRef
            fileName
            mimeType
            sizeBytes
            width
            height
            durationMs
            inline
            caption
            agentReadable
            productId
            targetCollaborationId
            targetCollaborationRefreshToken
            targetCollaboration { ...AffiliateMessageTargetCollaboration }
            sampleApplicationId
            providerType
            summary
          }
          messageType
          subject
          channelLabel
          shopName
          accountLabel
        }
        businessEvent {
          lifecycleEventId
          eventType
          entityType
          entityId
          fromStage
          toStage
          actorRole
          displaySummary
          manualTagName
          manualTagDeletedFromCatalog
          systemTag
          samplePlatformStatus
        }
        actionEvent {
          lifecycleEventId
          eventType
          entityType
          entityId
          fromStage
          toStage
          actorRole
          displaySummary
          manualTagName
          manualTagDeletedFromCatalog
          systemTag
          samplePlatformStatus
        }
        timePassed {
          fromAt
          toAt
          durationSeconds
          durationHuman
          basis
        }
      }
    }
  }
`;

export const AFFILIATE_CREATOR_MESSAGE_HISTORY_QUERY = gql`
  ${AFFILIATE_MESSAGE_TARGET_COLLABORATION_FRAGMENT}
  ${AFFILIATE_MESSAGE_CARD_ENTITY_FRAGMENT}
  query AffiliateCreatorMessageHistory($input: AffiliateCreatorMessageHistoryInput!) {
    affiliateCreatorMessageHistory(input: $input) {
      limit
      offset
      hasMore
      nextOffset
      items {
        channel
        direction
        messageRef
        parts {
          ...AffiliateMessageCardEntities
          kind
          text
          attachmentRef
          fileName
          mimeType
          sizeBytes
          width
          height
          durationMs
          inline
          caption
          agentReadable
          productId
          targetCollaborationId
          targetCollaborationRefreshToken
          targetCollaboration { ...AffiliateMessageTargetCollaboration }
          sampleApplicationId
          providerType
          summary
        }
        messageType
        deliveryStatus
        createdAt
        subject
        channelLabel
        shopId
        shopName
        accountLabel
        source
        sentBy {
          kind
          displayName
          businessDeveloperId
        }
      }
    }
  }
`;

export const DECIDE_ACTION_PROPOSAL_MUTATION = gql`
  mutation DecideActionProposal($input: DecideActionProposalInput!) {
    decideActionProposal(input: $input) {
      id
      userId
      shopIds
      campaignId
      creatorId
      affiliateCollaborationId
      sampleApplicationRecordId
      productId
      creatorRelationshipId
      businessDeveloperIdSnapshot
      viewerCanApprove
      viewerCanAccessCurrentCreator
      creatorGmv {
        amount
        currency
        minimumAmount
        maximumAmount
        window
        precision
      }
      creatorPostRate
      productSummary {
        productId
        title
        coverImage
        status
        priceMin
        priceMax
        totalAvailableQuantity
        skus {
          skuId
          skuName
          sellerSku
          price
          currency
          totalAvailableQuantity
        }
      }
      productSummaries {
        productId
        title
        coverImage
        status
        priceMin
        priceMax
        totalAvailableQuantity
        skus {
          skuId
          skuName
          sellerSku
          price
          currency
          totalAvailableQuantity
        }
      }
      sourceWorkBoundary {
        subjectType
        affiliateCollaborationId
        sampleApplicationRecordId
        productId
        creatorRelationshipId
        workKind
        workBundleKind
        versionAt
        triggerKind
        triggerId
        recommendedActionTypes
      }
      type
      status
      operatorSummary
      requestedByActorType
      requestedByActorId
      revisionOfProposalId
      revisionRootProposalId
      revisionNumber
      supersededByProposalId
      revisionHistory {
        id
        type
        status
        operatorSummary
        requestedByActorType
        requestedByActorId
        revisionOfProposalId
        revisionRootProposalId
        revisionNumber
        supersededByProposalId
        decision {
          sampleReviewOverride {
            decision
            executionMode
          }
          decidedAt
          note
          actorType
          actorId
        }
        executionResult {
          executedAt
          errorMessage
          deliveryStatus
        }
        createdAt
        updatedAt
      }
      predictionCacheIds
      predictionSnapshots {
        sourceCacheId
        predictionType
        captureMode
        scenario
        status
        output
        model
        diagnostics
        message
        predictedAt
        capturedAt
        predictionEvidence {
          evidenceMode
          expectedSales {
            family
            status
            selection {
              requestedScope
              effectiveScope
              modelVersion
              evaluatedScopes {
                tenantScope
                tenantId
                artifactFound
                expectedSalesReliability
                reliabilityReasons
                reason
              }
            }
            error {
              code
              message
            }
            value {
              units
              percentile
              quality {
                level
                score
              }
              reliability
              reliabilityReasons
            }
          }
          humanDecision {
            family
            status
            selection {
              requestedScope
              effectiveScope
              modelVersion
              evaluatedScopes {
                tenantScope
                tenantId
                artifactFound
                expectedSalesReliability
                reliabilityReasons
                reason
              }
            }
            error {
              code
              message
            }
            value {
              wouldApprove
              approvalProbability
              approvalPercentile
              cutoff
              historicalApprovalRate
            }
          }
        }
        subject {
          sampleApplicationRecordId
          platformApplicationId
          creatorId
          creatorOpenId
          creatorCandidateId
          campaignId
          affiliateCollaborationId
          platformCollaborationId
          productId
        }
        resolvedContext {
          shopId
          campaignId
          affiliateCollaborationId
          platformCollaborationId
          sampleApplicationRecordId
          platformApplicationId
          creatorId
          creatorOpenId
          creatorUsername
          creatorNickname
          productId
          skuId
          productTitle
          source
        }
      }
      steps {
        stepId
        type
        predictionCacheIds
        messageIntent {
          creatorId
          creatorOpenId
          preferredChannel
          emailSubject
          subjectHash
          subjectLength
          parts {
            kind
            text
            textHash
            textLength
            draftAssetId
            caption
            captionHash
            captionLength
            emailDisposition
            fileName
            mimeType
            sizeBytes
            sha256
            productId
            targetCollaborationId
            sampleApplicationId
          }
        }
        sampleReviewIntent {
          sampleApplicationRecordId
          platformApplicationId
          reviewDispositionRevision
          executionMode
          decision
          rejectReason
          rejectReasonExplanation
        }
        sampleShipmentIntent {
          sampleApplicationRecordId
          platformApplicationId
          warehouseId
          skuId
          quantity
        }
        creatorTagIntent {
          operation
          manualTagId
          systemTag
          contextShopId
        }
      }
      createdAt
      updatedAt
      expiresAt
      policySnapshot {
        action
        requiresApproval
        matchedPolicyIds
        reasons
      }
      reviewSource
      humanReviewRequest {
        reason
        question
      }
      decision {
        sampleReviewOverride {
          decision
          executionMode
        }
        decidedAt
        note
        actorType
        actorId
      }
      decisionActor {
        kind
        displayName
        businessDeveloperId
      }
      messageIntent {
        creatorId
        creatorOpenId
        preferredChannel
        emailSubject
        subjectHash
        subjectLength
        parts {
          kind
          text
          textHash
          textLength
          draftAssetId
          caption
          captionHash
          captionLength
          emailDisposition
          fileName
          mimeType
          sizeBytes
          sha256
          productId
          targetCollaborationId
          sampleApplicationId
        }
      }
      sampleReviewIntent {
        sampleApplicationRecordId
        platformApplicationId
        reviewDispositionRevision
        executionMode
        decision
        rejectReason
        rejectReasonExplanation
      }
      sampleShipmentIntent {
        sampleApplicationRecordId
        platformApplicationId
        warehouseId
        skuId
        quantity
      }
      creatorTagIntent {
        operation
        manualTagId
        systemTag
        contextShopId
      }
      referencedManualTags {
        id
        name
        sensitive
        updatedAt
      }
      blockCreatorIntent {
        creatorId
        reason
      }
      campaignProductUpdateIntent {
        campaignId
        campaignProductId
        productId
        commissionRate
        maxCommissionRate
        sampleOfferMode
        sampleQuota
        sampleUnitCostAmount
        sampleUnitCostCurrency
        promotionPriority
      }
      approvalPolicyUpdateIntent {
        policyId
        action
        manualTagIds
        excludedManualTagIds
        sampleTiers
        excludedSampleTiers
        campaignIds
        productIds
        reason
        enabled
      }
      candidateDecisionIntent {
        candidateIds
        status
        rationale
      }
      executionResult {
        platformObjectId
        domainObjectId
        lifecycleEventIds
        executedAt
        errorMessage
        deliveryId
        deliveryStatus
        preferredChannel
        actualChannel
        channelSelectionSource
      }
      deliveredMessage {
        deliveryId
        status
        channel
        parts {
          sequence
          kind
          text
        }
      }
    }
  }
`;

const AFFILIATE_WORKBENCH_SAMPLE_ROW_FRAGMENT = gql`
  fragment AffiliateWorkbenchSampleRowFields on AffiliateWorkbenchSampleRow {
    creatorGmv {
      amount
      minimumAmount
      maximumAmount
      currency
      window
      precision
    }
    creatorPostRate
    creatorAverageVideoViews
    creatorUnitsSold
    creatorPerformanceMarket
    creatorPerformanceObservedAt
    viewerCanPerformDailyOperations
    id
    hasPendingAgentProposal
    creatorRelationshipId
    creatorName
    creatorUsername
    creatorAvatarUrl
    shopName
    productTitle
    businessDeveloperName
    sourceCampaignId
    sourceCampaignName
    sourceBusinessDeveloperId
    sourceBusinessDeveloperName
    protected
    humanOnly
    sampleTier
    systemTags
    manualTags {
      id
      name
    }
    sampleApplication {
      id
      userId
      shopId
      platformApplicationId
      creatorRelationshipId
      creatorId
      creatorOpenId
      productId
      skuId
      skuName
      skuImageUrl
      sampleWorkStatus
      partnerName
      sampleType
      sourceCollaboration {
        affiliateCollaborationId
        type
        platformCollaborationId
        name
        campaignId
        campaignName
      }
      source {
        kind
        campaignStrategy
      }
      reviewDisposition
      reviewDispositionRevision
      merchantReviewDecision
      merchantReviewExecutionMode
      merchantReviewRejectReason
      merchantReviewRejectReasonExplanation
      merchantReviewNote
      merchantReviewDecidedAt
      merchantReviewActorType
      merchantReviewActor {
        kind
        displayName
        businessDeveloperId
      }
      merchantReviewByShopRules
      platformStatus
      approveExpirationAt
      firstObservedAt
      appliedAt
      appliedAtBasis
      lastObservedAt
      projectionRevision
      shippedAt
      deliveredAt
      order {
        trackingNumber
        carrier
        platformOrderId
        status
        trackingSyncedAt
        latestTrackingEventAt
        latestTrackingEventActionCode
        latestTrackingEventDescription
        trackingEvents {
          actionCode
          description
          updateTimeMillis
        }
      }
    }
    proposal {
      id
      status
      type
      operatorSummary
      reviewSource
      creatorRelationshipId
      sampleApplicationRecordId
      revisionNumber
      updatedAt
    }
  }
`;

export const AFFILIATE_WORKBENCH_SAMPLE_PAGE_QUERY = gql`
  query AffiliateWorkbenchSamplePage($input: AffiliateWorkbenchSamplePageInput!) {
    affiliateWorkbenchSamplePage(input: $input) {
      items {
        ...AffiliateWorkbenchSampleRowFields
      }
      hasMore
      nextCursor
      openCount
      expiringSoonCount
    }
  }
  ${AFFILIATE_WORKBENCH_SAMPLE_ROW_FRAGMENT}
`;

export const REVIEW_AFFILIATE_SAMPLE_APPLICATION_MUTATION = gql`
  mutation ReviewAffiliateSampleApplication($input: ReviewAffiliateSampleApplicationInput!) {
    reviewAffiliateSampleApplication(input: $input) {
      ...AffiliateWorkbenchSampleRowFields
    }
  }
  ${AFFILIATE_WORKBENCH_SAMPLE_ROW_FRAGMENT}
`;

export const REOPEN_SOFT_REJECTED_AFFILIATE_SAMPLE_APPLICATION_MUTATION = gql`
  mutation ReopenSoftRejectedAffiliateSampleApplication(
    $input: ReopenSoftRejectedAffiliateSampleApplicationInput!
  ) {
    reopenSoftRejectedAffiliateSampleApplication(input: $input) {
      ...AffiliateWorkbenchSampleRowFields
    }
  }
  ${AFFILIATE_WORKBENCH_SAMPLE_ROW_FRAGMENT}
`;

export const AFFILIATE_WORKBENCH_PENDING_CONVERSATION_PAGE_QUERY = gql`
  query AffiliateWorkbenchPendingConversationPage(
    $input: AffiliateWorkbenchPendingConversationPageInput!
  ) {
    affiliateWorkbenchPendingConversationPage(input: $input) {
      items {
        id
        creatorRelationshipId
        channel
        conversationStatus
        lastPendingAt
        conversationAt
        sourceLabel
        sourceShopId
        replyToLifecycleEventId
        hasPendingAgentProposal
        creatorName
        creatorUsername
        creatorAvatarUrl
        shopName
        businessDeveloperName
        protected
        humanOnly
        sampleTier
        systemTags
        manualTags {
          id
          name
        }
        proposal {
          id
          status
          type
          operatorSummary
          reviewSource
          creatorRelationshipId
          revisionNumber
          updatedAt
        }
      }
      hasMore
      nextCursor
      totalCount
      platformCount
      whatsappCount
      emailCount
      waitingOver24hCount
    }
  }
`;

export const SEND_AFFILIATE_CREATOR_MESSAGE_MUTATION = gql`
  mutation SendAffiliateCreatorMessage($input: SendAffiliateCreatorMessageInput!) {
    sendAffiliateCreatorMessage(input: $input) {
      delivery {
        id
        preferredChannel
        actualChannel
        channelSelectionSource
        replyToLifecycleEventId
        status
        parts {
          sequence
          kind
          status
          textHash
          textLength
          captionHash
          captionLength
          emailDisposition
          fileName
          mimeType
          sizeBytes
          sha256
          providerMessageId
          providerSubmittedAt
          providerConfirmedAt
          errorCode
          errorMessage
        }
        providerMessageId
        errorCode
        errorMessage
        createdAt
      }
      affiliateCollaboration {
        id
        shopId
        platformCollaborationId
        creatorIds
        creatorOpenIds
        productIds
        type
        status
        lastObservedAt
        updatedAt
      }
    }
  }
`;

export const MARK_AFFILIATE_CONVERSATION_HANDLED_MUTATION = gql`
  mutation MarkAffiliateConversationHandled($input: MarkAffiliateConversationHandledInput!) {
    markAffiliateConversationHandled(input: $input)
  }
`;

export const WHATSAPP_ACCOUNT_FIELDS_FRAGMENT = gql`
  fragment WhatsAppAccountFields on WhatsAppAccountBinding {
    id
    userId
    businessDeveloperId
    businessDeveloperAssignedAt
    provider
    status
    evolutionInstanceName
    phoneNumber
    displayName
    profilePicUrl
    proxyId
    lastQrAt
    lastConnectedAt
    lastDisconnectedAt
    lastError
    updatedAt
  }
`;

export const WHATSAPP_PROXY_FIELDS_FRAGMENT = gql`
  fragment WhatsAppProxyFields on WhatsAppProxy {
    id
    protocol
    host
    port
    username
    region
    status
    lastCheckedAt
    lastError
    updatedAt
  }
`;

export const WHATSAPP_ACCOUNT_BINDINGS_QUERY = gql`
  ${WHATSAPP_ACCOUNT_FIELDS_FRAGMENT}
  query WhatsAppAccountBindings($status: WhatsAppAccountStatus) {
    whatsAppAccountBindings(status: $status) {
      ...WhatsAppAccountFields
    }
  }
`;

export const WHATSAPP_PROXIES_QUERY = gql`
  ${WHATSAPP_PROXY_FIELDS_FRAGMENT}
  query WhatsAppProxies($status: ProxyStatus) {
    whatsAppProxies(status: $status) {
      ...WhatsAppProxyFields
    }
  }
`;

export const WHATSAPP_CONNECTOR_STATUS_QUERY = gql`
  query WhatsAppConnectorStatus {
    whatsAppConnectorStatus {
      configured
      reachable
      ready
      httpStatus
      licenseRequired
      message
      accountCounts {
        status
        count
      }
      proxyCounts {
        status
        count
      }
    }
  }
`;

export const CREATE_WHATSAPP_PROXY_MUTATION = gql`
  ${WHATSAPP_PROXY_FIELDS_FRAGMENT}
  mutation CreateWhatsAppProxy($input: CreateWhatsAppProxyInput!) {
    createWhatsAppProxy(input: $input) {
      ...WhatsAppProxyFields
    }
  }
`;

export const UPDATE_WHATSAPP_PROXY_MUTATION = gql`
  ${WHATSAPP_PROXY_FIELDS_FRAGMENT}
  mutation UpdateWhatsAppProxy($input: UpdateWhatsAppProxyInput!) {
    updateWhatsAppProxy(input: $input) {
      ...WhatsAppProxyFields
    }
  }
`;

export const CREATE_WHATSAPP_ACCOUNT_BINDING_MUTATION = gql`
  ${WHATSAPP_ACCOUNT_FIELDS_FRAGMENT}
  mutation CreateWhatsAppAccountBinding($proxyId: ID) {
    createWhatsAppAccountBinding(proxyId: $proxyId) {
      ...WhatsAppAccountFields
    }
  }
`;

export const START_WHATSAPP_QR_ONBOARDING_MUTATION = gql`
  ${WHATSAPP_ACCOUNT_FIELDS_FRAGMENT}
  mutation StartWhatsAppQrOnboarding($input: StartWhatsAppQrOnboardingInput!) {
    startWhatsAppQrOnboarding(input: $input) {
      binding {
        ...WhatsAppAccountFields
      }
      qrBase64
      pairingCode
      qrCode
    }
  }
`;

export const REFRESH_WHATSAPP_ACCOUNT_BINDING_MUTATION = gql`
  ${WHATSAPP_ACCOUNT_FIELDS_FRAGMENT}
  mutation RefreshWhatsAppAccountBinding($bindingId: ID!) {
    refreshWhatsAppAccountBinding(bindingId: $bindingId) {
      ...WhatsAppAccountFields
    }
  }
`;

export const REVOKE_WHATSAPP_ACCOUNT_BINDING_MUTATION = gql`
  ${WHATSAPP_ACCOUNT_FIELDS_FRAGMENT}
  mutation RevokeWhatsAppAccountBinding($bindingId: ID!, $deleteInstance: Boolean) {
    revokeWhatsAppAccountBinding(bindingId: $bindingId, deleteInstance: $deleteInstance) {
      ...WhatsAppAccountFields
    }
  }
`;

export const EMAIL_ACCOUNT_FIELDS_FRAGMENT = gql`
  fragment EmailAccountFields on EmailAccountBinding {
    id
    userId
    businessDeveloperId
    businessDeveloperAssignedAt
    provider
    status
    mailboxType
    emailAddress
    displayName
    tenantId
    microsoftUserId
    sharedMailboxAddress
    subscriptionId
    subscriptionExpiresAt
    lastSyncAt
    lastError
    updatedAt
  }
`;

export const EMAIL_ACCOUNT_BINDINGS_QUERY = gql`
  ${EMAIL_ACCOUNT_FIELDS_FRAGMENT}
  query EmailAccountBindings($status: EmailAccountStatus) {
    emailAccountBindings(status: $status) {
      ...EmailAccountFields
    }
  }
`;

export const AFFILIATE_OUTREACH_OPERATIONAL_STATUS_QUERY = gql`
  query AffiliateOutreachOperationalStatus($input: AffiliateOutreachOperationalStatusInput!) {
    affiliateOutreachOperationalStatus(input: $input) {
      since
      failedDeliveryCount
      webhookReceivedCount
      ignoredWebhookCount
      rejectedWebhookCount
      mailboxSyncCount
      failedMailboxSyncCount
      subscriptionRenewalCount
      failedSubscriptionRenewalCount
      activeWhatsAppProxyCount
      disabledWhatsAppProxyCount
      errorWhatsAppProxyCount
      whatsappAccountsUsingUnavailableProxyCount
      whatsappAccountsNeedingReconnectCount
      emailAccountsMissingRefreshTokenCount
      sharedEmailAccountsMissingAddressCount
      latestDeliveryAt
      latestInboundAt
      latestOperationalEventAt
      deliveryCounts {
        channel
        status
        count
      }
      inboundCounts {
        channel
        direction
        count
      }
      operationalEventCounts {
        provider
        kind
        status
        count
      }
      operationalEventTypeCounts {
        provider
        kind
        status
        eventType
        count
      }
    }
  }
`;

export const MICROSOFT_GRAPH_CONNECTOR_STATUS_QUERY = gql`
  query MicrosoftGraphConnectorStatus {
    microsoftGraphConnectorStatus {
      configured
      oauthConfigured
      webhookConfigured
      ready
      message
      accountCounts {
        status
        count
      }
      subscriptionCounts {
        health
        count
      }
    }
  }
`;

export const START_MICROSOFT_EMAIL_OAUTH_MUTATION = gql`
  mutation StartMicrosoftEmailOAuth($input: StartMicrosoftEmailOAuthInput) {
    startMicrosoftEmailOAuth(input: $input) {
      url
      state
    }
  }
`;

export const REVOKE_EMAIL_ACCOUNT_BINDING_MUTATION = gql`
  ${EMAIL_ACCOUNT_FIELDS_FRAGMENT}
  mutation RevokeEmailAccountBinding($bindingId: ID!) {
    revokeEmailAccountBinding(bindingId: $bindingId) {
      ...EmailAccountFields
    }
  }
`;

export const AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT = gql`
  fragment AffiliateBusinessDeveloperFields on AffiliateBusinessDeveloper {
    id
    userId
    displayName
    creatorDisplayName
    normalizedDisplayName
    regions
    shopIds
    acceptingCreators
    searchCampaignsAllowed
    creatorIntakeLimitsEnabled
    weeklyCreatorLimit
    monthlyCreatorLimit
    agentAssistanceMode
    businessPrompt
    profileStatus
    provisioningSource
    profileConfirmedAt
    preferredWhatsAppAccountBindingId
    preferredEmailAccountBindingId
    deviceId
    executor
    escalationChannelId
    escalationRecipientId
    configRevision
    archivedAt
    createdAt
    updatedAt
    login {
      userId
      email
      disabled
    }
  }
`;

export const AFFILIATE_BUSINESS_DEVELOPERS_QUERY = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  query AffiliateBusinessDevelopers($includeArchived: Boolean) {
    affiliateBusinessDevelopers(includeArchived: $includeArchived) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const AFFILIATE_ESCALATION_PAGE_QUERY = gql`
  query AffiliateEscalationPage($input: AffiliateEscalationPageInput!) {
    affiliateEscalationPage(input: $input) {
      totalCount
      offset
      limit
      items {
        id
        creatorRelationshipId
        businessDeveloperId
        sourceAgendaItemsSnapshotId
        reason
        question
        context
        status
        version
        notificationStatus
        notificationAttemptCount
        notificationLastError
        createdAt
        updatedAt
        creatorName
        creatorUsername
        creatorAvatarUrl
        businessDeveloperName
        sourceAgendaItemsSnapshotJson
      }
    }
  }
`;

export const AFFILIATE_RESOLVE_ESCALATION_MUTATION = gql`
  mutation AffiliateResolveEscalation($input: AffiliateResolveEscalationInput!) {
    affiliateResolve(input: $input) {
      ok
      escalationId
      status
      version
      changed
    }
  }
`;

export const AFFILIATE_BUSINESS_DEVELOPER_PAGE_QUERY = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  query AffiliateBusinessDeveloperPage($input: AffiliateBusinessDeveloperPageInput) {
    affiliateBusinessDeveloperPage(input: $input) {
      items {
        developer {
          ...AffiliateBusinessDeveloperFields
        }
        creatorRelationshipCount
        whatsappAccountCount
        unhealthyWhatsappAccountCount
        emailAccountCount
        unhealthyEmailAccountCount
      }
      totalCount
      offset
      limit
    }
  }
`;

export const AFFILIATE_OPERATIONAL_SETTINGS_QUERY = gql`
  query AffiliateOperationalSettings {
    affiliateOperationalSettings {
      id
      userId
      unrepliedMessageLookbackDays
      autoClaimOnSampleApproval
      autoReleaseOnSampleRejection
      releaseBeforeSampleExpiryHours
      enabledCreatorAssignmentTriggers
      creatorAssignmentTriggersCustomized
      bdCampaignSampleAssignmentDays
      effectiveBdCampaignSampleAssignmentDays
      campaignNameTemplate
      bdDailyOutreachLimit
      bdShopDailyOutreachLimit
      creatorListDailyOutreachLimit
      bdCreatorListMaxCreators
      onboardingCompletedAt
    }
  }
`;

export const SET_AFFILIATE_UNREPLIED_MESSAGE_LOOKBACK_MUTATION = gql`
  mutation SetAffiliateUnrepliedMessageLookback($days: Int!) {
    setAffiliateUnrepliedMessageLookback(days: $days) {
      id
      userId
      unrepliedMessageLookbackDays
      autoClaimOnSampleApproval
      autoReleaseOnSampleRejection
      releaseBeforeSampleExpiryHours
      enabledCreatorAssignmentTriggers
      creatorAssignmentTriggersCustomized
      bdCampaignSampleAssignmentDays
      effectiveBdCampaignSampleAssignmentDays
      campaignNameTemplate
      bdDailyOutreachLimit
      bdShopDailyOutreachLimit
      creatorListDailyOutreachLimit
      bdCreatorListMaxCreators
      onboardingCompletedAt
    }
  }
`;

export const SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION = gql`
  mutation SetAffiliateCreatorBusinessSettings($input: SetAffiliateCreatorBusinessSettingsInput!) {
    setAffiliateCreatorBusinessSettings(input: $input) {
      id
      userId
      unrepliedMessageLookbackDays
      autoClaimOnSampleApproval
      autoReleaseOnSampleRejection
      releaseBeforeSampleExpiryHours
      enabledCreatorAssignmentTriggers
      creatorAssignmentTriggersCustomized
      bdCampaignSampleAssignmentDays
      effectiveBdCampaignSampleAssignmentDays
      campaignNameTemplate
      bdDailyOutreachLimit
      bdShopDailyOutreachLimit
      creatorListDailyOutreachLimit
      bdCreatorListMaxCreators
      onboardingCompletedAt
    }
  }
`;

// ADR-120: the facts for rendering the default Campaign name. Authorized like a Campaign write, so a
// Business Developer can read it while `affiliateOperationalSettings` stays supervision-only.
export const AFFILIATE_CAMPAIGN_NAMING_CONTEXT_QUERY = gql`
  query AffiliateCampaignNamingContext($input: AffiliateCampaignNamingContextInput!) {
    affiliateCampaignNamingContext(input: $input) {
      template
      businessDeveloperName
      businessDeveloperEnglishName
      productCode
      sequence
    }
  }
`;

export const AFFILIATE_CREATOR_PROTECTIONS_QUERY = gql`
  query AffiliateCreatorProtections($input: AffiliateCreatorProtectionPageInput!) {
    affiliateCreatorProtections(input: $input) {
      items {
        id
        userId
        platform
        creatorId
        creatorOpenId
        username
        businessDeveloperId
        importBatchId
        note
        source
        manualTags {
          id
          name
        }
        createdAt
        updatedAt
      }
      totalCount
      resolvedCount
      unresolvedCount
      businessDeveloperCounts {
        businessDeveloperId
        count
      }
      offset
      limit
    }
  }
`;

export const WRITE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation WriteAffiliateBusinessDeveloper($input: WriteAffiliateBusinessDeveloperInput!) {
    writeAffiliateBusinessDeveloper(input: $input) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const ASSIGN_AFFILIATE_BUSINESS_DEVELOPER_TO_BACKEND_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation AssignAffiliateBusinessDeveloperToBackend($id: ID!) {
    assignAffiliateBusinessDeveloperToBackend(id: $id) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const ENSURE_AFFILIATE_BUSINESS_DEVELOPERS_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation EnsureAffiliateBusinessDevelopers($input: EnsureAffiliateBusinessDevelopersInput!) {
    ensureAffiliateBusinessDevelopers(input: $input) {
      idempotencyKey
      completed
      results {
        clientKey
        requestedDisplayName
        normalizedDisplayName
        disposition
        developer {
          ...AffiliateBusinessDeveloperFields
        }
        errorCode
        errorMessage
      }
    }
  }
`;

export const ARCHIVE_AFFILIATE_BUSINESS_DEVELOPER_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation ArchiveAffiliateBusinessDeveloper($id: ID!) {
    archiveAffiliateBusinessDeveloper(id: $id) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const SET_AFFILIATE_BUSINESS_DEVELOPER_PREFERRED_ACCOUNT_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation SetAffiliateBusinessDeveloperPreferredAccount($input: SetAffiliateBusinessDeveloperPreferredAccountInput!) {
    setAffiliateBusinessDeveloperPreferredAccount(input: $input) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const PROVISION_AFFILIATE_BUSINESS_DEVELOPER_LOGIN_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation ProvisionAffiliateBusinessDeveloperLogin(
    $input: ProvisionAffiliateBusinessDeveloperLoginInput!
  ) {
    provisionAffiliateBusinessDeveloperLogin(input: $input) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const RESET_AFFILIATE_BUSINESS_DEVELOPER_LOGIN_PASSWORD_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation ResetAffiliateBusinessDeveloperLoginPassword(
    $businessDeveloperId: ID!
    $password: String!
  ) {
    resetAffiliateBusinessDeveloperLoginPassword(
      businessDeveloperId: $businessDeveloperId
      password: $password
    ) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const SET_AFFILIATE_BUSINESS_DEVELOPER_LOGIN_DISABLED_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation SetAffiliateBusinessDeveloperLoginDisabled(
    $businessDeveloperId: ID!
    $disabled: Boolean!
  ) {
    setAffiliateBusinessDeveloperLoginDisabled(
      businessDeveloperId: $businessDeveloperId
      disabled: $disabled
    ) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

/** Admin only, all or nothing: turns "may create search Campaigns" on or off for these developers. */
export const SET_AFFILIATE_BUSINESS_DEVELOPERS_SEARCH_CAMPAIGNS_ALLOWED_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation SetAffiliateBusinessDevelopersSearchCampaignsAllowed($ids: [ID!]!, $allowed: Boolean!) {
    setAffiliateBusinessDevelopersSearchCampaignsAllowed(ids: $ids, allowed: $allowed) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const REMOVE_AFFILIATE_BUSINESS_DEVELOPER_LOGIN_MUTATION = gql`
  ${AFFILIATE_BUSINESS_DEVELOPER_FIELDS_FRAGMENT}
  mutation RemoveAffiliateBusinessDeveloperLogin($businessDeveloperId: ID!) {
    removeAffiliateBusinessDeveloperLogin(businessDeveloperId: $businessDeveloperId) {
      ...AffiliateBusinessDeveloperFields
    }
  }
`;

export const AFFILIATE_CREATOR_CHANNEL_CONTACTS_QUERY = gql`
  query AffiliateCreatorChannelContacts($input: AffiliateCreatorChannelContactPageInput!) {
    affiliateCreatorChannelContacts(input: $input) {
      items {
        id
        creatorRelationshipId
        channel
        accountBindingId
        businessDeveloperId
        creatorPhone
        creatorEmail
        customAlias
        providerAlias
        effectiveAlias
        status
        source
        verifiedAt
        firstObservedAt
        lastObservedAt
        lastInboundAt
        lastOutboundAt
      }
      totalCount
      offset
      limit
    }
  }
`;

export const ASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION = gql`
  ${WHATSAPP_ACCOUNT_FIELDS_FRAGMENT}
  mutation AssignAffiliateWhatsAppAccount($accountBindingId: ID!, $businessDeveloperId: ID!) {
    assignAffiliateWhatsAppAccount(accountBindingId: $accountBindingId, businessDeveloperId: $businessDeveloperId) {
      ...WhatsAppAccountFields
    }
  }
`;

export const UNASSIGN_AFFILIATE_WHATSAPP_ACCOUNT_MUTATION = gql`
  ${WHATSAPP_ACCOUNT_FIELDS_FRAGMENT}
  mutation UnassignAffiliateWhatsAppAccount($accountBindingId: ID!) {
    unassignAffiliateWhatsAppAccount(accountBindingId: $accountBindingId) {
      ...WhatsAppAccountFields
    }
  }
`;

export const ASSIGN_AFFILIATE_EMAIL_ACCOUNT_MUTATION = gql`
  ${EMAIL_ACCOUNT_FIELDS_FRAGMENT}
  mutation AssignAffiliateEmailAccount($accountBindingId: ID!, $businessDeveloperId: ID!) {
    assignAffiliateEmailAccount(accountBindingId: $accountBindingId, businessDeveloperId: $businessDeveloperId) {
      ...EmailAccountFields
    }
  }
`;

export const UNASSIGN_AFFILIATE_EMAIL_ACCOUNT_MUTATION = gql`
  ${EMAIL_ACCOUNT_FIELDS_FRAGMENT}
  mutation UnassignAffiliateEmailAccount($accountBindingId: ID!) {
    unassignAffiliateEmailAccount(accountBindingId: $accountBindingId) {
      ...EmailAccountFields
    }
  }
`;

export const IMPORT_AFFILIATE_CREATOR_PROTECTIONS_MUTATION = gql`
  mutation ImportAffiliateCreatorProtections($input: ImportAffiliateCreatorProtectionsInput!) {
    importAffiliateCreatorProtections(input: $input) {
      createdCount
      updatedCount
      resolvedCount
      unresolvedCount
      rejectedRows {
        index
        reason
      }
    }
  }
`;

export const IMPORT_AFFILIATE_CREATOR_UPDATES_MUTATION = gql`
  mutation ImportAffiliateCreatorUpdates($input: ImportAffiliateCreatorUpdatesInput!) {
    importAffiliateCreatorUpdates(input: $input) {
      appliedCount
      noOpCount
      rejectedCount
      failedCount
      protectionsChanged
      businessDevelopersChanged
      manualTagAssignmentsAdded
      results {
        index
        status
        reason
        protectionChanged
        businessDeveloperChanged
        sellerMetadataChanged
        addedManualTagNames
      }
    }
  }
`;

export const COMPLETE_AFFILIATE_OPERATIONAL_ONBOARDING_MUTATION = gql`
  mutation CompleteAffiliateOperationalOnboarding {
    completeAffiliateOperationalOnboarding {
      id
      userId
      unrepliedMessageLookbackDays
      autoClaimOnSampleApproval
      autoReleaseOnSampleRejection
      releaseBeforeSampleExpiryHours
      enabledCreatorAssignmentTriggers
      creatorAssignmentTriggersCustomized
      bdCampaignSampleAssignmentDays
      effectiveBdCampaignSampleAssignmentDays
      campaignNameTemplate
      bdDailyOutreachLimit
      bdShopDailyOutreachLimit
      creatorListDailyOutreachLimit
      bdCreatorListMaxCreators
      onboardingCompletedAt
    }
  }
`;

// Ownership mutations pass through Desktop's entity hydration, including when
// the Relationship has never been cached. Keep its full persisted state here.
export const AFFILIATE_RELATIONSHIP_OWNERSHIP_FIELDS = gql`
  fragment AffiliateRelationshipOwnershipFields on AffiliateCreatorRelationship {
    __typename
    id
    userId
    creatorId
    businessDeveloperId
    sellerProvidedUid
    sellerNote
    operationalConfigRevision
    manualTagIds
    manualTags {
      id
      name
      sensitive
      updatedAt
    }
    highestSampleTier
    shopStates {
      shopId
      sampleTier
      lastContactedAt
      lastInvitedAt
      lastQualifiedAt
    }
    lastInboundAt
    lastOutboundAt
    lastAgentHandledAt
    committedCheckpointId
    committedCheckpointAt
    committedEventCursor
    lifecycleEventSequence
    activeRunId
    activeRunBaseCheckpointId
    activeRunBaseEventCursor
    activeRunOperationalConfigRevision
    activeRunBusinessDeveloperId
    activeRunBusinessDeveloperConfigRevision
    agendaItems {
      key
      owner
      sourceType
      workKind
      requiredAction
      shopId
      sampleApplicationRecordId
      reviewDisposition
      affiliateCollaborationId
      productId
      proposalId
      reasons
      nextActionAt
      boundaryEventCursor
      updatedAt
      messageChannel
      pendingLifecycleEventId
      pendingRelationshipSequence
    }
    workSummary {
      agentRequiredCount
      staffRequiredCount
      externalWaitingCount
      nextActionAt
    }
    lastBlockedAt
    lastPlatformSyncedAt
    stateUpdatedAt
    activeAffiliateCollaborationIds
    activeSampleApplicationRecordIds
    blocked
    blockedShopIds
    createdAt
    updatedAt
  }
`;

export const CLAIM_AFFILIATE_CREATOR_RELATIONSHIP_MUTATION = gql`
  mutation ClaimAffiliateCreatorRelationship($creatorRelationshipId: ID!) {
    claimAffiliateCreatorRelationship(creatorRelationshipId: $creatorRelationshipId) {
      ...AffiliateRelationshipOwnershipFields
    }
  }
  ${AFFILIATE_RELATIONSHIP_OWNERSHIP_FIELDS}
`;

export const RELEASE_AFFILIATE_CREATOR_RELATIONSHIP_MUTATION = gql`
  mutation ReleaseAffiliateCreatorRelationship($creatorRelationshipId: ID!, $expectedBusinessDeveloperId: ID!) {
    releaseAffiliateCreatorRelationship(creatorRelationshipId: $creatorRelationshipId, expectedBusinessDeveloperId: $expectedBusinessDeveloperId) {
      ...AffiliateRelationshipOwnershipFields
    }
  }
  ${AFFILIATE_RELATIONSHIP_OWNERSHIP_FIELDS}
`;

export const ASSIGN_AFFILIATE_BUSINESS_DEVELOPER_MUTATION = gql`
  mutation AssignAffiliateBusinessDeveloper($input: AssignAffiliateBusinessDeveloperInput!) {
    assignAffiliateBusinessDeveloper(input: $input) {
      ...AffiliateRelationshipOwnershipFields
    }
  }
  ${AFFILIATE_RELATIONSHIP_OWNERSHIP_FIELDS}
`;

export const UPDATE_AFFILIATE_CREATOR_RELATIONSHIP_SELLER_METADATA_MUTATION = gql`
  mutation UpdateAffiliateCreatorRelationshipSellerMetadata(
    $input: UpdateAffiliateCreatorRelationshipSellerMetadataInput!
  ) {
    updateAffiliateCreatorRelationshipSellerMetadata(input: $input) {
      creatorRelationshipId
      sellerProvidedUid
      sellerNote
    }
  }
`;

export const PROTECT_AFFILIATE_CREATOR_RELATIONSHIP_MUTATION = gql`
  mutation ProtectAffiliateCreatorRelationship($input: ProtectAffiliateCreatorRelationshipInput!) {
    protectAffiliateCreatorRelationship(input: $input) {
      id
      userId
      platform
      creatorId
      creatorOpenId
      username
      businessDeveloperId
      note
      source
      createdAt
      updatedAt
    }
  }
`;

export const REMOVE_AFFILIATE_CREATOR_PROTECTION_MUTATION = gql`
  mutation RemoveAffiliateCreatorProtection($id: ID!) {
    removeAffiliateCreatorProtection(id: $id) {
      removedId
      creatorId
      creatorRelationshipId
      redispatchScheduled
    }
  }
`;

export const REMOVE_AFFILIATE_CREATOR_RELATIONSHIP_PROTECTION_MUTATION = gql`
  mutation RemoveAffiliateCreatorRelationshipProtection($creatorRelationshipId: ID!) {
    removeAffiliateCreatorRelationshipProtection(creatorRelationshipId: $creatorRelationshipId) {
      removedId
      creatorId
      creatorRelationshipId
      redispatchScheduled
    }
  }
`;

export const AFFILIATE_OPERATIONAL_PROJECTION_HEALTH_QUERY = gql`
  query AffiliateOperationalProjectionHealth($shopId: ID!) {
    affiliateOperationalProjectionHealth(shopId: $shopId) {
      shopId
      ready
      datasets {
        dataset
        status
        currentStatus
        historyStatus
        ready
        complete
        stale
        lastSuccessfulSyncAt
        lastHeadSyncAt
        lastHistorySyncAt
        historyCutoffAt
        oldestCoveredAt
        providerWindowLimited
        reason
      }
    }
  }
`;

export const AFFILIATE_CREATOR_UPDATE_EXPORT_PAGE_QUERY = gql`
  ${AFFILIATE_CREATOR_PERFORMANCE_FRAGMENTS}
  query AffiliateCreatorUpdateExportPage($input: ReadAffiliateCreatorsInput!) {
    affiliateCreatorUpdateExportPage(input: $input) {
      items {
        creatorRelationshipId
        username
        sellerProvidedUid
        sellerNote
        businessDeveloperName
        protect
        protectionNote
        manualTagNames
        performanceSnapshot {
          ...AffiliateCreatorPerformanceRollupFields
        }
        shopPerformanceSnapshot {
          ...AffiliateCreatorShopPerformanceFields
        }
      }
      hasMore
      offset
      nextOffset
      skippedWithoutUsernameCount
    }
  }
`;

export const AFFILIATE_CHAT_CAMPAIGN_TEMPLATES_QUERY = gql`
  query AffiliateChatCampaignTemplates($shopId: ID!, $creatorRelationshipId: ID!) {
    affiliateChatCampaignTemplates(shopId: $shopId, creatorRelationshipId: $creatorRelationshipId) {
      id
      name
      endDays
      isSampleApprovalExempt
      sellerContactEmail
      products {
        productId
        commissionRatePercent
        shopAdsCommissionRatePercent
      }
    }
  }
`;

export const SEND_AFFILIATE_CAMPAIGN_INVITATION_MUTATION = gql`
  mutation SendAffiliateCampaignInvitation($input: SendAffiliateCampaignInvitationInput!) {
    sendAffiliateCampaignInvitation(input: $input) {
      delivery {
        id
        status
        errorCode
        errorMessage
      }
      affiliateCollaboration {
        id
        shopId
      }
    }
  }
`;
