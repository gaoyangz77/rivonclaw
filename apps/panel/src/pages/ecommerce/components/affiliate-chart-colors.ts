import {
  TK_CHART_COLOR,
  TK_CHART_STATUS,
  tkChartSeriesColor,
} from "../../../components/design-system/index.js";

/**
 * What each mark on the Affiliate analytics charts stands for, as a Design System chart token
 * (README 6.30). One series keeps one colour on every chart of the page; two series drawn side by
 * side take different slots; a state uses a status token and is named by its label.
 */
export const AFFILIATE_CHART_COLOR = {
  /** Invitations sent, and the creator units they led to: the volume bars. */
  invitations: tkChartSeriesColor(0),
  affiliateUnits: tkChartSeriesColor(0),
  /** The response rate line. */
  responseRate: tkChartSeriesColor(1),
  /** Samples shipped, and the sample dataset on the Explore tab. */
  samples: tkChartSeriesColor(3),
  /** The platform dataset on the Explore tab. */
  platform: tkChartSeriesColor(2),
  /** Units per sample, the trailing ratio line. */
  shipmentRatio: tkChartSeriesColor(6),
  /** Orders and units that came from AI-handled applications. */
  aiOrders: tkChartSeriesColor(0),
  aiUnits: tkChartSeriesColor(1),
  /** Orders and units from everything else: the comparison, drawn dashed on lines. */
  notAi: TK_CHART_COLOR.reference,
  /** Shops with data that day; the day the data starts. */
  coverage: TK_CHART_COLOR.reference,
  /** Cohorts that are still accruing: never a bad result, so neutral. */
  immature: TK_CHART_COLOR.reference,
  /** The share of the stacked Explore chart that did not fit a series colour. */
  other: TK_CHART_COLOR.reference,
  /** Approval outcomes. Each is a state, so each is a status token (or neutral). */
  approved: TK_CHART_STATUS.success,
  rejected: TK_CHART_STATUS.danger,
  overdue: TK_CHART_STATUS.warning,
  ignored: TK_CHART_STATUS.info,
  inFlight: TK_CHART_COLOR.reference,
} as const;
