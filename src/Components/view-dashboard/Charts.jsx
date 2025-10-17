

import React, { useMemo } from "react";
import ReactEcharts from "echarts-for-react";
import { useTheme } from "@mui/material/styles";

// --- STYLING CONSTANTS ---
const FONT_FAMILY = "Inter, sans-serif";
const FONT_SIZE = 12;
const AXIS_NAME_FONT_SIZE = 12; // Increased for better visibility
const XAXIS_NAME_GAP = { normal: 70, rotated: 90 }; // new spacing

const PALETTE_LIGHT = [
    "#5470c6", // Blue
    "#91cc75", // Green
    "#fac858", // Yellow
    "#ee6666", // Red
    "#73c0de", // Light Blue
    "#3ba272", // Teal
    "#fc8452", // Orange
    "#9a60b4", // Purple
    "#ea7ccc", // Pink
    "#5fb878", // Emerald
    "#ffb980", // Peach
    "#d87a80", // Rose
    "#8378ea", // Indigo
    "#7eb26d", // Olive Green
    "#6ed0e0", // Cyan
    "#ef843c", // Burnt Orange
    "#e24d42", // Crimson
    "#1f78c1", // Deep Blue
    "#ba43a9", // Magenta
    "#705da0", // Deep Purple
    "#508642", // Forest Green
    "#cca300", // Gold
    "#447ebc", // Steel Blue
    "#c15c17", // Rust
    "#890f02", // Dark Red
];

const PALETTE_DARK = [
    "#80abff", // Bright Blue
    "#95d475", // Lime Green
    "#fedc5e", // Bright Yellow
    "#f07c7c", // Coral Red
    "#79c2e2", // Sky Blue
    "#55c28a", // Mint Green
    "#ff9e6d", // Tangerine
    "#b084d4", // Lavender
    "#f18ad1", // Hot Pink
    "#6fd99a", // Spring Green
    "#ffc570", // Golden Orange
    "#e89090", // Salmon
    "#a094f0", // Periwinkle
    "#90d98f", // Light Green
    "#8ae8f5", // Aqua
    "#ffad5c", // Mango
    "#ff6b6b", // Light Red
    "#5da7db", // Cornflower Blue
    "#d865c8", // Orchid
    "#9d8aba", // Amethyst
    "#6ab156", // Grass Green
    "#e8b730", // Amber
    "#6da8db", // Baby Blue
    "#de7942", // Copper
    "#b02a1f", // Burgundy
];

const SLIDER_THRESHOLD = 10; // show slider only when categories > 10

/**
 * Builds the final ECharts option with proper styling, axis titles, and dynamic spacing.
 */
