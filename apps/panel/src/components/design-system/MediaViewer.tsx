import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Play,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import { Modal } from "../modals/Modal.js";
import { usePrivacyMode } from "./Privacy.js";
import "./tk-v1.css";
import { mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/** One picture or video the viewer can show. Primitives and a callback only: never a store node. */
export interface TkMediaViewerItem {
  /** Stable within one gallery; the viewer resets zoom and rotation when it changes. */
  id: string;
  kind: "image" | "video";
  /** The address the browser loads (already resolved: tk-media, first-party storage, `blob:`). */
  src: string;
  /** Cover picture for a video, used for its thumbnail and before it plays. */
  poster?: string;
  /** What the picture shows; also the thumbnail's accessible name. */
  alt: string;
  /**
   * Saves the file through the caller's own route (an authenticated download). Absent, a local
   * object (`blob:` / `data:`) is saved directly under `downloadName`; any other address offers
   * "open original" only, because a cross-origin address cannot be saved from the page.
   */
  onDownload?: () => void;
  downloadName?: string;
  /** Privacy mode masks this item: the viewer will not show it while privacy mode is on. */
  sensitive?: boolean;
}

/** Every visible or spoken string of the viewer; the part owns none (README 6.39). */
export interface TkMediaViewerLabels {
  /** The dialog's accessible name. */
  dialog: string;
  close: string;
  previous: string;
  next: string;
  zoomIn: string;
  zoomOut: string;
  resetZoom: string;
  rotate: string;
  download: string;
  openOriginal: string;
  /** Shown when the picture or video cannot be loaded. */
  failed: string;
  /** The counter, e.g. "2 / 5". */
  position: (current: number, total: number) => string;
  /** Usage hint under the thumbnails, e.g. "Scroll to zoom · drag to move · ← → to switch". */
  hint: string;
}

export interface TkMediaViewerProps {
  items: readonly TkMediaViewerItem[];
  /** The item shown; `null` closes the viewer. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  labels: TkMediaViewerLabels;
}

const MIN_SCALE = 1;
const MAX_SCALE = 8;
const BUTTON_STEP = 1.5;
const DOUBLE_CLICK_SCALE = 2.5;

interface ViewState {
  scale: number;
  x: number;
  y: number;
  rotation: number;
}

const FIT: ViewState = { scale: 1, x: 0, y: 0, rotation: 0 };

function clampScale(value: number) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
}

/**
 * Zoom about a point given relative to the stage centre, so the pixel under the pointer stays put.
 * The figure is drawn as `translate(x, y) scale(s)` about the centre, so a point `p` maps back to
 * `(p - offset) / s`; keeping that fixed gives `offset' = p - s' * (p - offset) / s`.
 */
function zoomAbout(view: ViewState, nextScale: number, px: number, py: number): ViewState {
  const scale = clampScale(nextScale);
  if (scale === MIN_SCALE) return { ...view, scale, x: 0, y: 0 };
  const ratio = scale / view.scale;
  return { ...view, scale, x: px - (px - view.x) * ratio, y: py - (py - view.y) * ratio };
}

function isLocalObject(src: string) {
  return src.startsWith("blob:") || src.startsWith("data:");
}

function isWebAddress(src: string) {
  return src.startsWith("https://") || src.startsWith("http://");
}

/**
 * A toolbar control: a button, or a link when it saves (`download`) or opens (`external`) an
 * address. Its name shows in the shared tooltip under the toolbar.
 */
function ToolButton({
  label,
  onClick,
  disabled,
  href,
  download,
  external,
  className,
  children,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  href?: string;
  download?: string;
  external?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { anchorProps, tooltip } = useTkTooltip({ label, placement: "bottom" });
  const shared = {
    className: cx("tk-v1-media-viewer-tool", className),
    "aria-label": label,
    ...mergeTooltipAnchor(anchorProps, {}),
  };
  return (
    <>
      {href !== undefined ? (
        <a
          {...shared}
          href={href}
          download={download}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          {children}
        </a>
      ) : (
        <button {...shared} type="button" disabled={disabled} onClick={onClick}>
          {children}
        </button>
      )}
      {tooltip}
    </>
  );
}

/**
 * The current item with its toolbar. Keyed by the item's id, so zoom, rotation and a load failure
 * belong to one item and start fresh on the next.
 */
function ViewerBody({
  item,
  index,
  total,
  onIndexChange,
  onClose,
  labels,
}: {
  item: TkMediaViewerItem;
  index: number;
  total: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  labels: TkMediaViewerLabels;
}) {
  const [view, setView] = useState<ViewState>(FIT);
  const [failed, setFailed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const isImage = item.kind === "image";
  const zoomed = view.scale > MIN_SCALE;

  // Geometry goes through custom properties on the node (README 6.39): the stylesheet owns the
  // transform, the component only supplies the numbers.
  useLayoutEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;
    figure.style.setProperty("--tk-v1-media-viewer-x", `${view.x}px`);
    figure.style.setProperty("--tk-v1-media-viewer-y", `${view.y}px`);
    figure.style.setProperty("--tk-v1-media-viewer-scale", String(view.scale));
    figure.style.setProperty("--tk-v1-media-viewer-rotation", `${view.rotation}deg`);
  }, [view]);

  function pointFromCentre(clientX: number, clientY: number) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { px: 0, py: 0 };
    return { px: clientX - rect.left - rect.width / 2, py: clientY - rect.top - rect.height / 2 };
  }

  // React registers wheel listeners as passive, which cannot stop the page from scrolling or
  // the browser from zooming; this one is registered by hand so it can.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !isImage) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = stage.getBoundingClientRect();
      const px = event.clientX - rect.left - rect.width / 2;
      const py = event.clientY - rect.top - rect.height / 2;
      const factor = Math.exp(-event.deltaY * 0.0015);
      setView((current) => zoomAbout(current, current.scale * factor, px, py));
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [isImage]);

  const zoomBy = (factor: number) =>
    setView((current) => zoomAbout(current, current.scale * factor, 0, 0));
  const reset = () => setView((current) => ({ ...FIT, rotation: current.rotation }));
  const rotate = () =>
    setView((current) => ({ ...current, rotation: (current.rotation + 90) % 360 }));
  const hasPrevious = index > 0;
  const hasNext = index < total - 1;

  // Keys are read on the document while focus is anywhere in this viewer: a click on the picture
  // leaves focus on the dialog itself, which is outside this body. Only the newest handler runs.
  const handleKeyRef = useRef<(event: globalThis.KeyboardEvent) => void>(() => undefined);
  handleKeyRef.current = (event) => {
    if (event.defaultPrevented) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest(".tk-v1-media-viewer")) return;
    // A focused video keeps its own arrow-key seeking.
    if (target instanceof HTMLVideoElement) return;
    if (event.key === "ArrowLeft" && hasPrevious) onIndexChange(index - 1);
    else if (event.key === "ArrowRight" && hasNext) onIndexChange(index + 1);
    else if (isImage && (event.key === "+" || event.key === "=")) zoomBy(BUTTON_STEP);
    else if (isImage && event.key === "-") zoomBy(1 / BUTTON_STEP);
    else if (isImage && event.key === "0") reset();
    else return;
    event.preventDefault();
  };
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => handleKeyRef.current(event);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!isImage || event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: view.x,
      y: view.y,
      moved: false,
    };
    if (zoomed) event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    if (zoomed) setView((current) => ({ ...current, x: drag.x + dx, y: drag.y + dy }));
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  // A click on the empty stage around the picture closes, like a click on a dialog's backdrop;
  // the end of a drag is not a click.
  function handleStageClick(event: MouseEvent<HTMLDivElement>) {
    const moved = dragRef.current?.moved ?? false;
    dragRef.current = null;
    if (!moved && event.target === event.currentTarget) onClose();
  }

  function handleDoubleClick(event: MouseEvent<HTMLDivElement>) {
    if (!isImage) return;
    const { px, py } = pointFromCentre(event.clientX, event.clientY);
    setView((current) =>
      current.scale > MIN_SCALE
        ? { ...FIT, rotation: current.rotation }
        : zoomAbout(current, DOUBLE_CLICK_SCALE, px, py),
    );
  }

  const canSaveLocally = !item.onDownload && isLocalObject(item.src);

  return (
    <div className="tk-v1-media-viewer-body">
      <div className="tk-v1-media-viewer-toolbar">
        <span className="tk-v1-media-viewer-position" aria-live="polite">
          {labels.position(index + 1, total)}
        </span>
        <span className="tk-v1-media-viewer-toolbar-spacer" />
        {isImage && (
          <>
            <ToolButton
              label={labels.zoomOut}
              onClick={() => zoomBy(1 / BUTTON_STEP)}
              disabled={!zoomed}
            >
              <ZoomOut size={18} strokeWidth={1.75} aria-hidden="true" />
            </ToolButton>
            <ToolButton
              className="tk-v1-media-viewer-scale"
              label={labels.resetZoom}
              onClick={reset}
            >
              {Math.round(view.scale * 100)}%
            </ToolButton>
            <ToolButton
              label={labels.zoomIn}
              onClick={() => zoomBy(BUTTON_STEP)}
              disabled={view.scale >= MAX_SCALE}
            >
              <ZoomIn size={18} strokeWidth={1.75} aria-hidden="true" />
            </ToolButton>
            <ToolButton label={labels.rotate} onClick={rotate}>
              <RotateCw size={18} strokeWidth={1.75} aria-hidden="true" />
            </ToolButton>
          </>
        )}
        {item.onDownload ? (
          <ToolButton label={labels.download} onClick={item.onDownload}>
            <Download size={18} strokeWidth={1.75} aria-hidden="true" />
          </ToolButton>
        ) : canSaveLocally ? (
          <ToolButton label={labels.download} href={item.src} download={item.downloadName ?? ""}>
            <Download size={18} strokeWidth={1.75} aria-hidden="true" />
          </ToolButton>
        ) : null}
        {isWebAddress(item.src) && (
          <ToolButton label={labels.openOriginal} href={item.src} external>
            <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
          </ToolButton>
        )}
        <ToolButton label={labels.close} onClick={onClose}>
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </ToolButton>
      </div>
      <div className="tk-v1-media-viewer-main">
        {total > 1 && (
          <ToolButton
            label={labels.previous}
            onClick={() => onIndexChange(index - 1)}
            disabled={!hasPrevious}
          >
            <ChevronLeft size={28} strokeWidth={1.5} aria-hidden="true" />
          </ToolButton>
        )}
        <div
          ref={stageRef}
          className={cx("tk-v1-media-viewer-stage", isImage && (zoomed ? "is-zoomed" : "is-fit"))}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={handleStageClick}
          onDoubleClick={handleDoubleClick}
        >
          {failed ? (
            <p className="tk-v1-media-viewer-failed" role="alert">
              {labels.failed}
            </p>
          ) : (
            <div ref={figureRef} className="tk-v1-media-viewer-figure">
              {isImage ? (
                <img
                  className="tk-v1-media-viewer-image"
                  src={item.src}
                  alt={item.alt}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onError={() => setFailed(true)}
                />
              ) : (
                <video
                  className="tk-v1-media-viewer-video"
                  src={item.src}
                  poster={item.poster}
                  controls
                  autoPlay
                  playsInline
                  aria-label={item.alt}
                  onError={() => setFailed(true)}
                />
              )}
            </div>
          )}
        </div>
        {total > 1 && (
          <ToolButton
            label={labels.next}
            onClick={() => onIndexChange(index + 1)}
            disabled={!hasNext}
          >
            <ChevronRight size={28} strokeWidth={1.5} aria-hidden="true" />
          </ToolButton>
        )}
      </div>
    </div>
  );
}

