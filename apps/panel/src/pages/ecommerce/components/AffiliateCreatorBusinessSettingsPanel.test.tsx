import type { ComponentProps } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MockedProvider } from "@apollo/client/testing/react";
import { AffiliateWorkspaceModel } from "@rivonclaw/core/models";
import { SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION } from "../../../api/shops-queries.js";
import { ToastProvider } from "../../../components/Toast.js";
import i18n from "../../../i18n/index.js";
import { AffiliateCreatorBusinessSettingsPanel } from "./AffiliateCreatorBusinessSettingsPanel.js";

const state = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => state.store,
}));

const AUTO_CLAIM = /新达人申样通过时自动申领/;
const AUTO_RELEASE = /新达人拒绝\/忽略申样后自动释放到公海/;
const DEADLINE_RELEASE = /申样临期未审自动释放到公海/;
const INVALID_HOURS = "请输入 1–142 之间的整数";

const DEFAULT_TRIGGERS = ["CREATOR_INBOUND", "SAMPLE_APPLICATION"];
const TRIGGER_NAMES = {
  CREATOR_INBOUND: /达人主动发消息/,
  SAMPLE_APPLICATION: /达人申样（卖家可审核）/,
  TARGET_COLLABORATION: /定向合作/,
  CAMPAIGN_FIRST_TOUCH: /邀约首次触达/,
  PLATFORM_ACTION: /平台操作/,
};
const restoreButton = () =>
  screen.getByRole("button", { name: "恢复默认设置" }) as HTMLButtonElement;

let workspace: ReturnType<typeof AffiliateWorkspaceModel.create>;

function settings(overrides: Record<string, unknown> = {}) {
  return {
    id: "settings-1",
    userId: "seller-1",
    unrepliedMessageLookbackDays: 90,
    onboardingCompletedAt: null,
    autoClaimOnSampleApproval: false,
    autoReleaseOnSampleRejection: false,
    releaseBeforeSampleExpiryHours: null,
    enabledCreatorAssignmentTriggers: DEFAULT_TRIGGERS,
    creatorAssignmentTriggersCustomized: false,
    bdCampaignSampleAssignmentDays: null,
    effectiveBdCampaignSampleAssignmentDays: 7,
    campaignNameTemplate: "",
    bdDailyOutreachLimit: null,
    bdShopDailyOutreachLimit: null,
    creatorListDailyOutreachLimit: null,
    bdCreatorListMaxCreators: null,
    ...overrides,
  };
}

function renderPanel(mocks: ComponentProps<typeof MockedProvider>["mocks"] = []) {
  return render(
    <MockedProvider mocks={mocks}>
      <ToastProvider>
        <AffiliateCreatorBusinessSettingsPanel />
      </ToastProvider>
    </MockedProvider>,
  );
}

const checkbox = (name: RegExp) => screen.getByRole("checkbox", { name }) as HTMLInputElement;
const hoursInput = () =>
  screen.getByRole("spinbutton", { name: "截止前（小时）" }) as HTMLInputElement;
const saveButton = () => screen.getByRole("button", { name: "保存" }) as HTMLButtonElement;

beforeEach(async () => {
  await i18n.changeLanguage("zh");
  workspace = AffiliateWorkspaceModel.create({
    operationalSettings: settings(),
  });
  state.store = { affiliateWorkspace: workspace };
});
afterEach(cleanup);

it("defaults all three rules to unchecked and keeps save disabled while nothing changed", () => {
  renderPanel();
  expect(checkbox(AUTO_CLAIM).checked).toBe(false);
  expect(checkbox(AUTO_RELEASE).checked).toBe(false);
  expect(checkbox(DEADLINE_RELEASE).checked).toBe(false);
  expect(screen.queryByRole("spinbutton", { name: "截止前（小时）" })).toBeNull();
  expect(checkbox(AUTO_CLAIM).disabled).toBe(false);
  expect(saveButton().disabled).toBe(true);
  expect(screen.getByText("以下规则对本卖家账号下的所有店铺生效，默认均为关闭。")).toBeTruthy();
});

