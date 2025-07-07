import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import ReactEcharts from "echarts-for-react";
import { alpha, styled } from "@mui/material/styles";
import { DataGrid, gridClasses, GridToolbar } from "@mui/x-data-grid";
import axios from "axios";
import * as XLSX from "xlsx";
import { Tooltip, Typography } from "@mui/material";
import { baseURL } from "../../constants";
import {
    IconDownload,
    IconChevronDown,
    IconArrowsDiagonal,
    IconArrowsDiagonalMinimize2,
    IconChevronRight,
    IconEdit,
    IconX,
    IconPlayerPlayFilled,
    IconCopy,
    IconCheck,
    IconEye,
    IconChartBar,
    IconBulb,
    IconSortDescending,
    IconSortAscending,
    IconBookmark,
    IconChevronUp
} from "@tabler/icons-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import jwt_decode from "jwt-decode";
// import { enhanceInsight } from "./enhanceInsight.js";

/* ------------------------------------------------------------------ */
/*                    🔵 colour palette for charts                    */
/* ------------------------------------------------------------------ */
const chartColors = [
    "#5470c6",
    "#91cc75",
    "#fac858",
    "#ee6666",
    "#73c0de",
    "#3ba272",
    "#fc8452",
    "#9a60b4",
    "#ea7ccc",
];

function abbreviateRaw(value) {
    // First, convert input to a number
    const num = Number(value);

    // Calculate the total number of items/characters we're dealing with
    const abs = Math.abs(num);
    const itemCount = abs;

    // Log the calculation for clarity
    console.log(`Calculating abbreviation for ${num} (${itemCount} items)`);

    // Now apply the abbreviation logic based on the calculated count
    if (itemCount >= 1e9) {
        // Billions
        return (num / 1e9).toFixed(2).replace(/\.?0+$/, "") + "B";
    }
    if (itemCount >= 1e6) {
        // Millions
        return (num / 1e6).toFixed(2).replace(/\.?0+$/, "") + "M";
    }
    if (itemCount >= 1e3) {
        // Thousands
        return (num / 1e3).toFixed(2).replace(/\.?0+$/, "") + "K";
    }

    // If less than 1000, return as is
    return num.toString();
}

/* prefix $  /  suffix %  (uses abbreviateRaw for K/M/B) */
function formatValue(value, fmt, abbreviate = true) {
    if (value === null || value === undefined || value === "") return "";
    const num = Number(value);
    let n = abbreviate ? abbreviateRaw(num) : num.toLocaleString("en-US");

    if (fmt === "$") return `$ ${n}`;
    if (fmt === "%") {
        const pct = num > 1 ? num : num * 100;
        return `${pct.toFixed(2)}%`;
    }
    return n;
}

/* ------------------------------------------------------------------ */
/*                tiny loader (charts / insights)                     */
/* ------------------------------------------------------------------ */
const TinyLoader = ({ msg }) => (
    <div className="bg-white border shadow-sm rounded mb-6 p-4">
        <div className="flex items-center space-x-3">
            <div className="relative">
                <div className="animate-spin h-6 w-6 border-3 border-blue-200 border-t-blue-500 rounded-full" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-3 w-3 bg-white rounded-full" />
                </div>
            </div>
            <p className="text-gray-700 text-sm font-medium animate-pulse">
                {msg}
                <span className="animate-pulse">…</span>
            </p>
        </div>
    </div>
);



/* ------------------------------------------------------------------ */
/*                         striped DataGrid                           */
/* ------------------------------------------------------------------ */
const ODD_OPACITY = 0.2;
const StripedDataGrid = styled(DataGrid)(({ theme }) => ({
    [`& .${gridClasses.row}.even`]: {
        backgroundColor: theme.palette.grey[100],
        "&:hover": {
            backgroundColor: theme.palette.grey[200],
            "@media (hover: none)": {
                backgroundColor: theme.palette.grey[100],
            },
        },
        "&.Mui-selected": {
            backgroundColor: alpha(
                theme.palette.primary.main,
                ODD_OPACITY + theme.palette.action.selectedOpacity
            ),
            "&:hover": {
                backgroundColor: theme.palette.grey[200],
                "@media (hover: none)": {
                    backgroundColor: alpha(
                        theme.palette.primary.main,
                        ODD_OPACITY + theme.palette.action.selectedOpacity
                    ),
                },
            },
        },
    },
    "& .MuiDataGrid-columnHeader": {
        backgroundColor: "#ffffff",
        color: "#000000",
        fontWeight: "bold",
    },
    "& .MuiDataGrid-footerContainer": {
        backgroundColor: "#ffffff",
        color: "#000000",
    },
}));

