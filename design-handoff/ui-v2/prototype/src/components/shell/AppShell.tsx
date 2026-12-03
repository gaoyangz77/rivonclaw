import { useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { ChevronRight, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import logoColor from "../../assets/logo-color.svg";
import logoIcon from "../../assets/logo-icon.svg";

export interface WorkspaceTabItem {
  id: string;
  path: string;
  label: string;
  closable?: boolean;
}

export interface NavLeafItem {
  path: string;
  label: string;
  icon?: ReactNode;
  badgeCount?: number;
}

export interface NavGroupItem {
  id: string;
  label: string;
  icon: ReactNode;
  children: NavLeafItem[];
}

export type SidebarNavItem = NavLeafItem | NavGroupItem;

function isNavGroup(item: SidebarNavItem): item is NavGroupItem {
  return "children" in item;
}

export interface AppShellProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  navItems: SidebarNavItem[];
  footerItems?: NavLeafItem[];
  workspaceTabs: WorkspaceTabItem[];
  activeTabId: string;
  onActivateTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  children: ReactNode;
}

interface FlyoutState {
  groupId: string;
  pinned: boolean;
  top: number;
  left: number;
}

const SIDEBAR_MIN = 184;
const SIDEBAR_MAX = 272;
const SIDEBAR_DEFAULT = 204;

export function AppShell({
  currentPath,
  onNavigate,
  navItems,
  footerItems = [],
  workspaceTabs,
  activeTabId,
  onActivateTab,
  onCloseTab,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);
  const [flyout, setFlyout] = useState<FlyoutState | null>(null);
  const draggingRef = useRef(false);
  const asideRef = useRef<HTMLElement | null>(null);
  const flyoutMenuRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cancelCloseTimer() {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function scheduleCloseIfUnpinned() {
    cancelCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setFlyout((prev) => (prev && !prev.pinned ? null : prev));
    }, 150);
  }

  function computeFlyoutCoords(triggerEl: HTMLElement, childCount: number) {
    const rect = triggerEl.getBoundingClientRect();
    const asideRect = asideRef.current?.getBoundingClientRect();
    const left = (asideRect ? asideRect.right : rect.right) + 6;
    const estimatedHeight = Math.min(420, 44 + childCount * 36);
    const maxTop = Math.max(12, window.innerHeight - estimatedHeight - 12);
    const top = Math.max(12, Math.min(rect.top - 4, maxTop));
    return { top, left };
  }

  function openFlyoutFor(group: NavGroupItem, triggerEl: HTMLElement, pinned: boolean) {
    cancelCloseTimer();
    const { top, left } = computeFlyoutCoords(triggerEl, group.children.length);
    setFlyout({ groupId: group.id, pinned, top, left });
  }

  // Cleanup timer on unmount
  useEffect(() => {
    return () => cancelCloseTimer();
  }, []);

  // Close flyout on outside click, Escape, or window resize
  useEffect(() => {
    if (!flyout) return;
    function onDown(e: MouseEvent) {
      const target = e.target as Node;
      const inSidebar = asideRef.current?.contains(target);
      const inMenu = flyoutMenuRef.current?.contains(target);
      if (!inSidebar && !inMenu) {
        setFlyout(null);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setFlyout(null);
    }
    function onResize() {
      setFlyout(null);
    }
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [flyout]);

  // Sidebar drag resize
  useEffect(() => {
    function onMove(e: MouseEvent) {
      if (!draggingRef.current) return;
      const next = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, e.clientX));
      setSidebarWidth(next);
    }
    function onUp() {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  function startResize(e: ReactMouseEvent<HTMLDivElement>) {
    e.preventDefault();
    setFlyout(null);
    draggingRef.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  function handleSelectLeaf(path: string) {
    cancelCloseTimer();
    setFlyout(null);
    onNavigate(path);
  }

  const activeFlyoutGroup = flyout
    ? navItems.find((item): item is NavGroupItem => isNavGroup(item) && item.id === flyout.groupId) ??
      null
    : null;

  return (
    <div className="relative flex min-h-0 flex-1 overflow-hidden bg-[#F4F6FA] text-[14px] text-[#1F2329]">
      {/* Left Hierarchical Sidebar (compact parent rows + right flyout submenus, matching TK Copilot client) */}
      <aside
        ref={asideRef}
        style={collapsed ? { width: 68, minWidth: 68 } : { width: sidebarWidth, minWidth: sidebarWidth }}
        className="relative flex shrink-0 flex-col border-r border-slate-200/80 bg-[#F7F9FC] transition-[width] duration-150"
      >
        {/* Brand Header */}
        <div className="flex h-13 shrink-0 items-center justify-between border-b border-slate-200/70 px-3.5">
          <button
            type="button"
            onClick={() => handleSelectLeaf("/")}
            className="flex min-w-0 cursor-pointer items-center gap-2 focus:outline-none"
            title="TK匠 TK Copilot"
          >
            {collapsed ? (
              <img src={logoIcon} alt="TK匠" className="mx-auto h-7 w-7" />
            ) : (
              <img src={logoColor} alt="TK匠 TK Copilot" className="h-6 w-auto" />
            )}
          </button>
          {!collapsed && (
            <button
              type="button"
              onClick={() => {
                setCollapsed(true);
                setFlyout(null);
              }}
              aria-label="收起侧栏"
              title="收起侧栏"
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-800"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex shrink-0 justify-center py-2">
            <button
              type="button"
              onClick={() => {
                setCollapsed(false);
                setFlyout(null);
              }}
              aria-label="展开侧栏"
              title="展开侧栏"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-800"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Primary Compact Hierarchical Navigation */}
        <nav
          aria-label="主导航"
          onScroll={() => setFlyout(null)}
          className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-2.5"
        >
          {navItems.map((item) => {
            if (!isNavGroup(item)) {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  data-route={item.path}
                  onMouseEnter={() => {
                    if (flyout && !flyout.pinned) setFlyout(null);
                  }}
                  onClick={() => handleSelectLeaf(item.path)}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-9 w-full cursor-pointer items-center justify-between rounded-lg px-2.5 text-[13px] transition-colors ${
                    active
                      ? "bg-white font-semibold text-[#0754AD] shadow-2xs ring-1 ring-slate-200/80"
                      : "font-medium text-slate-600 hover:bg-slate-200/55 hover:text-slate-900"
                  } ${collapsed ? "justify-center px-0" : ""}`}
                >
                  {active && (
                    <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#20C4D4]" />
                  )}
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <span
                      className={`shrink-0 ${
                        active ? "text-[#0754AD]" : "text-slate-500"
                      }`}
                    >
                      {item.icon}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && typeof item.badgeCount === "number" && item.badgeCount > 0 && (
                    <span className="shrink-0 text-[13px] font-medium text-[#0754AD] tabular-nums">
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            }

            const hasActiveChild = item.children.some((c) => c.path === currentPath);
            const isFlyoutOpen = flyout?.groupId === item.id;
            const totalBadge = item.children.reduce((sum, c) => sum + (c.badgeCount ?? 0), 0);

            return (
              <button
                key={item.id}
                type="button"
                data-group={item.id}
                aria-haspopup="menu"
                aria-expanded={isFlyoutOpen}
                title={collapsed ? item.label : undefined}
                onMouseEnter={(e) => {
                  if (!flyout?.pinned || flyout.groupId !== item.id) {
                    openFlyoutFor(item, e.currentTarget, false);
                  }
                }}
                onMouseLeave={scheduleCloseIfUnpinned}
                onClick={(e) => {
                  if (flyout?.groupId === item.id && flyout.pinned) {
                    setFlyout(null);
                  } else {
                    openFlyoutFor(item, e.currentTarget, true);
                  }
                }}
                className={`relative flex h-9 w-full cursor-pointer items-center justify-between rounded-lg px-2.5 text-[13px] transition-colors ${
                  hasActiveChild
                    ? "bg-white font-semibold text-[#0754AD] shadow-2xs ring-1 ring-slate-200/80"
                    : isFlyoutOpen
                    ? "bg-slate-200/65 font-semibold text-slate-900"
                    : "font-medium text-slate-600 hover:bg-slate-200/55 hover:text-slate-900"
                } ${collapsed ? "justify-center px-0" : ""}`}
              >
                {hasActiveChild && (
                  <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#20C4D4]" />
                )}
                <span className="inline-flex min-w-0 items-center gap-2.5">
                  <span
                    className={`shrink-0 ${
                      hasActiveChild ? "text-[#0754AD]" : "text-slate-500"
                    }`}
                  >
                    {item.icon}
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && (
                  <span className="inline-flex shrink-0 items-center gap-1.5">
                    {totalBadge > 0 && (
                      <span className="text-[13px] font-medium text-[#0754AD] tabular-nums">
                        {totalBadge}
                      </span>
                    )}
                    <ChevronRight
                      className={`h-3.5 w-3.5 transition-colors ${
                        hasActiveChild || isFlyoutOpen ? "text-[#0754AD]" : "text-slate-400"
                      }`}
                    />
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quiet Utility Footer (Onboarding / Design System) */}
        {footerItems.length > 0 && (
          <div className="shrink-0 space-y-0.5 border-t border-slate-200/80 p-2.5">
            {footerItems.map((item) => {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  data-route={item.path}
                  onMouseEnter={() => {
                    if (flyout && !flyout.pinned) setFlyout(null);
                  }}
                  onClick={() => handleSelectLeaf(item.path)}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] transition-colors ${
                    active
                      ? "bg-white font-semibold text-[#0754AD] shadow-2xs ring-1 ring-slate-200/80"
                      : "font-medium text-slate-600 hover:bg-slate-200/55 hover:text-slate-900"
                  } ${collapsed ? "justify-center px-0" : ""}`}
                >
                  {active && (
                    <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#20C4D4]" />
                  )}
                  <span className={`shrink-0 ${active ? "text-[#0754AD]" : "text-slate-400"}`}>
                    {item.icon}
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Drag Resize Handle */}
        {!collapsed && (
          <div
            onMouseDown={startResize}
            role="separator"
            aria-orientation="vertical"
            aria-label="调整侧边栏宽度"
            className="absolute top-0 right-0 bottom-0 w-1 cursor-col-resize hover:bg-[#0754AD]/25"
          />
        )}
      </aside>

      {/* Fixed Right-Side Flyout Submenu Popover (for 客服 / 达人联盟 / 扩展) */}
      {flyout && activeFlyoutGroup && (
        <div
          ref={flyoutMenuRef}
          role="menu"
          aria-label={`${activeFlyoutGroup.label}二级导航`}
          style={{ top: flyout.top, left: flyout.left }}
          onMouseEnter={cancelCloseTimer}
          onMouseLeave={scheduleCloseIfUnpinned}
          className="fixed z-40 min-w-[196px] rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-2.5 py-1.5">
            <span className="text-[13px] font-semibold text-slate-500">
              {activeFlyoutGroup.label}
            </span>
            <span className="text-[13px] text-slate-400 tabular-nums">
              {activeFlyoutGroup.children.length}
            </span>
          </div>
          <div className="mt-1 space-y-0.5">
            {activeFlyoutGroup.children.map((child) => {
              const active = currentPath === child.path;
              return (
                <button
                  key={child.path}
                  type="button"
                  role="menuitem"
                  data-route={child.path}
                  aria-current={active ? "page" : undefined}
                  onClick={() => handleSelectLeaf(child.path)}
                  className={`relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-[13px] whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[#EBF2FC] font-semibold text-[#0754AD]"
                      : "font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {child.icon && (
                      <span
                        className={`shrink-0 ${active ? "text-[#0754AD]" : "text-slate-400"}`}
                      >
                        {child.icon}
                      </span>
                    )}
                    <span>{child.label}</span>
                  </span>
                  {typeof child.badgeCount === "number" && child.badgeCount > 0 && (
                    <span className="shrink-0 rounded-full bg-[#0754AD]/10 px-1.5 py-0.5 text-[13px] font-semibold text-[#0754AD] tabular-nums">
                      {child.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Right Main Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* TkWorkspaceTabs Multi-Tab Bar */}
        <div
          role="tablist"
          aria-label="工作区标签页"
          className="flex h-9 shrink-0 items-end gap-1 overflow-x-auto border-b border-slate-200/80 bg-[#EFF3F8] px-3"
        >
          {workspaceTabs.map((tab) => {
            const active = tab.id === activeTabId;
            const canClose = tab.closable !== false && workspaceTabs.length > 1;
            return (
              <div
                key={tab.id}
                role="tab"
                aria-selected={active}
                className={`group inline-flex shrink-0 items-center gap-1.5 rounded-t-lg text-[13px] transition-colors ${
                  active
                    ? "h-7.5 border border-b-0 border-slate-200/90 bg-white pr-2 pl-3 font-semibold text-[#0754AD]"
                    : "mb-1 h-7 rounded-md px-2.5 font-medium text-slate-600 hover:bg-white/75 hover:text-slate-900"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onActivateTab(tab.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap focus:outline-none"
                >
                  {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#20C4D4]" />}
                  <span className="max-w-[140px] truncate">{tab.label}</span>
                </button>
                {canClose && (
                  <button
                    type="button"
                    aria-label={`关闭 ${tab.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseTab(tab.id);
                    }}
                    className={`inline-flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded transition-colors ${
                      active
                        ? "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        : "text-slate-400 opacity-70 hover:bg-slate-200/70 hover:text-slate-700 hover:opacity-100"
                    }`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Page Viewport */}
        <main className="flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-[#F4F6FA]">
          {children}
        </main>
      </div>
    </div>
  );
}
