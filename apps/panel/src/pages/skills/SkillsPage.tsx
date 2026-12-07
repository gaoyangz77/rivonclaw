import { useState, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { SKILLS_QUERY } from "../../api/skills-queries.js";
import {
  fetchInstalledSkills,
  fetchBundledSlugs,
  installSkill,
  deleteSkill,
  openSkillsFolder,
  trackEvent,
} from "../../api/index.js";
import type { InstalledSkill } from "../../api/index.js";
import {
  TkAlert,
  TkButton,
  TkConfirmDialog as ConfirmDialog,
  TkEmptyState,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkPagination,
  TkSegmented,
  TkTabs,
} from "../../components/design-system/index.js";
import { SkillCard } from "../../components/SkillCard.js";
import { DEFAULTS } from "@rivonclaw/core";
import { useToast } from "../../components/Toast.js";

const PAGE_SIZE = DEFAULTS.pagination.skills;

export function SkillsPage() {
  const { t, i18n } = useTranslation();
  const isCN = i18n.language === "zh";

  // Tab state
  const [activeTab, setActiveTab] = useState<"market" | "installed">("market");

  // Market state
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [installingSlug, setInstallingSlug] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<{ key: string; detail?: string } | null>(null);
  const { showToast } = useToast();

  // Installed state
  const [installedSkills, setInstalledSkills] = useState<InstalledSkill[]>([]);
  const [installedLoading, setInstalledLoading] = useState(false);
  const [installedError, setInstalledError] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Bundled (system default) skills
  const [bundledSlugs, setBundledSlugs] = useState<Set<string>>(new Set());

  // Derived set for quick lookup
  const installedSlugs = useMemo(
    () => new Set(installedSkills.map((s) => s.slug)),
    [installedSkills],
  );

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Apollo query for market skills
  const {
    data: marketData,
    loading,
    error: gqlError,
  } = useQuery<{ skills: GQL.SkillConnection }>(SKILLS_QUERY, {
    variables: {
      query: debouncedQuery || undefined,
      category: selectedCategory || undefined,
      page,
      pageSize: PAGE_SIZE,
      chinaAvailable: isCN ? true : undefined,
    },
  });

  const marketSkills = marketData?.skills.skills ?? [];
  const total = marketData?.skills.total ?? 0;

  // Surface GraphQL errors
  useEffect(() => {
    if (gqlError) {
      setLoadError({ key: "skills.installError", detail: gqlError.message });
    }
  }, [gqlError]);

  // Fetch installed skills when switching to installed tab
  const loadInstalled = useCallback(async () => {
    setInstalledLoading(true);
    setInstalledError(null);
    try {
      const skills = await fetchInstalledSkills();
      setInstalledSkills(skills);
    } catch (err) {
      setInstalledError(err instanceof Error ? err.message : String(err));
    } finally {
      setInstalledLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "installed") {
      loadInstalled();
    }
  }, [activeTab, loadInstalled]);

  // Also load installed on mount so installedSlugs is populated for market tab
  useEffect(() => {
    loadInstalled();
    fetchBundledSlugs()
      .then(setBundledSlugs)
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle install
  async function handleInstall(skill: GQL.Skill) {
    setInstallingSlug(skill.slug);
    try {
      const displayName = isCN ? skill.name_zh || skill.name_en : skill.name_en;
      const displayDesc = isCN ? skill.desc_zh || skill.desc_en : skill.desc_en;
      const result = await installSkill(skill.slug, i18n.language, {
        name: displayName,
        description: displayDesc,
        author: skill.author,
        version: skill.version,
      });
      if (!result.ok) {
        showToast(t("skills.installError", { error: result.error ?? "" }), "error");
        return;
      }
      trackEvent("skills.install", { slug: skill.slug });
      await loadInstalled();
    } catch (err) {
      showToast(t("skills.installError", { error: String(err) }), "error");
    } finally {
      setInstallingSlug(null);
    }
  }

  // Handle delete
  async function handleDelete(slug: string) {
    setDeletingSlug(slug);
    setConfirmDelete(null);
    try {
      const result = await deleteSkill(slug);
      if (!result.ok) {
        showToast(t("skills.deleteError", { error: result.error ?? "" }), "error");
        return;
      }
      trackEvent("skills.delete", { slug });
      await loadInstalled();
    } catch (err) {
      showToast(t("skills.deleteError", { error: String(err) }), "error");
    } finally {
      setDeletingSlug(null);
    }
  }

  // Derive categories from market skills
  const categories = useMemo(() => {
    const tagSet = new Set<string>();
    for (const skill of marketSkills) {
      for (const tag of skill.tags) {
        tagSet.add(tag);
      }
    }
    return Array.from(tagSet).sort();
  }, [marketSkills]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Find the installed skill name for confirm dialog
  const deletingSkillName = useMemo(() => {
    if (!confirmDelete) return "";
    const skill = installedSkills.find((s) => s.slug === confirmDelete);
    return skill?.name ?? confirmDelete;
  }, [confirmDelete, installedSkills]);

  return (
    <TkPageFrame className="skills-page">
      <TkPageHeader
        data-tutorial-id="skills-header"
        title={t("skills.title")}
        description={t("skills.description")}
      />

      {loadError && (
        <TkAlert tone="danger">{t(loadError.key, { error: loadError.detail ?? "" })}</TkAlert>
      )}

      <TkTabs
        label={t("skills.title")}
        value={activeTab}
        onChange={(value) => setActiveTab(value as "market" | "installed")}
        items={[
          { id: "market", label: t("skills.tabMarket") },
          { id: "installed", label: t("skills.tabInstalled") },
        ]}
        data-tutorial-id="skills-tabs"
      />

      {/* Market tab */}
      {activeTab === "market" && (
        <>
          {/* Search bar */}
          <div className="skills-search-bar" data-tutorial-id="skills-search">
            <input
              className="skills-search-input"
              type="text"
              aria-label={t("skills.search")}
              placeholder={t("skills.search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category chips */}
          {categories.length > 0 && (
            <div className="skills-category-chips" data-tutorial-id="skills-categories">
              <TkSegmented
                size="sm"
                label={t("skills.categoryLabel")}
                value={selectedCategory}
                items={[
                  { id: "", label: t("skills.allCategories") },
                  ...categories.map((cat) => ({ id: cat, label: cat })),
                ]}
                onChange={(cat) => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
              />
            </div>
          )}

          {/* Loading */}
          {loading && <p className="text-muted">{t("common.loading")}</p>}

          {/* Skills grid */}
          {!loading && marketSkills.length > 0 && (
            <div className="skills-grid" data-tutorial-id="skills-market-grid">
              {marketSkills.map((skill) => (
                <SkillCard
                  key={skill.slug}
                  slug={skill.slug}
                  nameEn={skill.name_en}
                  nameZh={skill.name_zh}
                  descEn={skill.desc_en}
                  descZh={skill.desc_zh}
                  author={skill.author}
                  version={skill.version}
                  stars={skill.stars}
                  downloads={skill.downloads}
                  labels={skill.labels}
                  isBundled={bundledSlugs.has(skill.slug)}
                  isInstalled={installedSlugs.has(skill.slug)}
                  isInstalling={installingSlug === skill.slug}
                  onInstall={() => handleInstall(skill)}
                />
              ))}
            </div>
          )}

          {/* Empty market */}
          {!loading && marketSkills.length === 0 && (
            <TkEmptyState title={t("skills.emptyMarket")} />
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div data-tutorial-id="skills-pagination">
              <TkPagination
                label={t("skills.title")}
                summary={`${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} / ${total}`}
                page={page}
                pageCount={totalPages}
                onPageChange={setPage}
                previousLabel={t("skills.prevPage")}
                nextLabel={t("skills.nextPage")}
              />
            </div>
          )}
        </>
      )}

      {/* Installed tab */}
      {activeTab === "installed" && (
        <>
          <div className="skills-installed-header" data-tutorial-id="skills-installed-header">
            <TkButton variant="secondary" size="sm" onClick={() => openSkillsFolder()}>
              {t("skills.openFolder")}
            </TkButton>
          </div>

          {installedLoading && <TkLoadingState label={t("common.loading")} />}

          {!installedLoading && installedError && (
            <TkAlert tone="danger">
              {t("common.operationFailed", { message: installedError })}
            </TkAlert>
          )}

          {!installedLoading && !installedError && installedSkills.length === 0 && (
            <TkEmptyState title={t("skills.emptyInstalled")} />
          )}

          {!installedLoading && installedSkills.length > 0 && (
            <div className="skills-grid">
              {installedSkills.map((skill) => (
                <SkillCard
                  key={skill.slug}
                  slug={skill.slug}
                  nameEn={skill.name}
                  nameZh={skill.name}
                  descEn={skill.description}
                  descZh={skill.description}
                  author={skill.author}
                  version={skill.version}
                  stars={0}
                  downloads={0}
                  isBundled={false}
                  isInstalled={true}
                  isInstalling={false}
                  onInstall={() => {}}
                  variant="installed"
                  isDeleting={deletingSlug === skill.slug}
                  onDelete={() => setConfirmDelete(skill.slug)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        isOpen={confirmDelete !== null}
        title={t("skills.confirmDelete")}
        message={t("skills.confirmDeleteDesc", { name: deletingSkillName })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
        onConfirm={() => {
          if (confirmDelete) handleDelete(confirmDelete);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </TkPageFrame>
  );
}
