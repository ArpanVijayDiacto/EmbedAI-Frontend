



// import React, { useMemo } from 'react';
// import ReactEcharts from 'echarts-for-react';
// import { useTheme } from '@mui/material/styles';

// // --- STYLING CONSTANTS ---
// const FONT_FAMILY = 'Inter, sans-serif';
// const FONT_SIZE = 12;
// const AXIS_NAME_FONT_SIZE = 14; // Increased for better visibility

// const PALETTE_LIGHT = [
//     '#5470c6', // Blue
//     '#91cc75', // Green
//     '#fac858', // Yellow
//     '#ee6666', // Red
//     '#73c0de', // Light Blue
//     '#3ba272', // Teal
//     '#fc8452', // Orange
//     '#9a60b4', // Purple
//     '#ea7ccc', // Pink
//     '#5fb878', // Emerald
//     '#ffb980', // Peach
//     '#d87a80', // Rose
//     '#8378ea', // Indigo
//     '#7eb26d', // Olive Green
//     '#6ed0e0', // Cyan
//     '#ef843c', // Burnt Orange
//     '#e24d42', // Crimson
//     '#1f78c1', // Deep Blue
//     '#ba43a9', // Magenta
//     '#705da0', // Deep Purple
//     '#508642', // Forest Green
//     '#cca300', // Gold
//     '#447ebc', // Steel Blue
//     '#c15c17', // Rust
//     '#890f02'  // Dark Red
// ];

// const PALETTE_DARK = [
//     '#80abff', // Bright Blue
//     '#95d475', // Lime Green
//     '#fedc5e', // Bright Yellow
//     '#f07c7c', // Coral Red
//     '#79c2e2', // Sky Blue
//     '#55c28a', // Mint Green
//     '#ff9e6d', // Tangerine
//     '#b084d4', // Lavender
//     '#f18ad1', // Hot Pink
//     '#6fd99a', // Spring Green
//     '#ffc570', // Golden Orange
//     '#e89090', // Salmon
//     '#a094f0', // Periwinkle
//     '#90d98f', // Light Green
//     '#8ae8f5', // Aqua
//     '#ffad5c', // Mango
//     '#ff6b6b', // Light Red
//     '#5da7db', // Cornflower Blue
//     '#d865c8', // Orchid
//     '#9d8aba', // Amethyst
//     '#6ab156', // Grass Green
//     '#e8b730', // Amber
//     '#6da8db', // Baby Blue
//     '#de7942', // Copper
//     '#b02a1f'  // Burgundy
// ];

// /**
//  * Builds the final ECharts option with proper styling, axis titles, and dynamic spacing.
//  */
// const buildChartOption = (chartType, mapping, theme, columns, formatValueFunc) => {
//     const isDarkMode = theme.palette.mode === 'dark';
//     const axisColor = isDarkMode ? '#ccc' : '#666';
//     const basePalette = isDarkMode ? PALETTE_DARK : PALETTE_LIGHT;

//     // --- INTELLIGENT CHART TYPE CORRECTION (THE FIX) ---
//     // If the backend sends a single-axis structure for a multi-axis chart,
//     // we correct the chartType to render it as a grouped bar chart for accuracy.
//     if ((chartType === 'multi axis bar chart' || chartType === 'mixed chart') && !Array.isArray(mapping.yAxis)) {
//         console.log(`Frontend LOG: Backend provided single-axis data for a multi-axis chart. Rendering as 'vertical grouped bar chart' for accuracy.`);
//         chartType = 'vertical grouped bar chart';
//     }

//     const baseOption = {
//         color: basePalette,
//         textStyle: { fontFamily: FONT_FAMILY, color: axisColor },
//         tooltip: { trigger: 'axis', textStyle: { fontSize: FONT_SIZE }, axisPointer: { type: 'cross' } },
//         legend: { ...mapping.legend, top: '8%', textStyle: { color: axisColor, fontSize: FONT_SIZE }, icon: 'circle' }
//     };

//     const categories = mapping.xAxis?.data || [];
//     const needsZoom = categories.length > 10;
//     const needsRotation = categories.some(cat => String(cat).length > 10) || categories.length > 8;

//     const measureNames = mapping.series?.map(s => s.name) || (mapping.yAxis ? (Array.isArray(mapping.yAxis) ? mapping.yAxis.map(y => y.name) : [mapping.yAxis.name]) : []);
//     const dimensionColumn = columns.find(c => !measureNames.includes(c.name));
//     const xAxisName = dimensionColumn ? dimensionColumn.name.replace(/_/g, ' ') : '';

//     let grid = { top: '20%', right: '5%', bottom: '10%', left: '5%', containLabel: true };
//     if (needsRotation) grid.bottom = '20%';
//     if (needsZoom) {
//         grid.bottom = (needsRotation ? '22%' : '18%');
//     }

