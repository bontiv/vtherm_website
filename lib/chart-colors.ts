/**
 * Colors that cannot be CSS tokens: ApexCharts and the inline styles of the plugin cards need hex strings.
 * Every color here reaches 3:1 (non-text) on the chart surfaces; tests/design/chart-colors.test.ts checks it.
 * Light surfaces: white and chrome-50 (#F3F7FC). Dark surfaces: #0D1117 (page) and #131A26 (surface).
 * Series stay distinguishable by name, legend and line style, not by hue alone.
 */

/**
 * Plugin types, certification levels and families (plugindb.ts). One value serves both modes:
 * 3:1 on white, chrome-50, #0D1117 and #131A26 (the narrow band of mid-lightness colors).
 */
export const CATEGORY_COLORS = {
    blueprint: '#306BE5',
    integration: '#D9602F',
    interface: '#0B8CC9',
    addon: '#8A66E0',
    official: '#059669',
    recommended: '#306BE5',
    community: '#64748B',
} as const;

/**
 * Text colors of the badges tinted with the category color (12% tint over the surface): 4.5:1 on that tint, per mode.
 * CATEGORY_COLORS stays the hue for fills, borders and icons (3:1); text needs the darker (light) or lighter (dark) shade.
 */
export const CATEGORY_TEXT = {
    blueprint: { light: '#2B5FCC', dark: '#5B8AEA' },
    integration: { light: '#A74A24', dark: '#DC6D40' },
    interface: { light: '#096D9D', dark: '#2398CE' },
    addon: { light: '#7154B8', dark: '#9A7BE4' },
    official: { light: '#047552', dark: '#1EA078' },
    recommended: { light: '#2B5FCC', dark: '#5B8AEA' },
    community: { light: '#59677C', dark: '#818EA1' },
} as const;

/** Series colors of the log graph, 11 each (index-aligned). The light set fills the gaps of the old set (5 colors failed 3:1). */
export const CHART_COLORS_LIGHT = ['#B77B00', '#008FFB', '#00875A', '#8D5B4C', '#775DD0', '#3f51b5', '#0E86B8', '#546E7A', '#d4526e', '#857668', '#1F8F88'] as const;
export const CHART_COLORS_DARK = ['#FFC107', '#4DBAFA', '#26E7A6', '#C49384', '#9B86E0', '#7986CB', '#5EC5ED', '#90A4AE', '#EC6B87', '#C9BCB1', '#76D7D0'] as const;

/** The three series of the power and valve graph (percent). */
export const PERCENT_COLORS_LIGHT = ['#B77B00', '#008FFB', '#775DD0'] as const;
export const PERCENT_COLORS_DARK = ['#F59E0B', '#4DBAFA', '#9B86E0'] as const;

/** Bound lines, line marker and the text on the marker label (text on the marker: 4.5:1). */
export const CHART_AXIS_LIGHT = { bound: '#64748b', marker: '#2563eb', onMarker: '#ffffff' } as const;
export const CHART_AXIS_DARK = { bound: '#94a3b8', marker: '#60a5fa', onMarker: '#0f172a' } as const;

/** Data label pill of the /stats/ bar chart: dark fill, white text (14.6:1) in both modes. */
export const CHART_LABEL = { fill: '#1F2937', text: '#FFFFFF' } as const;