it("shows the persisted values from the store", () => {
  workspace.setAffiliateOperationalSettings(
    settings({
      autoClaimOnSampleApproval: true,
      autoReleaseOnSampleRejection: false,
    }) as never,
  );
  renderPanel();
  expect(checkbox(AUTO_CLAIM).checked).toBe(true);
  expect(checkbox(AUTO_RELEASE).checked).toBe(false);
  expect(saveButton().disabled).toBe(true);
});

it("disables the controls until the settings have loaded", () => {
  workspace.setAffiliateOperationalSettings(null);
  renderPanel();
  expect(checkbox(AUTO_CLAIM).disabled).toBe(true);
  expect(checkbox(AUTO_RELEASE).disabled).toBe(true);
  expect(checkbox(DEADLINE_RELEASE).disabled).toBe(true);
  expect(saveButton().disabled).toBe(true);

  // Settings arriving later enable the controls without a remount.
  workspace.setAffiliateOperationalSettings(settings() as never);
  return waitFor(() => {
    expect(checkbox(AUTO_CLAIM).disabled).toBe(false);
    expect(checkbox(AUTO_RELEASE).disabled).toBe(false);
  });
});

it("enables save only while the draft differs from the stored values", () => {
  renderPanel();
  fireEvent.click(checkbox(AUTO_CLAIM));
  expect(saveButton().disabled).toBe(false);
  fireEvent.click(checkbox(AUTO_CLAIM));
  expect(saveButton().disabled).toBe(true);
});

it("sends the booleans with a null deadline release and writes the response into the current MST settings", async () => {
  const result = vi.fn(() => ({
    data: {
      setAffiliateCreatorBusinessSettings: settings({
        autoClaimOnSampleApproval: true,
        autoReleaseOnSampleRejection: false,
      }),
    },
  }));
  renderPanel([
    {
      request: {
        query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
        variables: {
          input: {
            autoClaimOnSampleApproval: true,
            autoReleaseOnSampleRejection: false,
            releaseBeforeSampleExpiryHours: null,
          },
        },
      },
      result,
    },
  ]);
  fireEvent.click(checkbox(AUTO_CLAIM));
  // A store refresh destroys the previous settings node while the draft is open.
  workspace.setAffiliateOperationalSettings(settings({ id: "settings-2" }) as never);
  fireEvent.click(saveButton());
  await waitFor(() => expect(workspace.operationalSettings?.autoClaimOnSampleApproval).toBe(true));
  expect(result).toHaveBeenCalledOnce();
  expect(workspace.operationalSettings?.autoReleaseOnSampleRejection).toBe(false);
  expect(screen.getByText("达人业务配置已保存。")).toBeTruthy();
  expect(checkbox(AUTO_CLAIM).checked).toBe(true);
  expect(saveButton().disabled).toBe(true);
});

it("keeps the persisted values and the editable draft when saving fails", async () => {
  renderPanel([
    {
      request: {
        query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
        variables: {
          input: {
            autoClaimOnSampleApproval: false,
            autoReleaseOnSampleRejection: true,
            releaseBeforeSampleExpiryHours: null,
          },
        },
      },
      error: new Error("network failure"),
    },
  ]);
  fireEvent.click(checkbox(AUTO_RELEASE));
  fireEvent.click(saveButton());
  await waitFor(() => expect(screen.getByText("达人业务配置保存失败，请重试。")).toBeTruthy());
  expect(workspace.operationalSettings?.autoReleaseOnSampleRejection).toBe(false);
  expect(checkbox(AUTO_RELEASE).checked).toBe(true);
  expect(saveButton().disabled).toBe(false);
});

function deadlineMock(hours: number | null, onResult = vi.fn()) {
  const result = () => {
    onResult();
    return {
      data: {
        setAffiliateCreatorBusinessSettings: settings({ releaseBeforeSampleExpiryHours: hours }),
      },
    };
  };
  return {
    request: {
      query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
      variables: {
        input: {
          autoClaimOnSampleApproval: false,
          autoReleaseOnSampleRejection: false,
          releaseBeforeSampleExpiryHours: hours,
        },
      },
    },
    result,
  };
}

