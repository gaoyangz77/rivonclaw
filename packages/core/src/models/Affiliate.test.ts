import { describe, expect, it } from "vitest";
import { AffiliateWorkspaceModel } from "./Affiliate.js";

const NOW = "2026-08-02T00:00:00.000Z";

function relationship(overrides: Record<string, unknown> = {}) {
  return {
    id: "relationship-1",
    userId: "user-1",
    creatorId: "creator-1",
    blocked: false,
    blockedShopIds: [],
    activeAffiliateCollaborationIds: ["collaboration-1"],
    activeSampleApplicationRecordIds: ["sample-1"],
    shopStates: [{ shopId: "shop-1" }],
    operationalConfigRevision: 1,
    stateUpdatedAt: NOW,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function collaboration(overrides: Record<string, unknown> = {}) {
  return {
    id: "collaboration-1",
    userId: "user-1",
    shopId: "shop-1",
    creatorIds: ["creator-1"],
    creatorOpenIds: ["open-1"],
    productIds: ["product-1"],
    type: "TARGET",
    status: "ACTIVE",
    platformCollaborationId: "platform-collaboration-1",
    firstObservedAt: NOW,
    lastObservedAt: NOW,
    lastSyncSource: "AIRFLOW_RECONCILE",
    projectionRevision: 1,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function sample(overrides: Record<string, unknown> = {}) {
  return {
    id: "sample-1",
    userId: "user-1",
    shopId: "shop-1",
    creatorId: "creator-1",
    creatorRelationshipId: "relationship-1",
    productId: "product-1",
    affiliateCollaborationId: "collaboration-1",
    platformApplicationId: "application-1",
    platformCollaborationId: "platform-collaboration-1",
    sampleWorkStatus: "REQUEST_PENDING_REVIEW",
    observedContentCount: 0,
    updatedAt: NOW,
    ...overrides,
  };
}

describe("AffiliateWorkspaceModel", () => {
  it("keeps the newer terminal proposal when a stale query/patch arrives later", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    const proposal = { id: "proposal-state", userId: "user-1", creatorRelationshipId: "relationship-1",
      type: "SEND_MESSAGE", status: "SUPERSEDED", operatorSummary: "Reply", createdAt: NOW,
      updatedAt: "2026-08-02T00:01:00.000Z", steps: [] } as any;
    workspace.upsertAffiliateActionProposal(proposal);
    workspace.upsertAffiliateActionProposal({ ...proposal, status: "PENDING", updatedAt: NOW });
    expect(workspace.proposalProjection(proposal.id)?.proposal.status).toBe("SUPERSEDED");
  });
  it("stores canonical platform collaborations without creator-expanded records", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.ingestAffiliateWorkspace({
      creatorRelations: [relationship()],
      creatorProfiles: [{ id: "creator-1", nickname: "Creator", createdAt: NOW, updatedAt: NOW }],
      affiliateCollaborations: [collaboration()],
      sampleApplicationRecords: [sample()],
      actionProposals: [],
    } as any);

    expect(workspace.affiliateCollaborations).toHaveLength(1);
    expect(workspace.getCollaboration("collaboration-1")?.platformCollaborationId).toBe(
      "platform-collaboration-1",
    );
    expect("collaborationRecords" in workspace).toBe(false);
  });

  it("projects relationship context from canonical active ids", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.ingestAffiliateWorkspace({
      creatorRelations: [relationship()],
      creatorProfiles: [{ id: "creator-1", nickname: "Creator", createdAt: NOW, updatedAt: NOW }],
      affiliateCollaborations: [collaboration()],
      sampleApplicationRecords: [sample()],
      actionProposals: [],
    } as any);

    const projection = workspace.relationshipProjection("relationship-1");
    expect(projection?.affiliateCollaborations.map((item) => item.id)).toEqual(["collaboration-1"]);
    expect(projection?.sampleApplications.map((item) => item.id)).toEqual(["sample-1"]);
    expect(projection?.creatorProfile?.nickname).toBe("Creator");
  });

  it("hydrates proposal display context from canonical entities", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.ingestAffiliateWorkspace({
      creatorRelations: [relationship()],
      creatorProfiles: [{ id: "creator-1", nickname: "Creator", createdAt: NOW, updatedAt: NOW }],
      affiliateCollaborations: [collaboration()],
      sampleApplicationRecords: [sample()],
      actionProposals: [
        {
          id: "proposal-1",
          userId: "user-1",
          focusShopId: "shop-1",
          creatorId: "creator-1",
          creatorRelationshipId: "relationship-1",
          affiliateCollaborationId: "collaboration-1",
          sampleApplicationRecordId: "sample-1",
          productId: "product-1",
          type: "REVIEW_SAMPLE_APPLICATION",
          status: "PENDING",
          operatorSummary: "Review sample",
          steps: [],
          createdAt: NOW,
          updatedAt: NOW,
        },
      ],
    } as any);

    const projection = workspace.proposalProjection("proposal-1");
    expect(projection?.affiliateCollaboration?.id).toBe("collaboration-1");
    expect(projection?.sampleApplicationRecord?.id).toBe("sample-1");
    expect(projection?.creatorRelationship?.id).toBe("relationship-1");
  });

  it("merges partial proposal updates without dropping display context", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.upsertAffiliateActionProposal({
      id: "proposal-1",
      userId: "user-1",
      focusShopId: "shop-1",
      creatorRelationshipId: "relationship-1",
      type: "SEND_MESSAGE",
      status: "PENDING",
      operatorSummary: "Send a reply",
      steps: [],
      affiliateCollaboration: collaboration(),
      creatorRelationship: relationship(),
      creatorProfile: { id: "creator-1", nickname: "Creator", createdAt: NOW, updatedAt: NOW },
      createdAt: NOW,
      updatedAt: NOW,
    } as any);
    workspace.upsertAffiliateActionProposal({
      id: "proposal-1",
      status: "APPROVED",
      updatedAt: "2026-08-02T00:01:00.000Z",
    } as any);

    const projection = workspace.proposalProjection("proposal-1");
    expect(projection?.proposal.status).toBe("APPROVED");
    expect(projection?.proposal.operatorSummary).toBe("Send a reply");
    expect(projection?.affiliateCollaboration?.id).toBe("collaboration-1");
  });

  it("retains compact Creator metrics on Agent work proposals", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.upsertAffiliateActionProposal({
      id: "proposal-1",
      creatorFollowerCount: 105_800,
      creatorAverageVideoViews: 835,
      creatorEngagementRate: 0.0166,
      creatorShoppableVideoCount: 14,
      createdAt: NOW,
      updatedAt: NOW,
    } as any);

    const proposal = workspace.proposalProjection("proposal-1")?.proposal;
    expect(proposal?.creatorFollowerCount).toBe(105_800);
    expect(proposal?.creatorAverageVideoViews).toBe(835);
    expect(proposal?.creatorEngagementRate).toBe(0.0166);
    expect(proposal?.creatorShoppableVideoCount).toBe(14);
  });

  it("normalizes BD ownership, operational settings, and outreach accounts", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.replaceAffiliateBusinessDevelopers([
      {
        id: "bd-1",
        userId: "user-1",
        displayName: "Maria Internal",
        creatorDisplayName: "Maria",
        regions: ["US"],
        acceptingCreators: true,
        agentAssistanceMode: "AI_ASSISTED",
        configRevision: 2,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ] as any);
    workspace.setAffiliateOperationalSettings({
      id: "settings-1",
      userId: "user-1",
      onboardingCompletedAt: NOW,
    } as any);

    expect(workspace.getBusinessDeveloper("bd-1")?.displayName).toBe("Maria Internal");
    expect(workspace.getBusinessDeveloper("bd-1")?.creatorDisplayName).toBe("Maria");
    expect(workspace.operationalSettings?.onboardingCompletedAt).toBe(NOW);
  });

  it("defaults the seller-wide Creator business rules to off and stores their persisted values", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.setAffiliateOperationalSettings({ id: "settings-1", userId: "user-1" } as any);
    expect(workspace.operationalSettings?.autoClaimOnSampleApproval).toBe(false);
    expect(workspace.operationalSettings?.autoReleaseOnSampleRejection).toBe(false);
    expect(workspace.operationalSettings?.releaseBeforeSampleExpiryHours).toBeNull();

    workspace.setAffiliateOperationalSettings({
      id: "settings-1",
      userId: "user-1",
      autoClaimOnSampleApproval: true,
      autoReleaseOnSampleRejection: false,
      releaseBeforeSampleExpiryHours: 72,
    } as any);
    expect(workspace.operationalSettings?.autoClaimOnSampleApproval).toBe(true);
    expect(workspace.operationalSettings?.autoReleaseOnSampleRejection).toBe(false);
    expect(workspace.operationalSettings?.releaseBeforeSampleExpiryHours).toBe(72);

    workspace.setAffiliateOperationalSettings({
      id: "settings-1",
      userId: "user-1",
      releaseBeforeSampleExpiryHours: null,
    } as any);
    expect(workspace.operationalSettings?.releaseBeforeSampleExpiryHours).toBeNull();
  });

  it("stores the ADR-124 daily outreach limits, null meaning unlimited", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.setAffiliateOperationalSettings({ id: "settings-1", userId: "user-1" } as any);
    expect(workspace.operationalSettings?.bdDailyOutreachLimit).toBeNull();
    expect(workspace.operationalSettings?.creatorListDailyOutreachLimit).toBeNull();

    workspace.setAffiliateOperationalSettings({
      id: "settings-1",
      userId: "user-1",
      bdDailyOutreachLimit: 50,
      creatorListDailyOutreachLimit: 200,
    } as any);
    expect(workspace.operationalSettings?.bdDailyOutreachLimit).toBe(50);
    expect(workspace.operationalSettings?.creatorListDailyOutreachLimit).toBe(200);
  });

  it("stores the effective Creator assignment scenarios and whether they are customized", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.setAffiliateOperationalSettings({ id: "settings-1", userId: "user-1" } as any);
    expect(workspace.operationalSettings?.enabledCreatorAssignmentTriggers.slice()).toEqual([]);
    expect(workspace.operationalSettings?.creatorAssignmentTriggersCustomized).toBe(false);

    workspace.setAffiliateOperationalSettings({
      id: "settings-1",
      userId: "user-1",
      enabledCreatorAssignmentTriggers: ["CREATOR_INBOUND", "PLATFORM_ACTION"],
      creatorAssignmentTriggersCustomized: true,
    } as any);
    expect(workspace.operationalSettings?.enabledCreatorAssignmentTriggers.slice()).toEqual([
      "CREATOR_INBOUND",
      "PLATFORM_ACTION",
    ]);
    expect(workspace.operationalSettings?.creatorAssignmentTriggersCustomized).toBe(true);

    workspace.setAffiliateOperationalSettings({
      id: "settings-1",
      userId: "user-1",
      enabledCreatorAssignmentTriggers: [],
      creatorAssignmentTriggersCustomized: true,
    } as any);
    expect(workspace.operationalSettings?.enabledCreatorAssignmentTriggers.length).toBe(0);
  });

  it("keeps a BD's dynamic region grant and static shop grant side by side (ADR-110)", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    const developer = {
      __typename: "AffiliateBusinessDeveloper",
      id: "bd-1",
      userId: "user-1",
      displayName: "Maria Internal",
      regions: ["US"],
      shopIds: ["shop-gb-1", "shop-gb-2"],
      createdAt: NOW,
      updatedAt: NOW,
    };
    workspace.replaceAffiliateBusinessDevelopers([developer] as any);
    const stored = workspace.getBusinessDeveloper("bd-1");
    expect(Array.from(stored?.regions ?? [])).toEqual(["US"]);
    expect(Array.from(stored?.shopIds ?? [])).toEqual(["shop-gb-1", "shop-gb-2"]);

    // A developer written before shop grants existed reads as an empty grant.
    workspace.upsertAffiliateBusinessDeveloper({ ...developer, id: "bd-2", shopIds: undefined } as any);
    expect(Array.from(workspace.getBusinessDeveloper("bd-2")?.shopIds ?? ["x"])).toEqual([]);
  });

  it("tracks a BD's login through provision, disable and removal", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    const developer = {
      __typename: "AffiliateBusinessDeveloper",
      id: "bd-1",
      userId: "user-1",
      displayName: "Maria Internal",
      createdAt: NOW,
      updatedAt: NOW,
    };
    workspace.replaceAffiliateBusinessDevelopers([developer] as any);
    expect(workspace.getBusinessDeveloper("bd-1")?.login).toBeNull();

    const login = {
      __typename: "AffiliateBusinessDeveloperLogin",
      userId: "member-1",
      email: "maria@example.com",
      disabled: false,
    };
    workspace.upsertAffiliateBusinessDeveloper({ ...developer, login } as any);
    expect(workspace.getBusinessDeveloper("bd-1")?.login?.email).toBe("maria@example.com");

    workspace.upsertAffiliateBusinessDeveloper({
      ...developer,
      login: { ...login, disabled: true },
    } as any);
    expect(workspace.getBusinessDeveloper("bd-1")?.login?.disabled).toBe(true);

    workspace.upsertAffiliateBusinessDeveloper({ ...developer, login: null } as any);
    expect(workspace.getBusinessDeveloper("bd-1")?.login).toBeNull();
  });

  it("keeps the delivered message on a closed proposal", () => {
    // A proposal's review draft is scrubbed at terminal state, so the delivered
    // content is the only body a closed card can still show. An undeclared prop
    // is dropped on ingestion, which would blank that card silently.
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.upsertAffiliateActionProposal({
      id: "proposal-1",
      type: "SEND_MESSAGE",
      status: "EXECUTED",
      executionResult: { deliveryId: "delivery-1", deliveryStatus: "SENT" },
      deliveredMessage: {
        deliveryId: "delivery-1",
        status: "SENT",
        channel: "PLATFORM_CHAT",
        parts: [{ sequence: 0, kind: "TEXT", text: "Hola, gracias por avisarnos." }],
      },
      createdAt: NOW,
      updatedAt: NOW,
    } as any);

    const projection = workspace.proposalProjection("proposal-1");
    expect(projection?.proposal.deliveredMessage?.parts?.[0]?.text).toBe(
      "Hola, gracias por avisarnos.",
    );
  });

  it("keeps every Sample product's stock and the Creator sales metrics on a proposal", () => {
    // A multi-Sample bundle acts on several products; the singular
    // productSummary only ever carries one. Stock, GMV, and post rate are
    // undeclared-prop casualties unless the model names them.
    const workspace = AffiliateWorkspaceModel.create({});
    workspace.upsertAffiliateActionProposal({
      id: "proposal-1",
      type: "REVIEW_SAMPLE_APPLICATION",
      status: "PENDING",
      productId: "product-1",
      productSummary: { productId: "product-1", title: "Product one", totalAvailableQuantity: 12 },
      productSummaries: [
        { productId: "product-1", title: "Product one", totalAvailableQuantity: 12 },
        { productId: "product-2", title: "Product two", totalAvailableQuantity: null },
      ],
      creatorGmv: { amount: "1250.5", currency: "USD", window: "LAST_30_DAYS" },
      creatorPostRate: 0.42,
      createdAt: NOW,
      updatedAt: NOW,
    } as any);

    const projection = workspace.proposalProjection("proposal-1");
    expect(projection?.proposal.productSummaries.map((product) => product.productId)).toEqual([
      "product-1",
      "product-2",
    ]);
    expect(projection?.proposal.productSummaries[0]?.totalAvailableQuantity).toBe(12);
    expect(projection?.proposal.productSummaries[1]?.totalAvailableQuantity).toBeNull();
    expect(projection?.proposal.creatorGmv?.amount).toBe("1250.5");
    expect(projection?.proposal.creatorPostRate).toBe(0.42);
    expect(workspace.getProductSummary("product-2")?.title).toBe("Product two");
  });

  it("replaces business developers in place without killing existing MST node references", () => {
    const workspace = AffiliateWorkspaceModel.create({});
    const bd1 = {
      id: "bd-1",
      userId: "seller",
      displayName: "Alice",
      regions: ["US"],
      shopIds: ["shop-1"],
      login: { userId: "u-1", email: "alice@example.com", disabled: false },
      createdAt: NOW,
      updatedAt: NOW,
    };
    const bd2 = {
      id: "bd-2",
      userId: "seller",
      displayName: "Bob",
      regions: ["GB"],
      shopIds: [],
      login: null,
      createdAt: NOW,
      updatedAt: NOW,
    };
    workspace.replaceAffiliateBusinessDevelopers([bd1, bd2] as any);
    // Hold reference without reading nested `regions`/`shopIds`/`login` beforehand.
    const heldRef = workspace.getBusinessDeveloper("bd-1")!;
    expect(heldRef.displayName).toBe("Alice");

    workspace.replaceAffiliateBusinessDevelopers([
      { ...bd1, displayName: "Alice Updated" },
    ] as any);

    expect(workspace.businessDevelopers.map((d) => d.id)).toEqual(["bd-1"]);
    expect(heldRef.displayName).toBe("Alice Updated");
    expect(heldRef.regions).toEqual(["US"]);
    expect(heldRef.shopIds).toEqual(["shop-1"]);
    expect(heldRef.login?.email).toBe("alice@example.com");
  });
});
