import {
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { LayoutGroup } from "motion/react";
import * as m from "motion/react-m";
import { CheckIcon, ChevronRightIcon } from "../icons.js";
import { TkCollapsible } from "./Collapsible.js";
import { TkCountPill, type TkCountPillTone } from "./CountPill.js";
import { TK_SPRING_LIVELY } from "./motion.js";
import { mergeTooltipAnchor, useTkTooltip } from "./HoverTip.js";
import { TkPopover } from "./Overlays.js";

function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

/**
 * How many things wait behind an entry. The pill is for the eye; `label` is the same fact in words
 * ("3 to handle", already translated) and joins the entry's accessible name. A count of zero shows
 * nothing. A group's count is the caller's sum of its destinations: the component never adds them.
 */
export interface TkHierarchicalNavBadge {
  count: number;
  tone?: TkCountPillTone;
  label: string;
}

/**
 * The current-page marker (README 6.3): a short accent bar at the row's leading edge. One per nav;
 * `layoutId` slides it from the old row to the new one on the indicator spring, inside the nav's own
 * `LayoutGroup` so it never flies to a twin in another list.
 */
function NavCurrentMarker({ groupId }: { groupId: string }) {
  return (
    <m.span
      className="tk-v1-hierarchical-nav-marker"
      layoutId={`tk-nav-marker-${groupId}`}
      transition={TK_SPRING_LIVELY}
      aria-hidden="true"
    />
  );
}

/** The name a screen reader gets for an entry: its text, then how many things wait behind it. */
function nameWithBadge(name: string, badge: TkHierarchicalNavBadge | undefined): string {
  return badge && badge.count > 0 ? `${name}${BADGE_SEPARATOR}${badge.label}` : name;
}

/** A second-level destination. */
export interface TkHierarchicalNavChild {
  type?: "link";
  id: string;
  label: string;
  /** Where the entry leads. With it the entry is a link: it can be opened in a new tab or copied. */
  href?: string;
  description?: string;
  group?: string;
  icon?: ReactNode;
  badge?: TkHierarchicalNavBadge;
  nuxHint?: {
    label: string;
    tooltip?: string;
  };
}

/** A noninteractive rule between two runs of flyout entries. */
export interface TkHierarchicalNavSeparator {
  type: "separator";
  id: string;
}

/**
 * A flyout entry that does something instead of going somewhere (open a help page, a guide, the app
 * in a browser). It is never the current page. With `href` it is still a link the browser can open
 * elsewhere; `onSelect` then handles a plain click and the browser keeps the rest.
 */
export interface TkHierarchicalNavAction {
  type: "action";
  id: string;
  label: string;
  icon?: ReactNode;
  /** The current setting the action stands for, shown beside the label. */
  value?: string;
  href?: string;
  /** Opens `href` in a new browsing context when the entry has no `onSelect`. */
  external?: boolean;
  onSelect?: () => void;
  /** How many things wait behind the action (unread updates): a count pill after the label. */
  badge?: TkHierarchicalNavBadge;
}

export interface TkHierarchicalNavChoiceOption {
  id: string;
  label: string;
}

/**
 * A flyout entry that sets one of a few values (language, theme). Activating it discloses the
 * options in place; picking one calls `onSelect` and closes the flyout.
 */
export interface TkHierarchicalNavChoice {
  type: "choice";
  id: string;
  label: string;
  icon?: ReactNode;
  /** The current setting, shown beside the label. */
  value?: string;
  options: readonly TkHierarchicalNavChoiceOption[];
  selectedOptionId?: string;
  onSelect: (optionId: string) => void;
}

export type TkHierarchicalNavEntry =
  | TkHierarchicalNavChild
  | TkHierarchicalNavSeparator
  | TkHierarchicalNavAction
  | TkHierarchicalNavChoice;

export interface TkHierarchicalNavItem {
  id: string;
  label: string;
  /** For a leaf: where it leads. With it the leaf is a link; a parent only discloses its flyout. */
  href?: string;
  icon?: ReactNode;
  description?: string;
  flyoutEyebrow?: string;
  flyoutLabel?: string;
  badge?: TkHierarchicalNavBadge;
  children?: readonly TkHierarchicalNavEntry[];
}

export interface TkHierarchicalNavProps {
  items: readonly TkHierarchicalNavItem[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  collapsed?: boolean;
  /**
   * Which edge of its row a flyout lines up with. "start" (default) opens level with the row's top
   * and grows downward; "end" lines up with the row's bottom and grows upward. A list pinned to the
   * bottom of a sidebar uses "end". Either way the flyout stays inside the viewport and scrolls
   * inside itself when it is taller than the space (the popover clamps and caps it).
   */
  flyoutAlign?: "start" | "end";
  /**
   * How a parent shows its destinations. "flyout" (default) opens a portal beside the row. "inline"
   * expands them under the row (each group on its own), for a parent that is not on the collapsed
   * icon rail and holds only destinations; every other parent keeps its flyout.
   */
  disclosure?: "flyout" | "inline";
  /**
   * Inline only: the groups expanded at first. A group listed here for the first time later on
   * (it appeared after the first render) is expanded then too; a group the person has collapsed
   * stays as they left it. Without it only the group holding the current page starts expanded.
   */
  defaultExpandedItemIds?: readonly string[];
  /**
   * Inline only: called with the expanded groups whenever that set changes, whether by a click, a
   * key, or the page moving into a group. The component keeps nothing between visits; the caller
   * decides whether to remember what it is told.
   */
  onExpandedItemIdsChange?: (expandedItemIds: readonly string[]) => void;
  defaultOpenItemId?: string;
  hoverOpenDelay?: number;
  hoverCloseDelay?: number;
  className?: string;
}

/** Between a group's name and the page open inside it, in the row's visible text and accessible name. */
const LOCATION_SEPARATOR = " \u00b7 ";
/** Between an entry's name and the count said in words after it. */
const BADGE_SEPARATOR = ", ";

function isLink(entry: TkHierarchicalNavEntry): entry is TkHierarchicalNavChild {
  return entry.type === undefined || entry.type === "link";
}

/** A parent that can expand in place: it has destinations and nothing else. */
export function holdsOnlyLinks(item: TkHierarchicalNavItem): boolean {
  return Boolean(item.children?.length) && Boolean(item.children?.every(isLink));
}

function initialExpandedIds(
  defaults: readonly string[] | undefined,
  currentGroupId: string | null,
): readonly string[] {
  const ids = [...(defaults ?? [])];
  if (currentGroupId && !ids.includes(currentGroupId)) ids.push(currentGroupId);
  return ids;
}

/** A click the page handles itself; anything else (new tab, new window, download) is the browser's. */
function isPlainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/**
 * A navigation row: a link when it has an address (a plain click is handled here, anything else is
 * the browser's), otherwise a button. `tip` shows in the shared tooltip beside it: the name of a
 * collapsed rail entry, or a highlighted entry's hint.
 */
function NavTarget({
  href,
  tip,
  onActivate,
  children,
  ...props
}: Omit<HTMLAttributes<HTMLElement>, "title" | "onClick"> & {
  href?: string;
  tip?: string;
  onActivate: () => void;
  children: ReactNode;
  [data: `data-${string}`]: string | boolean | undefined;
}) {
  const { anchorProps, tooltip } = useTkTooltip({ label: tip, placement: "right" });
  const anchor = mergeTooltipAnchor(anchorProps, {});
  return (
    <>
      {href ? (
        <a
          {...props}
          {...anchor}
          href={href}
          onClick={(event) => {
            if (!isPlainClick(event)) return;
            event.preventDefault();
            onActivate();
          }}
        >
          {children}
        </a>
      ) : (
        <button type="button" {...props} {...anchor} onClick={onActivate}>
          {children}
        </button>
      )}
      {tooltip}
    </>
  );
}

/**
 * Two-level product navigation. Parents disclose a portal flyout; leaves navigate.
 * Hover is an enhancement only: focus, click and arrow-key paths expose the same content.
 * An entry with an `href` is a real link: a plain click still goes through `onChange`.
 */
export function TkHierarchicalNav({
  items,
  value,
  onChange,
  label,
  collapsed = false,
  flyoutAlign = "start",
  disclosure = "flyout",
  defaultExpandedItemIds,
  onExpandedItemIdsChange,
  defaultOpenItemId,
  hoverOpenDelay = 140,
  hoverCloseDelay = 180,
  className,
}: TkHierarchicalNavProps) {
  const initialOpenItem = items.some(
    (item) => item.id === defaultOpenItemId && item.children?.length,
  )
    ? (defaultOpenItemId ?? null)
    : null;
  const [openItemId, setOpenItemId] = useState<string | null>(initialOpenItem);
  const [pinnedItemId, setPinnedItemId] = useState<string | null>(initialOpenItem);
  /** The choice whose options are showing, as `<item id>\u0000<choice id>`; at most one, and only while its flyout is open. */
  const [expandedChoiceKey, setExpandedChoiceKey] = useState<string | null>(null);
  // The group holding the open page: it is the one expanded at first and again whenever the page
  // moves into another group. Which group is expanded is otherwise the person's to toggle.
  const currentGroupId =
    disclosure === "inline"
      ? (items.find(
          (item) =>
            holdsOnlyLinks(item) && item.children?.some((child) => isLink(child) && child.id === value),
        )?.id ?? null)
      : null;
  // Any number of groups may be expanded: opening one never closes another.
  const [expandedItemIds, setExpandedItemIds] = useState<readonly string[]>(() =>
    initialExpandedIds(defaultExpandedItemIds, currentGroupId),
  );
  const seenDefaultIdsRef = useRef<ReadonlySet<string>>(new Set(defaultExpandedItemIds));
  const reportedExpandedRef = useRef<readonly string[]>(defaultExpandedItemIds ?? []);
  const defaultExpandedKey = (defaultExpandedItemIds ?? []).join("\u0000");
  const idPrefix = useId();
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingChildFocusRef = useRef<string | null>(null);
  const suppressFocusOpenRef = useRef<string | null>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const flyoutRefs = useRef(new Map<string, HTMLDivElement>());

  function clearOpenTimer() {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = null;
  }

  function clearCloseTimer() {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  }

  function clearTimers() {
    clearOpenTimer();
    clearCloseTimer();
  }

  useEffect(
    () => () => {
      clearOpenTimer();
      clearCloseTimer();
    },
    [],
  );

  useEffect(() => {
    if (currentGroupId) setInlineExpanded(currentGroupId, true);
  }, [currentGroupId]);

  // A group that shows up in the defaults after the first render starts expanded, once.
  useEffect(() => {
    const fresh = (defaultExpandedItemIds ?? []).filter((id) => !seenDefaultIdsRef.current.has(id));
    if (fresh.length === 0) return;
    seenDefaultIdsRef.current = new Set([...seenDefaultIdsRef.current, ...fresh]);
    setExpandedItemIds((current) => [...current, ...fresh.filter((id) => !current.includes(id))]);
  }, [defaultExpandedKey]);

  useEffect(() => {
    const reported = reportedExpandedRef.current;
    if (
      reported.length === expandedItemIds.length &&
      reported.every((id) => expandedItemIds.includes(id))
    ) {
      return;
    }
    reportedExpandedRef.current = expandedItemIds;
    onExpandedItemIdsChange?.(expandedItemIds);
  }, [expandedItemIds]);

  useEffect(() => {
    setExpandedChoiceKey(null);
  }, [openItemId]);

  useEffect(() => {
    if (!openItemId || pendingChildFocusRef.current !== openItemId) return;
    const frame = requestAnimationFrame(() => {
      flyoutRefs.current
        .get(openItemId)
        ?.querySelector<HTMLElement>("[data-tk-nav-child]")
        ?.focus();
      pendingChildFocusRef.current = null;
    });
    return () => cancelAnimationFrame(frame);
  }, [openItemId]);

  function openTemporarily(itemId: string, delay = 0) {
    clearTimers();
    if (delay === 0) {
      setOpenItemId(itemId);
      return;
    }
    openTimerRef.current = setTimeout(() => setOpenItemId(itemId), delay);
  }

  function scheduleClose(itemId: string) {
    clearOpenTimer();
    clearCloseTimer();
    if (pinnedItemId === itemId) return;
    closeTimerRef.current = setTimeout(() => {
      setOpenItemId((current) => (current === itemId ? null : current));
    }, hoverCloseDelay);
  }

  function close(itemId: string, restoreFocus = false) {
    clearTimers();
    setOpenItemId((current) => (current === itemId ? null : current));
    setPinnedItemId((current) => (current === itemId ? null : current));
    if (restoreFocus) {
      suppressFocusOpenRef.current = itemId;
      requestAnimationFrame(() => triggerRefs.current.get(itemId)?.focus());
    }
  }

  function handleParentFocus(itemId: string) {
    if (suppressFocusOpenRef.current === itemId) {
      suppressFocusOpenRef.current = null;
      return;
    }
    openTemporarily(itemId);
  }

  function handleParentClick(itemId: string) {
    clearTimers();
    if (pinnedItemId === itemId && openItemId === itemId) {
      setPinnedItemId(null);
      setOpenItemId(null);
      return;
    }
    setPinnedItemId(itemId);
    setOpenItemId(itemId);
  }

  function handleParentKeyDown(event: KeyboardEvent<HTMLButtonElement>, itemId: string) {
    if (!["ArrowRight", "ArrowDown", "Enter", " "].includes(event.key)) return;
    event.preventDefault();
    clearTimers();
    setOpenItemId(itemId);
    const mountedFlyout = flyoutRefs.current.get(itemId);
    if (mountedFlyout) {
      requestAnimationFrame(() => {
        mountedFlyout.querySelector<HTMLElement>("[data-tk-nav-child]")?.focus();
      });
    } else {
      pendingChildFocusRef.current = itemId;
    }
  }

  function handleFlyoutKeyDown(event: KeyboardEvent<HTMLDivElement>, itemId: string) {
    const children = Array.from(
      flyoutRefs.current.get(itemId)?.querySelectorAll<HTMLElement>("[data-tk-nav-child]") ?? [],
    );
    if (!children.length) return;
    const currentIndex = children.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown")
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % children.length;
    if (event.key === "ArrowUp")
      nextIndex =
        currentIndex < 0
          ? children.length - 1
          : (currentIndex - 1 + children.length) % children.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = children.length - 1;
    if (event.key === "ArrowLeft" || event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(itemId, true);
      return;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    children[nextIndex]?.focus();
  }

  function selectChild(itemId: string, childId: string) {
    onChange(childId);
    close(itemId);
  }

  /** An action or a choice finished: close the flyout, and return focus to its row if a key did it. */
  function finishEntry(itemId: string, event: MouseEvent) {
    close(itemId, event.detail === 0);
  }

  function setInlineExpanded(itemId: string, expanded: boolean) {
    setExpandedItemIds((current) => {
      if (current.includes(itemId) === expanded) return current;
      return expanded ? [...current, itemId] : current.filter((id) => id !== itemId);
    });
  }

  function handleInlineTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>, itemId: string) {
    const expanded = expandedItemIds.includes(itemId);
    if (event.key === "ArrowRight" && !expanded) {
      event.preventDefault();
      setInlineExpanded(itemId, true);
    }
    if (event.key === "ArrowLeft" && expanded) {
      event.preventDefault();
      setInlineExpanded(itemId, false);
    }
  }

  function handleInlineListKeyDown(event: KeyboardEvent<HTMLUListElement>, itemId: string) {
    if (event.key !== "ArrowLeft" && event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    setInlineExpanded(itemId, false);
    triggerRefs.current.get(itemId)?.focus();
  }

  function selectLeaf(itemId: string) {
    clearTimers();
    setOpenItemId(null);
    setPinnedItemId(null);
    onChange(itemId);
  }

  return (
    <nav
      className={cx(
        "tk-v1-hierarchical-nav",
        collapsed && "tk-v1-hierarchical-nav-collapsed",
        className,
      )}
      aria-label={label}
    >
      <LayoutGroup id={idPrefix}>
        <ul className="tk-v1-hierarchical-nav-list">
          {items.map((item) => {
            const hasChildren = Boolean(item.children?.length);
            const links = item.children?.filter(isLink) ?? [];
            // Many destinations read better in two columns; a flyout that also holds actions or
            // choices is a single list, since their rows are wider and a choice opens in place.
            const usesCompactGrid = links.length >= 6 && links.length === item.children?.length;
            const isOpen = openItemId === item.id;
            const isCurrent = value === item.id;
            const currentChild = links.find((child) => child.id === value);
            const isActivePath = isCurrent || currentChild !== undefined;
            // A parent that holds the open page says where it is: "Group · Page".
            const parentName = nameWithBadge(
              currentChild ? `${item.label}${LOCATION_SEPARATOR}${currentChild.label}` : item.label,
              item.badge,
            );

            const leafName = nameWithBadge(item.label, item.badge);
            if (!hasChildren) {
              const leafProps = {
                className: cx("tk-v1-hierarchical-nav-trigger", isCurrent && "is-current"),
                "aria-label": leafName,
                "aria-current": isCurrent ? ("page" as const) : undefined,
                "data-state": isCurrent ? ("active" as const) : ("inactive" as const),
                "data-active": isCurrent ? "" : undefined,
              };
              const leafContent = (
                <>
                  {isCurrent && <NavCurrentMarker groupId={idPrefix} />}
                  <span className="tk-v1-hierarchical-nav-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="tk-v1-hierarchical-nav-label" aria-hidden="true">
                    {item.label}
                  </span>
                  {item.badge && (
                    <TkCountPill
                      count={item.badge.count}
                      tone={item.badge.tone}
                      className="tk-v1-hierarchical-nav-count"
                    />
                  )}
                </>
              );
              return (
                <li key={item.id} className="tk-v1-hierarchical-nav-item">
                  {/* Collapsed, the rail shows only the icon: its name shows in the tooltip. */}
                  <NavTarget
                    {...leafProps}
                    href={item.href}
                    tip={collapsed ? leafName : undefined}
                    onActivate={() => selectLeaf(item.id)}
                  >
                    {leafContent}
                  </NavTarget>
                </li>
              );
            }

            if (disclosure === "inline" && !collapsed && holdsOnlyLinks(item)) {
              const isExpanded = expandedItemIds.includes(item.id);
              const listId = `${idPrefix}-inline-${item.id}`;
              // Expanded, a group is only a heading: each destination carries its own count and the
              // current one carries the highlight, so the row drops its location, count and fill.
              const inlineName = isExpanded ? item.label : parentName;
              return (
                <li key={item.id} className="tk-v1-hierarchical-nav-item">
                  <button
                    type="button"
                    ref={(node) => {
                      if (node) triggerRefs.current.set(item.id, node);
                      else triggerRefs.current.delete(item.id);
                    }}
                    className={cx(
                      "tk-v1-hierarchical-nav-trigger",
                      isExpanded ? "is-expanded" : isActivePath && "is-active-path",
                      isExpanded && isActivePath && "is-contains-current",
                    )}
                    data-active={isActivePath && !isExpanded ? "" : undefined}
                    aria-label={inlineName}
                    aria-expanded={isExpanded}
                    aria-controls={listId}
                    onClick={() => setInlineExpanded(item.id, !isExpanded)}
                    onKeyDown={(event) => handleInlineTriggerKeyDown(event, item.id)}
                  >
                    {isActivePath && !isExpanded && <NavCurrentMarker groupId={idPrefix} />}
                    <span className="tk-v1-hierarchical-nav-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="tk-v1-hierarchical-nav-label" aria-hidden="true">
                      <span className="tk-v1-hierarchical-nav-name">{item.label}</span>
                      {currentChild && !isExpanded && (
                        <span className="tk-v1-hierarchical-nav-location">
                          {LOCATION_SEPARATOR}
                          {currentChild.label}
                        </span>
                      )}
                    </span>
                    {item.badge && !isExpanded && (
                      <TkCountPill
                        count={item.badge.count}
                        tone={item.badge.tone}
                        className="tk-v1-hierarchical-nav-count"
                      />
                    )}
                    <span className="tk-v1-hierarchical-nav-chevron" aria-hidden="true">
                      <ChevronRightIcon size={14} strokeWidth={1.75} />
                    </span>
                  </button>
                  <TkCollapsible id={listId} open={isExpanded}>
                    <ul
                      className="tk-v1-hierarchical-nav-children"
                      onKeyDown={(event) => handleInlineListKeyDown(event, item.id)}
                    >
                      {links.map((child) => {
                        const childIsCurrent = child.id === value;
                        const hasNuxHighlight = Boolean(child.nuxHint) && !childIsCurrent;
                        const childProps = {
                          "data-tk-nav-child": true,
                          "data-nux-highlight": hasNuxHighlight ? ("true" as const) : undefined,
                          className: cx(
                            "tk-v1-hierarchical-nav-trigger",
                            "tk-v1-hierarchical-nav-subitem",
                            childIsCurrent && "is-current",
                            hasNuxHighlight && "is-nux-highlight",
                          ),
                          "aria-current": childIsCurrent ? ("page" as const) : undefined,
                          "data-state": childIsCurrent ? ("active" as const) : ("inactive" as const),
                          "data-active": childIsCurrent ? "" : undefined,
                          // The pill is hidden from assistive technology, so a counted entry says it.
                          "aria-label":
                            child.badge && child.badge.count > 0
                              ? nameWithBadge(child.label, child.badge)
                              : undefined,
                        };
                        const childContent = (
                          <>
                            {childIsCurrent && isExpanded && <NavCurrentMarker groupId={idPrefix} />}
                            <span className="tk-v1-hierarchical-nav-label">{child.label}</span>
                            {hasNuxHighlight && !child.badge ? (
                              <span
                                className="tk-v1-hierarchical-nav-nux-pill"
                                aria-hidden="true"
                              >
                                {child.nuxHint!.label}
                              </span>
                            ) : null}
                            {child.badge && (
                              <TkCountPill
                                count={child.badge.count}
                                tone={child.badge.tone}
                                className="tk-v1-hierarchical-nav-subitem-count"
                              />
                            )}
                          </>
                        );
                        return (
                          <li key={child.id} className="tk-v1-hierarchical-nav-item">
                            <NavTarget
                              {...childProps}
                              href={child.href}
                              tip={
                                hasNuxHighlight
                                  ? (child.nuxHint?.tooltip ?? child.nuxHint?.label)
                                  : undefined
                              }
                              onActivate={() => onChange(child.id)}
                            >
                              {childContent}
                            </NavTarget>
                          </li>
                        );
                      })}
                    </ul>
                  </TkCollapsible>
                </li>
              );
            }

            return (
              <li
                key={item.id}
                className="tk-v1-hierarchical-nav-item"
                onPointerEnter={() => openTemporarily(item.id, hoverOpenDelay)}
                onPointerLeave={() => scheduleClose(item.id)}
              >
                <TkPopover
                  label={item.flyoutLabel ?? item.label}
                  placement={flyoutAlign === "end" ? "right-end" : "right-start"}
                  open={isOpen}
                  onOpenChange={(nextOpen) => {
                    if (nextOpen) setOpenItemId(item.id);
                    else close(item.id);
                  }}
                  role="navigation"
                  className={cx("tk-v1-nav-flyout", usesCompactGrid && "tk-v1-nav-flyout-grid")}
                  contentRef={(node) => {
                    if (node) flyoutRefs.current.set(item.id, node);
                    else flyoutRefs.current.delete(item.id);
                  }}
                  trigger={(props) => (
                    <button
                      {...props}
                      ref={(node) => {
                        props.ref(node);
                        if (node) triggerRefs.current.set(item.id, node);
                        else triggerRefs.current.delete(item.id);
                      }}
                      className={cx(
                        "tk-v1-hierarchical-nav-trigger",
                        isActivePath && "is-active-path",
                        isOpen && "is-open",
                      )}
                      data-state={isOpen ? "open" : "closed"}
                      data-active={isActivePath ? "" : undefined}
                      aria-label={parentName}
                      onClick={() => handleParentClick(item.id)}
                      onFocus={() => handleParentFocus(item.id)}
                      onBlur={() => scheduleClose(item.id)}
                      onKeyDown={(event) => handleParentKeyDown(event, item.id)}
                    >
                      {isActivePath && <NavCurrentMarker groupId={idPrefix} />}
                      <span className="tk-v1-hierarchical-nav-icon" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="tk-v1-hierarchical-nav-label" aria-hidden="true">
                        <span className="tk-v1-hierarchical-nav-name">{item.label}</span>
                        {currentChild && (
                          <span className="tk-v1-hierarchical-nav-location">
                            {LOCATION_SEPARATOR}
                            {currentChild.label}
                          </span>
                        )}
                      </span>
                      {item.badge && (
                        <TkCountPill
                          count={item.badge.count}
                          tone={item.badge.tone}
                          className="tk-v1-hierarchical-nav-count"
                        />
                      )}
                      <span className="tk-v1-hierarchical-nav-chevron" aria-hidden="true">
                        <ChevronRightIcon size={14} strokeWidth={1.75} />
                      </span>
                    </button>
                  )}
                >
                  <div
                    onPointerEnter={clearCloseTimer}
                    onPointerLeave={() => scheduleClose(item.id)}
                    onFocusCapture={clearCloseTimer}
                    onKeyDown={(event) => handleFlyoutKeyDown(event, item.id)}
                  >
                    {(item.flyoutEyebrow || item.description) && (
                      <header className="tk-v1-nav-flyout-header">
                        {item.flyoutEyebrow && <span>{item.flyoutEyebrow}</span>}
                        <strong>{item.label}</strong>
                        {item.description && <p>{item.description}</p>}
                      </header>
                    )}
                    <div className="tk-v1-nav-flyout-list">
                      {item.children?.map((child, index) => {
                        if (child.type === "separator") {
                          return (
                            <div key={child.id} className="tk-v1-nav-flyout-entry">
                              <div role="separator" className="tk-v1-nav-flyout-separator" />
                            </div>
                          );
                        }
                        if (child.type === "action") {
                          const content = (
                            <>
                              {child.icon && (
                                <span className="tk-v1-nav-flyout-icon" aria-hidden="true">
                                  {child.icon}
                                </span>
                              )}
                              <span className="tk-v1-nav-flyout-copy">
                                <strong>{child.label}</strong>
                              </span>
                              {child.value && (
                                <span className="tk-v1-nav-flyout-value">{child.value}</span>
                              )}
                              {child.badge && (
                                <TkCountPill
                                  count={child.badge.count}
                                  tone={child.badge.tone}
                                  className="tk-v1-nav-flyout-count"
                                />
                              )}
                            </>
                          );
                          const actionProps = {
                            "data-tk-nav-child": true,
                            className: cx("tk-v1-nav-flyout-link", "tk-v1-nav-flyout-action"),
                            // Only a counted action names itself: the pill is hidden from assistive technology.
                            "aria-label":
                              child.badge && child.badge.count > 0
                                ? nameWithBadge(child.label, child.badge)
                                : undefined,
                          };
                          return (
                            <div key={child.id} className="tk-v1-nav-flyout-entry">
                              {child.href ? (
                                <a
                                  {...actionProps}
                                  href={child.href}
                                  target={child.external && !child.onSelect ? "_blank" : undefined}
                                  rel={child.external && !child.onSelect ? "noreferrer" : undefined}
                                  onClick={(event) => {
                                    if (!isPlainClick(event)) return;
                                    if (child.onSelect) {
                                      event.preventDefault();
                                      child.onSelect();
                                    }
                                    finishEntry(item.id, event);
                                  }}
                                >
                                  {content}
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  {...actionProps}
                                  onClick={(event) => {
                                    child.onSelect?.();
                                    finishEntry(item.id, event);
                                  }}
                                >
                                  {content}
                                </button>
                              )}
                            </div>
                          );
                        }
                        if (child.type === "choice") {
                          const choiceKey = `${item.id}\u0000${child.id}`;
                          const expanded = expandedChoiceKey === choiceKey;
                          const optionsId = `${idPrefix}-${index}`;
                          return (
                            <div key={child.id} className="tk-v1-nav-flyout-entry">
                              <button
                                type="button"
                                data-tk-nav-child
                                className={cx("tk-v1-nav-flyout-link", "tk-v1-nav-flyout-action")}
                                aria-expanded={expanded}
                                aria-controls={expanded ? optionsId : undefined}
                                onClick={() => setExpandedChoiceKey(expanded ? null : choiceKey)}
                              >
                                {child.icon && (
                                  <span className="tk-v1-nav-flyout-icon" aria-hidden="true">
                                    {child.icon}
                                  </span>
                                )}
                                <span className="tk-v1-nav-flyout-copy">
                                  <strong>{child.label}</strong>
                                </span>
                                {child.value && (
                                  <span className="tk-v1-nav-flyout-value">{child.value}</span>
                                )}
                              </button>
                              {expanded && (
                                <div
                                  id={optionsId}
                                  role="group"
                                  aria-label={child.label}
                                  className="tk-v1-nav-flyout-options"
                                >
                                  {child.options.map((option) => {
                                    const selected = option.id === child.selectedOptionId;
                                    return (
                                      <button
                                        key={option.id}
                                        type="button"
                                        data-tk-nav-child
                                        className={cx(
                                          "tk-v1-nav-flyout-link",
                                          "tk-v1-nav-flyout-option",
                                          selected && "is-selected",
                                        )}
                                        aria-pressed={selected}
                                        onClick={(event) => {
                                          child.onSelect(option.id);
                                          finishEntry(item.id, event);
                                        }}
                                      >
                                        <span className="tk-v1-nav-flyout-copy">
                                          <strong>{option.label}</strong>
                                        </span>
                                        {selected && (
                                          <span className="tk-v1-nav-flyout-check" aria-hidden="true">
                                            <CheckIcon size={14} />
                                          </span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        }
                        const previousEntry = index > 0 ? item.children?.[index - 1] : undefined;
                        const previousGroup =
                          previousEntry && isLink(previousEntry) ? previousEntry.group : undefined;
                        const showGroup = Boolean(child.group && child.group !== previousGroup);
                        const childIsCurrent = child.id === value;
                        const childProps = {
                          "data-tk-nav-child": true,
                          "data-state": childIsCurrent ? ("active" as const) : ("inactive" as const),
                          "data-active": childIsCurrent ? "" : undefined,
                          className: cx("tk-v1-nav-flyout-link", childIsCurrent && "is-current"),
                          "aria-current": childIsCurrent ? ("page" as const) : undefined,
                          // Only a counted entry names itself: the pill is hidden from assistive
                          // technology, so the count has to be said here.
                          "aria-label":
                            child.badge && child.badge.count > 0
                              ? nameWithBadge(child.label, child.badge)
                              : undefined,
                        };
                        const childContent = (
                          <>
                            {child.icon && (
                              <span className="tk-v1-nav-flyout-icon" aria-hidden="true">
                                {child.icon}
                              </span>
                            )}
                            <span className="tk-v1-nav-flyout-copy">
                              <strong>{child.label}</strong>
                              {child.description && <small>{child.description}</small>}
                            </span>
                            {child.badge && (
                              <TkCountPill
                                count={child.badge.count}
                                tone={child.badge.tone}
                                className="tk-v1-nav-flyout-count"
                              />
                            )}
                          </>
                        );
                        return (
                          <div key={child.id} className="tk-v1-nav-flyout-entry">
                            {showGroup && <div className="tk-v1-nav-flyout-group">{child.group}</div>}
                            {child.href ? (
                              <a
                                {...childProps}
                                href={child.href}
                                onClick={(event) => {
                                  if (!isPlainClick(event)) return;
                                  event.preventDefault();
                                  selectChild(item.id, child.id);
                                }}
                              >
                                {childContent}
                              </a>
                            ) : (
                              <button
                                type="button"
                                {...childProps}
                                onClick={() => selectChild(item.id, child.id)}
                              >
                                {childContent}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </TkPopover>
              </li>
            );
          })}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