it("pre-fills 72 hours when the deadline release is switched on and saves it", async () => {
  const onResult = vi.fn();
  renderPanel([deadlineMock(72, onResult)]);
  fireEvent.click(checkbox(DEADLINE_RELEASE));
  expect(hoursInput().value).toBe("72");
  expect(saveButton().disabled).toBe(false);
  fireEvent.click(saveButton());
  await waitFor(() =>
    expect(workspace.operationalSettings?.releaseBeforeSampleExpiryHours).toBe(72),
  );
  expect(onResult).toHaveBeenCalledOnce();
  expect(screen.getByText("达人业务配置已保存。")).toBeTruthy();
  expect(checkbox(DEADLINE_RELEASE).checked).toBe(true);
  expect(hoursInput().value).toBe("72");
  expect(saveButton().disabled).toBe(true);
});

it("sends an edited hours value", async () => {
  const onResult = vi.fn();
  renderPanel([deadlineMock(36, onResult)]);
  fireEvent.click(checkbox(DEADLINE_RELEASE));
  fireEvent.change(hoursInput(), { target: { value: "36" } });
  fireEvent.click(saveButton());
  await waitFor(() =>
    expect(workspace.operationalSettings?.releaseBeforeSampleExpiryHours).toBe(36),
  );
  expect(onResult).toHaveBeenCalledOnce();
});

it("accepts the 1 and 142 hour bounds", () => {
  renderPanel();
  fireEvent.click(checkbox(DEADLINE_RELEASE));
  for (const value of ["1", "142"]) {
    fireEvent.change(hoursInput(), { target: { value } });
    expect(saveButton().disabled).toBe(false);
    expect(screen.queryByText(INVALID_HOURS)).toBeNull();
  }
});

it("disables save with an inline hint while the hours are not an integer from 1 to 142", () => {
  renderPanel();
  fireEvent.click(checkbox(DEADLINE_RELEASE));
  for (const value of ["0", "143", "", "1.5"]) {
    fireEvent.change(hoursInput(), { target: { value } });
    expect(saveButton().disabled).toBe(true);
    expect(screen.getByText(INVALID_HOURS)).toBeTruthy();
  }
  fireEvent.change(hoursInput(), { target: { value: "48" } });
  expect(saveButton().disabled).toBe(false);
  expect(screen.queryByText(INVALID_HOURS)).toBeNull();
});

it("shows a persisted deadline release as on with its hours", () => {
  workspace.setAffiliateOperationalSettings(
    settings({ releaseBeforeSampleExpiryHours: 24 }) as never,
  );
  renderPanel();
  expect(checkbox(DEADLINE_RELEASE).checked).toBe(true);
  expect(hoursInput().value).toBe("24");
  expect(saveButton().disabled).toBe(true);
});

it("sends null when a persisted deadline release is switched off", async () => {
  workspace.setAffiliateOperationalSettings(
    settings({ releaseBeforeSampleExpiryHours: 24 }) as never,
  );
  const onResult = vi.fn();
  renderPanel([deadlineMock(null, onResult)]);
  fireEvent.click(checkbox(DEADLINE_RELEASE));
  expect(screen.queryByRole("spinbutton", { name: "截止前（小时）" })).toBeNull();
  expect(saveButton().disabled).toBe(false);
  fireEvent.click(saveButton());
  await waitFor(() =>
    expect(workspace.operationalSettings?.releaseBeforeSampleExpiryHours).toBeNull(),
  );
  expect(onResult).toHaveBeenCalledOnce();
  expect(checkbox(DEADLINE_RELEASE).checked).toBe(false);
});

it("ignores an invalid hours draft once the deadline release is switched back off", () => {
  renderPanel();
  fireEvent.click(checkbox(DEADLINE_RELEASE));
  fireEvent.change(hoursInput(), { target: { value: "500" } });
  expect(saveButton().disabled).toBe(true);
  fireEvent.click(checkbox(DEADLINE_RELEASE));
  expect(screen.queryByText(INVALID_HOURS)).toBeNull();
  expect(saveButton().disabled).toBe(true);
});

