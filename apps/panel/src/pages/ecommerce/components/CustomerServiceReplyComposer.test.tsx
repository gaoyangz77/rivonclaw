import { MessageTranslationModel } from "../../../store/models/MessageTranslationModel.js";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { CS_CONVERSATION_INBOX_QUERY } from "../../../api/shops-queries.js";
import i18n from "../../../i18n/index.js";
import { ToastProvider } from "../../../components/Toast.js";
import { CustomerServiceWorkspaceModel } from "../../../store/models/CustomerServiceWorkspaceModel.js";
import { mockObjectUrls } from "../../../../test/mock-object-urls.js";
import { CustomerServiceReplyComposer } from "./CustomerServiceReplyComposer.js";

const state = vi.hoisted(() => ({
  workspace: null as unknown as ReturnType<typeof CustomerServiceWorkspaceModel.create>,
  sendImage: vi.fn(),
  upload: vi.fn(),
  translate: vi.fn(),
  translation: null as unknown as ReturnType<typeof MessageTranslationModel.create>,
  mutate: vi.fn(),
  query: vi.fn(),
}));
vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({
    customerServiceWorkspace: state.workspace,
    messageTranslation: state.translation,
    currentUser: { userId: "owner", accountId: "owner" },
    shops: [{ id: "shop-1", region: "MX" }],
  }),
}));
vi.mock("../../../api/client.js", () => ({
  fetchJson: vi.fn(),
  fetchVoid: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("../../../api/cloud-client.js", () => ({
  cloudFetchJson: (...args: unknown[]) => state.sendImage(...args),
}));
vi.mock("../../../api/chunked-upload.js", () => ({
  uploadFileInChunks: (...args: unknown[]) => state.upload(...args),
}));
let urls: ReturnType<typeof mockObjectUrls>;
beforeEach(async () => {
  await i18n.changeLanguage("zh");
  urls = mockObjectUrls();
  state.translation = MessageTranslationModel.create(
    {},
    {
      apolloClient: {
        // The backend returns the source as an enum; `state.translate` mocks the decoded result.
        mutate: async (options: unknown) => {
          const result = await state.translate(options);
          return {
            data: {
              translateCsReply: { ...result, source: String(result.source).toUpperCase() },
            },
          };
        },
      },
    },
  );
  state.translation.setIdentity(JSON.stringify(["owner", "owner"]));
  state.translate.mockReset().mockResolvedValue({ language: "es", source: "site", text: "Hola" });
  state.upload.mockReset().mockImplementation(async (input: any) => {
    input.onProgress?.(5, 10);
    return "upload-1";
  });
  state.sendImage.mockReset().mockResolvedValue({ ok: true, messageId: "image-1" });
  state.mutate.mockReset().mockResolvedValue({
    data: { ecommerceSendCustomerServiceTextReply: { messageId: "text-1" } },
  });
  const conversation = {
    shopId: "shop-1",
    platformShopId: "shop-1",
    conversationId: "chat-1",
    status: GQL.CustomerServiceConversationStatus.Pending,
    isOpen: true,
    aiEnabled: false,
    openEscalationCount: 0,
  };
  state.query.mockReset().mockResolvedValue({
    data: {
      ecommerceGetCustomerServiceInbox: { items: [conversation], totalCount: 1 },
      ecommerceGetConversationMessages: { items: [] },
    },
  });
  state.workspace = CustomerServiceWorkspaceModel.create(
    { conversationItems: [conversation] },
    {
      apolloClient: { query: state.query, mutate: state.mutate } as any,
    },
  );
  state.workspace.selectConversation("shop-1", "chat-1");
});
afterEach(() => vi.unstubAllGlobals());
const view = (key = "chat-1") => (
  <ToastProvider>
    <CustomerServiceReplyComposer key={key} shopId="shop-1" conversationId={key} />
  </ToastProvider>
);
const image = (name = "capture.png") => new File(["image"], name, { type: "image/png" });
function paste(...files: File[]) {
  fireEvent.paste(screen.getByRole("textbox"), { clipboardData: { files } });
}
const send = () => fireEvent.click(screen.getByRole("button", { name: "发送" }));

describe("customer service pasted image reply", () => {
  it("does not upload or send on paste; previews, deletes, and sends retained binary images only after Send", async () => {
    render(view());
    paste(image());
    expect(screen.getByRole("img", { name: "capture.png" })).toBeTruthy();
    expect(state.sendImage).not.toHaveBeenCalled();
    expect(state.mutate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "移除 capture.png" }));
    expect(urls.revoke).toHaveBeenCalledWith("blob:test-image-1");
    const retained = image("retained.png");
    paste(retained);
    send();
    await waitFor(() => expect(state.sendImage).toHaveBeenCalledOnce());
    expect(state.sendImage.mock.calls[0]).toEqual([
      "/api/cloud/ecommerce/customer-service/manual-image-reply",
      expect.objectContaining({
        method: "POST",
        body: retained,
        headers: expect.objectContaining({
          "Content-Type": "image/png",
          "X-Shop-Id": "shop-1",
          "X-Conversation-Id": "chat-1",
        }),
      }),
    ]);
    await waitFor(() => expect(screen.queryByRole("img")).toBeNull());
    expect(state.mutate).not.toHaveBeenCalled();
  });
  it("retains only failed images after partial success, preserves request keys on retry and suppresses double clicks", async () => {
    state.workspace.setManualReplyDraft("Hola");
    state.sendImage
      .mockResolvedValueOnce({ ok: true })
      .mockRejectedValueOnce(new Error("image failed"));
    render(view());
    paste(image("one.png"), image("two.png"));
    const button = screen.getByRole("button", { name: "发送" });
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByText("image failed")).toBeTruthy());
    expect(state.mutate).toHaveBeenCalledOnce();
    expect(state.sendImage.mock.invocationCallOrder[0]).toBeLessThan(
      state.query.mock.invocationCallOrder[0],
    );
    expect(state.workspace.manualReplyDraft).toBe("");
    expect(screen.queryByRole("img", { name: "one.png" })).toBeNull();
    expect(screen.getByRole("img", { name: "two.png" })).toBeTruthy();
    expect(state.query).not.toHaveBeenCalledWith(
      expect.objectContaining({ query: CS_CONVERSATION_INBOX_QUERY }),
    );
    const key = state.sendImage.mock.calls[1][1].headers["X-Idempotency-Key"];
    send();
    await waitFor(() => expect(state.sendImage).toHaveBeenCalledTimes(3));
    expect(state.sendImage.mock.calls[2][1].headers["X-Idempotency-Key"]).toBe(key);
    await waitFor(() =>
      expect(state.query).toHaveBeenCalledWith(
        expect.objectContaining({ query: CS_CONVERSATION_INBOX_QUERY }),
      ),
    );
    expect(state.mutate).toHaveBeenCalledOnce();
  });
  it("drops unsent images when another conversation opens", () => {
    const { rerender } = render(view());
    paste(image());
    rerender(view("chat-2"));
    expect(screen.queryByRole("img")).toBeNull();
    expect(urls.revoke).toHaveBeenCalledWith("blob:test-image-1");
    expect(state.sendImage).not.toHaveBeenCalled();
  });
});