export default function VisualizationComponent({
    data,
    sendMessage,
    messageIndex,
    chartsLoading,
    onHistoryAdd,
    initialSaved = false
}) {
    /* -------------------- Destructure backend payload -------------------- */
    const {
        domoResult,
        insights,
        chart_types = [],
        chart_type_mappings = [],
        query,

    } = data || {};
    const uniqueKey = data?.messageId || messageIndex;
    const token = localStorage.getItem("auth");
    const decoded = token ? jwt_decode(token) : null;
    const { id, dashboardPlatform } = useParams();
    /* ------------------------------ State -------------------------------- */
    const [results, setResults] = useState([]);
    const [insightPoints, setInsightPoints] = useState([]);
    const [chartType, setChartType] = useState(chart_types[0] || "");
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
    const [isViewDropdownOpen, setIsViewDropdownOpen] = useState(false);
    const [chartKey, setChartKey] = useState(0);

    /* query edit UI */
    const [isOpen, setIsOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedQuery, setEditedQuery] = useState(query);
    // const [isCopiedIns, setIsCopiedIns] = useState(false);
    const [isCopiedIns, setIsCopiedIns] = useState(false);   // still for “copy insights”
    // const [isSavedQuery, setIsSavedQuery] = useState(false); // 💡 new
    const [isSavedQuery, setIsSavedQuery] = useState(initialSaved);
    const [isSaving, setIsSaving] = useState(false);

    /* refs */
    const chartRef = useRef(null);
    const fullScreenRef = useRef(null);
    const exportDropdownRef = useRef(null);
    const viewDropdownRef = useRef(null);

    const [chartHeight, setChartHeight] = useState(600);
    const [sortDirection, setSortDirection] = useState('descending'); // Default sort direction
    const noSortButton = ["Radar Chart", "Gauge Chart", "Heat Map"];
    const noSortNeeded = ["Radar Chart", "Gauge Chart", "Heat Map"];

    useEffect(() => {
        console.log("Charts loading state:", chartsLoading);
        console.log("Data received:", data);
    }, [chartsLoading, data])

    /* if chatHistory finished loading later and we now know it was saved */
    useEffect(() => {
        if (initialSaved && !isSavedQuery) setIsSavedQuery(true);
    }, [initialSaved]);

    /* 1. build table rows & insight lists --------------- */
    useEffect(() => {
        if (
            domoResult &&
            Array.isArray(domoResult.columns) &&
            Array.isArray(domoResult.rows)
        ) {
            const headers = domoResult.columns.map((c) => c.name);
            const rowsObj = domoResult.rows.map((row) =>
                row.reduce((acc, val, i) => ({ ...acc, [headers[i]]: val }), {})
            );
            setResults(rowsObj);
        } else {
            setResults([]);
        }

        const insightArr = Array.isArray(insights)
            ? insights
            : typeof insights === "string"
                ? insights.split("\n")
                : [];
        setInsightPoints(insightArr.filter(Boolean).map((s) => s.trim()));

        if (chart_types.length) {
            setChartType((prev) =>
                chart_types.includes(prev) ? prev : chart_types[0]
            );
        }
    }, [domoResult, insights, chart_types]);

    /* 2. dispose ECharts on every chartType/results change ------------- */
    useEffect(() => {
        if (chartRef.current) {
            try {
                chartRef.current.getEchartsInstance().dispose();
            } catch { }
        }
        setChartKey((k) => k + 1);
    }, [chartType, results]);

    /* 3. outside-click to close dropdowns -------------------------------- */
    useEffect(() => {
        const handler = (e) => {
            if (
                exportDropdownRef.current &&
                !exportDropdownRef.current.contains(e.target)
            ) {
                setIsExportDropdownOpen(false);
            }
            if (
                viewDropdownRef.current &&
                !viewDropdownRef.current.contains(e.target)
            ) {
                setIsViewDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    /* 4. DataGrid memo ---------------------------------------------------- */


    // Helper function to determine if a field is a time dimension


    function isTimeField(fieldName, value) {
        const fname = String(fieldName).toLowerCase();

        /* ── 1. quick substring check (cheap) ── */
        const containsTimeWord = /(year|quarter|month|week|day|date|decade)/.test(fname);
        if (!containsTimeWord) return false;

        /* ── 2. if it *looks* numeric, normalise to a number for range tests ── */
        const num = Number(value);
        const isNum = !Number.isNaN(num);

        if (fname.includes('year') && isNum && num >= 1900 && num <= 2100) return true;
        if (fname.includes('quarter') && isNum && Number.isInteger(num) && num >= 1 && num <= 4) return true;
        if (fname.includes('month') && isNum && Number.isInteger(num) && num >= 1 && num <= 12) return true;
        if (fname.includes('week') && isNum && Number.isInteger(num) && num >= 1 && num <= 53) return true;
        if (fname.includes('day') && isNum && Number.isInteger(num) && num >= 1 && num <= 31) return true;

        /* ── 3. fallback: any column whose name screams “date/time” ── */
        return true;
    }

    const columnsDG = useMemo(() => {
        if (!results.length) return [];

        return Object.keys(results[0]).map((key) => {
            const headerName = key.replace(/_/g, " ");
            const column = {
                field: key,
                headerName,
                flex: 1,
                minWidth: 140,
                renderCell: (params) => {
                    const value = params.value;
                    // Get format type from backend (business meaning)
                    const columnFormat = domoResult.columns.find(c => c.name === params.field)?.format;
                    const fieldName = params.field.toLowerCase();

                    // Handle null/empty cases
                    if (value === null || value === undefined || value === "") {
                        return "";
                    }

                    // FRONTEND RESPONSIBILITY: Determine display format based on field type
                    const isTimeDimension = isTimeField(fieldName, value);

                    // Apply formatting based on data type and backend semantics
                    if (typeof value === 'number' || (typeof value === 'string' && !isNaN(Number(value)))) {
                        const numValue = Number(value);

                        // Handle time dimensions (no formatting)
                        if (isTimeDimension) {
                            return Number.isInteger(numValue) ? numValue.toString() : numValue.toFixed(0);
                        }

                        // Handle monetary values (with $ format)
                        if (columnFormat === "$") {
                            return `$ ${numValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                        }

                        // Handle percentage values (with % format)
                        if (columnFormat === "%") {
                            return `${(numValue).toFixed(2)}%`; // Ensuring correct percentage format with two decimals
                        }

                        // Regular number formatting: Apply standard formatting
                        if (Number.isInteger(numValue) && numValue < 1000) {
                            return numValue.toLocaleString("en-US");
                        }

                        if (Number.isInteger(numValue)) {
                            return numValue.toLocaleString("en-US");
                        }

                        return numValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    }

                    // Return non-numeric values as-is
                    return value;
                }
            };

            return column;
        });
    }, [results, domoResult.columns]);
    const rowsDG = useMemo(
        () => results.map((row, index) => ({ id: index, ...row })),
        [results]
    );

    /* 5. quick lookup dict for mappings ----------------------------------- */
    const mappingDict = useMemo(() => {
        const d = {};
        chart_type_mappings.forEach((m) => {
            d[m.chart_type] = m.mapping;
        });
        return d;
    }, [chart_type_mappings]);


    // const sortData = (data, direction, chart) =>
    //     noSortNeeded.includes(chart)
    //         ? data
    //         : data.sort((a, b) =>
    //             direction === "ascending" ? a.value - b.value : b.value - a.value
    //         );

    /**
+ * Smart sorter
+ *  • If the category is a time field (year / month / date …) → sort by the
+ *    *category* itself (chronological, default DESC).
+ *  • Otherwise keep the old behaviour (largest value first).
+ */
    const sortData = (
        data,                 // [{category, value}, …]
        direction,            // "ascending" | "descending"
        chart,                // current chart type
        categoryFieldName     // axis field – "SALES_YEAR", "COUNTRY", …
    ) => {
        if (noSortNeeded.includes(chart)) return data;

        const sample = data[0]?.category;
        const isTimeDim = isTimeField(String(categoryFieldName).toLowerCase(), sample);

        const cmp = (a, b, key) =>
            direction === "ascending" ? a[key] - b[key] : b[key] - a[key];

        // clone so we never mutate the original array
        return [...data].sort((a, b) =>
            isTimeDim ? cmp(a, b, "category") : cmp(a, b, "value")
        );
    };

    // Fix 2: Improve the shouldRotateLabels function to be more robust
    function shouldRotateLabels(labels) {
        // Always rotate if we have more than 8 labels
        if (labels.length > 8) return true;

        // Check if any labels are longer than 10 characters
        return labels.some(label => String(label).length > 10);
    }

    // Fix 3: Make sure chart grid settings are consistent across all charts
    const getStandardGridConfig = (rotateLabels, chartType) => {
        // Base grid config
        const baseConfig = {
            containLabel: true,
        };

        // Adjust based on chart type
        if (chartType.includes("Horizontal")) {
            return {
                ...baseConfig,
                left: '10%',
                right: '8%',
                top: 60,
                bottom: '10%',
            };
        } else if (chartType.includes("Vertical") || chartType === "Basic Line Chart") {
            return {
                ...baseConfig,
                left: '10%',
                right: '8%',
                top: 60,
                bottom: rotateLabels ? '10%' : '15%',
            };
        } else if (chartType === "Pie Chart") {
            return {
                ...baseConfig,
                top: 50,
                bottom: 10,
            };
        } else if (chartType === "Mixed Chart") {
            return {
                ...baseConfig,
                left: '10%',
                right: '10%',
                top: 80,
                bottom: '10%',
            };
        } else {
            return {
                ...baseConfig,
                left: '8%',
                right: '8%',
                top: 60,
                bottom: '12%',
            };
        }
    };


    /* ------------------------------------------------------------------ */
    /*  Chart-option factory – now $ / % aware                            */
    /* ------------------------------------------------------------------ */
    const generateChartOption = (type) => {
        const palette = { color: chartColors };

        /* find mapping for current chart type */
        const currentMapping = chart_type_mappings.find(
            (m) => m.chart_type === type
        );
        const mapping = currentMapping?.mapping;
        let chartName = currentMapping?.chart_name || "";
        if (chartName) {
            chartName = chartName.replace(/_/g, " ");
            const byIdx = chartName.indexOf(" by ");
            if (byIdx !== -1) chartName = chartName.substring(0, byIdx);
        }

        /* ───────── helpers ───────── */
        function wrapLabel(v) {
            const s = String(v);
            if (s.length <= 15) return s;
            const cut = s.lastIndexOf(" ", 15) > 0 ? s.lastIndexOf(" ", 15) : 15;
            const first = s.slice(0, cut);
            const rest = s.slice(cut).trim();
            let second;
            if (rest.length <= 15) second = rest;
            else {
                let seg = rest.slice(0, 15);
                const br = seg.lastIndexOf(" ");
                if (br > 0) seg = seg.slice(0, br);
                second = seg + "…";
            }
            return `${first}\n${second}`;
        }

        /* =====================  MAIN SWITCH  ===================== */
        if (mapping) {


            /* ─────────────────────  VERTICAL COLUMN  ──────────────────── */
            if (type === "Vertical Column Chart") {
                const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } =
                    mapping;

                const sorted = sortData(
                    xValues.map((x, i) => ({ category: x, value: Number(yValues[i]) })),
                    sortDirection,
                    type,
                    xAxis
                );
                const cats = sorted.map((d) => d.category);
                const vals = sorted.map((d) => d.value);
                const rotate = shouldRotateLabels(cats);

                return {
                    ...palette,
                    tooltip: {
                        trigger: "axis",
                        axisPointer: { type: "shadow" },
                        formatter: (p) =>
                            `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${formatValue(
                                p[0].value,
                                valueFormat,
                                false
                            )}`,
                    },
                    grid: getStandardGridConfig(rotate, type),
                    xAxis: {
                        type: "category",
                        name: xAxis,
                        nameLocation: "middle",
                        nameGap: rotate ? 85 : 45,
                        nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
                        data: cats,
                        axisLabel: {
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            formatter: wrapLabel,
                            align: "right",
                        },
                    },
                    yAxis: {
                        type: "value",
                        name: yAxis,
                        nameLocation: "middle",
                        nameGap: 65,
                        nameTextStyle: { fontWeight: "bold", padding: [0, 0, 0, 20] },
                        axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
                    },
                    series: [
                        {
                            name: yAxis,
                            type: "bar",
                            data: vals,
                            label: {
                                show: true,
                                position: "top",
                                formatter: (p) => formatValue(p.value, valueFormat),
                            },
                            colorBy: "data",
                        },
                    ],
                };
            }

            /* ──────────────────  VERTICAL GROUPED BAR  ────────────────── */
            if (type === "Vertical Grouped Bar Chart") {
                const { xAxis, series = [], mixedScales = false } = mapping;

                const categories = series.length ? series[0].data.map((d) => d.name) : [];
                const firstPairs = categories.map((cat) => ({
                    category: cat,
                    value:
                        series[0].data.find((d) => d.name === cat)?.value ??
                        series[0].data[0],
                }));
                // const sortedCats = sortData(firstPairs, sortDirection).map(
                //     (p) => p.category
                // );
                const sortedCats = sortData(firstPairs, sortDirection, type, xAxis).map(
                    (p) => p.category
                );
                const rotate = shouldRotateLabels(sortedCats);

                const echartsSeries = series.map((s, idx) => ({
                    name: s.name,
                    type: "bar",
                    yAxisIndex: mixedScales && idx > 0 ? 1 : 0,
                    format: s.format,
                    data: sortedCats.map(
                        (cat) => s.data.find((d) => d.name === cat)?.value ?? 0
                    ),
                    label: {
                        show: true,
                        position: "top",
                        formatter: (p) =>
                            formatValue(p.value, echartsSeries[p.seriesIndex]?.format),
                    },
                }));

                return {
                    ...palette,
                    legend: { top: 20, left: "center" },
                    tooltip: {
                        trigger: "axis",
                        axisPointer: { type: "shadow" },
                        formatter: (params) => {
                            const lines = params
                                .map(
                                    (p) =>
                                        `${p.marker} ${p.seriesName}: ${formatValue(
                                            p.value,
                                            echartsSeries[p.seriesIndex]?.format,
                                            false
                                        )}`
                                )
                                .join("<br/>");
                            return `${params[0].name}<br/>${lines}`;
                        },
                    },
                    yAxis: [
                        {
                            type: "value",
                            name: series[0]?.name || "",
                            nameLocation: "middle",
                            nameGap: 65,
                            nameTextStyle: {
                                fontWeight: "bold",
                                padding: [0, 0, 0, 20],
                            },
                            axisLabel: {
                                formatter: (v) => formatValue(v, series[0]?.format),
                            },
                        },
                        ...(mixedScales
                            ? [
                                {
                                    type: "value",
                                    name: series[1]?.name || "",
                                    nameLocation: "middle",
                                    nameGap: 65,
                                    nameTextStyle: {
                                        fontWeight: "bold",
                                        padding: [0, 15, 0, 0],
                                    },
                                    position: "right",
                                    axisLabel: {
                                        formatter: (v) => formatValue(v, series[1]?.format),
                                    },
                                },
                            ]
                            : []),
                    ],
                    xAxis: {
                        type: "category",
                        name: xAxis,
                        nameLocation: "middle",
                        nameGap: rotate ? 90 : 45,
                        nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
                        data: sortedCats,
                        axisLabel: {
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 20,
                            formatter: wrapLabel,
                            align: "right",
                        },
                        axisPointer: { type: "shadow" },
                    },
                    series: echartsSeries,
                    grid: getStandardGridConfig(rotate, type),
                };
            }

            /* ─────────────────────  MULTI-AXIS BAR  ───────────────────── */
            if (type === "Multi Axis Bar Chart") {
                const {
                    xAxis,
                    yAxes = [],
                    yAxisFormats = [],
                    series = [],
                    categories: catsFromMap,
                } = mapping;

                let categories = [];
                if (Array.isArray(catsFromMap) && catsFromMap.length) categories = catsFromMap;
                else if (series.length && typeof series[0].data[0] === "object")
                    categories = series[0].data.map((d) => d.name);
                else if (results.length) categories = results.map((r) => String(r[xAxis]));
                else if (series[0]?.data) categories = series[0].data.map((_, i) => `${i + 1}`);

                if (!categories.length || series.length < 2)
                    return autoOption(type, chartName);

                const getVal = (s, cat, idx) =>
                    typeof s.data[0] === "object"
                        ? Number(s.data.find((d) => d.name === cat)?.value ?? 0)
                        : Number(s.data[idx] ?? 0);

                const sortedCats = sortData(
                    categories.map((c, i) => ({
                        category: c,
                        value: getVal(series[0], c, i),
                    })),
                    sortDirection,

                    type,
                    xAxis
                ).map((p) => p.category);

                const rotate = shouldRotateLabels(sortedCats);

                const echartsSeries = series.map((s, idx) => ({
                    name: s.name || yAxes[idx] || `Series ${idx + 1}`,
                    type: "bar",
                    format: yAxisFormats[idx],
                    yAxisIndex: idx,
                    data: sortedCats.map((cat, i) => getVal(s, cat, i)),
                    label: {
                        show: true,
                        position: "top",
                        formatter: (p) => formatValue(p.value, yAxisFormats[p.seriesIndex])
                    },
                }));

                const axisColors = chartColors.slice(0, echartsSeries.length);
                const yAxesObj = echartsSeries.map((s, idx) => ({
                    type: "value",
                    name: s.name.length > 10 ? s.name.slice(0, 10) + "…" : s.name,
                    nameLocation: "end",
                    position: idx % 2 ? "right" : "left",
                    offset: idx > 1 ? 60 * (idx - 1) : 0,
                    alignTicks: true,
                    nameTextStyle: {
                        fontWeight: "bold",
                        fontSize: 6,
                        color: axisColors[idx],
                        overflow: "truncate",
                        width: 60,
                    },
                    axisLine: { show: true, lineStyle: { color: axisColors[idx] } },
                    axisLabel: {
                        color: axisColors[idx],
                        formatter: (v) => formatValue(v, yAxisFormats[idx]),
                    },
                }));

                return {
                    color: axisColors,
                    legend: { data: echartsSeries.map((s) => s.name), top: 20, left: "center" },
                    tooltip: {
                        trigger: "axis",
                        axisPointer: { type: "shadow" },
                        formatter: (params) => {
                            const lines = params
                                .map(
                                    (p) =>
                                        `${p.marker} ${p.seriesName}: ${formatValue(
                                            p.value,
                                            yAxisFormats[p.seriesIndex],
                                            false
                                        )}`
                                )
                                .join("<br/>");
                            return `${params[0].axisValue}<br/>${lines}`;
                        },
                    },
                    grid: getStandardGridConfig(rotate, type),
                    xAxis: {
                        type: "category",
                        data: sortedCats,
                        name: xAxis,
                        nameLocation: "middle",
                        nameGap: rotate ? 85 : 45,
                        nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
                        axisLabel: {
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            formatter: wrapLabel,
                            align: "right",
                        },
                        axisPointer: { type: "shadow" },
                    },
                    yAxis: yAxesObj,
                    series: echartsSeries,
                };
            }

            /* ─────────────────────  HORIZONTAL BAR  ───────────────────── */
            if (type === "Horizontal Bar Chart") {
                const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } =
                    mapping;

                const sorted = sortData(
                    yValues.map((y, i) => ({ category: y, value: Number(xValues[i]) })),
                    sortDirection,
                    type,
                    yAxis
                );
                const cats = sorted.map((d) => d.category);
                const vals = sorted.map((d) => d.value);
                const rotate = shouldRotateLabels(cats);

                return {
                    ...palette,
                    tooltip: {
                        trigger: "axis",
                        axisPointer: { type: "shadow" },
                        formatter: (p) =>
                            `${p[0].marker} ${yAxis}: ${p[0].name}<br/>${xAxis}: ${formatValue(
                                p[0].value,
                                valueFormat,
                                false
                            )}`,
                    },
                    grid: getStandardGridConfig(rotate, type),
                    xAxis: {
                        type: "value",
                        name: xAxis,
                        nameLocation: "middle",
                        nameGap: 45,
                        nameTextStyle: { fontWeight: "bold", padding: [15, 0, 0, 0] },
                        axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
                    },
                    yAxis: {
                        type: "category",
                        name: yAxis,
                        nameLocation: "middle",
                        nameGap: rotate ? 80 : 65,
                        nameTextStyle: { fontWeight: "bold", padding: [0, 0, 50, 0] },
                        data: cats,
                        axisLabel: {
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            lineHeight: 14,
                            align: "right",
                            formatter: wrapLabel,
                        },
                    },
                    series: [
                        {
                            name: xAxis,
                            type: "bar",
                            data: vals,
                            label: {
                                show: true,
                                position: "right",
                                formatter: (p) => formatValue(p.value, valueFormat),
                            },
                            colorBy: "data",
                        },
                    ],
                };
            }


            /* ──────────────────  HORIZONTAL GROUPED BAR  ────────────────── */
            if (type === "Horizontal Grouped Bar Chart") {
                const { yAxis, series = [], mixedScales = false } = mapping;

                const categories = series.length ? series[0].data.map((d) => d.name) : [];
                const firstPairs = categories.map((cat) => ({
                    category: cat,
                    value:
                        series[0].data.find((d) => d.name === cat)?.value ??
                        series[0].data[0],
                }));
                const sortedCats = sortData(firstPairs, sortDirection, type, yAxis).map(
                    (p) => p.category
                );
                // const sortedCats = sortData(firstPairs, sortDirection).map(
                //     (p) => p.category
                // );
                const rotate = shouldRotateLabels(sortedCats);

                const echartsSeries = series.map((s, idx) => ({
                    name: s.name,
                    type: "bar",
                    xAxisIndex: mixedScales && idx > 0 ? 1 : 0,
                    format: s.format, // from backend
                    data: sortedCats.map(
                        (cat) => s.data.find((d) => d.name === cat)?.value ?? 0
                    ),
                    label: {
                        show: true,
                        position: "right",
                        formatter: (p) => formatValue(p.value, s.format),
                    },
                }));

                return {
                    ...palette,
                    legend: { top: 20, left: "center" },
                    tooltip: {
                        trigger: "axis",
                        axisPointer: { type: "shadow" },
                        formatter: (params) => {
                            const lines = params
                                .map(
                                    (p) =>
                                        `${p.marker} ${p.seriesName}: ${formatValue(
                                            p.value,
                                            echartsSeries[p.seriesIndex].format,
                                            false
                                        )}`
                                )
                                .join("<br/>");
                            return `${params[0].name}<br/>${lines}`;
                        },
                    },
                    xAxis: [
                        {
                            type: "value",
                            name: series[0]?.name || "",
                            nameLocation: "middle",
                            nameGap: 45,
                            nameTextStyle: { fontWeight: "bold", padding: [15, 0, 0, 0] },
                            axisLabel: {
                                formatter: (v) => formatValue(v, series[0]?.format),
                            },
                        },
                        ...(mixedScales
                            ? [
                                {
                                    type: "value",
                                    name: series[1]?.name || "",
                                    nameLocation: "middle",
                                    nameGap: 45,
                                    nameTextStyle: {
                                        fontWeight: "bold",
                                        padding: [15, 0, 0, 0],
                                    },
                                    position: "top",
                                    axisLabel: {
                                        formatter: (v) => formatValue(v, series[1]?.format),
                                    },
                                },
                            ]
                            : []),
                    ],
                    yAxis: {
                        type: "category",
                        name: yAxis,
                        nameLocation: "middle",
                        nameGap: rotate ? 80 : 65,
                        nameTextStyle: { fontWeight: "bold", padding: [0, 0, 50, 0] },
                        data: sortedCats,
                        axisLabel: {
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            formatter: wrapLabel,
                        },
                    },
                    series: echartsSeries,
                    grid: getStandardGridConfig(rotate, type),
                };
            }



            // /* ───────────────────────  MIXED (BAR+LINE)  ───────────────────── */
            // if (type === "Mixed Chart") {
            //     const {
            //         xAxis = [],
            //         barData = [],
            //         lineData = [],
            //         barFormat,
            //         lineFormat,
            //     } = mapping;

            //     const base = barData[0] || lineData[0] || { data: [] };
            //     const sortedCats = sortData(
            //         xAxis.map((c, i) => ({ category: c, value: Number(base.data[i]) || 0 })),
            //         sortDirection,
            //         type,
            //         xAxis
            //     ).map((p) => p.category);

            //     const remap = (series) =>
            //         series.map((s) => ({
            //             ...s,
            //             data: sortedCats.map((c) => s.data[xAxis.indexOf(c)]),
            //         }));

            //     const barSeries = remap(barData).map((s) => ({
            //         ...s,
            //         type: "bar",
            //         label: {
            //             show: true,
            //             position: "top",
            //             formatter: (p) => formatValue(p.value, barFormat),
            //         },
            //     }));

            //     // Prepare distinct colors for lines
            //     const lineColors = chartColors.slice(1, 1 + lineData.length);

            //     // Create multiple y-axes for different line formats
            //     const yAxes = [
            //         {
            //             type: "value",
            //             name: barSeries[0]?.name || "",
            //             axisLabel: { formatter: (v) => formatValue(v, barFormat) },
            //         },
            //     ];

            //     // Group line series by format for multiple y-axes
            //     const formatGroups = { [barFormat]: [] };
            //     const formatToAxisIndex = { [barFormat]: 0 };   // <- bar axis = index 0
            //     let currentAxisIndex = 1;                       // next free slot starts at 1

            //     const formatColorMap = { [barFormat]: chartColors[0] };   // bar axis → blue


            //     // First pass: identify unique formats
            //     // lineData.forEach((line, idx) => {
            //     //     // resolve the format for this line
            //     //     const fmt =
            //     //         line.format ??
            //     //         (Array.isArray(lineFormat) ? lineFormat[idx] : lineFormat) ??
            //     //         "";                                            // fallback ""

            //     //     // if we haven’t created an axis for this *format* yet → make one
            //     //     if (formatToAxisIndex[fmt] == null) {
            //     //         formatToAxisIndex[fmt] = currentAxisIndex++;
            //     //         yAxes.push({
            //     //             type: "value",
            //     //             name: line.name,
            //     //             position: "right",
            //     //             offset: (formatToAxisIndex[fmt] - 1) * 60,  // 60 px stagger
            //     //             axisLabel: {
            //     //                 formatter: (v) => formatValue(v, fmt),
            //     //                 color: chartColors[formatToAxisIndex[fmt] % chartColors.length],
            //     //             },
            //     //             axisLine: {
            //     //                 show: true,
            //     //                 lineStyle: {
            //     //                     color: chartColors[formatToAxisIndex[fmt] % chartColors.length],
            //     //                 },
            //     //             },
            //     //         });
            //     //     }
            //     //     formatGroups[fmt] = formatGroups[fmt] || [];
            //     //     formatGroups[fmt].push(idx);
            //     // });

            //     lineData.forEach((line, idx) => {
            //         // resolve this line’s format ($, %, …)
            //         const fmt =
            //             line.format ??
            //             (Array.isArray(lineFormat) ? lineFormat[idx] : lineFormat) ??
            //             "";

            //         // pick a colour for this format – first line “claims” it
            //         if (!formatColorMap[fmt]) {
            //             formatColorMap[fmt] = lineColors[idx % lineColors.length];
            //         }
            //         const axisColor = formatColorMap[fmt];

            //         // create a new axis only the *first* time we meet this format
            //         if (formatToAxisIndex[fmt] == null) {
            //             formatToAxisIndex[fmt] = currentAxisIndex++;
            //             yAxes.push({
            //                 type: "value",
            //                 name: line.name,
            //                 position: "right",
            //                 offset: (formatToAxisIndex[fmt] - 1) * 60, // 60 px stagger
            //                 axisLabel: {
            //                     formatter: (v) => formatValue(v, fmt),
            //                     color: axisColor,
            //                 },
            //                 nameTextStyle: { color: axisColor },
            //                 axisLine: { show: true, lineStyle: { color: axisColor } },
            //             });
            //         }
            //     });

            //     // Handle multiple line series with different formats
            //     const lineSeries = remap(lineData).map((s, index) => {
            //         // Determine the correct format for this line series
            //         let format = s.format;
            //         if (!format) {
            //             // If lineFormat is an array, use the corresponding format
            //             if (Array.isArray(lineFormat)) {
            //                 format = lineFormat[index] || lineFormat[0];
            //             } else {
            //                 // Otherwise use the single lineFormat
            //                 format = lineFormat;
            //             }
            //         }

            //         // Find the correct y-axis index for this format
            //         const yAxisIndex = formatToAxisIndex[format];

            //         return {
            //             ...s,
            //             type: "line",
            //             yAxisIndex: yAxisIndex,
            //             // Store the format for use in tooltip
            //             format: format,
            //             // Apply distinct symbol for each line for better visualization
            //             symbol: ['circle', 'rect', 'triangle', 'diamond', 'arrow'][index % 5],
            //             symbolSize: 8,
            //             // Add visual distinction when there are multiple lines
            //             lineStyle: {
            //                 width: lineData.length > 1 ? 3 : 2,
            //                 color: lineColors[index % lineColors.length]
            //             },
            //             itemStyle: {
            //                 color: lineColors[index % lineColors.length]
            //             }
            //         };
            //     });

            //     const rotate = shouldRotateLabels(sortedCats);

            //     // Enhanced tooltip formatter for multiple lines with correct formats
            //     const tooltipFormatter = (params) => {
            //         let result = `${params[0].axisValue}<br/>`;

            //         params.forEach(param => {
            //             let format;
            //             if (param.seriesType === 'bar') {
            //                 format = barFormat;
            //             } else {
            //                 const lineIndex = param.seriesIndex - barSeries.length;
            //                 const lineSeries = lineData[lineIndex];
            //                 format = lineSeries.format ||
            //                     (Array.isArray(lineFormat) ? lineFormat[lineIndex] : lineFormat);
            //             }

            //             result += `${param.marker} ${param.seriesName}: ${formatValue(param.value, format)}<br/>`;
            //         });

            //         return result;
            //     };

            //     // Custom colors for each series
            //     const seriesColors = [
            //         ...chartColors.slice(0, barSeries.length),
            //         ...lineColors.slice(0, lineSeries.length)
            //     ];

            //     return {
            //         color: seriesColors,
            //         tooltip: {
            //             trigger: "axis",
            //             axisPointer: { type: "cross" },
            //             formatter: tooltipFormatter
            //         },
            //         legend: {
            //             data: [...barSeries, ...lineSeries].map((s) => s.name),
            //             top: 20,
            //             left: "center",
            //             textStyle: { overflow: "truncate", width: 100 }
            //         },
            //         xAxis: [
            //             {
            //                 type: "category",
            //                 data: sortedCats,
            //                 axisPointer: { type: "shadow" },
            //                 nameLocation: "middle",
            //                 nameGap: rotate ? 85 : 45,
            //                 axisLabel: {
            //                     interval: 0,
            //                     rotate: rotate ? 45 : 0,
            //                     margin: 16,
            //                     formatter: wrapLabel,
            //                     align: "right",
            //                 },
            //             },
            //         ],
            //         yAxis: yAxes,
            //         series: [...barSeries, ...lineSeries],
            //         grid: {
            //             ...getStandardGridConfig(rotate, type),
            //             // Add extra right margin to accommodate multiple y-axes
            //             right: 60 + ((currentAxisIndex - 2) * 60)
            //         },
            //     };
            // }



            // one new working update: 

            /* ───────────────────────  MIXED (BAR+LINE)  ───────────────────── */
            if (type === "Mixed Chart") {
                const {
                    xAxis = [],
                    barData = [],
                    lineData = [],
                    barFormat,
                    lineFormat,
                } = mapping;

                /* ---------- 1. sort & align categories ---------- */
                const base = barData[0] || lineData[0] || { data: [] };
                const sortedCats = sortData(
                    xAxis.map((c, i) => ({ category: c, value: Number(base.data[i]) || 0 })),
                    sortDirection,
                    type,
                    xAxis
                ).map((p) => p.category);

                const remap = (series) =>
                    series.map((s) => ({
                        ...s,
                        data: sortedCats.map((c) => s.data[xAxis.indexOf(c)]),
                    }));

                /* ---------- 2. bar series  ---------- */
                const barSeries = remap(barData).map((s) => ({
                    ...s,
                    type: "bar",
                    label: {
                        show: true,
                        position: "top",
                        formatter: (p) => formatValue(p.value, barFormat),
                    },
                }));

                /* ---------- 3. dynamic y-axes for lines ---------- */
                const lineColors = chartColors.slice(1, 1 + lineData.length);

                // primary bar axis
                const yAxes = [
                    {
                        type: "value",
                        name: barSeries[0]?.name || "",
                        axisLabel: { formatter: (v) => formatValue(v, barFormat) },
                    },
                ];

                const formatToAxisIndex = { [barFormat]: 0 };
                const formatColorMap = { [barFormat]: chartColors[0] };
                let currentAxisIndex = 1;

                // log-scale of bars → reference for gap detection
                const barMax = Math.max(...barSeries[0].data.map(Number));
                const barScaleLog = Math.log10(Math.max(barMax, 1));

                /* ---- iterate over every line series & allocate axis ---- */
                lineData.forEach((line, idx) => {
                    const rawFmt =
                        line.format ?? (Array.isArray(lineFormat) ? lineFormat[idx] : lineFormat) ?? "";
                    const lineMax = Math.max(...line.data.map(Number));
                    const gap = Math.abs(Math.log10(Math.max(lineMax, 1)) - barScaleLog);

                    // if scale gap ≥ 3 orders OR format differs, force a dedicated axis key
                    const fmtKey = gap >= 3 ? `${rawFmt}_axis${idx}` : rawFmt;

                    // pick / assign a colour for this format-key
                    if (!formatColorMap[fmtKey]) {
                        formatColorMap[fmtKey] = lineColors[idx % lineColors.length];
                    }
                    const axisColor = formatColorMap[fmtKey];

                    // first time we meet this key → create new y-axis
                    if (formatToAxisIndex[fmtKey] == null) {
                        formatToAxisIndex[fmtKey] = currentAxisIndex++;
                        yAxes.push({
                            type: "value",
                            name: line.name,
                            position: "right",
                            offset: (formatToAxisIndex[fmtKey] - 1) * 60,   // 60 px stagger
                            axisLabel: { formatter: (v) => formatValue(v, rawFmt), color: axisColor },
                            nameTextStyle: { color: axisColor },
                            axisLine: { show: true, lineStyle: { color: axisColor } },
                        });
                    }
                });

                /* ---------- 4. build line series ---------- */
                const lineSeries = remap(lineData).map((s, index) => {
                    const rawFmt =
                        s.format ?? (Array.isArray(lineFormat) ? lineFormat[index] : lineFormat) ?? "";
                    const lineMax = Math.max(...s.data.map(Number));
                    const gap = Math.abs(Math.log10(Math.max(lineMax, 1)) - barScaleLog);
                    const fmtKey = gap >= 3 ? `${rawFmt}_axis${index}` : rawFmt;
                    const yAxisIdx = formatToAxisIndex[fmtKey];

                    return {
                        ...s,
                        type: "line",
                        yAxisIndex: yAxisIdx,
                        format: rawFmt,
                        symbol: ["circle", "rect", "triangle", "diamond", "arrow"][index % 5],
                        symbolSize: 8,
                        lineStyle: {
                            width: lineData.length > 1 ? 3 : 2,
                            color: lineColors[index % lineColors.length],
                        },
                        itemStyle: { color: lineColors[index % lineColors.length] },
                    };
                });

                /* ---------- 5. tooltip ---------- */
                const tooltipFormatter = (params) => {
                    let out = `${params[0].axisValue}<br/>`;
                    params.forEach((p) => {
                        const isBar = p.seriesType === "bar";
                        const fmt = isBar ? barFormat : lineSeries[p.seriesIndex - barSeries.length].format;
                        out += `${p.marker} ${p.seriesName}: ${formatValue(p.value, fmt)}<br/>`;
                    });
                    return out;
                };

                /* ---------- 6. final option ---------- */
                const rotate = shouldRotateLabels(sortedCats);

                return {
                    color: [...chartColors.slice(0, barSeries.length), ...lineColors.slice(0, lineSeries.length)],
                    tooltip: { trigger: "axis", axisPointer: { type: "cross" }, formatter: tooltipFormatter },
                    legend: {
                        data: [...barSeries, ...lineSeries].map((s) => s.name),
                        top: 20,
                        left: "center",
                    },                        // ← no truncation
                    xAxis: [
                        {
                            type: "category",
                            data: sortedCats,
                            axisPointer: { type: "shadow" },
                            nameLocation: "middle",
                            nameGap: rotate ? 85 : 45,
                            axisLabel: {
                                interval: 0,
                                rotate: rotate ? 45 : 0,
                                margin: 16,
                                formatter: wrapLabel,
                                align: "right",
                            },
                        },
                    ],
                    yAxis: yAxes,
                    series: [...barSeries, ...lineSeries],
                    grid: {
                        ...getStandardGridConfig(rotate, type),
                        right: 60 + ((currentAxisIndex - 2) * 60),   // extra room for extra axes
                    },
                };
            }

            /* ───────────────────────  BASIC LINE  ─────────────────────── */
            if (type === "Basic Line Chart") {
                const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } =
                    mapping;

                const seq = Array.isArray(yValues[0])
                    ? xValues.map((_, i) =>
                        yValues.reduce((s, arr) => s + (Number(arr[i]) || 0), 0)
                    )
                    : yValues.map((v) => Number(v));

                const sorted = sortData(
                    xValues.map((x, i) => ({ category: x, value: seq[i] })),
                    sortDirection,
                    type,
                    xAxis
                );
                const cats = sorted.map((d) => d.category);
                const vals = sorted.map((d) => d.value);
                const rotate = shouldRotateLabels(cats);

                return {
                    ...palette,
                    legend: { top: 20, left: "center" },
                    tooltip: {
                        trigger: "axis",
                        formatter: (p) =>
                            `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${formatValue(
                                p[0].value,
                                valueFormat,
                                false
                            )}`,
                    },
                    grid: getStandardGridConfig(rotate, type),
                    xAxis: {
                        type: "category",
                        data: cats,
                        name: xAxis,
                        nameLocation: "middle",
                        nameGap: rotate ? 85 : 45,
                        nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
                        axisLabel: {
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            formatter: wrapLabel,
                            align: "right",
                        },
                    },
                    yAxis: {
                        type: "value",
                        name: yAxis,
                        nameLocation: "middle",
                        nameGap: 65,
                        nameTextStyle: { fontWeight: "bold", padding: [0, 0, 0, 20] },
                        axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
                    },
                    series: [
                        {
                            name: yAxis,
                            type: "line",
                            data: vals,
                            smooth: true,
                        },
                    ],
                };
            }

            /* ────────────────────────  PIE  ───────────────────────── */
            if (type === "Pie Chart") {
                const valueFormat = mapping.valueFormat;
                const pieData = mapping.data.map((d) => ({
                    name: d.name,
                    value: Number(d.value),
                }));
                const sorted = sortData(pieData, sortDirection);

                return {
                    ...palette,
                    tooltip: {
                        trigger: "item",
                        formatter: (p) =>
                            `${p.marker} ${p.name}: ${formatValue(
                                p.value,
                                valueFormat,
                                false
                            )}`,
                    },
                    legend: {
                        orient: "vertical",
                        left: "left",
                        top: 50,
                        type: sorted.length > 10 ? "scroll" : "plain",
                        formatter: (n) => (n.length > 15 ? n.slice(0, 15) + "…" : n),
                    },
                    grid: getStandardGridConfig(false, type),
                    series: [
                        {
                            type: "pie",
                            radius: "50%",
                            center: ["60%", "55%"],
                            data: sorted,
                            label: {
                                formatter: (p) =>
                                    `${p.name}: ${formatValue(p.value, valueFormat)}`,
                            },
                        },
                    ],
                    colorBy: "data",
                };
            }

        }

        /* ───────── fallback – legacy auto-detect ───────── */
        return autoOption(type, chartName);
    };


    /* ------------------------------------------------------------------ */
    /*      UNIVERSAL chart-option factory – payload-shape agnostic       */
    /* ------------------------------------------------------------------ */
    // const generateChartOption = (type) => {
    //     const palette = { color: chartColors };

    //     /* ---------- pull current mapping ---------- */
    //     const current = chart_type_mappings.find((m) => m.chart_type === type) || {};
    //     const mapping = current.mapping || {};
    //     let chartName = current.chart_name || "";
    //     if (chartName) {
    //         chartName = chartName.replace(/_/g, " ");
    //         const byIdx = chartName.indexOf(" by ");
    //         if (byIdx !== -1) chartName = chartName.slice(0, byIdx);
    //     }

    //     /* ---------- helpers ---------- */
    //     const wrapLabel = (v) => {
    //         const s = String(v);
    //         if (s.length <= 15) return s;
    //         const cut = s.lastIndexOf(" ", 15) > 0 ? s.lastIndexOf(" ", 15) : 15;
    //         const head = s.slice(0, cut);
    //         const tail = s.slice(cut).trim();
    //         return `${head}\n${tail.length > 15 ? tail.slice(0, 15) + "…" : tail}`;
    //     };

    //     /* normalise a series’ data → always return {cats, vals[]} */
    //     const getCatsVals = (sr, explicitCats = []) => {
    //         if (!sr || !sr.data) return { cats: [], vals: [] };
    //         if (typeof sr.data[0] === "object")
    //             return { cats: sr.data.map((d) => d.name), vals: sr.data.map((d) => +d.value) };
    //         /* primitive array fallback */
    //         const cats = explicitCats.length ? explicitCats : sr.data.map((_, i) => `${i + 1}`);
    //         return { cats, vals: sr.data.map((v) => +v) };
    //     };

    //     /* when we only have xValues / yValues */
    //     const vectorCatsVals = (xVals = [], yVals = []) => ({
    //         cats: xVals,
    //         vals: yVals.map((v) => +v),
    //     });

    //     /* a quick guard for empty or malformed mappings */
    //     const safeAuto = () => autoOption(type, chartName);

    //     /* =====================  SWITCH  ===================== */

    //     /* ────────── SINGLE-SERIES COLUMN / BAR ────────── */
    //     if (type === "Vertical Column Chart" || type === "Horizontal Bar Chart") {
    //         const vert = type.startsWith("Vertical");
    //         const { xValues = [], yValues = [], xAxis, yAxis, valueFormat } = mapping;
    //         if (!xValues.length || !yValues.length) return safeAuto();

    //         const { cats, vals } = vectorCatsVals(xValues, yValues);
    //         const sorted = sortData(
    //             cats.map((c, i) => ({ category: c, value: vals[i] })),
    //             sortDirection,
    //             type,
    //             vert ? xAxis : yAxis
    //         );
    //         const catArr = sorted.map((d) => d.category);
    //         const valArr = sorted.map((d) => d.value);
    //         const rotate = shouldRotateLabels(catArr);

    //         return {
    //             ...palette,
    //             tooltip: {
    //                 trigger: "axis",
    //                 axisPointer: { type: "shadow" },
    //                 formatter: (p) =>
    //                     `${p[0].marker} ${vert ? xAxis : yAxis}: ${p[0].name}<br/>` +
    //                     `${vert ? yAxis : xAxis}: ${formatValue(p[0].value, valueFormat, false)}`,
    //             },
    //             grid: getStandardGridConfig(rotate, type),
    //             [vert ? "xAxis" : "yAxis"]: {
    //                 type: "category",
    //                 name: vert ? xAxis : yAxis,
    //                 nameLocation: "middle",
    //                 nameGap: rotate ? 85 : 45,
    //                 nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
    //                 data: catArr,
    //                 axisLabel: {
    //                     interval: 0,
    //                     rotate: rotate ? 45 : 0,
    //                     margin: 16,
    //                     formatter: wrapLabel,
    //                     align: "right",
    //                 },
    //             },
    //             [vert ? "yAxis" : "xAxis"]: {
    //                 type: "value",
    //                 name: vert ? yAxis : xAxis,
    //                 nameLocation: "middle",
    //                 nameGap: 65,
    //                 nameTextStyle: { fontWeight: "bold", padding: [0, 0, 0, 20] },
    //                 axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
    //             },
    //             series: [
    //                 {
    //                     name: vert ? yAxis : xAxis,
    //                     type: "bar",
    //                     data: valArr,
    //                     label: {
    //                         show: true,
    //                         position: vert ? "top" : "right",
    //                         formatter: (p) => formatValue(p.value, valueFormat),
    //                     },
    //                     colorBy: "data",
    //                 },
    //             ],
    //         };
    //     }

    //     /* ────────── GROUPED BAR (Vert / Horz) ────────── */
    //     if (type.includes("Grouped Bar Chart")) {
    //         const vert = type.startsWith("Vertical");
    //         const { series = [], mixedScales = false } = mapping;
    //         if (!series.length) return safeAuto();

    //         /* pick categories from first series no matter the shape */
    //         const { cats: rawCats } = getCatsVals(series[0]);
    //         if (!rawCats.length) return safeAuto();

    //         const firstPairs = rawCats.map((cat, i) => ({
    //             category: cat,
    //             value: getCatsVals(series[0]).vals[i],
    //         }));
    //         const sortedCats = sortData(firstPairs, sortDirection, type, vert ? mapping.xAxis : mapping.yAxis).map(
    //             (d) => d.category
    //         );
    //         const rotate = shouldRotateLabels(sortedCats);

    //         const echSeries = series.map((s, idx) => {
    //             const { vals } = getCatsVals(s, rawCats);
    //             const sortedVals = sortedCats.map((cat) => vals[rawCats.indexOf(cat)]);
    //             return {
    //                 name: s.name,
    //                 type: "bar",
    //                 [vert ? "yAxisIndex" : "xAxisIndex"]: mixedScales && idx > 0 ? 1 : 0,
    //                 format: s.format,
    //                 data: sortedVals,
    //                 label: {
    //                     show: true,
    //                     position: vert ? "top" : "right",
    //                     formatter: (p) => formatValue(p.value, s.format),
    //                 },
    //             };
    //         });

    //         return {
    //             ...palette,
    //             legend: { top: 20, left: "center" },
    //             tooltip: {
    //                 trigger: "axis",
    //                 axisPointer: { type: "shadow" },
    //                 formatter: (params) =>
    //                     params[0].name +
    //                     "<br/>" +
    //                     params
    //                         .map((p) => `${p.marker} ${p.seriesName}: ${formatValue(p.value, echSeries[p.seriesIndex].format, false)}`)
    //                         .join("<br/>"),
    //             },
    //             grid: getStandardGridConfig(rotate, type),
    //             ...(vert
    //                 ? {
    //                     xAxis: {
    //                         type: "category",
    //                         data: sortedCats,
    //                         name: mapping.xAxis,
    //                         nameLocation: "middle",
    //                         nameGap: rotate ? 90 : 45,
    //                         axisLabel: { rotate: rotate ? 45 : 0, formatter: wrapLabel, interval: 0 },
    //                     },
    //                     yAxis: { type: "value", nameGap: 50 },
    //                 }
    //                 : {
    //                     yAxis: {
    //                         type: "category",
    //                         data: sortedCats,
    //                         name: mapping.yAxis,
    //                         nameLocation: "middle",
    //                         nameGap: rotate ? 90 : 65,
    //                         axisLabel: { rotate: rotate ? 45 : 0, formatter: wrapLabel, interval: 0 },
    //                     },
    //                     xAxis: { type: "value", nameGap: 50 },
    //                 }),
    //             series: echSeries,
    //         };
    //     }

    //     /* ────────── MULTI-AXIS BAR ────────── */
    //     if (type === "Multi Axis Bar Chart") {
    //         const { series = [], xAxis, yAxisFormats = [] } = mapping;
    //         if (series.length < 2) return safeAuto();

    //         const { cats } = getCatsVals(series[0]);
    //         if (!cats.length) return safeAuto();

    //         const sortedCats = sortData(
    //             cats.map((c, i) => ({ category: c, value: getCatsVals(series[0]).vals[i] })),
    //             sortDirection,
    //             type,
    //             xAxis
    //         ).map((d) => d.category);
    //         const rotate = shouldRotateLabels(sortedCats);

    //         const echSeries = series.map((s, idx) => {
    //             const { vals } = getCatsVals(s, cats);
    //             return {
    //                 name: s.name || `Series ${idx + 1}`,
    //                 type: "bar",
    //                 yAxisIndex: idx,
    //                 format: yAxisFormats[idx],
    //                 data: sortedCats.map((c) => vals[cats.indexOf(c)]),
    //                 label: {
    //                     show: true,
    //                     position: "top",
    //                     formatter: (p) => formatValue(p.value, yAxisFormats[p.seriesIndex]),
    //                 },
    //             };
    //         });

    //         const axisColors = chartColors.slice(0, echSeries.length);
    //         const yAxes = echSeries.map((s, idx) => ({
    //             type: "value",
    //             name: s.name,
    //             position: idx % 2 ? "right" : "left",
    //             offset: idx > 1 ? 60 * (idx - 1) : 0,
    //             axisLine: { lineStyle: { color: axisColors[idx] } },
    //             axisLabel: { formatter: (v) => formatValue(v, yAxisFormats[idx]), color: axisColors[idx] },
    //         }));

    //         return {
    //             color: axisColors,
    //             legend: { top: 20, left: "center" },
    //             grid: getStandardGridConfig(rotate, type),
    //             tooltip: {
    //                 trigger: "axis",
    //                 axisPointer: { type: "shadow" },
    //                 formatter: (p) =>
    //                     p[0].axisValue +
    //                     "<br/>" +
    //                     p
    //                         .map((pt) => `${pt.marker} ${pt.seriesName}: ${formatValue(pt.value, yAxisFormats[pt.seriesIndex], false)}`)
    //                         .join("<br/>"),
    //             },
    //             xAxis: {
    //                 type: "category",
    //                 data: sortedCats,
    //                 name: xAxis,
    //                 nameLocation: "middle",
    //                 nameGap: rotate ? 90 : 45,
    //                 axisLabel: { rotate: rotate ? 45 : 0, formatter: wrapLabel, interval: 0 },
    //             },
    //             yAxis: yAxes,
    //             series: echSeries,
    //         };
    //     }

    //     /* ────────── MIXED CHART ────────── */
    //     if (type === "Mixed Chart") {
    //         const { xAxis: catArr = [], barData = [], lineData = [], barFormat, lineFormat } = mapping;
    //         if (!barData.length || !catArr.length) return safeAuto();

    //         const sortedCats = sortData(
    //             catArr.map((c, i) => ({ category: c, value: barData[0].data[i] || 0 })),
    //             sortDirection,
    //             type,
    //             "xAxis"
    //         ).map((d) => d.category);

    //         const mapSeries = (src, fmt, kind) =>
    //             src.map((s, idx) => ({
    //                 ...s,
    //                 type: kind,
    //                 data: sortedCats.map((c) => s.data[catArr.indexOf(c)]),
    //                 yAxisIndex: kind === "bar" ? 0 : idx + 1,
    //                 format: Array.isArray(fmt) ? fmt[idx] : fmt,
    //                 label:
    //                     kind === "bar"
    //                         ? { show: true, position: "top", formatter: (p) => formatValue(p.value, barFormat) }
    //                         : undefined,
    //             }));

    //         const barSeries = mapSeries(barData, barFormat, "bar");
    //         const lineSeries = mapSeries(lineData, lineFormat, "line");
    //         const lineColors = chartColors.slice(1, 1 + lineSeries.length);
    //         const seriesColors = [...chartColors.slice(0, barSeries.length), ...lineColors];

    //         const rotate = shouldRotateLabels(sortedCats);

    //         return {
    //             color: seriesColors,
    //             legend: { top: 20, left: "center" },
    //             tooltip: {
    //                 trigger: "axis",
    //                 axisPointer: { type: "cross" },
    //                 formatter: (p) =>
    //                     p[0].axisValue +
    //                     "<br/>" +
    //                     p
    //                         .map((pt) => {
    //                             const fmt =
    //                                 pt.seriesType === "bar" ? barFormat : lineSeries[pt.seriesIndex - barSeries.length].format;
    //                             return `${pt.marker} ${pt.seriesName}: ${formatValue(pt.value, fmt, false)}`;
    //                         })
    //                         .join("<br/>"),
    //             },
    //             grid: { ...getStandardGridConfig(rotate, type), right: 60 + 60 * Math.max(0, lineSeries.length - 1) },
    //             xAxis: {
    //                 type: "category",
    //                 data: sortedCats,
    //                 axisLabel: { rotate: rotate ? 45 : 0, formatter: wrapLabel, interval: 0 },
    //             },
    //             yAxis: [{ type: "value" }, ...lineSeries.map(() => ({ type: "value", position: "right" }))],
    //             series: [...barSeries, ...lineSeries],
    //         };
    //     }

    //     /* ────────── BASIC LINE ────────── */
    //     if (type === "Basic Line Chart") {
    //         const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } = mapping;
    //         if (!xValues.length || !yValues.length) return safeAuto();

    //         const { cats, vals } = vectorCatsVals(xValues, yValues);
    //         const sorted = sortData(
    //             cats.map((c, i) => ({ category: c, value: vals[i] })),
    //             sortDirection,
    //             type,
    //             xAxis
    //         );
    //         const catArr = sorted.map((d) => d.category);
    //         const valArr = sorted.map((d) => d.value);
    //         const rotate = shouldRotateLabels(catArr);

    //         return {
    //             ...palette,
    //             tooltip: {
    //                 trigger: "axis",
    //                 formatter: (p) =>
    //                     `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${formatValue(p[0].value, valueFormat, false)}`,
    //             },
    //             grid: getStandardGridConfig(rotate, type),
    //             xAxis: {
    //                 type: "category",
    //                 data: catArr,
    //                 name: xAxis,
    //                 nameLocation: "middle",
    //                 nameGap: rotate ? 85 : 45,
    //                 axisLabel: { rotate: rotate ? 45 : 0, formatter: wrapLabel, interval: 0 },
    //             },
    //             yAxis: {
    //                 type: "value",
    //                 name: yAxis,
    //                 nameLocation: "middle",
    //                 nameGap: 65,
    //                 axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
    //             },
    //             series: [{ name: yAxis, type: "line", data: valArr, smooth: true }],
    //         };
    //     }

    //     /* ────────── PIE ────────── */
    //     if (type === "Pie Chart") {
    //         const { data = [], valueFormat } = mapping;
    //         if (!data.length) return safeAuto();

    //         const sorted = sortData(
    //             data.map((d) => ({ category: d.name, value: +d.value })),
    //             sortDirection,
    //             type,
    //             "category"
    //         );

    //         return {
    //             ...palette,
    //             tooltip: {
    //                 trigger: "item",
    //                 formatter: (p) => `${p.marker} ${p.name}: ${formatValue(p.value, valueFormat, false)}`,
    //             },
    //             legend: {
    //                 orient: "vertical",
    //                 left: "left",
    //                 top: 50,
    //                 type: sorted.length > 10 ? "scroll" : "plain",
    //                 formatter: (n) => (n.length > 15 ? n.slice(0, 15) + "…" : n),
    //             },
    //             series: [
    //                 {
    //                     type: "pie",
    //                     radius: "50%",
    //                     center: ["60%", "55%"],
    //                     data: sorted,
    //                     label: { formatter: (p) => `${p.name}: ${formatValue(p.value, valueFormat)}` },
    //                 },
    //             ],
    //             colorBy: "data",
    //         };
    //     }

    //     /* ────────── fallback ────────── */
    //     return autoOption(type, chartName);
    // };


    /* legacy auto-detect charts (updated to include chart name) */
    const autoOption = (type, chartName = "") => {
        const base = {
            color: chartColors,
            // Add title when chartName is available
            ...(chartName ? {
                title: {
                    text: chartName,
                    left: 'center',
                    textStyle: {
                        fontWeight: 'bold',
                        fontSize: 16
                    }
                }
            } : {})
        };

        if (!results.length) return {
            ...base,
            title: {
                text: chartName || "No data",
                left: 'center',
                textStyle: {
                    fontWeight: 'bold',
                    fontSize: 16
                }
            }
        };

        const keys = Object.keys(results[0]);
        if (keys.length < 2)
            return {
                ...base,
                title: {
                    text: chartName || "Not enough columns",
                    left: 'center',
                    textStyle: {
                        fontWeight: 'bold',
                        fontSize: 16
                    }
                }
            };

        /* 2-column datasets ------------------------------------------------- */
        if (keys.length === 2) {
            const [dim, val] = keys;
            const cats = results.map((d) => String(d[dim]));
            const nums = results.map((d) => Number(d[val]) || 0);

            if (type === "Bar Chart")
                return {
                    ...base,
                    tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
                    xAxis: { type: "category", data: cats },
                    yAxis: { type: "value" },
                    series: [{ name: val, type: "bar", data: nums }],
                    grid: { top: chartName ? '50px' : '10%' }, // Add more space at top if there's a title
                };

            if (type === "Line Chart")
                return {
                    ...base,
                    tooltip: { trigger: "axis" },
                    xAxis: { type: "category", data: cats },
                    yAxis: { type: "value" },
                    series: [{ name: val, type: "line", data: nums, smooth: true }],
                    grid: { top: chartName ? '50px' : '10%' }, // Add more space at top if there's a title
                };

            if (type === "Pie Chart")
                return {
                    ...base,
                    tooltip: { trigger: "item" },
                    legend: { orient: "vertical", left: "left", top: chartName ? '40px' : '10%' },
                    series: [
                        {
                            type: "pie",
                            radius: "50%",
                            data: cats.map((c, i) => ({ name: c, value: nums[i] })),
                        },
                    ],
                };
        }

        /* fallback */
        return {
            ...base,
            title: {
                text: chartName || `${type} unsupported for this dataset`,
                left: 'center',
                textStyle: {
                    fontWeight: 'bold',
                    fontSize: 16
                }
            }
        };
    };

    /* ------------------------------ Export CSV/XLSX ----------------------- */
    const handleExport = (fmt) => {
        if (!results.length) return;
        const ws = XLSX.utils.json_to_sheet(results);
        if (fmt === "csv") {
            const csv = XLSX.utils.sheet_to_csv(ws);
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = Object.assign(document.createElement("a"), {
                href: url,
                download: "export.csv",
            });
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Data");
            XLSX.writeFile(wb, "export.xlsx");
        }
    };

    /* ---------------- basic UI helpers ----------------------------------- */
    const toggleFullScreen = () => {
        if (!fullScreenRef.current) return;
        if (!document.fullscreenElement) {
            fullScreenRef.current
                .requestFullscreen()
                .then(() => setIsFullScreen(true));
        } else {
            document.exitFullscreen().then(() => setIsFullScreen(false));
        }
    };


    const saveQuery = async () => {
        // Prevent saving if the query is empty
        // if (!data.query || !data.query.trim()) {
        //     return;
        // }
        if (isSavedQuery || !data.query?.trim()) return;

        setIsSaving(true); // Set the saving state to true to show loading state

        try {
            const response = await axios.post(`${baseURL}/saveQuery`, {
                userDetails: { adminId: decoded?.adminId },
                dashboardId: id,
                question: data.question, // Include the question here
                query: data.query,
            });

            // console.log('Query saved:', response.data);
            // if (onHistoryAdd && response.data?.historyItem) {
            //     onHistoryAdd(response.data.historyItem);
            // }
            // if (onHistoryAdd && response.data?.historyItem) {
            //     onHistoryAdd(response.data.historyItem);
            // } else {
            //     // fallback while the API rolls out
            //     onHistoryAdd?.({
            //         id: Date.now(),                // temp key
            //         title: data.question,
            //         query: data.query,
            //         timestamp: Date.now()
            //     });
            // }
            // setIsCopiedIns(true); // Mark as saved
            // setTimeout(() => setIsCopiedIns(false), 3000); // Reset after 3 seconds
            setIsSavedQuery(true);
            setIsCopiedIns(false);          // keep copy-insight flag separate

            /* let parent drawer know (first response or duplicate) */
            if (onHistoryAdd && response.data?.historyItem) {
                onHistoryAdd(response.data.historyItem);
            } else {
                // fallback while the API rolls out
                onHistoryAdd?.({
                    id: Date.now(),                // temp key
                    title: data.question,
                    query: data.query,
                    timestamp: Date.now()
                });
            }
        } catch (error) {
            console.error('Error saving query:', error);
            // Handle error, for example, show a notification to the user
        } finally {
            setIsSaving(false); // Reset saving state
        }
    };
    /* ---------------------------- guards --------------------------------- */
    if (!domoResult)
        return <p className="text-sm text-gray-600">No data from AI.</p>;

    // const isBuildingCharts =

    // chartsLoading && (!chart_types.length || !chart_type_mappings.length);
    // build-in-progress flags (separate for charts vs. insights)
    const isBuildingCharts = chartsLoading && !chart_type_mappings.length;
    const isBuildingInsights = chartsLoading && !insightPoints.length
    /* ----------------------------- JSX ----------------------------------- */
    return (
        <div
            ref={fullScreenRef}
            key={uniqueKey}
            className="bg-gray-50 rounded-lg p-3 shadow-sm w-full relative"
        >
            {/* ---- header controls ---- */}
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-800 text-sm">Answer</h3>
                <div className="flex items-center space-x-2">
                    {/* export */}
                    <Tooltip title={isSavedQuery ? "Saved" : "Save Query"}>
                        <button
                            onClick={saveQuery} // Trigger the saveQuery function on click
                            // className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                            disabled={isSavedQuery}
                            className={`p-1.5 border rounded-md ${isSavedQuery
                                ? "text-white bg-green-600 cursor-not-allowed"
                                : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                                }`}
                        >

                            {isSaving ? (
                                <div className="flex items-center">
                                    <span>Saving...</span>
                                </div>
                            ) : isSavedQuery ? (
                                <div className="flex items-center gap-1">
                                    <IconCheck size={16} />
                                    <span>Saved</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-1">
                                    <IconBookmark size={16} />
                                    <span>Save Query</span>
                                </div>
                            )}
                        </button>
                    </Tooltip>
                    <div className="relative" ref={exportDropdownRef}>
                        <Tooltip title="Export Data">
                            <button
                                onClick={() => setIsExportDropdownOpen((o) => !o)}
                                className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition flex items-center"
                            >
                                <IconDownload className="h-4 w-4" />
                                <IconChevronDown className="h-3 w-3 ml-1" />
                            </button>
                        </Tooltip>
                        {isExportDropdownOpen && (
                            <div className="absolute right-0 mt-1 w-48 bg-white border rounded-md shadow-lg z-10">
                                <ul className="py-1 text-sm">
                                    <li>
                                        <button
                                            onClick={() => {
                                                handleExport("csv");
                                                setIsExportDropdownOpen(false);
                                            }}
                                            className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                                        >
                                            Export CSV
                                        </button>
                                    </li>
                                    <li>
                                        <button
                                            onClick={() => {
                                                handleExport("excel");
                                                setIsExportDropdownOpen(false);
                                            }}
                                            className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                                        >
                                            Export Excel
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>
                    {/* fullscreen */}
                    <Tooltip title={isFullScreen ? "Exit Fullscreen" : "Fullscreen"}>
                        <button
                            onClick={toggleFullScreen}
                            className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                        >
                            {isFullScreen ? (
                                <IconArrowsDiagonalMinimize2 className="h-4 w-4" />
                            ) : (
                                <IconArrowsDiagonal className="h-4 w-4" />
                            )}
                        </button>
                    </Tooltip>
                </div>
            </div>

            {/* ---- Table ---- */}
            <div className="bg-white border shadow-sm rounded mb-6">
                <StripedDataGrid
                    rows={rowsDG}
                    columns={columnsDG}
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[5, 10, 25, 50]}
                    autoHeight
                    disableSelectionOnClick
                    disableRowSelectionOnClick
                    rowHeight={40}
                    columnHeaderHeight={48}
                    components={{ Toolbar: GridToolbar }}
                    componentsProps={{
                        toolbar: { showQuickFilter: true, quickFilterProps: { debounceMs: 500 } },
                    }}
                    getRowClassName={(p) => (p.indexRelativeToCurrentPage % 2 === 0 ? "even" : "odd")}
                    sx={{ "& .MuiDataGrid-cell:focus": { outline: "none" } }}
                />
            </div>

            {/* // When loading */}
            {/* {chartsLoading && ( */}
            {  /*
            {(isBuildingCharts || isBuildingInsights) && (
                <div className="bg-white border shadow-sm rounded mb-6 p-4">
                    <div className="flex items-center space-x-3">
                        <div className="relative">
                            <div className="animate-spin h-6 w-6 border-3 border-blue-200 border-t-blue-500 rounded-full"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="h-3 w-3 bg-white rounded-full"></div>
                            </div>
                        </div>
                        <div className="flex-1">
                            <p className="text-gray-700 text-sm font-medium">
                                {isBuildingCharts && isBuildingInsights
                                    ? "Building charts and extracting key insights"
                                    : isBuildingCharts
                                        ? "Building charts"
                                        : "Extracting key insights"}
                                <span className="animate-pulse">…</span>
                            </p>
                        </div>
                    </div>
                </div>
            )}
*/}

            {isBuildingCharts && <TinyLoader msg="Building charts" />}


            {/* // When not loading but no chart data */}
            {/* {!chartsLoading && (!chart_types.length || !chart_type_mappings.length) && ( */}
            {!isBuildingCharts && (!chart_types.length || !chart_type_mappings.length) && (
                <div className="bg-white border shadow-sm rounded mb-6 p-4 text-center">
                    <p className="text-gray-700">No chart data available for this query.</p>
                </div>
            )}
            {/* ---- Charts ---- */}
            {!isBuildingCharts && chart_types.length > 0 && chart_type_mappings.length > 0 && (
                <div className="bg-white border shadow-sm rounded mb-6 p-4">
                    <div className="flex items-center justify-between p-4 border-b border-gray-200">
                        {/* View dropdown */}
                        <div className="relative" ref={viewDropdownRef}>
                            <button
                                onClick={() => setIsViewDropdownOpen(o => !o)}
                                className="flex items-center px-4 py-2 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition"
                            >
                                <IconChartBar size={16} className="mr-2 text-gray-600" />
                                Charts
                                <IconChevronDown size={16} className="ml-2 text-gray-600" />
                            </button>

                            {isViewDropdownOpen && (
                                <div className="absolute left-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                                    <div className="py-1">
                                        {chart_types.map((ct) => (
                                            <button
                                                key={ct}
                                                onClick={() => {
                                                    setChartType(ct);
                                                    setIsViewDropdownOpen(false);
                                                }}
                                                className="block w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 transition"
                                            >
                                                {ct}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Controls on the right side */}
                        <div className="flex items-center space-x-4">

                            {/* Sort Button with Text */}
                            {!noSortButton.includes(chartType) && (
                                <Tooltip title={`Sort ${sortDirection === 'ascending' ? 'Ascending' : 'Descending'}`}>
                                    <button
                                        onClick={() => setSortDirection(sortDirection === 'descending' ? 'ascending' : 'descending')}
                                        className="flex items-center px-4 py-2 text-xs font-medium text-gray-900 bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition"
                                    >
                                        {sortDirection === 'ascending' ? (
                                            <IconSortAscending className="h-4 w-4 mr-2 text-gray-900" />
                                        ) : (
                                            <IconSortDescending className="h-4 w-4 mr-2 text-gray-900" />
                                        )}
                                        SORT
                                    </button>
                                </Tooltip>
                            )}

                            {/* Chart Height Control */}
                            <div className="flex items-center space-x-2">
                                <label className="text-sm text-gray-600">Height:</label>
                                <input
                                    type="range"
                                    min="200"
                                    max="800"
                                    step="50"
                                    value={chartHeight}
                                    onChange={(e) => setChartHeight(parseInt(e.target.value))}
                                    className="w-24"
                                />
                                <span className="text-sm text-gray-600">{chartHeight}px</span>
                            </div>
                        </div>
                    </div>

                    <ReactEcharts
                        key={chartKey}
                        ref={chartRef}
                        option={generateChartOption(chartType)}
                        notMerge
                        style={{
                            height: chartHeight,
                            width: "100%",
                            minHeight: 400, // Ensures minimum visible area
                            maxHeight: 800  // Preoverscroll
                        }}
                        opts={{ renderer: "canvas" }}
                    />
                </div>
            )}


            {/* ---- Insights ----
            {!chartsLoading && insightPoints.length > 0 && (
                <div className="mb-6 px-4">
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center">
                            <IconBulb size={18} className={`mr-2 text-yellow-500`} />
                            <h3 className={`font-medium text-gray-900`}>
                                Key Insights
                            </h3>
                        </div>
                        <Tooltip title={isCopiedIns ? "Copied" : "Copy insights"}>
                            <button
                                onClick={() => {
                                    navigator.clipboard
                                        .writeText(insightPoints.join("\n"))
                                        .then(() => {
                                            setIsCopiedIns(true);
                                            setTimeout(() => setIsCopiedIns(false), 3000);
                                        });
                                }}
                                className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                            >
                                {isCopiedIns ? <IconCheck size={16} /> : <IconCopy size={16} />}
                            </button>
                        </Tooltip>
                    </div>
                    <ul className="list-none space-y-1 text-sm">
                        {insightPoints.map((insight, index) => (
                            <li key={index} className="flex">
                                <span className="text-blue-600 mr-2">-</span>
                                <span>{insight}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )} */}

            {/* ---- Insights ---- */}
            {isBuildingInsights && <TinyLoader msg="Extracting key insights" />}

            {!isBuildingInsights && insightPoints.length > 0 && (
                <div className="mb-6 px-4">
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center">
                            <IconBulb size={18} className="mr-2 text-yellow-500" />
                            <h3 className="font-medium text-gray-900">Key Insights</h3>
                        </div>

                        <Tooltip title={isCopiedIns ? 'Copied' : 'Copy insights'}>
                            <button
                                onClick={() => {
                                    navigator.clipboard
                                        .writeText(insightPoints.join('\n'))
                                        .then(() => {
                                            setIsCopiedIns(true);
                                            setTimeout(() => setIsCopiedIns(false), 3000);
                                        });
                                }}
                                className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                            >
                                {isCopiedIns ? <IconCheck size={16} /> : <IconCopy size={16} />}
                            </button>
                        </Tooltip>
                    </div>

                    <ul className="list-none space-y-1 text-sm">
                        {insightPoints.map((insight, index) => (
                            <li key={index} className="flex">
                                <span className="text-blue-600 mr-2">-</span>
                                <span>{insight}</span>
                            </li>
                        ))}
                    </ul>
                    {/* <ul className="list-none space-y-1 text-sm">
                        {insightPoints.map((insight, idx) => (
                            <li key={idx} className="flex">
                                <span className="text-blue-600 mr-2">-</span>
                                <span>{enhanceInsight(insight)}</span>
                            </li>
                        ))}
                    </ul> */}
                </div>
            )}


            {/* ---- collapsible SQL panel ---- */}
            <div className="border-t">
                <div className="px-4 py-3 flex justify-between items-center text-sm bg-gray-50">
                    <button onClick={() => setIsOpen((o) => !o)} className="flex items-center">
                        <span>View SQL Query</span>
                        {isOpen ? (
                            <IconChevronDown size={18} className="ml-2 text-gray-500" />
                        ) : (
                            <IconChevronRight size={18} className="ml-2 text-gray-500" />
                        )}
                    </button>
                    {isOpen &&
                        (isEditing ? (
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => {
                                        setIsEditing(false);
                                        setEditedQuery(query);
                                    }}
                                    className="p-1.5 border rounded-md text-gray-600 hover:text-red-600 hover:bg-red-50 flex items-center"
                                >
                                    <IconX size={16} className="mr-1" />
                                    Cancel
                                </button>
                                <button
                                    onClick={(e) => {
                                        if (editedQuery.trim()) {
                                            setIsEditing(false);
                                            setIsOpen(false);
                                            //    sendMessage?.(messageIndex, editedQuery);
                                            sendMessage(e, editedQuery);
                                        }
                                    }}
                                    className="p-1.5 border rounded-md text-gray-600 hover:text-green-600 hover:bg-green-50 flex items-center"
                                >
                                    <IconPlayerPlayFilled size={16} className="mr-1" />
                                    Run
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50 flex items-center"
                            >
                                <IconEdit size={16} className="mr-1" />
                                Edit Query
                            </button>
                        ))}
                </div>
                <div
                    className={`transition-all origin-top ${isOpen ? "max-h-[500px] opacity-100 scale-y-100 mb-4" : "max-h-0 opacity-0 scale-y-0"
                        }`}
                >
                    <div className="bg-gray-900 text-gray-100 p-4">
                        {isEditing ? (
                            <textarea
                                value={editedQuery}
                                onChange={(e) => setEditedQuery(e.target.value)}
                                className="w-full h-40 p-2 text-sm font-mono bg-gray-800 text-white rounded-md"
                            />
                        ) : (
                            <ReactMarkdown
                                children={query ? `\`\`\`sql\n${query}\n\`\`\`` : "No query provided."}
                                remarkPlugins={[remarkGfm]}
                                components={{
                                    code({ inline, className, children, ...props }) {
                                        const match = /language-(\w+)/.exec(className || "");
                                        return !inline && match ? (
                                            <SyntaxHighlighter
                                                style={oneDark}
                                                language={match[1]}
                                                PreTag="div"
                                                customStyle={{ background: "transparent", padding: 0 }}
                                                {...props}
                                            >
                                                {String(children).replace(/\n$/, "")}
                                            </SyntaxHighlighter>
                                        ) : (
                                            <code className="bg-gray-800 px-2 py-1 rounded-md" {...props}>
                                                {children}
                                            </code>
                                        );
                                    },
                                }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}