it("renders the five assignment scenarios from the store, defaults checked", () => {
  renderPanel();
  expect(screen.getByText("新达人分配 BD 的场景")).toBeTruthy();
  const checked = Object.entries(TRIGGER_NAMES).map(([key, name]) => [key, checkbox(name).checked]);
  expect(checked).toEqual([
    ["CREATOR_INBOUND", true],
    ["SAMPLE_APPLICATION", true],
    ["TARGET_COLLABORATION", false],
    ["CAMPAIGN_FIRST_TOUCH", false],
    ["PLATFORM_ACTION", false],
  ]);
  const scenarios = screen.getByText("新达人分配 BD 的场景").closest("section")!;
  expect(within(scenarios).getAllByRole("checkbox", { name: /./ })).toHaveLength(5);
  expect(screen.queryByText("服务商管理的申样")).toBeNull();
  expect(screen.queryByText("买返样品")).toBeNull();
  expect(screen.getByText(/服务商管理的申样和买返样品不会触发分配/)).toBeTruthy();
  expect(saveButton().disabled).toBe(true);
});

it("marks the form dirty when a scenario is toggled and only while the set differs", () => {
  renderPanel();
  fireEvent.click(checkbox(TRIGGER_NAMES.PLATFORM_ACTION));
  expect(saveButton().disabled).toBe(false);
  fireEvent.click(checkbox(TRIGGER_NAMES.PLATFORM_ACTION));
  expect(saveButton().disabled).toBe(true);
  // Order does not matter: unchecking then re-checking restores the persisted set.
  fireEvent.click(checkbox(TRIGGER_NAMES.CREATOR_INBOUND));
  expect(saveButton().disabled).toBe(false);
  fireEvent.click(checkbox(TRIGGER_NAMES.CREATOR_INBOUND));
  expect(saveButton().disabled).toBe(true);
});

it("saves the edited scenario list together with the persisted rule values", async () => {
  const next = ["CREATOR_INBOUND", "SAMPLE_APPLICATION", "PLATFORM_ACTION"];
  const result = vi.fn(() => ({
    data: {
      setAffiliateCreatorBusinessSettings: settings({
        enabledCreatorAssignmentTriggers: next,
        creatorAssignmentTriggersCustomized: true,
      }),
    },
  }));
  renderPanel([
    {
      request: {
        query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
        variables: {
          input: {
            autoClaimOnSampleApproval: false,
            autoReleaseOnSampleRejection: false,
            releaseBeforeSampleExpiryHours: null,
            creatorAssignmentTriggers: next,
          },
        },
      },
      result,
    },
  ]);
  fireEvent.click(checkbox(TRIGGER_NAMES.PLATFORM_ACTION));
  fireEvent.click(saveButton());
  await waitFor(() =>
    expect(workspace.operationalSettings?.creatorAssignmentTriggersCustomized).toBe(true),
  );
  expect(result).toHaveBeenCalledOnce();
  expect(workspace.operationalSettings?.enabledCreatorAssignmentTriggers.slice()).toEqual(next);
  expect(checkbox(TRIGGER_NAMES.PLATFORM_ACTION).checked).toBe(true);
  expect(saveButton().disabled).toBe(true);
});

it("allows saving an empty scenario list", async () => {
  const result = vi.fn(() => ({
    data: {
      setAffiliateCreatorBusinessSettings: settings({
        enabledCreatorAssignmentTriggers: [],
        creatorAssignmentTriggersCustomized: true,
      }),
    },
  }));
  renderPanel([
    {
      request: {
        query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
        variables: {
          input: {
            autoClaimOnSampleApproval: false,
            autoReleaseOnSampleRejection: false,
            releaseBeforeSampleExpiryHours: null,
            creatorAssignmentTriggers: [],
          },
        },
      },
      result,
    },
  ]);
  for (const key of DEFAULT_TRIGGERS) {
    fireEvent.click(checkbox(TRIGGER_NAMES[key as keyof typeof TRIGGER_NAMES]));
  }
  fireEvent.click(saveButton());
  await waitFor(() => expect(result).toHaveBeenCalledOnce());
  await waitFor(() =>
    expect(workspace.operationalSettings?.enabledCreatorAssignmentTriggers.length).toBe(0),
  );
});