/**
 * A picture or video shown over the whole window (README 6.39): zoom, move, rotate, switch between
 * the items of one gallery, save or open the original. Built on the shared `Modal`, which owns the
 * focus trap, Escape, scroll lock and stacking above another open dialog.
 */
export const TkMediaViewer = observer(function TkMediaViewer({
  items,
  index,
  onIndexChange,
  onClose,
  labels,
}: TkMediaViewerProps) {
  const privacyMode = usePrivacyMode();
  const current = index === null ? undefined : items[index];
  // A picture privacy mode masks is never shown at full size, whoever opened it.
  const item = current && !(current.sensitive && privacyMode) ? current : undefined;
  const open = item !== undefined;

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={labels.dialog}
      ariaLabel={labels.dialog}
      hideHeader
      padding="none"
      className="tk-v1-media-viewer"
      backdropClassName="tk-v1-media-viewer-backdrop"
      closeLabel={labels.close}
    >
      {item !== undefined && index !== null && (
        <>
          <ViewerBody
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            onIndexChange={onIndexChange}
            onClose={onClose}
            labels={labels}
          />
          {items.length > 1 && (
            <div className="tk-v1-media-viewer-strip">
              {items.map((entry, entryIndex) => (
                <button
                  key={entry.id}
                  type="button"
                  className={cx("tk-v1-media-viewer-thumb", entryIndex === index && "is-current")}
                  aria-label={`${entry.alt} · ${labels.position(entryIndex + 1, items.length)}`}
                  aria-current={entryIndex === index || undefined}
                  onClick={() => onIndexChange(entryIndex)}
                >
                  {entry.kind === "image" ? (
                    <img src={entry.src} alt="" draggable={false} referrerPolicy="no-referrer" />
                  ) : entry.poster ? (
                    <img src={entry.poster} alt="" draggable={false} referrerPolicy="no-referrer" />
                  ) : null}
                  {entry.kind === "video" && (
                    <span className="tk-v1-media-viewer-thumb-play" aria-hidden="true">
                      <Play size={14} strokeWidth={2} fill="currentColor" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          <p className="tk-v1-media-viewer-hint">{labels.hint}</p>
        </>
      )}
    </Modal>
  );
});

/**
 * Class for the thumbnail inside a `TkMediaPreviewButton` that must show the whole picture
 * (a message attachment) instead of cropping it to a box. The page still sets the size.
 */
export const tkMediaFitClass = "tk-v1-media-fit";

export interface TkMediaPreviewButtonProps {
  /** The thumbnail as the page already draws it (an `<img>`, a muted `<video>`, `RemoteMediaImage`). */
  children: ReactNode;
  /** Accessible name and tooltip, e.g. "View larger". */
  label: string;
  kind?: "image" | "video";
  onOpen: () => void;
  className?: string;
  /** Data attributes a gallery uses to find and order its items. */
  galleryId?: string;
  itemId?: string;
}

/**
 * A thumbnail that opens the viewer (README 6.39). It keeps the page's own size and only adds the
 * zoom-in cursor, a hover badge and, for a video, a play mark.
 */
export function TkMediaPreviewButton({
  children,
  label,
  kind = "image",
  onOpen,
  className,
  galleryId,
  itemId,
}: TkMediaPreviewButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        "tk-v1-media-preview",
        kind === "video" && "tk-v1-media-preview-video",
        className,
      )}
      aria-label={label}
      onClick={onOpen}
      data-tk-media-gallery={galleryId}
      data-tk-media-item={itemId}
    >
      {children}
      {kind === "video" ? (
        <span className="tk-v1-media-preview-play" aria-hidden="true">
          <Play size={20} strokeWidth={2} fill="currentColor" />
        </span>
      ) : (
        <span className="tk-v1-media-preview-badge" aria-hidden="true">
          <ZoomIn size={14} strokeWidth={2} />
        </span>
      )}
    </button>
  );
}
