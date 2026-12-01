import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { observer } from "mobx-react-lite";
import { agentChatApi } from "../../api/agent-chat.js";
import { getHost } from "../../host/index.js";
import { onChatSessionRequested, takeRequestedChatSession } from "../../lib/open-chat-session.js";
import { useWorkspaceTab, useWorkspaceViewId } from "../../lib/workspace-tab-context.js";
import { AgentChatController } from "./controllers/AgentChatController.js";
import { createAgentChatStore, type IChatStore } from "./store/agent-chat-store.js";

const StoreContext = createContext<IChatStore | null>(null);
const ControllerContext = createContext<AgentChatController | null>(null);

/**
 * One store and one controller per mounted page. The page is keep-mounted, so they live as long as
 * the browser tab and follow runs while another page is in front.
 */
export function AgentChatProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<IChatStore | null>(null);
  const controllerRef = useRef<AgentChatController | null>(null);
  if (!storeRef.current) storeRef.current = createAgentChatStore();
  if (!controllerRef.current) {
    controllerRef.current = new AgentChatController({
      store: storeRef.current,
      api: agentChatApi,
      events: getHost().events,
    });
  }

  // A link to a chat names it in the address; read once, the page chooses its chats after that.
  const [linkedSessionId] = useWorkspaceViewId("session");
  const initialSessionId = useRef(linkedSessionId);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const controller = controllerRef.current!;
    // Another page may ask for a chat to be opened (a scheduled task's result): while this page is
    // already running, and when it is first mounted by that very request.
    const openRequested = () => {
      const sessionId = takeRequestedChatSession();
      if (sessionId) void controller.openRequestedSession(sessionId);
    };
    const stopListening = onChatSessionRequested(openRequested);
    // A failed start is already in `store.error`; the page shows it.
    void controller.start(initialSessionId.current).then(() => {
      setStarted(true);
      openRequested();
    });
    return () => {
      stopListening();
      controller.stop();
    };
  }, []);

  return (
    <AgentChatServices store={storeRef.current} controller={controllerRef.current}>
      <OpenChatInAddress started={started} />
      {children}
    </AgentChatServices>
  );
}

/** Keeps the open chat in the page's address, so a link or a reload opens the same chat. */
const OpenChatInAddress = observer(function OpenChatInAddress({ started }: { started: boolean }) {
  const store = useAgentChatStore();
  // The page is kept mounted while no chat tab is open; the tab it gets later starts with no view.
  const { tabId } = useWorkspaceTab();
  const [linked, link] = useWorkspaceViewId("session");
  const active = store.activeSessionId;
  useEffect(() => {
    // Not before the page has chosen its first chat: until then the address may be naming it.
    if (started && linked !== active) link(active);
  }, [started, linked, active, tabId]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
});

/** Hand an existing store and controller to the page's components (tests build them with a fake backend). */
export function AgentChatServices({
  store,
  controller,
  children,
}: {
  store: IChatStore;
  controller: AgentChatController;
  children: ReactNode;
}) {
  return (
    <StoreContext value={store}>
      <ControllerContext value={controller}>{children}</ControllerContext>
    </StoreContext>
  );
}

/** Wrap the consuming component with `observer()`. */
export function useAgentChatStore(): IChatStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useAgentChatStore must be used within AgentChatProvider");
  return store;
}

export function useAgentChatController(): AgentChatController {
  const controller = useContext(ControllerContext);
  if (!controller) throw new Error("useAgentChatController must be used within AgentChatProvider");
  return controller;
}