const buildChartOption = (chartType, mapping, theme, columns, formatValueFunc) => {
    const isDarkMode = theme.palette.mode === "dark";
    const axisColor = isDarkMode ? "#ccc" : "#666";
    const basePalette = isDarkMode ? PALETTE_DARK : PALETTE_LIGHT;

    // --- INTELLIGENT CHART TYPE CORRECTION (THE FIX) ---
    // If the backend sends a single-axis structure for a multi-axis chart,
    // we correct the chartType to render it as a grouped bar chart for accuracy.
    // if (
    //     (chartType === "multi axis bar chart" || chartType === "mixed chart") &&
    //     !Array.isArray(mapping.yAxis)
    // ) {
    //     // eslint-disable-next-line no-console
    //     console.log(
    //         `Frontend LOG: Backend provided single-axis data for a multi-axis chart. Rendering as 'grouped bar chart' for accuracy.`
    //     );
    //     chartType = "grouped bar chart";
    // }

    // If backend sends multi-axis chart with a single yAxis object, infer multiple axes from series.
    if (
        (chartType === "multi axis bar chart" || chartType === "mixed chart") &&
        !Array.isArray(mapping.yAxis)
    ) {
        const inferredYAxes = (mapping.series || []).map((s, i) => ({

            type: "value",
            name: s.name,
            position: i % 2 === 0 ? "left" : "right",
        }));
        const seriesWithIndexes = (mapping.series || []).map((s, i) => ({ ...s, yAxisIndex: i }));
        mapping = { ...mapping, yAxis: inferredYAxes, series: seriesWithIndexes };
    }

    const baseOption = {
        color: basePalette,
        textStyle: { fontFamily: FONT_FAMILY, color: axisColor },
        tooltip: { trigger: "axis", textStyle: { fontSize: FONT_SIZE }, axisPointer: { type: "cross" } },
        legend: {
            ...mapping.legend,
            top: "4%",
            textStyle: { color: axisColor, fontSize: FONT_SIZE },
            icon: "circle",

        },
    };

    const categories = mapping.xAxis?.data || [];
    // const needsZoom = categories.length > 10;
    const needsZoom = categories.length > SLIDER_THRESHOLD;
    const needsRotation = categories.some((cat) => String(cat).length > 10) || categories.length > 8;

    const measureNames =
        mapping.series?.map((s) => s.name) ||
        (mapping.yAxis
            ? Array.isArray(mapping.yAxis)
                ? mapping.yAxis.map((y) => y.name)
                : [mapping.yAxis.name]
            : []);
    const dimensionColumn = columns.find((c) => !measureNames.includes(c.name));
    const xAxisName = dimensionColumn ? dimensionColumn.name.replace(/_/g, " ") : "";

    // let grid = { top: "20%", right: "5%", bottom: "10%", left: "5%", containLabel: true };
    // if (needsRotation) grid.bottom = "20%";
    // if (needsZoom) {
    //     grid.bottom = needsRotation ? "22%" : "18%";
    // }

    // Use px for predictable spacing and add slider space only when shown
    let grid = { top: 80, right: "5%", bottom: 50, left: "5%", containLabel: true };
    if (needsRotation) grid.bottom = 80;        // extra room for rotated labels
    if (needsZoom) grid.bottom += 30;           // add space for the visible slider



    const dataZoom = needsZoom
        ? [{
            type: "slider",
            show: true,
            startValue: 0,
            endValue: 9,
            bottom: 10,     // this is relative to the chart bottom; grid already enlarged when needed
            height: 20,
            showDetail: false,
        }]
        : [];

    // if (chartType === "mixed chart" && Array.isArray(mapping.yAxis)) {
    if ((chartType === "mixed chart" || chartType === "multi axis bar chart") && Array.isArray(mapping.yAxis)) {
        const rightAxesCount = mapping.yAxis.filter((y) => y.position === "right").length;
        // grid.right = `${5 + rightAxesCount * 8}%`;
        // keep % here; it plays well with varying widths
        grid.right = `${5 + rightAxesCount * 8}%`;
    }

    const getColumnMeta = (name) => columns.find((c) => c.name === name) || {};

    switch (chartType) {
        case "vertical bar chart":
        case "line chart":
        case "grouped bar chart": {
            // const measureMeta = getColumnMeta(mapping.yAxis.name);
            // Prefer the series' column meta; fallback to yAxis semantic hint ("money"/"percent"/etc.)
            const firstSeriesName = mapping.series?.[0]?.name;
            const seriesMeta = firstSeriesName ? getColumnMeta(firstSeriesName) : null;
            const yAxisHint = mapping.yAxis?.semanticType || mapping.yAxis?.name; // e.g. "money"
            const measureMeta = seriesMeta || getColumnMeta(yAxisHint) || {};
            const fmt = (measureMeta && measureMeta.semanticType) || yAxisHint || undefined;
            return {
                ...baseOption,
                grid,
                dataZoom,
                tooltip: {
                    ...baseOption.tooltip,
                    formatter: (params) => {
                        const allParams = Array.isArray(params) ? params : [params];
                        let tooltipText = `${allParams[0].name}<br/>`;
                        allParams.forEach((p) => {
                            const meta = getColumnMeta(p.seriesName) || measureMeta;
                            tooltipText += `${p.marker} ${p.seriesName}: ${formatValueFunc(
                                p.value,
                                meta.semanticType,
                                false,
                                2,
                                meta
                            )}<br/>`;
                        });
                        return tooltipText;
                    },
                },
                xAxis: [
                    {
                        ...mapping.xAxis,
                        name: xAxisName,
                        nameLocation: "middle",
                        // nameGap: needsRotation ? 65 : 45,
                        nameGap: needsRotation ? XAXIS_NAME_GAP.rotated : XAXIS_NAME_GAP.normal,
                        nameTextStyle: { fontWeight: "bold", fontSize: AXIS_NAME_FONT_SIZE },
                        axisLabel: { color: axisColor, rotate: needsRotation ? 30 : 0, interval: 0 },
                    },
                ],
                yAxis: [
                    {
                        ...mapping.yAxis,
                        type: "value",
                        nameLocation: "end",
                        nameTextStyle: {
                            align: "left",
                            fontWeight: "bold",
                            fontSize: AXIS_NAME_FONT_SIZE,
                            padding: [0, 0, 15, 0],
                        },
                        axisLine: { show: true },
                        axisLabel: {
                            color: axisColor,
                            // formatter: (v) => formatValueFunc(v, measureMeta.semanticType, true, 2, measureMeta),
                            formatter: (v) => formatValueFunc(v, fmt, true, 2, measureMeta)
                        },
                    },
                ],
                series: mapping.series,
            };
        }

        case "pie chart": {
            const pieMeasureMeta = getColumnMeta(mapping.series[0].name);
            return {
                ...baseOption,
                tooltip: {
                    trigger: "item",
                    formatter: (p) =>
                        `${p.marker} ${p.name}: ${formatValueFunc(
                            p.value,
                            pieMeasureMeta.semanticType,
                            false,
                            2,
                            pieMeasureMeta
                        )} (${p.percent}%)`,
                },
                legend: {
                    ...baseOption.legend,
                    orient: "vertical",
                    left: 10,
                    top: "center",
                    type: mapping.legend.data.length > 15 ? "scroll" : "plain",
                },
                series: mapping.series.map((s) => ({
                    ...s,
                    radius: "65%",
                    center: ["60%", "50%"],
                    label: {
                        show: true,
                        position: "outside",
                        formatter: (params) =>
                            `${params.name}\n${formatValueFunc(
                                params.value,
                                pieMeasureMeta.semanticType,
                                false,
                                2,
                                pieMeasureMeta
                            )}`,
                        lineHeight: 16,
                    },
                    labelLine: {
                        show: true,
                        length: 15,
                        length2: 30,
                    },
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowOffsetX: 0,
                            shadowColor: "rgba(0, 0, 0, 0.5)",
                        },
                    },
                })),
            };
        }

        case "multi axis bar chart": // This case will now only be hit if yAxis is an array.
        case "mixed chart": {
            return {
                ...baseOption,
                grid,
                dataZoom,
                xAxis: [
                    {
                        ...mapping.xAxis,
                        name: xAxisName,
                        nameLocation: "middle",
                        // nameGap: needsRotation ? 65 : 45,
                        nameGap: needsRotation ? XAXIS_NAME_GAP.rotated : XAXIS_NAME_GAP.normal,
                        nameTextStyle: { fontWeight: "bold", fontSize: AXIS_NAME_FONT_SIZE },
                        axisLabel: { color: axisColor, rotate: needsRotation ? 30 : 0, interval: 0 },
                    },
                ],
                yAxis: mapping.yAxis.map((axis, i) => {
                    // const axisMeta = getColumnMeta(axis.name);
                    const seriesMeta = getColumnMeta(axis.name) || {};
                    const axisFmt = seriesMeta.semanticType || axis.semanticType || axis.name; // "money"/"percent"/etc.
                    return {
                        ...axis,
                        type: "value",
                        nameLocation: "end",
                        nameTextStyle: {
                            align: axis.position === "right" ? "right" : "left",
                            fontWeight: "bold",
                            fontSize: AXIS_NAME_FONT_SIZE,
                            color: basePalette[i % basePalette.length],
                            padding: [0, 0, 15, 0],
                        },
                        axisLine: { show: true, lineStyle: { color: basePalette[i % basePalette.length] } },
                        axisLabel: {
                            color: axisColor,
                            // formatter: (v) => formatValueFunc(v, axisMeta.semanticType, true, 2, axisMeta),
                            formatter: (v) => formatValueFunc(v, axisFmt, true, 2, seriesMeta),
                        },
                        splitLine: { show: i === 0 },
                    };
                }),
                series: mapping.series,
            };
        }

        default:
            return { title: { text: `Chart type "${chartType}" not configured.`, left: "center" } };
    }
};


