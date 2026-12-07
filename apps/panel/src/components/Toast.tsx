import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  TkToastViewport,
  type TkToastAction,
  type TkToastRecord,
  type TkToastTone,
} from "./design-system/index.js";

export type ToastType = TkToastTone;
export type ToastAction = TkToastAction;

export interface ToastOptions {
  type?: ToastType;
  description?: string;
  action?: ToastAction;
  durationMs?: number;
}

interface ToastContextValue {
  showToast: (message: string, typeOrOptions?: ToastType | ToastOptions) => void;
  dismissToast?: (key: number) => void;
}

const MAX_VISIBLE_TOASTS = 3;

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}

export function useOptionalToast(): ToastContextValue | null {
  return useContext(ToastContext);
}

function defaultDurationMs(tone: ToastType, hasAction: boolean): number {
  if (tone === "warning") return 6000;
  if (hasAction) return 5500;
  if (tone === "ai") return 4500;
  return 3500;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = useState<TkToastRecord[]>([]);
  const keyRef = useRef(0);

  const showToast = useCallback(
    (message: string, typeOrOptions?: ToastType | ToastOptions) => {
      const options: ToastOptions =
        typeof typeOrOptions === "string"
          ? { type: typeOrOptions }
          : (typeOrOptions ?? {});
      const tone: ToastType = options.type ?? "success";
      const durationMs = options.durationMs ?? defaultDurationMs(tone, Boolean(options.action));
      const closeLabel = t("common.close", { defaultValue: "Close" });

      keyRef.current += 1;
      const next: TkToastRecord = {
        key: keyRef.current,
        message,
        tone,
        description: options.description,
        action: options.action,
        durationMs,
        closeLabel,
      };
      setToasts((prev) => [...prev, next].slice(-MAX_VISIBLE_TOASTS));
    },
    [t],
  );

  const dismissToast = useCallback((key: number) => {
    setToasts((prev) => prev.filter((item) => item.key !== key));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <TkToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}
