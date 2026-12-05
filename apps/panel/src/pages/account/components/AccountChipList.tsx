import type { ReactNode } from "react";
import { TkBadge, TkCluster, TkItemListRow } from "../../../components/design-system/index.js";

export interface AccountChip {
  key: string;
  label: string;
  /** A chip that needs a look (a tool outside its scene); its `title` says why. */
  warning?: boolean;
  title?: string;
}

/**
 * The chip line of an account list row (sections of a role or sub-account, tools of a scene or
 * run profile): one neutral badge per entry in a wrapping cluster, under the row's meta line.
 */
export function AccountChipList({ chips }: { chips: readonly AccountChip[] }) {
  return (
    <TkCluster gap="sm">
      {chips.map((chip) =>
        chip.title ? (
          <span key={chip.key} title={chip.title}>
            <TkBadge tone={chip.warning ? "warning" : "neutral"}>{chip.label}</TkBadge>
          </span>
        ) : (
          <TkBadge key={chip.key} tone={chip.warning ? "warning" : "neutral"}>
            {chip.label}
          </TkBadge>
        ),
      )}
    </TkCluster>
  );
}

/**
 * One record of an account list (a sub-account, a role, a scene, a run profile), built the same
 * way everywhere: the name with its badges, a meta line, an optional hint, the chip line, and the
 * row's actions at the trailing edge. A `TkItemListRow` inside a `TkItemList`.
 */
export function AccountListRow({
  name,
  badges,
  meta,
  hint,
  chips,
  actions,
  ...props
}: {
  name: string;
  badges?: ReactNode;
  /** Short facts, shown on one line separated by a middle dot. */
  meta?: readonly string[];
  hint?: string | null;
  chips?: readonly AccountChip[];
  actions?: ReactNode;
  "data-tutorial-id"?: string;
}) {
  const metaLine = (meta ?? []).filter(Boolean).join(" · ");
  return (
    <TkItemListRow
      {...props}
      title={name}
      badges={badges}
      description={
        metaLine || hint ? (
          <>
            {metaLine && <div>{metaLine}</div>}
            {hint && <div>{hint}</div>}
          </>
        ) : undefined
      }
      footer={chips && chips.length > 0 ? <AccountChipList chips={chips} /> : undefined}
      action={actions ? <TkCluster gap="sm">{actions}</TkCluster> : undefined}
    />
  );
}