describe("customer service video reply", () => {
  const JOB = "/api/cloud/ecommerce/customer-service/manual-video-reply";
  const clip = () => new File(["video"], "演示 clip.mp4", { type: "video/mp4" });
  function pick(files: File[]) {
    const { container } = render(view());
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.accept).toContain("video/mp4");
    fireEvent.change(input, { target: { files } });
  }
  function jobCalls() {
    return state.sendImage.mock.calls.filter(([path]) => String(path).startsWith(JOB));
  }

  it("uploads in chunks, queues the video, polls until sent, then sends the next image", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      state.sendImage.mockImplementation(async (path: string) => {
        if (path === JOB) return { jobId: "job-1", status: "QUEUED" };
        if (path === `${JOB}/job-1`)
          return state.sendImage.mock.calls.filter(([p]) => p === `${JOB}/job-1`).length < 2
            ? { jobId: "job-1", status: "SENDING" }
            : { jobId: "job-1", status: "SENT", messageId: "m1" };
        return { ok: true, messageId: "image-1" };
      });
      const video = clip();
      pick([video, image("shot.png")]);
      send();
      await waitFor(() => expect(screen.getByText("视频发送中…")).toBeTruthy());
      await vi.advanceTimersByTimeAsync(2000);
      await vi.advanceTimersByTimeAsync(2000);
      await waitFor(() =>
        expect(state.sendImage.mock.calls.at(-1)![0]).toBe(
          "/api/cloud/ecommerce/customer-service/manual-image-reply",
        ),
      );
      expect(state.upload.mock.calls[0][0]).toMatchObject({
        file: video,
        purpose: "CS_VIDEO_REPLY",
      });
      const [, enqueueInit] = state.sendImage.mock.calls[0];
      expect(JSON.parse(enqueueInit.body)).toEqual({
        shopId: "shop-1",
        conversationId: "chat-1",
        uploadId: "upload-1",
      });
      expect(enqueueInit.headers["X-Idempotency-Key"]).toMatch(/^human-cs-video:/);
      expect(jobCalls()).toHaveLength(3);
      await waitFor(() => expect(screen.queryByText("演示 clip.mp4 · 1 KB")).toBeNull());
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows the reason and keeps the draft when the video fails", async () => {
    state.sendImage.mockResolvedValueOnce({ jobId: "job-1", status: "FAILED", error: "太大了" });
    pick([clip()]);
    send();
    await waitFor(() => expect(screen.getByText("视频没有发出去：太大了")).toBeTruthy());
    expect(screen.getByLabelText("演示 clip.mp4")).toBeTruthy();
  });

  it("after a failure, a re-click uploads afresh and queues under a new attempt key", async () => {
    state.upload.mockResolvedValueOnce("upload-1").mockResolvedValueOnce("upload-2");
    state.sendImage
      .mockResolvedValueOnce({ jobId: "job-1", status: "FAILED", error: "太大了" })
      .mockResolvedValueOnce({ jobId: "job-1", status: "FAILED", error: "太大了" })
      .mockResolvedValueOnce({ jobId: "job-2", status: "SENT" });
    pick([clip()]);
    send();
    await waitFor(() => expect(screen.getByText("视频没有发出去：太大了")).toBeTruthy());
    send();
    await waitFor(() => expect(screen.queryByLabelText("演示 clip.mp4")).toBeNull());
    expect(state.upload).toHaveBeenCalledTimes(2);
    const [first, , third] = state.sendImage.mock.calls;
    expect(first[1].headers["X-Idempotency-Key"]).toMatch(/^human-cs-video:.+:1$/);
    expect(third[1].headers["X-Idempotency-Key"]).toMatch(/^human-cs-video:.+:2$/);
    expect(JSON.parse(third[1].body).uploadId).toBe("upload-2");
  });

  it("after the enqueue request errors, a re-click reuses the upload and the key", async () => {
    state.sendImage
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce({ jobId: "job-1", status: "SENT" });
    pick([clip()]);
    send();
    await waitFor(() => expect(screen.getByText("network")).toBeTruthy());
    send();
    await waitFor(() => expect(screen.queryByLabelText("演示 clip.mp4")).toBeNull());
    expect(state.upload).toHaveBeenCalledTimes(1);
    const [first, second] = state.sendImage.mock.calls;
    expect(second[1].headers["X-Idempotency-Key"]).toBe(first[1].headers["X-Idempotency-Key"]);
    expect(JSON.parse(second[1].body).uploadId).toBe("upload-1");
  });

  it("shows the unconfirmed-delivery text, and a re-click never queues again", async () => {
    state.sendImage.mockResolvedValue({ jobId: "job-1", status: "UNKNOWN" });
    pick([clip()]);
    send();
    await waitFor(() => expect(screen.getByText(/发送结果尚未确认/)).toBeTruthy());
    expect(screen.getByLabelText("演示 clip.mp4")).toBeTruthy();
    send();
    await waitFor(() => expect(state.sendImage).toHaveBeenCalledTimes(2));
    expect(state.sendImage.mock.calls[1][0]).toBe(`${JOB}/job-1`);
    expect(state.upload).toHaveBeenCalledTimes(1);
    expect(jobCalls().filter(([path]) => path === JOB)).toHaveLength(1);
  });
});

