import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { agentChatApi } from "../../api/agent-chat.js";
import { getHost } from "../../host/index.js";
import { onChatSessionRequested, takeRequestedChatSession } from "../../lib/open-chat-session.js";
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
    void controller.start().then(openRequested);
    return () => {
      stopListening();
      controller.stop();
    };
  }, []);

  return (
    <AgentChatServices store={storeRef.current} controller={controllerRef.current}>
      {children}
    </AgentChatServices>
  );
}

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
