import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { scheduledTasksApi } from "../../api/scheduled-tasks.js";
import { ScheduledTasksController } from "./controllers/ScheduledTasksController.js";
import {
  createScheduledTasksStore,
  type IScheduledTasksStore,
} from "./store/scheduled-tasks-store.js";

const StoreContext = createContext<IScheduledTasksStore | null>(null);
const ControllerContext = createContext<ScheduledTasksController | null>(null);

/** One store and one controller per mounted page; the controller polls while the page is mounted. */
export function ScheduledTasksProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<IScheduledTasksStore | null>(null);
  const controllerRef = useRef<ScheduledTasksController | null>(null);
  if (!storeRef.current) storeRef.current = createScheduledTasksStore();
  if (!controllerRef.current) {
    controllerRef.current = new ScheduledTasksController({
      store: storeRef.current,
      api: scheduledTasksApi,
    });
  }

  useEffect(() => {
    const controller = controllerRef.current!;
    // A failed start is in `store.status` / `store.loadFailure`; the page shows it.
    void controller.start();
    return () => controller.stop();
  }, []);

  return (
    <ScheduledTasksServices store={storeRef.current} controller={controllerRef.current}>
      {children}
    </ScheduledTasksServices>
  );
}

/** Hand an existing store and controller to the page's components (tests build them with a fake backend). */
export function ScheduledTasksServices({
  store,
  controller,
  children,
}: {
  store: IScheduledTasksStore;
  controller: ScheduledTasksController;
  children: ReactNode;
}) {
  return (
    <StoreContext value={store}>
      <ControllerContext value={controller}>{children}</ControllerContext>
    </StoreContext>
  );
}

/** Wrap the consuming component with `observer()`. */
export function useScheduledTasksStore(): IScheduledTasksStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useScheduledTasksStore must be used within ScheduledTasksProvider");
  return store;
}

export function useScheduledTasksController(): ScheduledTasksController {
  const controller = useContext(ControllerContext);
  if (!controller)
    throw new Error("useScheduledTasksController must be used within ScheduledTasksProvider");
  return controller;
}