describe("customer service translation preview", () => {
  const translate = () => fireEvent.click(screen.getByRole("button", { name: "翻译并发送" }));
  const preview = () => screen.getByRole("dialog", { name: "确认译文" });
  async function ready() {
    await waitFor(() =>
      expect(within(preview()).getByRole("textbox", { name: "译文（可编辑）" })).toBeTruthy(),
    );
  }
  it("previews without sending, cancels without replacing original, and sends the edited translation", async () => {
    state.workspace.setManualReplyDraft("你好");
    render(view());
    paste(image());
    translate();
    await ready();
    expect(state.workspace.manualReplyDraft).toBe("你好");
    expect(state.mutate).not.toHaveBeenCalled();
    expect(state.sendImage).not.toHaveBeenCalled();
    expect(state.translate.mock.calls[0][0].variables.input.fallbackLanguage).toBe("es");
    fireEvent.click(within(preview()).getByRole("button", { name: "取消" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(state.workspace.manualReplyDraft).toBe("你好");
    expect(screen.getByRole("img")).toBeTruthy();
    translate();
    await ready();
    fireEvent.change(within(preview()).getByRole("textbox", { name: "译文（可编辑）" }), {
      target: { value: "Hola, gracias 😊" },
    });
    const button = within(preview()).getByRole("button", { name: "发送译文" });
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(state.mutate).toHaveBeenCalledOnce();
    expect(state.mutate.mock.calls[0][0].variables.message).toBe("Hola, gracias 😊");
    expect(state.sendImage).toHaveBeenCalledOnce();
    expect(state.workspace.manualReplyDraft).toBe("");
  });
  it("retains preview on send failure and retries without sending acknowledged text twice", async () => {
    state.workspace.setManualReplyDraft("你好");
    state.sendImage.mockRejectedValueOnce(new Error("image failed"));
    render(view());
    paste(image());
    translate();
    await ready();
    fireEvent.click(within(preview()).getByRole("button", { name: "发送译文" }));
    await waitFor(() =>
      expect(within(preview()).getByText("正文已发送。重试只发送剩余附件。")).toBeTruthy(),
    );
    expect(state.mutate).toHaveBeenCalledOnce();
    expect(state.workspace.manualReplyDraft).toBe("");
    fireEvent.click(within(preview()).getByRole("button", { name: "发送剩余附件" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(state.mutate).toHaveBeenCalledOnce();
    expect(state.sendImage).toHaveBeenCalledTimes(2);
  });
  it("keeps original on generation errors and never sends it automatically", async () => {
    state.translate.mockRejectedValue(
      Object.assign(new Error("raw backend text"), {
        errors: [{ extensions: { code: "CS_ONE_SHOT_QUOTA_EXHAUSTED" } }],
      }),
    );
    state.workspace.setManualReplyDraft("你好");
    render(view());
    translate();
    await waitFor(() =>
      expect(screen.getByText("AI 用量额度已用完，暂时无法翻译消息。")).toBeTruthy(),
    );
    expect(screen.queryByText("raw backend text")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(state.workspace.manualReplyDraft).toBe("你好");
    expect(state.mutate).not.toHaveBeenCalled();
  });
  it("sends the translation in one click when the language came from the buyer's messages", async () => {
    state.translate.mockResolvedValue({ language: "fr", source: "messages", text: "Bonjour" });
    state.workspace.setManualReplyDraft("你好");
    render(view());
    translate();
    await waitFor(() => expect(state.mutate).toHaveBeenCalledOnce());
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(state.mutate.mock.calls[0][0].variables.message).toBe("Bonjour");
    await waitFor(() => expect(state.workspace.manualReplyDraft).toBe(""));
    expect(await screen.findByText("已翻译为法语并发送。")).toBeTruthy();
  });
  it("opens the review modal with a hint when the language is only the site default", async () => {
    state.workspace.setManualReplyDraft("你好");
    render(view());
    translate();
    await ready();
    expect(within(preview()).getByText(/已使用站点默认语言/)).toBeTruthy();
    expect(state.mutate).not.toHaveBeenCalled();
  });
  it("moves to the review modal when a one-click send fails after the text went out", async () => {
    state.translate.mockResolvedValue({ language: "fr", source: "messages", text: "Bonjour" });
    state.sendImage.mockRejectedValueOnce(new Error("image failed"));
    state.workspace.setManualReplyDraft("你好");
    render(view());
    paste(image());
    translate();
    await waitFor(() =>
      expect(within(preview()).getByText("正文已发送。重试只发送剩余附件。")).toBeTruthy(),
    );
    fireEvent.click(within(preview()).getByRole("button", { name: "发送剩余附件" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(state.mutate).toHaveBeenCalledOnce();
    expect(state.sendImage).toHaveBeenCalledTimes(2);
  });
});