//     let dataZoom = needsZoom ? [{
//         type: 'slider', show: true, startValue: 0, endValue: 9, bottom: 10, height: 20, showDetail: false
//     }] : [];

//     if (chartType === 'mixed chart' && Array.isArray(mapping.yAxis)) {
//         const rightAxesCount = mapping.yAxis.filter(y => y.position === 'right').length;
//         grid.right = `${5 + (rightAxesCount * 8)}%`;
//     }

//     const getColumnMeta = (name) => columns.find(c => c.name === name) || {};

//     switch (chartType) {
//         case 'vertical bar chart':
//         case 'line chart':
//         case 'vertical grouped bar chart': {
//             const measureMeta = getColumnMeta(mapping.yAxis.name);
//             return {
//                 ...baseOption,
//                 grid,
//                 dataZoom,
//                 tooltip: {
//                     ...baseOption.tooltip, formatter: (params) => {
//                         const allParams = Array.isArray(params) ? params : [params];
//                         let tooltipText = `${allParams[0].name}<br/>`;
//                         allParams.forEach(p => {
//                             const meta = getColumnMeta(p.seriesName) || measureMeta;
//                             tooltipText += `${p.marker} ${p.seriesName}: ${formatValueFunc(p.value, meta.semanticType, false, 2, meta)}<br/>`;
//                         });
//                         return tooltipText;
//                     }
//                 },
//                 xAxis: [{
//                     ...mapping.xAxis,
//                     name: xAxisName,
//                     nameLocation: 'middle',
//                     nameGap: needsRotation ? 65 : 45,
//                     nameTextStyle: { fontWeight: 'bold', fontSize: AXIS_NAME_FONT_SIZE },
//                     axisLabel: { color: axisColor, rotate: needsRotation ? 30 : 0, interval: 0 }
//                 }],
//                 yAxis: [{
//                     ...mapping.yAxis,
//                     type: 'value',
//                     nameLocation: 'end',
//                     nameTextStyle: { align: 'left', fontWeight: 'bold', fontSize: AXIS_NAME_FONT_SIZE, padding: [0, 0, 15, 0] },
//                     axisLine: { show: true },
//                     axisLabel: { color: axisColor, formatter: (v) => formatValueFunc(v, measureMeta.semanticType, true, 2, measureMeta) }
//                 }],
//                 series: mapping.series,
//             };
//         }

//         case 'pie chart': {
//             const pieMeasureMeta = getColumnMeta(mapping.series[0].name);
//             return {
//                 ...baseOption,
//                 tooltip: {
//                     trigger: 'item',
//                     formatter: (p) => `${p.marker} ${p.name}: ${formatValueFunc(p.value, pieMeasureMeta.semanticType, false, 2, pieMeasureMeta)} (${p.percent}%)`
//                 },
//                 legend: {
//                     ...baseOption.legend,
//                     orient: 'vertical',
//                     left: 10,
//                     top: 'center',
//                     type: mapping.legend.data.length > 15 ? 'scroll' : 'plain'
//                 },
//                 series: mapping.series.map(s => ({
//                     ...s,
//                     radius: '65%',
//                     center: ['60%', '50%'],
//                     label: {
//                         show: true,
//                         position: 'outside',
//                         formatter: (params) => {
//                             return `${params.name}\n${formatValueFunc(params.value, pieMeasureMeta.semanticType, false, 2, pieMeasureMeta)}`;
//                         },
//                         lineHeight: 16
//                     },
//                     labelLine: {
//                         show: true,
//                         length: 15,
//                         length2: 30
//                     },
//                     emphasis: {
//                         itemStyle: {
//                             shadowBlur: 10,
//                             shadowOffsetX: 0,
//                             shadowColor: 'rgba(0, 0, 0, 0.5)'
//                         }
//                     }
//                 })),
//             };
//         }

//         case 'multi axis bar chart': // This case will now only be hit if yAxis is an array.
//         case 'mixed chart': {
//             return {
//                 ...baseOption,
//                 grid,
//                 dataZoom,
//                 xAxis: [{
//                     ...mapping.xAxis,
//                     name: xAxisName,
//                     nameLocation: 'middle',
//                     nameGap: needsRotation ? 65 : 45,
//                     nameTextStyle: { fontWeight: 'bold', fontSize: AXIS_NAME_FONT_SIZE },
//                     axisLabel: { color: axisColor, rotate: needsRotation ? 30 : 0, interval: 0 }
//                 }],
//                 yAxis: mapping.yAxis.map((axis, i) => {
//                     const axisMeta = getColumnMeta(axis.name);
//                     return {
//                         ...axis,
//                         type: 'value',
//                         nameLocation: 'end',
//                         nameTextStyle: { align: axis.position === 'right' ? 'right' : 'left', fontWeight: 'bold', fontSize: AXIS_NAME_FONT_SIZE, color: basePalette[i % basePalette.length], padding: [0, 0, 15, 0] },
//                         axisLine: { show: true, lineStyle: { color: basePalette[i % basePalette.length] } },
//                         axisLabel: { color: axisColor, formatter: (v) => formatValueFunc(v, axisMeta.semanticType, true, 2, axisMeta) },
//                         splitLine: { show: i === 0 }
//                     };
//                 }),
//                 series: mapping.series,
//             };
//         }

