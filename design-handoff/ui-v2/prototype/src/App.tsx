import { useCallback, useEffect, useMemo, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { Command, Palette, Search, X } from "lucide-react";
import {
  AppShell,
  type NavLeafItem,
  type SidebarNavItem,
  type WorkspaceTabItem,
} from "./components/shell/AppShell";
import {
  APP_ROUTES,
  DEFAULT_ROUTE_PATH,
  ROUTE_BY_PATH,
  SIDEBAR_FOOTER_PATHS,
  SIDEBAR_PRIMARY_STRUCTURE,
  resolveRoutePath,
} from "./registry/routes";

function readInitialRoutePath(): string {
  if (typeof window === "undefined") return DEFAULT_ROUTE_PATH;
  const hash = window.location.hash.replace(/^#/, "").trim();
  if (hash) return resolveRoutePath(hash);
  const pathname = window.location.pathname;
  if (pathname && pathname !== "/" && !pathname.endsWith(".html")) {
    return resolveRoutePath(pathname);
  }
  return DEFAULT_ROUTE_PATH;
}

function makeTabItem(path: string): WorkspaceTabItem {
  const def = ROUTE_BY_PATH.get(path);
  return {
    id: `tab:${path}`,
    path,
    label: def?.label ?? "工作台",
    closable: path !== "/",
  };
}

export function App() {
  const initialPath = useMemo(() => readInitialRoutePath(), []);
  const [currentPath, setCurrentPath] = useState<string>(initialPath);
  const [workspaceTabs, setWorkspaceTabs] = useState<WorkspaceTabItem[]>(() => {
    const base: WorkspaceTabItem[] = [makeTabItem("/")];
    if (initialPath !== "/") {
      base.push(makeTabItem(initialPath));
    }
    return base;
  });
  const [barHidden, setBarHidden] = useState(false);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [cmdkQuery, setCmdkQuery] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleNotify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const handleNavigate = useCallback((rawPath: string) => {
    const resolved = resolveRoutePath(rawPath);
    setCurrentPath(resolved);
    setWorkspaceTabs((prev) => {
      if (prev.some((t) => t.path === resolved)) return prev;
      return [...prev, makeTabItem(resolved)];
    });
    if (typeof window !== "undefined") {
      const targetHash = `#${resolved}`;
      if (window.location.hash !== targetHash) {
        try {
          window.history.replaceState(null, "", targetHash);
        } catch {
          window.location.hash = targetHash;
        }
      }
    }
  }, []);

  // Sync browser hash navigation (supports direct links & automated QA routing)
  useEffect(() => {
    function syncFromHash() {
      const hash = window.location.hash.replace(/^#/, "").trim();
      if (!hash) return;
      const resolved = resolveRoutePath(hash);
      setCurrentPath(resolved);
      setWorkspaceTabs((prev) =>
        prev.some((t) => t.path === resolved) ? prev : [...prev, makeTabItem(resolved)]
      );
    }
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, []);

  // Keyboard shortcut Cmd/Ctrl + K for quick route jump
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdkOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!cmdkOpen) setCmdkQuery("");
  }, [cmdkOpen]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMsg]);

  const handleActivateTab = useCallback(
    (tabId: string) => {
      const target = workspaceTabs.find((t) => t.id === tabId);
      if (target) handleNavigate(target.path);
    },
    [workspaceTabs, handleNavigate]
  );

  const handleCloseTab = useCallback(
    (tabId: string) => {
      setWorkspaceTabs((prev) => {
        if (prev.length <= 1) return prev;
        const idx = prev.findIndex((t) => t.id === tabId);
        if (idx === -1) return prev;
        const closing = prev[idx];
        const next = prev.filter((t) => t.id !== tabId);
        if (closing.path === currentPath) {
          const fallback = next[Math.max(0, idx - 1)] ?? next[0];
          if (fallback) {
            setCurrentPath(fallback.path);
            try {
              window.history.replaceState(null, "", `#${fallback.path}`);
            } catch {
              window.location.hash = `#${fallback.path}`;
            }
          }
        }
        return next;
      });
    },
    [currentPath]
  );

  // Build sidebar navigation items from registry
  const navItems = useMemo<SidebarNavItem[]>(() => {
    const items: SidebarNavItem[] = [];
    for (const entry of SIDEBAR_PRIMARY_STRUCTURE) {
      if (entry.kind === "leaf") {
        const def = ROUTE_BY_PATH.get(entry.path);
        if (!def) continue;
        const Icon = def.icon;
        items.push({
          path: def.path,
          label: def.label,
          icon: <Icon className="h-4 w-4" />,
          badgeCount: def.badgeCount,
        });
      } else {
        const GroupIcon = entry.group.icon;
        const children: NavLeafItem[] = [];
        for (const childPath of entry.group.childPaths) {
          const def = ROUTE_BY_PATH.get(childPath);
          if (!def) continue;
          const ChildIcon = def.icon;
          children.push({
            path: def.path,
            label: def.label,
            icon: <ChildIcon className="h-3.5 w-3.5" />,
            badgeCount: def.badgeCount,
          });
        }
        items.push({
          id: entry.group.id,
          label: entry.group.label,
          icon: <GroupIcon className="h-4 w-4" />,
          children,
        });
      }
    }
    return items;
  }, []);

  const footerItems = useMemo<NavLeafItem[]>(() => {
    const result: NavLeafItem[] = [];
    for (const path of SIDEBAR_FOOTER_PATHS) {
      const def = ROUTE_BY_PATH.get(path);
      if (!def) continue;
      const Icon = def.icon;
      result.push({
        path: def.path,
        label: def.label,
        icon: <Icon className="h-4 w-4" />,
      });
    }
    return result;
  }, []);

  const activeRoute = ROUTE_BY_PATH.get(currentPath) ?? ROUTE_BY_PATH.get(DEFAULT_ROUTE_PATH)!;
  const ActiveComponent = activeRoute.component;

  const filteredCmdkRoutes = useMemo(() => {
    const q = cmdkQuery.trim().toLowerCase();
    if (!q) return APP_ROUTES;
    return APP_ROUTES.filter((r) => {
      const hay = `${r.label} ${r.groupLabel} ${r.path} ${(r.keywords ?? []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cmdkQuery]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F4F6FA]">
      {/* Slim Dark Prototype Top Bar */}
      {!barHidden && (
        <div className="flex h-8.5 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#0E1726] px-4 text-[13px] text-slate-200">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-semibold whitespace-nowrap text-white">
              TK匠 UI v2 全站原型
            </span>
            <span className="hidden rounded bg-white/10 px-2 py-0.5 font-mono text-[13px] text-slate-300 md:inline">
              {activeRoute.path}
            </span>

            <div className="hidden items-center gap-1 lg:inline-flex">
              {[
                { path: "/commerce/customer-service/conversations", label: "客服对话" },
                { path: "/commerce/affiliate/attention", label: "待处理建联" },
                { path: "/commerce/shop-analytics", label: "店铺分析" },
              ].map((shortcut) => {
                const isCurr = currentPath === shortcut.path;
                return (
                  <button
                    key={shortcut.path}
                    type="button"
                    onClick={() => handleNavigate(shortcut.path)}
                    className={`h-6 cursor-pointer rounded px-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                      isCurr
                        ? "bg-[#0754AD] text-white"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {shortcut.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdkOpen(true)}
              className="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded border border-white/15 bg-white/5 px-2 text-[13px] text-slate-200 transition-colors hover:bg-white/15"
            >
              <Command className="h-3 w-3" />
              <span className="hidden sm:inline">快速跳转</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate("/design-system")}
              className={`inline-flex h-6 cursor-pointer items-center gap-1.5 rounded px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                currentPath === "/design-system"
                  ? "bg-[#086B74] text-white"
                  : "border border-white/15 bg-white/5 text-slate-100 hover:bg-white/15"
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>设计系统规范</span>
            </button>

            <button
              type="button"
              onClick={() => setBarHidden(true)}
              className="h-6 shrink-0 cursor-pointer rounded border border-white/15 bg-white/5 px-2.5 text-[13px] text-slate-200 transition-colors hover:bg-white/15"
            >
              隐藏顶条
            </button>
          </div>
        </div>
      )}

      {/* Main Application Shell */}
      <AppShell
        currentPath={currentPath}
        onNavigate={handleNavigate}
        navItems={navItems}
        footerItems={footerItems}
        workspaceTabs={workspaceTabs}
        activeTabId={`tab:${currentPath}`}
        onActivateTab={handleActivateTab}
        onCloseTab={handleCloseTab}
      >
        <ActiveComponent onNotify={handleNotify} onNavigate={handleNavigate} />
      </AppShell>

      {/* Restore Top Bar Pill */}
      {barHidden && (
        <button
          type="button"
          onClick={() => setBarHidden(false)}
          className="fixed right-4 bottom-4 z-50 cursor-pointer rounded-lg border border-white/15 bg-[#0E1726] px-3 py-1.5 text-[13px] font-medium text-white shadow-lg transition-colors hover:bg-slate-800"
        >
          显示原型顶条
        </button>
      )}

      {/* Quick Route Palette (Cmd/Ctrl + K) */}
      <Dialog.Root open={cmdkOpen} onOpenChange={setCmdkOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-[12vh] left-1/2 z-50 w-[560px] max-w-[calc(100vw-32px)] -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl focus:outline-none">
            <Dialog.Title className="sr-only">快速跳转全站页面</Dialog.Title>
            <Dialog.Description className="sr-only">
              输入页面名称或路径，快速切换 TK匠 UI v2 任意路由
            </Dialog.Description>
            <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                value={cmdkQuery}
                onChange={(e) => setCmdkQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredCmdkRoutes.length > 0) {
                    e.preventDefault();
                    handleNavigate(filteredCmdkRoutes[0].path);
                    setCmdkOpen(false);
                  }
                }}
                placeholder="输入页面名称或路由路径，回车直达（共 29 个页面）"
                className="w-full bg-transparent text-[14px] text-[#1F2329] placeholder:text-slate-400 focus:outline-none"
              />
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="关闭快速跳转"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <div className="max-h-[380px] overflow-y-auto p-2">
              {filteredCmdkRoutes.length === 0 ? (
                <div className="py-10 text-center text-[13px] text-slate-500">
                  没有匹配的页面路由
                </div>
              ) : (
                filteredCmdkRoutes.map((route) => {
                  const Icon = route.icon;
                  const isCurr = route.path === currentPath;
                  return (
                    <button
                      key={route.path}
                      type="button"
                      onClick={() => {
                        handleNavigate(route.path);
                        setCmdkOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
                        isCurr
                          ? "bg-[#EBF2FC] font-semibold text-[#0754AD]"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{route.label}</span>
                        <span className="text-[13px] text-slate-400">{route.groupLabel}</span>
                      </span>
                      <span className="font-mono text-[13px] text-slate-400">{route.path}</span>
                    </button>
                  );
                })
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Global Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl bg-[#0E1726] px-4 py-2.5 text-[14px] text-white shadow-2xl"
          >
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
