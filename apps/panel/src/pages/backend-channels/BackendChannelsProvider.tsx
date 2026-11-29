import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { backendChannelsApi } from "../../api/backend-channels.js";
import { BackendChannelsController } from "./controllers/BackendChannelsController.js";
import { createBackendChannelsStore, type IBackendChannelsStore } from "./store/backend-channels-store.js";

const StoreContext = createContext<IBackendChannelsStore | null>(null);
const ControllerContext = createContext<BackendChannelsController | null>(null);

/** One store and one controller per mounted page; the controller refreshes while the page is mounted. */
export function BackendChannelsProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<IBackendChannelsStore | null>(null);
  const controllerRef = useRef<BackendChannelsController | null>(null);
  if (!storeRef.current) storeRef.current = createBackendChannelsStore();
  if (!controllerRef.current) {
    controllerRef.current = new BackendChannelsController({ store: storeRef.current, api: backendChannelsApi });
  }

  useEffect(() => {
    const controller = controllerRef.current!;
    // A failed start is already in `store.error` / `store.phase`; the page shows it.
    void controller.start();
    return () => controller.stop();
  }, []);

  return (
    <BackendChannelsServices store={storeRef.current} controller={controllerRef.current}>
      {children}
    </BackendChannelsServices>
  );
}

/** Hand an existing store and controller to the page's components (tests build them with a fake backend). */
export function BackendChannelsServices({
  store,
  controller,
  children,
}: {
  store: IBackendChannelsStore;
  controller: BackendChannelsController;
  children: ReactNode;
}) {
  return (
    <StoreContext value={store}>
      <ControllerContext value={controller}>{children}</ControllerContext>
    </StoreContext>
  );
}

/** Wrap the consuming component with `observer()`. */
export function useBackendChannelsStore(): IBackendChannelsStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useBackendChannelsStore must be used within BackendChannelsProvider");
  return store;
}

export function useBackendChannelsController(): BackendChannelsController {
  const controller = useContext(ControllerContext);
  if (!controller) throw new Error("useBackendChannelsController must be used within BackendChannelsProvider");
  return controller;
}
