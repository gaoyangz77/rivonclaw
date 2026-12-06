import {
  TK_CHART_COLOR,
  TK_CHART_SERIES,
  tkChartSeriesColor,
} from "../../components/design-system/index.js";

/**
 * The colour of the experiment series at `index`. An experiment can have up to 20 variants (the
 * backend's `MAX_EXPERIMENT_VARIANTS`), a chart has eight series colours: every series past the
 * eighth shares the neutral colour instead of recycling one, and stays named by its legend entry
 * and its tooltip.
 */
export function experimentSeriesColor(index: number): string {
  return index >= TK_CHART_SERIES.length ? TK_CHART_COLOR.reference : tkChartSeriesColor(index);
}