it("restores the defaults with a null selection and the persisted booleans, keeping other drafts", async () => {
  workspace.setAffiliateOperationalSettings(
    settings({
      autoClaimOnSampleApproval: true,
      enabledCreatorAssignmentTriggers: ["PLATFORM_ACTION"],
      creatorAssignmentTriggersCustomized: true,
    }) as never,
  );
  const result = vi.fn(() => ({
    data: {
      setAffiliateCreatorBusinessSettings: settings({
        autoClaimOnSampleApproval: true,
        enabledCreatorAssignmentTriggers: DEFAULT_TRIGGERS,
        creatorAssignmentTriggersCustomized: false,
      }),
    },
  }));
  renderPanel([
    {
      request: {
        query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
        variables: {
          input: {
            // Persisted values, not the unsaved auto-release draft below.
            autoClaimOnSampleApproval: true,
            autoReleaseOnSampleRejection: false,
            creatorAssignmentTriggers: null,
          },
        },
      },
      result,
    },
  ]);
  fireEvent.click(checkbox(AUTO_RELEASE));
  fireEvent.click(checkbox(TRIGGER_NAMES.TARGET_COLLABORATION));
  expect(restoreButton().disabled).toBe(false);
  fireEvent.click(restoreButton());
  await waitFor(() => expect(screen.getByText("已恢复默认设置")).toBeTruthy());
  expect(result).toHaveBeenCalledOnce();
  expect(workspace.operationalSettings?.creatorAssignmentTriggersCustomized).toBe(false);
  expect(checkbox(TRIGGER_NAMES.CREATOR_INBOUND).checked).toBe(true);
  expect(checkbox(TRIGGER_NAMES.PLATFORM_ACTION).checked).toBe(false);
  expect(checkbox(TRIGGER_NAMES.TARGET_COLLABORATION).checked).toBe(false);
  // The unrelated unsaved draft survives.
  expect(checkbox(AUTO_RELEASE).checked).toBe(true);
  expect(saveButton().disabled).toBe(false);
});

it("disables restore while on defaults, and only clears the draft without a mutation", () => {
  renderPanel();
  expect(restoreButton().disabled).toBe(true);
  fireEvent.click(checkbox(TRIGGER_NAMES.PLATFORM_ACTION));
  expect(restoreButton().disabled).toBe(false);
  fireEvent.click(restoreButton());
  expect(checkbox(TRIGGER_NAMES.PLATFORM_ACTION).checked).toBe(false);
  expect(saveButton().disabled).toBe(true);
  expect(restoreButton().disabled).toBe(true);
});

const bdCampaignDaysInput = () =>
  screen.getByRole("spinbutton", { name: "BD 自建定邀计划的申样归属天数" }) as HTMLInputElement;
const INVALID_BD_CAMPAIGN_DAYS = "请输入 0–30 之间的整数";

function bdCampaignDaysMock(days: number, onResult = vi.fn()) {
  const result = () => {
    onResult();
    return {
      data: {
        setAffiliateCreatorBusinessSettings: settings({
          bdCampaignSampleAssignmentDays: days,
          effectiveBdCampaignSampleAssignmentDays: days,
        }),
      },
    };
  };
  return {
    request: {
      query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
      variables: {
        input: {
          autoClaimOnSampleApproval: false,
          autoReleaseOnSampleRejection: false,
          releaseBeforeSampleExpiryHours: null,
          bdCampaignSampleAssignmentDays: days,
        },
      },
    },
    result,
  };
}

it("shows the effective BD Campaign window and leaves it out of a save that did not change it", () => {
  renderPanel();
  expect(bdCampaignDaysInput().value).toBe("7");
  expect(saveButton().disabled).toBe(true);
});

it("sends an edited BD Campaign window, including 0 to turn the rule off", async () => {
  for (const days of [3, 0]) {
    cleanup();
    workspace = AffiliateWorkspaceModel.create({ operationalSettings: settings() });
    state.store = { affiliateWorkspace: workspace };
    const onResult = vi.fn();
    renderPanel([bdCampaignDaysMock(days, onResult)]);
    fireEvent.change(bdCampaignDaysInput(), { target: { value: String(days) } });
    expect(saveButton().disabled).toBe(false);
    fireEvent.click(saveButton());
    await waitFor(() =>
      expect(workspace.operationalSettings?.effectiveBdCampaignSampleAssignmentDays).toBe(days),
    );
    expect(onResult).toHaveBeenCalledOnce();
    expect(saveButton().disabled).toBe(true);
  }
});

