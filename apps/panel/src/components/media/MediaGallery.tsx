import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkMediaPreviewButton,
  TkMediaViewer,
  usePrivacyMode,
  type TkMediaViewerItem,
  type TkMediaViewerLabels,
} from "../design-system/index.js";

/** The viewer's strings in the operator's language. */
export function useMediaViewerLabels(): TkMediaViewerLabels {
  const { t } = useTranslation();
  return {
    dialog: t("mediaViewer.dialog"),
    close: t("common.close"),
    previous: t("mediaViewer.previous"),
    next: t("mediaViewer.next"),
    zoomIn: t("mediaViewer.zoomIn"),
    zoomOut: t("mediaViewer.zoomOut"),
    resetZoom: t("mediaViewer.resetZoom"),
    rotate: t("mediaViewer.rotate"),
    download: t("mediaViewer.download"),
    openOriginal: t("mediaViewer.openOriginal"),
    failed: t("mediaViewer.failed"),
    position: (current, total) => t("mediaViewer.position", { current, total }),
    hint: t("mediaViewer.hint"),
  };
}

type ItemSource = () => TkMediaViewerItem;

interface GalleryContextValue {
  galleryId: string;
  register: (id: string, source: ItemSource) => () => void;
  open: (id: string) => void;
}

const GalleryContext = createContext<GalleryContextValue | null>(null);

/**
 * One conversation's pictures and videos (README 6.39). Every `MediaPreview` inside opens the same
 * viewer and can switch to the others. Renders no element: the order is read from the document
 * when the viewer opens, so older messages loaded above keep their place.
 */
export const MediaGallery = observer(function MediaGallery({ children }: { children: ReactNode }) {
  const galleryId = useId();
  const privacyMode = usePrivacyMode();
  const labels = useMediaViewerLabels();
  const sources = useRef(new Map<string, ItemSource>());
  const [viewer, setViewer] = useState<{ items: TkMediaViewerItem[]; index: number } | null>(null);
  // Read at open time; a primitive, so the callback below may close over the ref safely.
  const privacyModeRef = useRef(privacyMode);
  privacyModeRef.current = privacyMode;

  const value = useMemo<GalleryContextValue>(
    () => ({
      galleryId,
      register(id, source) {
        sources.current.set(id, source);
        return () => {
          if (sources.current.get(id) === source) sources.current.delete(id);
        };
      },
      open(id) {
        const items = Array.from(document.querySelectorAll<HTMLElement>("[data-tk-media-gallery]"))
          .filter((node) => node.dataset.tkMediaGallery === galleryId)
          .map((node) => sources.current.get(node.dataset.tkMediaItem ?? "")?.())
          .filter((item): item is TkMediaViewerItem => item !== undefined)
          .filter((item) => item.id === id || !(item.sensitive && privacyModeRef.current));
        const index = items.findIndex((item) => item.id === id);
        if (index < 0) throw new Error(`MediaGallery: item ${id} is not in gallery ${galleryId}`);
        setViewer({ items, index });
      },
    }),
    [galleryId],
  );

  return (
    <GalleryContext.Provider value={value}>
      {children}
      <TkMediaViewer
        items={viewer?.items ?? []}
        index={viewer?.index ?? null}
        onIndexChange={(index) => setViewer((current) => current && { ...current, index })}
        onClose={() => setViewer(null)}
        labels={labels}
      />
    </GalleryContext.Provider>
  );
});

export type MediaPreviewItem = Omit<TkMediaViewerItem, "id">;

/**
 * A thumbnail that opens the viewer. Inside a `MediaGallery` it joins that conversation's gallery;
 * on its own it opens just itself. While privacy mode masks the item, it is drawn as the plain
 * thumbnail with nothing to open.
 */
export const MediaPreview = observer(function MediaPreview({
  item,
  children,
  className,
}: {
  item: MediaPreviewItem;
  /** The thumbnail as the page draws it. */
  children: ReactNode;
  className?: string;
}) {
  const { t } = useTranslation();
  const gallery = useContext(GalleryContext);
  const privacyMode = usePrivacyMode();
  const labels = useMediaViewerLabels();
  const id = useId();
  const [standaloneOpen, setStandaloneOpen] = useState(false);
  const current: TkMediaViewerItem = { ...item, id };
  // The latest item, read by the gallery when it opens; it holds primitives and a callback only.
  const currentRef = useRef(current);
  currentRef.current = current;

  useEffect(() => gallery?.register(id, () => currentRef.current), [gallery, id]);

  if (item.sensitive && privacyMode) return <>{children}</>;

  return (
    <>
      <TkMediaPreviewButton
        label={t(item.kind === "video" ? "mediaViewer.openVideo" : "mediaViewer.open")}
        kind={item.kind}
        className={className}
        galleryId={gallery?.galleryId}
        itemId={id}
        onOpen={() => (gallery ? gallery.open(id) : setStandaloneOpen(true))}
      >
        {children}
      </TkMediaPreviewButton>
      {gallery === null && (
        <TkMediaViewer
          items={[current]}
          index={standaloneOpen ? 0 : null}
          onIndexChange={() => undefined}
          onClose={() => setStandaloneOpen(false)}
          labels={labels}
        />
      )}
    </>
  );
});