const isDateLike = (v) => {
    if (v instanceof Date) return true;
    if (typeof v !== 'string') return false;
    // basic ISO / yyyy-mm-dd / dd-mm-yyyy detection
    return /^\d{4}-\d{1,2}-\d{1,2}/.test(v) || /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(v);
};

const safeNumber = (v) => (v == null || v === '' || isNaN(Number(v)) ? null : Number(v));

const buildSortedMapping = (chartType, mapping, sortState) => {
    if (!mapping) return mapping;
    const m = JSON.parse(JSON.stringify(mapping)); // deep clone to avoid mutation

    // Pie: sort slices directly
    if (chartType === 'pie chart' && Array.isArray(m.series) && m.series[0]?.data) {
        const arr = m.series[0].data.map((v, i) => ({ i, v }));
        if (sortState.mode === 'none') return m;
        if (sortState.mode === 'category') {
            arr.sort((a, b) => {
                const an = a.v?.name ?? a.v?.[0] ?? a.v; const bn = b.v?.name ?? b.v?.[0] ?? b.v;
                const anNum = safeNumber(an), bnNum = safeNumber(bn);
                if (anNum != null && bnNum != null) return sortState.direction === 'asc' ? anNum - bnNum : bnNum - anNum;
                return sortState.direction === 'asc' ? String(an).localeCompare(String(bn)) : String(bn).localeCompare(String(an));
            });
        } else if (sortState.mode === 'series') {
            arr.sort((a, b) => {
                const av = safeNumber(a.v?.value ?? a.v?.[1] ?? a.v);
                const bv = safeNumber(b.v?.value ?? b.v?.[1] ?? b.v);
                if (av == null && bv == null) return 0; if (av == null) return 1; if (bv == null) return -1;
                return sortState.direction === 'asc' ? av - bv : bv - av;
            });
        }
        m.series[0].data = arr.map(x => m.series[0].data[x.i]);
        if (m.legend?.data) {
            const names = m.series[0].data.map(d => d?.name ?? d?.[0] ?? d);
            m.legend.data = names;
        }
        return m;
    }

    // Category charts
    const cats = m.xAxis?.data || [];
    if (!Array.isArray(cats) || cats.length === 0) return m;

    // Disable sorting for time series
    const xType = m.xAxis?.type;
    const looksTime = xType === 'time' || cats.some(isDateLike);
    if (looksTime) return m;

    if (sortState.mode === 'none') return m;

    // Build index list to sort
    const idx = cats.map((_, i) => i);

    // Category-based sort
    if (sortState.mode === 'category') {
        const numeric = cats.every(c => safeNumber(c) != null);
        idx.sort((a, b) => {
            if (numeric) {
                const da = Number(cats[a]), db = Number(cats[b]);
                return sortState.direction === 'asc' ? da - db : db - da;
            }
            const sa = String(cats[a]), sb = String(cats[b]);
            return sortState.direction === 'asc' ? sa.localeCompare(sb) : sb.localeCompare(sa);
        });
    }

    // Series-based sort
    if (sortState.mode === 'series' && sortState.seriesName) {
        const target = (m.series || []).find(s => s.name === sortState.seriesName);
        if (target && Array.isArray(target.data)) {
            idx.sort((a, b) => {
                const av = safeNumber(target.data[a]);
                const bv = safeNumber(target.data[b]);
                if (av == null && bv == null) return 0; if (av == null) return 1; if (bv == null) return -1;
                return sortState.direction === 'asc' ? av - bv : bv - av;
            });
        }
    }

    // Apply permutation to xAxis and each series
    m.xAxis.data = idx.map(i => m.xAxis.data[i]);
    if (Array.isArray(m.series)) {
        m.series = m.series.map(s => ({ ...s, data: idx.map(i => s.data[i]) }));
    }
    if (m.legend?.data) {
        // legend stays series names; do nothing
    }
    return m;
};


const ChartRenderer = ({ chartType, mapping, columns, formatValueFunc, sortState }) => {
    const theme = useTheme();

    const chartOption = useMemo(() => {
        if (!chartType || !mapping || !columns) return {};
        //     return buildChartOption(chartType, mapping, theme, columns, formatValueFunc);
        // }, [chartType, mapping, theme, columns, formatValueFunc]);
        const sortedMapping = buildSortedMapping(chartType, mapping, sortState || { mode: 'none' });
        return buildChartOption(chartType, sortedMapping, theme, columns, formatValueFunc);
    }, [chartType, mapping, sortState, theme, columns, formatValueFunc]);

    if (!chartType || !mapping) return null;

    const chartKey = `${chartType}-${JSON.stringify(mapping)}`;

    return (
        <ReactEcharts
            key={chartKey}
            option={chartOption}
            notMerge={true}
            lazyUpdate={true}
            style={{ height: "700px", width: "100%" }}
        />
    );
};

export default ChartRenderer;