it("disables save with an inline hint while the BD Campaign window is not an integer from 0 to 30", () => {
  renderPanel();
  for (const value of ["31", "-1", "2.5", ""]) {
    fireEvent.change(bdCampaignDaysInput(), { target: { value } });
    expect(saveButton().disabled).toBe(true);
    expect(screen.getByText(INVALID_BD_CAMPAIGN_DAYS)).toBeTruthy();
  }
  fireEvent.change(bdCampaignDaysInput(), { target: { value: "30" } });
  expect(saveButton().disabled).toBe(false);
  expect(screen.queryByText(INVALID_BD_CAMPAIGN_DAYS)).toBeNull();
});

// ADR-120: the default Campaign name template.
const nameTemplateInput = () =>
  screen.getByRole("textbox", { name: "定邀计划默认名称" }) as HTMLInputElement;
const preview = () => screen.queryByTestId("campaign-name-preview")?.textContent ?? null;
const chip = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;

function nameTemplateMock(template: string, onResult = vi.fn()) {
  return {
    request: {
      query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
      variables: {
        input: {
          autoClaimOnSampleApproval: false,
          autoReleaseOnSampleRejection: false,
          releaseBeforeSampleExpiryHours: null,
          campaignNameTemplate: template,
        },
      },
    },
    result: () => {
      onResult();
      return {
        data: { setAffiliateCreatorBusinessSettings: settings({ campaignNameTemplate: template }) },
      };
    },
  };
}

it("shows the stored template, a preview with sample values, and keeps save off until it changes", () => {
  workspace = AffiliateWorkspaceModel.create({
    operationalSettings: settings({
      campaignNameTemplate: "{{bd_english_name}}--{{product_id}}--{{sequence}}",
    }),
  });
  state.store = { affiliateWorkspace: workspace };
  renderPanel();
  expect(nameTemplateInput().value).toBe("{{bd_english_name}}--{{product_id}}--{{sequence}}");
  expect(preview()).toBe("Rosa--1737647724406212416--1");
  expect(saveButton().disabled).toBe(true);
});

it("says the feature is off for an empty template and renders no preview", () => {
  renderPanel();
  expect(nameTemplateInput().value).toBe("");
  expect(preview()).toBeNull();
  expect(screen.getByText("未启用：新建和复制定邀计划时不会自动命名。")).toBeTruthy();
});

it("fills the recommended format with one click and saves it with the other values", async () => {
  const onResult = vi.fn();
  renderPanel([
    nameTemplateMock("{{bd_english_name}}-{{product_code}}-{{date:MM.DD}}-{{sequence}}", onResult),
  ]);
  fireEvent.click(chip("使用推荐格式"));
  expect(nameTemplateInput().value).toBe(
    "{{bd_english_name}}-{{product_code}}-{{date:MM.DD}}-{{sequence}}",
  );
  expect(preview()).toMatch(/^Rosa-Magcom-C-\d{2}\.\d{2}-1$/);
  expect(saveButton().disabled).toBe(false);
  fireEvent.click(saveButton());
  await waitFor(() =>
    expect(workspace.operationalSettings?.campaignNameTemplate).toBe(
      "{{bd_english_name}}-{{product_code}}-{{date:MM.DD}}-{{sequence}}",
    ),
  );
  expect(onResult).toHaveBeenCalledOnce();
  expect(saveButton().disabled).toBe(true);
});

it("inserts a variable chip at the caret, replacing a selection, and leaves the caret after it", async () => {
  renderPanel();
  const input = nameTemplateInput();
  fireEvent.change(input, { target: { value: "ab-cd" } });
  input.setSelectionRange(3, 3);
  fireEvent.click(chip("BD 英文名"));
  expect(input.value).toBe("ab-{{bd_english_name}}cd");
  await waitFor(() => expect(input.selectionStart).toBe(3 + "{{bd_english_name}}".length));
  input.setSelectionRange(0, 2);
  fireEvent.click(chip("当天序号"));
  expect(input.value).toBe("{{sequence}}-{{bd_english_name}}cd");
  await waitFor(() => expect(input.selectionStart).toBe("{{sequence}}".length));
  fireEvent.click(chip("日期 MM.DD"));
  expect(input.value).toBe("{{sequence}}{{date:MM.DD}}-{{bd_english_name}}cd");
});

