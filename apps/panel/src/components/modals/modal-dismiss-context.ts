import { createContext } from "react";

/**
 * How the dialog a component sits in is closed. `Modal` provides it; a header composed from parts
 * (`TkModalHeader`) reads it to draw the same close button `Modal`'s own title bar draws, so a
 * dialog never loses its close button by composing its header.
 */
export interface ModalDismiss {
  onClose: () => void;
  closeLabel: string;
  /** The dialog asked for no close button (a step that must be finished or cancelled explicitly). */
  hideCloseButton: boolean;
}

export const ModalDismissContext = createContext<ModalDismiss | null>(null);