//         default:
//             return { title: { text: `Chart type "${chartType}" not configured.`, left: 'center' } };
//     }
// };

// const ChartRenderer = ({ chartType, mapping, columns, formatValueFunc }) => {
//     const theme = useTheme();
//     const chartOption = useMemo(() => {
//         if (!chartType || !mapping || !columns) return {};
//         return buildChartOption(chartType, mapping, theme, columns, formatValueFunc);
//     }, [chartType, mapping, theme, columns, formatValueFunc]);

//     if (!chartType || !mapping) return null;

//     const chartKey = `${chartType}-${JSON.stringify(mapping)}`;

//     return <ReactEcharts key={chartKey} option={chartOption} notMerge={true} lazyUpdate={true} style={{ height: '700px', width: '100%' }} />;
// };

// export default ChartRenderer;


import React, { useMemo } from "react";
import ReactEcharts from "echarts-for-react";
import { useTheme } from "@mui/material/styles";

// --- STYLING CONSTANTS ---
const FONT_FAMILY = "Inter, sans-serif";
const FONT_SIZE = 12;
const AXIS_NAME_FONT_SIZE = 12; // Increased for better visibility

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
    if (
        (chartType === "multi axis bar chart" || chartType === "mixed chart") &&
        !Array.isArray(mapping.yAxis)
    ) {
        // eslint-disable-next-line no-console
        console.log(
            `Frontend LOG: Backend provided single-axis data for a multi-axis chart. Rendering as 'vertical grouped bar chart' for accuracy.`
        );
        chartType = "vertical grouped bar chart";
    }

    const baseOption = {
        color: basePalette,
        textStyle: { fontFamily: FONT_FAMILY, color: axisColor },
        tooltip: { trigger: "axis", textStyle: { fontSize: FONT_SIZE }, axisPointer: { type: "cross" } },
        legend: {
            ...mapping.legend,
            top: "8%",
            textStyle: { color: axisColor, fontSize: FONT_SIZE },
            icon: "circle",
        },
    };

    const categories = mapping.xAxis?.data || [];
    const needsZoom = categories.length > 10;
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

    let grid = { top: "20%", right: "5%", bottom: "10%", left: "5%", containLabel: true };
    if (needsRotation) grid.bottom = "20%";
    if (needsZoom) {
        grid.bottom = needsRotation ? "22%" : "18%";
    }

    const dataZoom = needsZoom
        ? [
            {
                type: "slider",
                show: true,
                startValue: 0,
                endValue: 9,
                bottom: 10,
                height: 20,
                showDetail: false,
            },
        ]
        : [];

    if (chartType === "mixed chart" && Array.isArray(mapping.yAxis)) {
        const rightAxesCount = mapping.yAxis.filter((y) => y.position === "right").length;
        grid.right = `${5 + rightAxesCount * 8}%`;
    }

    const getColumnMeta = (name) => columns.find((c) => c.name === name) || {};

    switch (chartType) {
        case "vertical bar chart":
        case "line chart":
        case "vertical grouped bar chart": {
            const measureMeta = getColumnMeta(mapping.yAxis.name);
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
                        nameGap: needsRotation ? 65 : 45,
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
                            formatter: (v) => formatValueFunc(v, measureMeta.semanticType, true, 2, measureMeta),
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
                        nameGap: needsRotation ? 65 : 45,
                        nameTextStyle: { fontWeight: "bold", fontSize: AXIS_NAME_FONT_SIZE },
                        axisLabel: { color: axisColor, rotate: needsRotation ? 30 : 0, interval: 0 },
                    },
                ],
                yAxis: mapping.yAxis.map((axis, i) => {
                    const axisMeta = getColumnMeta(axis.name);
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
                            formatter: (v) => formatValueFunc(v, axisMeta.semanticType, true, 2, axisMeta),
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

const ChartRenderer = ({ chartType, mapping, columns, formatValueFunc }) => {
    const theme = useTheme();

    const chartOption = useMemo(() => {
        if (!chartType || !mapping || !columns) return {};
        return buildChartOption(chartType, mapping, theme, columns, formatValueFunc);
    }, [chartType, mapping, theme, columns, formatValueFunc]);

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