it("does not insert a variable that would pass the 200 character limit", () => {
  renderPanel();
  const input = nameTemplateInput();
  fireEvent.change(input, { target: { value: "x".repeat(195) } });
  fireEvent.click(chip("当天序号"));
  expect(input.value).toBe("x".repeat(195));
});

it("sends an empty string to turn a stored template off", async () => {
  workspace = AffiliateWorkspaceModel.create({
    operationalSettings: settings({ campaignNameTemplate: "{{sequence}}" }),
  });
  state.store = { affiliateWorkspace: workspace };
  const onResult = vi.fn();
  renderPanel([nameTemplateMock("", onResult)]);
  fireEvent.change(nameTemplateInput(), { target: { value: "" } });
  fireEvent.click(saveButton());
  await waitFor(() => expect(workspace.operationalSettings?.campaignNameTemplate).toBe(""));
  expect(onResult).toHaveBeenCalledOnce();
});

it("blocks save with an inline reason for an unknown variable or unterminated braces", () => {
  renderPanel();
  fireEvent.change(nameTemplateInput(), { target: { value: "{{creator_name}}-{{sequence}}" } });
  expect(saveButton().disabled).toBe(true);
  expect(screen.getByText("未知变量：{{creator_name}}")).toBeTruthy();
  expect(preview()).toBeNull();
  fireEvent.change(nameTemplateInput(), { target: { value: "{{sequence" } });
  expect(saveButton().disabled).toBe(true);
  expect(screen.getByText("变量缺少结束的双花括号，或花括号嵌套了。")).toBeTruthy();
  fireEvent.change(nameTemplateInput(), { target: { value: "{{sequence}}" } });
  expect(saveButton().disabled).toBe(false);
});

it("leaves the template out of a save that did not change it", async () => {
  workspace = AffiliateWorkspaceModel.create({
    operationalSettings: settings({ campaignNameTemplate: "{{sequence}}" }),
  });
  state.store = { affiliateWorkspace: workspace };
  const onResult = vi.fn();
  renderPanel([deadlineMock(72, onResult)]);
  fireEvent.click(checkbox(DEADLINE_RELEASE));
  fireEvent.click(saveButton());
  await waitFor(() => expect(onResult).toHaveBeenCalledOnce());
});

// ADR-124: the two daily outreach limits.
const bdLimitInput = () =>
  screen.getByRole("spinbutton", {
    name: "每个 BD 每天可发出的定邀达人数量上限",
  }) as HTMLInputElement;
const bdShopLimitInput = () =>
  screen.getByRole("spinbutton", {
    name: "每个 BD 在每个店铺每天可发出的定邀达人数量上限",
  }) as HTMLInputElement;
const listLimitInput = () =>
  screen.getByRole("spinbutton", {
    name: "BD 用 Excel 上传名单的定邀计划：每个定邀计划每天最多触达的达人数",
  }) as HTMLInputElement;
const INVALID_LIMIT = "留空表示不限制，或填写 1–10000 之间的整数";

function limitsMock(
  limits: Record<string, number | null>,
  onResult = vi.fn(),
  stored: Record<string, number | null> = limits,
) {
  return {
    request: {
      query: SET_AFFILIATE_CREATOR_BUSINESS_SETTINGS_MUTATION,
      variables: {
        input: {
          autoClaimOnSampleApproval: false,
          autoReleaseOnSampleRejection: false,
          releaseBeforeSampleExpiryHours: null,
          ...limits,
        },
      },
    },
    result: () => {
      onResult();
      return { data: { setAffiliateCreatorBusinessSettings: settings(stored) } };
    },
  };
}

it("shows both limits empty by default and keeps save off", () => {
  renderPanel();
  expect(bdLimitInput().value).toBe("");
  expect(listLimitInput().value).toBe("");
  expect(saveButton().disabled).toBe(true);
});

it("saves a limit and leaves the untouched one out of the input", async () => {
  const onResult = vi.fn();
  renderPanel([limitsMock({ bdDailyOutreachLimit: 50 }, onResult)]);
  fireEvent.change(bdLimitInput(), { target: { value: "50" } });
  expect(saveButton().disabled).toBe(false);
  fireEvent.click(saveButton());
  await waitFor(() => expect(workspace.operationalSettings?.bdDailyOutreachLimit).toBe(50));
  expect(onResult).toHaveBeenCalledOnce();
  expect(workspace.operationalSettings?.creatorListDailyOutreachLimit).toBeNull();
  expect(bdLimitInput().value).toBe("50");
  expect(saveButton().disabled).toBe(true);
});

it("saves the per-shop BD limit on its own", async () => {
  const onResult = vi.fn();
  renderPanel([limitsMock({ bdShopDailyOutreachLimit: 30 }, onResult)]);
  expect(bdShopLimitInput().value).toBe("");
  fireEvent.change(bdShopLimitInput(), { target: { value: "30" } });
  fireEvent.click(saveButton());
  await waitFor(() => expect(workspace.operationalSettings?.bdShopDailyOutreachLimit).toBe(30));
  expect(onResult).toHaveBeenCalledOnce();
  expect(workspace.operationalSettings?.bdDailyOutreachLimit).toBeNull();
  expect(bdShopLimitInput().value).toBe("30");
});

it("saves the BD list size cap and rejects values over 5000", async () => {
  const onResult = vi.fn();
  renderPanel([limitsMock({ bdCreatorListMaxCreators: 300 }, onResult)]);
  const input = screen.getByRole("spinbutton", {
    name: "BD 用 Excel 上传名单的定邀计划：每张名单最多达人数",
  }) as HTMLInputElement;
  fireEvent.change(input, { target: { value: "5001" } });
  expect(saveButton().disabled).toBe(true);
  expect(screen.getByText("留空表示不限制，或填写 1–5000 之间的整数")).toBeTruthy();
  fireEvent.change(input, { target: { value: "300" } });
  fireEvent.click(saveButton());
  await waitFor(() => expect(workspace.operationalSettings?.bdCreatorListMaxCreators).toBe(300));
  expect(onResult).toHaveBeenCalledOnce();
});

it("sends null for a cleared limit so it becomes unlimited again", async () => {
  workspace = AffiliateWorkspaceModel.create({
    operationalSettings: settings({ creatorListDailyOutreachLimit: 200, bdDailyOutreachLimit: 50 }),
  });
  state.store = { affiliateWorkspace: workspace };
  const onResult = vi.fn();
  renderPanel([
    limitsMock({ creatorListDailyOutreachLimit: null }, onResult, {
      bdDailyOutreachLimit: 50,
      creatorListDailyOutreachLimit: null,
    }),
  ]);
  expect(listLimitInput().value).toBe("200");
  expect(bdLimitInput().value).toBe("50");
  fireEvent.change(listLimitInput(), { target: { value: "" } });
  expect(saveButton().disabled).toBe(false);
  fireEvent.click(saveButton());
  await waitFor(() =>
    expect(workspace.operationalSettings?.creatorListDailyOutreachLimit).toBeNull(),
  );
  expect(onResult).toHaveBeenCalledOnce();
  expect(workspace.operationalSettings?.bdDailyOutreachLimit).toBe(50);
  expect(listLimitInput().value).toBe("");
});

it("rejects 0, fractions and values over 10000 without saving", () => {
  renderPanel();
  for (const value of ["0", "1.5", "10001", "-3"]) {
    fireEvent.change(bdLimitInput(), { target: { value } });
    expect(saveButton().disabled).toBe(true);
    expect(screen.getByText(INVALID_LIMIT)).toBeTruthy();
  }
  fireEvent.change(bdLimitInput(), { target: { value: "10000" } });
  expect(saveButton().disabled).toBe(false);
  expect(screen.queryByText(INVALID_LIMIT)).toBeNull();
});
