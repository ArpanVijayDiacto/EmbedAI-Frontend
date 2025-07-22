import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import ReactEcharts from "echarts-for-react";
import { alpha, styled } from "@mui/material/styles";
import { DataGrid, gridClasses, GridToolbar } from "@mui/x-data-grid";
import axios from "axios";
import * as XLSX from "xlsx";
import { Tooltip, Typography } from "@mui/material";
import { useTheme } from '@mui/material/styles';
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
/*                    🎨 runtime palette + fonts                      */
/* ------------------------------------------------------------------ */
const FONT_SIZE = 12;    // axis / legend / tooltip
const TITLE_FONT = 16;    // chart title
const AXIS_LABEL_PAD = 12;    // easier tweak for bottom padding

/* ------------------------------------------------------------------ */
/*                    🔵 colour palette for charts                    */
/* ------------------------------------------------------------------ */
// const chartColors = [
//     "#5470c6",
//     "#91cc75",
//     "#fac858",
//     "#ee6666",
//     "#73c0de",
//     "#3ba272",
//     "#fc8452",
//     "#9a60b4",
//     "#ea7ccc",
// ];

// Pastel variants, auto-switch for dark / light
// keep the *name* chartColors because the rest of the file uses it
const pastelLight = [
    '#6ba4ff', '#8dd6b9', '#ffd97d', '#ff9d8c', '#6cd0f0',
    '#4ab07a', '#ffb27f', '#b28df2', '#f5a1d7'
];
const pastelDark = [
    '#4b74c1', '#5fa36b', '#b49d45', '#b56560', '#4f8ca2',
    '#2f794f', '#c97c4e', '#7d5c99', '#a66c99'
];


const MONTH_NAMES = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

/* ---------- generic label helpers ---------- */
const isNumericLabel = s => /^-?\d+(\.\d+)?$/.test(String(s));

const MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
const monthIdx = s => MONTHS.findIndex(m => m.toLowerCase() === String(s).slice(0, 3).toLowerCase());
const isMonthLabel = s => monthIdx(s) !== -1;

/**
 * natural smart sort
 *   • months ⇒ calendar order
 *   • numeric strings ⇒ numeric
 *   • everything else ⇒ localeCompare
 * dir = "ascending" | "descending"
 */
const smartSort = (arr, dir = 'ascending') => {
    const mult = dir === 'ascending' ? 1 : -1;

    if (arr.every(isMonthLabel))
        return [...arr].sort((a, b) => (monthIdx(a) - monthIdx(b)) * mult);

    if (arr.every(isNumericLabel))
        return [...arr].sort((a, b) => (Number(a) - Number(b)) * mult);

    return [...arr].sort((a, b) => mult * String(a).localeCompare(String(b)));
};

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

    const theme = useTheme();

    /* palette resolved at render-time */
    const paletteColors = useMemo(
        () => (theme.palette.mode === 'dark' ? pastelDark : pastelLight),
        [theme.palette.mode]
    );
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



    // AFTER  ▸ add a 3rd param telling us which axis (x|y) we attach to
    // function autoZoom(categories, rotateLabels = false, axis = 'x') {
    //     if (categories.length <= 20) return [];

    //     const cfg = {
    //         type: 'slider',
    //         show: true,
    //         // bottom: rotateLabels ? 55 : 30,
    //         // height: 16,
    //         bottom: rotateLabels ? 65 : 40,   // ⬅︎ pushes slider 10 px lower
    //         height: 18,
    //         start: 0,
    //         end: Math.min(100, 1500 / categories.length),  // ≈30 bars
    //         zoomLock: false
    //     };
    //     // bind to the right axis
    //     if (axis === 'x') cfg.xAxisIndex = 0;
    //     else cfg.yAxisIndex = 0;

    //     return [cfg];
    // }

    //     /**
    //  * Returns an array with **one** beautified slider if categories > limit.
    //  * Always sits 10 px under the grid; dark translucent rail & handle.
    //  * `axis` is "x" or "y" → assigns the slider to that axis.
    //  */
    //     const autoZoom = (categories = [], rotateLabels = false, axis = 'x', limit = 20) => {
    //         if (categories.length <= limit) return [];

    //         const cfg = {
    //             type: 'slider',
    //             show: true,
    //             bottom: 10,           // under the axis labels
    //             height: 20,
    //             start: 0,
    //             end: Math.min(100, 1500 / categories.length),
    //             zoomLock: false,

    //             // dark theme
    //             borderColor: 'transparent',
    //             fillerColor: theme.palette.mode === 'dark'
    //                 ? 'rgba(120,120,120,0.45)'
    //                 : 'rgba(90,90,90,0.35)',
    //             handleSize: '80%',
    //             handleStyle: { color: theme.palette.mode === 'dark' ? '#888' : '#666' },
    //             textStyle: { color: theme.palette.mode === 'dark' ? '#ccc' : '#555' }
    //         };

    //         if (axis === 'x') cfg.xAxisIndex = 0;
    //         else cfg.yAxisIndex = 0;

    //         return [cfg];
    //     };

    //     /**  append the zoom slider (if any) to the option root  */
    //     const withZoom = (opt, zoomArr) =>
    //         zoomArr.length ? { ...opt, dataZoom: zoomArr } : opt;

    //     /** Returns an ECharts label config that prints the formatted value **inside** the bar. */
    //     function insideBarLabel(format, orient = 'v') {
    //         return {
    //             show: true,
    //             position: orient === 'v' ? 'inside'        // vertical bars
    //                 : 'insideRight',  // horizontal bars
    //             formatter: p => formatValue(p.value, format),
    //             // optional: contrast text colour
    //             // color: '#fff',
    //             color: theme.palette.mode === 'dark' ? '#fff' : '#333',
    //             fontWeight: 'bold'
    //         };
    //     }


    /**
     * Returns **one** beautified slider if `categories.length > limit`.
     * • always horizontal, sits 10 px below the axis labels  
     * • dark translucent rail & handle – auto-tunes for light / dark mode  
     * • binds to the requested axis:  axis === 'x' → xAxisIndex 0, axis === 'y' → yAxisIndex 0
     */
    // const autoZoom = (categories = [], rotateLabels = false, axis = 'x', limit = 20) => {
    //     if (categories.length <= limit) return [];

    //     const cfg = {
    //         type: 'slider',
    //         show: true,
    //         bottom: 0,                         // below axis labels
    //         height: 20,
    //         start: 0,
    //         end: Math.min(100, 1500 / categories.length), // ≈ 30 bars
    //         zoomLock: false,
    //         borderColor: 'transparent',
    //         fillerColor: theme.palette.mode === 'dark'
    //             ? 'rgba(120,120,120,0.45)'
    //             : 'rgba(90,90,90,0.35)',
    //         handleSize: '80%',
    //         handleStyle: { color: theme.palette.mode === 'dark' ? '#888' : '#666' },
    //         textStyle: { color: theme.palette.mode === 'dark' ? '#ccc' : '#555' }
    //     };

    //     if (axis === 'x') cfg.xAxisIndex = 0;
    //     else cfg.yAxisIndex = 0;

    //     return [cfg];
    // };

    /**
 * Returns one beautified slider if categories.length > limit
 *  ─ axis === 'x'  →  horizontal slider  (under x-axis labels)
 *  ─ axis === 'y'  →  vertical   slider  (right of y-axis labels)
 */
    // const autoZoom = (categories = [], rotateLabels = false, axis = 'x', limit = 20) => {
    //     if (categories.length <= limit) return [];

    //     const isX = axis === 'x';

    //     const cfg = {
    //         type: 'slider',
    //         show: true,
    //         start: 0,
    //         end: Math.min(100, 1500 / categories.length),
    //         zoomLock: false,
    //         // dark theme
    //         borderColor: 'transparent',
    //         fillerColor: theme.palette.mode === 'dark'
    //             ? 'rgba(120,120,120,0.45)'
    //             : 'rgba(90,90,90,0.35)',
    //         handleSize: '80%',
    //         handleStyle: { color: theme.palette.mode === 'dark' ? '#888' : '#666' },
    //         textStyle: { color: theme.palette.mode === 'dark' ? '#ccc' : '#555' }
    //     };

    //     if (isX) {
    //         cfg.bottom = 0;                // beneath x-axis labels
    //         cfg.height = 20;
    //         cfg.xAxisIndex = 0;
    //     } else {
    //         cfg.right = 10;                // to the right of y-axis labels
    //         cfg.width = 16;                // thickness of the rail
    //         cfg.height = '80%';             // take most of plot height
    //         cfg.yAxisIndex = 0;
    //     }
    //     return [cfg];
    // };


    //     const autoZoom = (categories = [], rotateLabels = false, axis = 'x', limit = 20) => {
    //     if (categories.length <= limit) return [];

    //     const isX = axis === 'x';
    //     const isDarkMode = theme.palette.mode === 'dark';

    //     const cfg = {
    //         type: 'slider',
    //         show: true,
    //         start: 0,
    //         end: Math.min(100, 1500 / categories.length),
    //         zoomLock: false,

    //         // Improved styling
    //         borderColor: isDarkMode ? '#404040' : '#e0e0e0',
    //         borderWidth: 1,
    //         backgroundColor: isDarkMode ? '#2a2a2a' : '#fafafa',

    //         // Data area (selected range) styling
    //         fillerColor: isDarkMode 
    //             ? 'rgba(64, 158, 255, 0.2)' 
    //             : 'rgba(24, 144, 255, 0.15)',

    //         // Handle styling
    //         handleSize: 14,
    //         handleStyle: {
    //             color: isDarkMode ? '#409eff' : '#1890ff',
    //             borderColor: isDarkMode ? '#409eff' : '#1890ff',
    //             borderWidth: 2,
    //             shadowColor: 'rgba(0, 0, 0, 0.3)',
    //             shadowBlur: 3,
    //             shadowOffsetY: 2
    //         },

    //         // Move area styling (draggable area between handles)
    //         moveHandleStyle: {
    //             color: isDarkMode ? '#409eff' : '#1890ff',
    //             opacity: 0.7
    //         },

    //         // Text styling
    //         textStyle: {
    //             color: isDarkMode ? '#bfbfbf' : '#666666',
    //             fontSize: 11,
    //             fontWeight: 'normal'
    //         },

    //         // Selected area styling
    //         selectedDataBackground: {
    //             lineStyle: {
    //                 color: isDarkMode ? '#409eff' : '#1890ff',
    //                 width: 0.5,
    //                 opacity: 0.8
    //             },
    //             areaStyle: {
    //                 color: isDarkMode ? 'rgba(64, 158, 255, 0.1)' : 'rgba(24, 144, 255, 0.1)'
    //             }
    //         },

    //         // Unselected area styling
    //         dataBackground: {
    //             lineStyle: {
    //                 color: isDarkMode ? '#606060' : '#d9d9d9',
    //                 width: 0.5,
    //                 opacity: 0.5
    //             },
    //             areaStyle: {
    //                 color: isDarkMode ? 'rgba(96, 96, 96, 0.1)' : 'rgba(217, 217, 217, 0.1)'
    //             }
    //         }
    //     };

    //     if (isX) {
    //         // Calculate spacing for x-axis labels first
    //         const maxLabelLength = Math.max(...categories.map(cat => String(cat).length));
    //         let xAxisLabelSpace;

    //         if (rotateLabels) {
    //             // For rotated labels, need more vertical space
    //             xAxisLabelSpace = Math.max(40, Math.min(80, maxLabelLength * 3));
    //         } else {
    //             // For horizontal labels, less space needed
    //             xAxisLabelSpace = Math.max(25, Math.min(40, maxLabelLength * 1.5));
    //         }

    //         // DataZoom goes BELOW the x-axis labels
    //         // Add some buffer space between x-axis labels and dataZoom
    //         const bufferSpace = 10;
    //         cfg.bottom = 5; // Small margin from very bottom
    //         cfg.height = 22;
    //         cfg.xAxisIndex = 0;

    //         // Add some padding to the sides for better appearance
    //         cfg.left = '5%';
    //         cfg.right = '5%';

    //         // Store the spacing info for grid calculation
    //         cfg._xAxisLabelSpace = xAxisLabelSpace;
    //         cfg._bufferSpace = bufferSpace;

    //     } else {
    //         // For Y-axis dataZoom
    //         cfg.right = 15;
    //         cfg.width = 20;
    //         cfg.height = '75%';
    //         cfg.top = '10%';
    //         cfg.yAxisIndex = 0;
    //     }

    //     return [cfg];
    // };


    // Updated autoZoom function (simplified for integration)
    const autoZoom = (categories = [], rotateLabels = false, axis = 'x', limit = 15) => {
        if (categories.length <= limit) return [];

        const isX = axis === 'x';
        const isDarkMode = theme.palette.mode === 'dark';

        const cfg = {
            type: 'slider',
            show: true,
            start: 0,
            end: Math.min(100, 1500 / categories.length),
            zoomLock: false,

            // Improved styling
            borderColor: isDarkMode ? '#404040' : '#e0e0e0',
            borderWidth: 1,
            backgroundColor: isDarkMode ? '#2a2a2a' : '#fafafa',

            fillerColor: isDarkMode
                ? 'rgba(64, 158, 255, 0.2)'
                : 'rgba(24, 144, 255, 0.15)',

            handleSize: 14,
            handleStyle: {
                color: isDarkMode ? '#409eff' : '#1890ff',
                borderColor: isDarkMode ? '#409eff' : '#1890ff',
                borderWidth: 2,
                shadowColor: 'rgba(0, 0, 0, 0.3)',
                shadowBlur: 3,
                shadowOffsetY: 2
            },

            moveHandleStyle: {
                color: isDarkMode ? '#409eff' : '#1890ff',
                opacity: 0.7
            },

            textStyle: {
                color: isDarkMode ? '#bfbfbf' : '#666666',
                fontSize: 11,
                fontWeight: 'normal'
            },

            selectedDataBackground: {
                lineStyle: {
                    color: isDarkMode ? '#409eff' : '#1890ff',
                    width: 0.5,
                    opacity: 0.8
                },
                areaStyle: {
                    color: isDarkMode ? 'rgba(64, 158, 255, 0.1)' : 'rgba(24, 144, 255, 0.1)'
                }
            },

            dataBackground: {
                lineStyle: {
                    color: isDarkMode ? '#606060' : '#d9d9d9',
                    width: 0.5,
                    opacity: 0.5
                },
                areaStyle: {
                    color: isDarkMode ? 'rgba(96, 96, 96, 0.1)' : 'rgba(217, 217, 217, 0.1)'
                }
            }
        };

        if (isX) {
            cfg.bottom = 5; // Close to bottom edge
            cfg.height = 22;
            cfg.xAxisIndex = 0;
            cfg.left = '10%'; // Match your grid left spacing
            cfg.right = '8%';  // Match your grid right spacing
        } else {
            cfg.right = 15;
            cfg.width = 20;
            cfg.height = '75%';
            cfg.top = '10%';
            cfg.yAxisIndex = 0;
        }

        return [cfg];
    };


    // Helper function to calculate grid spacing when using dataZoom
    const calculateGridSpacing = (categories = [], rotateLabels = false, hasDataZoom = false) => {
        if (!hasDataZoom) {
            return {
                left: '5%',
                right: '5%',
                top: '10%',
                bottom: rotateLabels ? '15%' : '10%',
                containLabel: true
            };
        }

        // Calculate space needed for x-axis labels
        const maxLabelLength = Math.max(...categories.map(cat => String(cat).length));
        let xAxisLabelSpace;

        if (rotateLabels) {
            xAxisLabelSpace = Math.max(40, Math.min(80, maxLabelLength * 3));
        } else {
            xAxisLabelSpace = Math.max(25, Math.min(40, maxLabelLength * 1.5));
        }

        // Space for dataZoom component
        const dataZoomSpace = 22;
        const bufferSpace = 10;
        const bottomMargin = 5;

        // Total bottom space needed
        const totalBottomSpace = xAxisLabelSpace + dataZoomSpace + bufferSpace + bottomMargin;

        return {
            left: '5%',
            right: '5%',
            top: '10%',
            bottom: totalBottomSpace,
            containLabel: false // Important: set to false when calculating exact spacing
        };
    };

    /** injects the zoom slider (if any) into the root option  */
    const withZoom = (opt, zoomArr) => (zoomArr.length ? { ...opt, dataZoom: zoomArr } : opt);

    /** ECharts label placed **inside** a bar (auto-contrast) */
    function insideBarLabel(format, orient = 'v') {
        return {
            show: true,
            position: orient === 'v' ? 'inside' : 'insideRight',
            formatter: p => formatValue(p.value, format),
            color: theme.palette.mode === 'dark' ? '#fff' : '#333',
            fontWeight: 'bold'
        };
    }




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
        // return [...data].sort((a, b) =>
        //     isTimeDim ? cmp(a, b, "category") : cmp(a, b, "value")
        // );
        if (isTimeDim) {
            const catsSorted = smartSort(data.map(d => d.category), direction);
            return catsSorted.map(c => data.find(d => d.category === c));
        }
        return [...data].sort((a, b) => cmp(a, b, 'value'));
    };

    // Fix 2: Improve the shouldRotateLabels function to be more robust
    function shouldRotateLabels(labels) {
        // Always rotate if we have more than 8 labels
        if (labels.length > 8) return true;

        // Check if any labels are longer than 10 characters
        return labels.some(label => String(label).length > 10);
    }

    // Fix 3: Make sure chart grid settings are consistent across all charts
    // const getStandardGridConfig = (rotateLabels, chartType) => {
    //     // Base grid config
    //     const baseConfig = {
    //         containLabel: true,
    //     };

    //     // Adjust based on chart type
    //     if (chartType.includes("Horizontal")) {
    //         return {
    //             ...baseConfig,
    //             left: '10%',
    //             right: '8%',
    //             top: 60,
    //             bottom: '10%',
    //         };
    //     } else if (chartType.includes("Vertical") || chartType === "Basic Line Chart") {
    //         return {
    //             ...baseConfig,
    //             left: '10%',
    //             right: '8%',
    //             top: 60,
    //             // bottom: rotateLabels ? '10%' : '15%',
    //             bottom: rotateLabels ? `calc(${AXIS_LABEL_PAD * 6}px)`   // 72 px on rotation
    //                 : `calc(${AXIS_LABEL_PAD * 5}px)`, // 60 px otherwise
    //         };
    //     } else if (chartType === "Pie Chart") {
    //         return {
    //             ...baseConfig,
    //             top: 50,
    //             bottom: 10,
    //         };
    //     } else if (chartType === "Mixed Chart") {
    //         return {
    //             ...baseConfig,
    //             left: '10%',
    //             right: '10%',
    //             top: 80,
    //             bottom: '10%',
    //         };
    //     } else {
    //         return {
    //             ...baseConfig,
    //             left: '8%',
    //             right: '8%',
    //             top: 60,
    //             bottom: '12%',
    //         };
    //     }
    // };

    const getStandardGridConfig = (rotateLabels, chartType, categories = [], hasDataZoom = false) => {
        // Base grid config
        const baseConfig = {
            containLabel: !hasDataZoom, // Use exact spacing when dataZoom is present
        };

        // Calculate dataZoom spacing if needed
        const calculateDataZoomSpacing = () => {
            if (!hasDataZoom) return 0;

            const maxLabelLength = Math.max(...categories.map(cat => String(cat).length));
            let xAxisLabelSpace;

            if (rotateLabels) {
                xAxisLabelSpace = Math.max(60, Math.min(100, maxLabelLength * 3));
            } else {
                xAxisLabelSpace = Math.max(40, Math.min(60, maxLabelLength * 2));
            }

            const dataZoomSpace = 22;
            const bufferSpace = 15;
            const bottomMargin = 5;

            return xAxisLabelSpace + dataZoomSpace + bufferSpace + bottomMargin;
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
            let bottomSpacing;

            if (hasDataZoom) {
                // Use calculated spacing for dataZoom
                bottomSpacing = calculateDataZoomSpacing();
            } else {
                // Use your existing logic
                bottomSpacing = rotateLabels
                    ? `calc(${AXIS_LABEL_PAD * 6}px)`   // 72 px on rotation
                    : `calc(${AXIS_LABEL_PAD * 5}px)`;  // 60 px otherwise
            }

            return {
                ...baseConfig,
                left: '10%',
                right: '8%',
                top: 60,
                bottom: bottomSpacing,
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

    const fontified = (obj = {}) => ({ fontSize: FONT_SIZE, ...obj });


    /* ------------------------------------------------------------------ */
    /*  Chart-option factory – now $ / % aware                            */
    /* ------------------------------------------------------------------ */
    const generateChartOption = (type) => {


        const palette = {
            color: paletteColors,
            textStyle: {
                fontSize: FONT_SIZE,
                fontFamily: 'Inter, sans-serif',
                color: theme.palette.mode === 'dark' ? '#e0e0e0' : '#222'
            }
        };

        /* ------ lookup mapping & tidy chart name ------ */
        const currentMapping = chart_type_mappings.find(m => m.chart_type === type);
        const mapping = currentMapping?.mapping;
        let chartName = currentMapping?.chart_name || '';
        if (chartName) {
            chartName = chartName.replace(/_/g, ' ');
            const byIdx = chartName.indexOf(' by ');
            if (byIdx !== -1) chartName = chartName.substring(0, byIdx);
        }

        /* ------------ shorten long category labels ------------- */
        const wrapLabel = (v) => {
            const s = String(v);
            if (s.length <= 15) return s;
            const cut = s.lastIndexOf(' ', 15) > 0 ? s.lastIndexOf(' ', 15) : 15;
            const first = s.slice(0, cut);
            const rest = s.slice(cut).trim();
            let second = rest.length <= 15 ? rest : `${rest.slice(0, 15).replace(/\s+\S*$/, '')}…`;
            return `${first}\n${second}`;
        };

        /* =====================  MAIN SWITCH  ===================== */
        if (mapping) {

            if (type === 'Vertical Grouped Bar Chart') {
                const { xAxis, series: raw = [], mixedScales = false } = mapping;
                if (!raw.length) return autoOption(type, chartName);

                /* ---- pick the nicer orientation (axisCats vs legendCats) ---- */
                const axisA = raw[0].data.map(d => d.name);
                const legendA = raw.map(s => s.name);
                const axisB = legendA;
                const legendB = axisA;
                const fits = (axis, legend) =>
                    axis.length <= 60 && legend.length <= 20 && axis.length > 1 && legend.length > 1;

                let axisCats, legendCats, variant;
                if (fits(axisA, legendA) && (!fits(axisB, legendB) || axisA.length >= axisB.length)) {
                    axisCats = axisA; legendCats = legendA; variant = 'A';
                } else {
                    axisCats = axisB; legendCats = legendB; variant = 'B';
                }

                axisCats = smartSort(axisCats, sortDirection);
                legendCats = smartSort(legendCats, sortDirection);


                const echartsSeries = legendCats.map((lg, idx) => ({
                    name: lg,
                    type: 'bar',
                    yAxisIndex: mixedScales && idx > 0 ? 1 : 0,
                    format: raw[0].format,
                    data: axisCats.map(cat =>
                        variant === 'A'
                            ? raw.find(s => s.name === lg)?.data.find(d => d.name === cat)?.value ?? 0
                            : raw.find(s => s.name === cat)?.data.find(d => d.name === lg)?.value ?? 0),
                    // label: {                                 // ← TOP, not inside
                    //     show: true,
                    //     position: 'top',
                    //     formatter: p => formatValue(p.value, raw[0].format)
                    // }

                    label: {
                        show: true,
                        position: 'inside',          // ← Changed from 'top' to 'inside'
                        rotate: 90,                  // ← Rotate labels 90 degrees
                        formatter: p => formatValue(p.value, raw[0].format),
                        color: '#000',
                        fontWeight: 'semibold',          // ← Bold text for better readability
                        fontSize: 12                 // ← Appropriate font size
                    }
                }));

                const rotate = shouldRotateLabels(axisCats);
                const zoom = autoZoom(axisCats, rotate, 'x');

                const option = {
                    ...palette,
                    legend: { top: 20, left: 'center' },
                    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                    yAxis: [{
                        type: 'value',
                        name: xAxis,
                        nameLocation: 'middle',
                        nameGap: 65,
                        nameTextStyle: { fontWeight: 'bold', padding: [0, 0, 0, 20] },
                        axisLabel: fontified({ formatter: v => formatValue(v, raw[0].format) })
                    }],
                    xAxis: {
                        type: 'category',
                        name: (mapping.xAxis || mapping.yAxis || ''),
                        nameLocation: 'middle',
                        nameGap: rotate ? 55 : 45,
                        nameTextStyle: { fontWeight: 'bold', padding: [20, 0, 0, 0] },
                        data: axisCats,
                        axisLabel: fontified({
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 20,
                            formatter: wrapLabel,
                            align: 'right'
                        }),
                        axisPointer: { type: 'shadow' }
                    },
                    series: echartsSeries,
                    // grid: getStandardGridConfig(rotate, type)
                    grid: {
                        bottom: 130,
                        right: 50,
                    },
                };
                return withZoom(option, zoom);
            }

            /* ────────────────  HORIZONTAL GROUPED BAR  ─────────────── */
            if (type === 'Horizontal Grouped Bar Chart') {
                const { yAxis, series: raw = [], mixedScales = false } = mapping;
                if (!raw.length) return autoOption(type, chartName);

                const axisA = raw[0].data.map(d => d.name);
                const legendA = raw.map(s => s.name);
                const axisB = legendA;
                const legendB = axisA;
                const fits = (axis, legend) =>
                    axis.length <= 60 && legend.length <= 20 && axis.length > 1 && legend.length > 1;

                let axisCats, legendCats, variant;
                if (fits(axisA, legendA) && (!fits(axisB, legendB) || axisA.length >= axisB.length)) {
                    axisCats = axisA; legendCats = legendA; variant = 'A';
                } else {
                    axisCats = axisB; legendCats = legendB; variant = 'B';
                }

                axisCats = smartSort(axisCats, sortDirection);
                legendCats = smartSort(legendCats, sortDirection);

                const echartsSeries = legendCats.map((lg, idx) => ({
                    name: lg,
                    type: 'bar',
                    xAxisIndex: mixedScales && idx > 0 ? 1 : 0,
                    format: raw[0].format,
                    data: axisCats.map(cat =>
                        variant === 'A'
                            ? raw.find(s => s.name === lg)?.data.find(d => d.name === cat)?.value ?? 0
                            : raw.find(s => s.name === cat)?.data.find(d => d.name === lg)?.value ?? 0),
                    label: insideBarLabel(raw[0].format, 'h')
                }));

                const rotate = shouldRotateLabels(axisCats);
                const zoom = autoZoom(axisCats, rotate, 'y');   // horizontal slider controlling y axis

                const option = {
                    ...palette,
                    legend: { top: 20, left: 'center' },
                    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                    xAxis: [{
                        type: 'value',
                        name: yAxis,
                        nameLocation: 'middle',
                        nameGap: 45,
                        nameTextStyle: { fontWeight: 'bold', padding: [15, 0, 0, 0] },
                        axisLabel: fontified({ formatter: v => formatValue(v, raw[0].format) })
                    }],
                    yAxis: {
                        type: 'category',
                        name: (mapping.xAxis || mapping.yAxis || ''),
                        nameLocation: 'middle',
                        nameGap: rotate ? 80 : 65,
                        nameTextStyle: { fontWeight: 'bold', padding: [0, 0, 50, 0] },
                        data: axisCats,
                        axisLabel: fontified({
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            formatter: wrapLabel
                        })
                    },
                    series: echartsSeries,
                    grid: getStandardGridConfig(rotate, type)
                };
                return withZoom(option, zoom);
            }

            /* ───────────────────  VERTICAL COLUMN  ─────────────────── */
            if (type === 'Vertical Column Chart') {
                const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } = mapping;

                const sorted = sortData(
                    xValues.map((x, i) => ({ category: x, value: Number(yValues[i]) })),
                    sortDirection, type, xAxis
                );
                const cats = sorted.map(d => d.category);
                const vals = sorted.map(d => d.value);
                const rotate = shouldRotateLabels(cats);
                const zoom = autoZoom(cats, rotate, 'x');

                const option = {
                    ...palette,
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: { type: 'shadow' },
                        formatter: p =>
                            `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${formatValue(p[0].value, valueFormat, false)}`
                    },
                    // grid: getStandardGridConfig(rotate, type),
                    grid: {
                        bottom: 130,
                    },
                    xAxis: {
                        type: 'category',
                        name: xAxis,
                        nameLocation: 'middle',
                        nameGap: rotate ? 55 : 45,
                        nameTextStyle: { fontWeight: 'bold', padding: [20, 0, 0, 0] },
                        data: cats,
                        axisLabel: fontified({
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            formatter: wrapLabel,
                            align: 'right'
                        })
                    },
                    yAxis: {
                        type: 'value',
                        name: yAxis,
                        nameLocation: 'middle',
                        nameGap: 65,
                        nameTextStyle: { fontWeight: 'bold', padding: [0, 0, 0, 20] },
                        axisLabel: fontified({ formatter: v => formatValue(v, valueFormat) })
                    },
                    series: [{
                        name: yAxis,
                        type: 'bar',
                        data: vals,
                        label: {
                            show: true,
                            position: 'top',
                            formatter: p => formatValue(p.value, valueFormat)
                        },
                        colorBy: 'data'
                    }]
                };
                return withZoom(option, zoom);
            }

            /* ───────────────────  HORIZONTAL BAR  ─────────────────── */
            if (type === 'Horizontal Bar Chart') {
                const { xAxis, yAxis, xValues = [], yValues = [], valueFormat } = mapping;

                const sorted = sortData(
                    yValues.map((y, i) => ({ category: y, value: Number(xValues[i]) })),
                    sortDirection, type, yAxis
                );
                const cats = sorted.map(d => d.category);
                const vals = sorted.map(d => d.value);
                const rotate = shouldRotateLabels(cats);
                const zoom = autoZoom(cats, rotate, 'y');   // horizontal slider for y-axis categories

                const option = {
                    ...palette,
                    tooltip: {
                        trigger: 'axis',
                        axisPointer: { type: 'shadow' },
                        formatter: p =>
                            `${p[0].marker} ${yAxis}: ${p[0].name}<br/>${xAxis}: ${formatValue(p[0].value, valueFormat, false)}`
                    },
                    // grid: getStandardGridConfig(rotate, type),
                    grid: {
                        bottom: 130,
                        left: 130
                    },
                    xAxis: {
                        type: 'value',
                        name: xAxis,
                        nameLocation: 'middle',
                        nameGap: 45,
                        nameTextStyle: { fontWeight: 'bold', padding: [15, 0, 0, 0] },
                        axisLabel: fontified({ formatter: v => formatValue(v, valueFormat) })
                    },
                    yAxis: {
                        type: 'category',
                        name: yAxis,
                        nameLocation: 'middle',
                        nameGap: rotate ? 55 : 65,
                        // nameTextStyle: { fontWeight: 'bold', padding: [0, 0, 50, 0] },
                        nameTextStyle: { fontWeight: 'bold', padding: [0, 0, 20, 0] },
                        data: cats,
                        axisLabel: fontified({
                            interval: 0,
                            rotate: rotate ? 45 : 0,
                            margin: 16,
                            formatter: wrapLabel
                        })
                    },
                    series: [{
                        name: xAxis,
                        type: 'bar',
                        data: vals,
                        label: {
                            show: true,
                            position: 'right',
                            formatter: p => formatValue(p.value, valueFormat)
                        },
                        colorBy: 'data'
                    }]
                };
                return withZoom(option, zoom);
            }



            // /* ─────────────────────  MULTI-AXIS BAR  ───────────────────── */
            // if (type === "Multi Axis Bar Chart") {
            //     const {
            //         xAxis,
            //         yAxes = [],
            //         yAxisFormats = [],
            //         series = [],
            //         categories: catsFromMap,
            //     } = mapping;

            //     let categories = [];
            //     if (Array.isArray(catsFromMap) && catsFromMap.length) categories = catsFromMap;
            //     else if (series.length && typeof series[0].data[0] === "object")
            //         categories = series[0].data.map((d) => d.name);
            //     else if (results.length) categories = results.map((r) => String(r[xAxis]));
            //     else if (series[0]?.data) categories = series[0].data.map((_, i) => `${i + 1}`);

            //     if (!categories.length || series.length < 2)
            //         return autoOption(type, chartName);

            //     const getVal = (s, cat, idx) =>
            //         typeof s.data[0] === "object"
            //             ? Number(s.data.find((d) => d.name === cat)?.value ?? 0)
            //             : Number(s.data[idx] ?? 0);

            //     const sortedCats = sortData(
            //         categories.map((c, i) => ({
            //             category: c,
            //             value: getVal(series[0], c, i),
            //         })),
            //         sortDirection,

            //         type,
            //         xAxis
            //     ).map((p) => p.category);

            //     const rotate = shouldRotateLabels(sortedCats);
            //     const zoom = autoZoom(sortedCats, rotate, 'x');

            //     const echartsSeries = series.map((s, idx) => ({
            //         name: s.name || yAxes[idx] || `Series ${idx + 1}`,
            //         type: "bar",
            //         format: yAxisFormats[idx],
            //         // yAxisIndex: idx,
            //         yAxisIndex: s.yAxisIndex ?? idx,
            //         data: sortedCats.map((cat, i) => getVal(s, cat, i)),
            //         // label: {
            //         //     show: true,
            //         //     position: "top",
            //         //     formatter: (p) => formatValue(p.value, yAxisFormats[p.seriesIndex])
            //         // },

            //         label: {
            //             show: true,
            //             position: 'inside',          // ← Changed from 'top' to 'inside'
            //             rotate: 90,                  // ← Rotate labels 90 degrees
            //             formatter: (p) => formatValue(p.value, yAxisFormats[p.seriesIndex]),
            //             color: '#000',               
            //             fontWeight: 'semibold',          // ← Bold text for better readability
            //             fontSize: 12                 // ← Appropriate font size
            //         }
            //     }));

            //     // const axisColors = chartColors.slice(0, echartsSeries.length);
            //     const axisColors = paletteColors.slice(0, echartsSeries.length);
            //     const yAxesObj = echartsSeries.map((s, idx) => ({
            //         type: "value",
            //         min : (mapping.yAxisMins?.[idx] ?? 0) >= 0 ? 0 : undefined,
            //         name: s.name.length > 10 ? s.name.slice(0, 10) + "…" : s.name,
            //         nameLocation: "end",
            //         position: idx % 2 ? "right" : "left",
            //         offset: idx > 1 ? 60 * (idx - 1) : 0,
            //         alignTicks: true,
            //         nameTextStyle: {
            //             fontWeight: "bold",
            //             fontSize: 6,
            //             color: axisColors[idx],
            //             overflow: "truncate",
            //             width: 60,
            //         },
            //         axisLine: { show: true, lineStyle: { color: axisColors[idx] } },
            //         axisLabel: {
            //             color: axisColors[idx],
            //             formatter: (v) => formatValue(v, yAxisFormats[idx]),
            //         },
            //     }));

            //     return {
            //         color: axisColors,
            //         legend: { data: echartsSeries.map((s) => s.name), top: 20, left: "center" },
            //         tooltip: {
            //             trigger: "axis",
            //             axisPointer: { type: "shadow" },
            //             formatter: (params) => {
            //                 const lines = params
            //                     .map(
            //                         (p) =>
            //                             `${p.marker} ${p.seriesName}: ${formatValue(
            //                                 p.value,
            //                                 yAxisFormats[p.seriesIndex],
            //                                 false
            //                             )}`
            //                     )
            //                     .join("<br/>");
            //                 return `${params[0].axisValue}<br/>${lines}`;
            //             },
            //         },
            //         // grid: getStandardGridConfig(rotate, type),
            //         grid: {
            //             bottom: 130
            //         },
            //         ...(zoom.length && { dataZoom: zoom }),
            //         xAxis: {
            //             type: "category",
            //             data: sortedCats,
            //             name: xAxis,
            //             nameLocation: "middle",
            //             nameGap: rotate ? 85 : 45,
            //             nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
            //             axisLabel: {
            //                 interval: 0,
            //                 rotate: rotate ? 45 : 0,
            //                 margin: 16,
            //                 formatter: wrapLabel,
            //                 align: "right",
            //             },
            //             axisPointer: { type: "shadow" },
            //         },
            //         yAxis: yAxesObj,
            //         series: echartsSeries,
            //     };
            // }

            /* ─────────────────────  MULTI-AXIS BAR  ───────────────────── */
            // if (type === "Multi Axis Bar Chart") {
            //     const {
            //         xAxis,
            //         yAxes = [],
            //         yAxisFormats = [],
            //         series = [],
            //         categories: catsFromMap,
            //         yAxisMins = [] // ← Add this from backend
            //     } = mapping;

            //     let categories = [];
            //     if (Array.isArray(catsFromMap) && catsFromMap.length) categories = catsFromMap;
            //     else if (series.length && typeof series[0].data[0] === "object")
            //         categories = series[0].data.map((d) => d.name);
            //     else if (results.length) categories = results.map((r) => String(r[xAxis]));
            //     else if (series[0]?.data) categories = series[0].data.map((_, i) => `${i + 1}`);

            //     if (!categories.length || series.length < 2)
            //         return autoOption(type, chartName);

            //     const getVal = (s, cat, idx) =>
            //         typeof s.data[0] === "object"
            //             ? Number(s.data.find((d) => d.name === cat)?.value ?? 0)
            //             : Number(s.data[idx] ?? 0);

            //     const sortedCats = sortData(
            //         categories.map((c, i) => ({
            //             category: c,
            //             value: getVal(series[0], c, i),
            //         })),
            //         sortDirection,
            //         type,
            //         xAxis
            //     ).map((p) => p.category);

            //     const rotate = shouldRotateLabels(sortedCats);
            //     const zoom = autoZoom(sortedCats, rotate, 'x');

            //     // ← KEY FIX: Determine if we're using single axis
            //     const useSingleAxis = yAxes.length === 1;

            //     const echartsSeries = series.map((s, idx) => ({
            //         name: s.name || yAxes[useSingleAxis ? 0 : idx] || `Series ${idx + 1}`,
            //         type: "bar",
            //         format: yAxisFormats[useSingleAxis ? 0 : idx],
            //         // ← KEY FIX: Use the yAxisIndex from backend, but default to 0 if single axis
            //         yAxisIndex: useSingleAxis ? 0 : (s.yAxisIndex ?? idx),
            //         data: sortedCats.map((cat, i) => getVal(s, cat, i)),
            //         label: {
            //             show: true,
            //             position: 'inside',
            //             rotate: 90,
            //             formatter: (p) => formatValue(p.value, yAxisFormats[useSingleAxis ? 0 : p.seriesIndex]),
            //             color: '#000',
            //             fontWeight: 'semibold',
            //             fontSize: 12
            //         }
            //     }));

            //     const axisColors = paletteColors.slice(0, echartsSeries.length);

            //     // ← KEY FIX: Create axes based on whether we're using single or multiple
            //     const yAxesObj = useSingleAxis ? 
            //         // Single axis - all series share same scale
            //         [{
            //             type: "value",
            //             min: Math.min(...yAxisMins) >= 0 ? 0 : undefined, // ← Use min from all series
            //             name: yAxes[0].length > 10 ? yAxes[0].slice(0, 10) + "…" : yAxes[0],
            //             nameLocation: "end",
            //             position: "left",
            //             alignTicks: true,
            //             nameTextStyle: {
            //                 fontWeight: "bold",
            //                 fontSize: 12,
            //                 color: "#333", // ← Use neutral color for shared axis
            //                 overflow: "truncate",
            //                 width: 60,
            //             },
            //             axisLine: { show: true, lineStyle: { color: "#333" } }, // ← Neutral color
            //             axisLabel: {
            //                 color: "#333", // ← Neutral color
            //                 formatter: (v) => formatValue(v, yAxisFormats[0]),
            //             },
            //         }] :
            //         // Multiple axes - each series gets its own scale
            //         echartsSeries.map((s, idx) => ({
            //             type: "value",
            //             min: (yAxisMins[idx] ?? 0) >= 0 ? 0 : undefined,
            //             name: s.name.length > 10 ? s.name.slice(0, 10) + "…" : s.name,
            //             nameLocation: "end",
            //             position: idx % 2 ? "right" : "left",
            //             offset: idx > 1 ? 60 * (idx - 1) : 0,
            //             alignTicks: true,
            //             nameTextStyle: {
            //                 fontWeight: "bold",
            //                 fontSize: 12,
            //                 color: axisColors[idx],
            //                 overflow: "truncate",
            //                 width: 60,
            //             },
            //             axisLine: { show: true, lineStyle: { color: axisColors[idx] } },
            //             axisLabel: {
            //                 color: axisColors[idx],
            //                 formatter: (v) => formatValue(v, yAxisFormats[idx]),
            //             },
            //         }));

            //     return {
            //         color: axisColors,
            //         legend: { data: echartsSeries.map((s) => s.name), top: 20, left: "center" },
            //         tooltip: {
            //             trigger: "axis",
            //             axisPointer: { type: "shadow" },
            //             formatter: (params) => {
            //                 const lines = params
            //                     .map(
            //                         (p) =>
            //                             `${p.marker} ${p.seriesName}: ${formatValue(
            //                                 p.value,
            //                                 yAxisFormats[useSingleAxis ? 0 : p.seriesIndex],
            //                                 false
            //                             )}`
            //                     )
            //                     .join("<br/>");
            //                 return `${params[0].axisValue}<br/>${lines}`;
            //             },
            //         },
            //         grid: {
            //             bottom: 130
            //         },
            //         ...(zoom.length && { dataZoom: zoom }),
            //         xAxis: {
            //             type: "category",
            //             data: sortedCats,
            //             name: xAxis,
            //             nameLocation: "middle",
            //             nameGap: rotate ? 85 : 45,
            //             nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
            //             axisLabel: {
            //                 interval: 0,
            //                 rotate: rotate ? 45 : 0,
            //                 margin: 16,
            //                 formatter: wrapLabel,
            //                 align: "right",
            //             },
            //             axisPointer: { type: "shadow" },
            //         },
            //         yAxis: yAxesObj,
            //         series: echartsSeries,
            //     };
            // }
            /* ─────────────────────  MULTI-AXIS BAR  ───────────────────── */
            // if (type === "Multi Axis Bar Chart") {
            //     const {
            //         xAxis,
            //         yAxes = [],
            //         yAxisFormats = [],
            //         series = [],
            //         categories: catsFromMap,
            //         yAxisMins = []
            //     } = mapping;

            //     let categories = [];
            //     if (Array.isArray(catsFromMap) && catsFromMap.length) categories = catsFromMap;
            //     else if (series.length && typeof series[0].data[0] === "object")
            //         categories = series[0].data.map((d) => d.name);
            //     else if (results.length) categories = results.map((r) => String(r[xAxis]));
            //     else if (series[0]?.data) categories = series[0].data.map((_, i) => `${i + 1}`);

            //     if (!categories.length || series.length < 2)
            //         return autoOption(type, chartName);

            //     const getVal = (s, cat, idx) =>
            //         typeof s.data[0] === "object"
            //             ? Number(s.data.find((d) => d.name === cat)?.value ?? 0)
            //             : Number(s.data[idx] ?? 0);

            //     const sortedCats = sortData(
            //         categories.map((c, i) => ({
            //             category: c,
            //             value: getVal(series[0], c, i),
            //         })),
            //         sortDirection,
            //         type,
            //         xAxis
            //     ).map((p) => p.category);

            //     const rotate = shouldRotateLabels(sortedCats);
            //     const zoom = autoZoom(sortedCats, rotate, 'x');

            //     // ← KEY FIX: Calculate max values and group by scale
            //     const seriesWithStats = series.map((s, idx) => {
            //         const values = sortedCats.map((cat, i) => getVal(s, cat, i));
            //         const maxVal = Math.max(...values);
            //         const avgVal = values.reduce((a, b) => a + b, 0) / values.length;

            //         return {
            //             series: s,
            //             originalIndex: idx,
            //             maxValue: maxVal,
            //             avgValue: avgVal,
            //             scale: maxVal >= 1000000 ? 'millions' : maxVal >= 1000 ? 'thousands' : 'units'
            //         };
            //     });

            //     // ← KEY FIX: Group series by scale, then sort by value within each scale
            //     const scaleGroups = {
            //         millions: seriesWithStats.filter(s => s.scale === 'millions').sort((a, b) => b.maxValue - a.maxValue),
            //         thousands: seriesWithStats.filter(s => s.scale === 'thousands').sort((a, b) => b.maxValue - a.maxValue),
            //         units: seriesWithStats.filter(s => s.scale === 'units').sort((a, b) => b.maxValue - a.maxValue)
            //     };

            //     // ← KEY FIX: Assign axis indices based on scale groups
            //     const seriesWithAxisAssignment = [];
            //     let currentAxisIndex = 0;

            //     // Process each scale group
            //     ['millions', 'thousands', 'units'].forEach(scale => {
            //         if (scaleGroups[scale].length > 0) {
            //             // All series in same scale group share the same axis
            //             scaleGroups[scale].forEach((seriesInfo, groupIndex) => {
            //                 seriesWithAxisAssignment.push({
            //                     ...seriesInfo,
            //                     yAxisIndex: currentAxisIndex
            //                 });
            //             });
            //             currentAxisIndex++;
            //         }
            //     });

            //     const useSingleAxis = yAxes.length === 1;

            //     // ← KEY FIX: Create series with proper axis assignment
            //     const echartsSeries = seriesWithAxisAssignment.map((seriesInfo) => {
            //         const s = seriesInfo.series;
            //         const originalIdx = seriesInfo.originalIndex;

            //         return {
            //             name: s.name || yAxes[useSingleAxis ? 0 : originalIdx] || `Series ${originalIdx + 1}`,
            //             type: "bar",
            //             format: yAxisFormats[useSingleAxis ? 0 : originalIdx],
            //             yAxisIndex: useSingleAxis ? 0 : seriesInfo.yAxisIndex,
            //             data: sortedCats.map((cat, i) => getVal(s, cat, i)),
            //             label: {
            //                 show: true,
            //                 position: 'inside',
            //                 rotate: 90,
            //                 formatter: (p) => formatValue(p.value, yAxisFormats[useSingleAxis ? 0 : originalIdx]),
            //                 color: '#000',
            //                 fontWeight: 'semibold',
            //                 fontSize: 12
            //             }
            //         };
            //     });

            //     const axisColors = paletteColors.slice(0, Math.min(3, series.length));

            //     // ← KEY FIX: Create axes for each scale group
            //     const yAxesObj = useSingleAxis ? 
            //         [{
            //             type: "value",
            //             min: Math.min(...yAxisMins) >= 0 ? 0 : undefined,
            //             name: yAxes[0].length > 10 ? yAxes[0].slice(0, 10) + "…" : yAxes[0],
            //             nameLocation: "end",
            //             position: "left",
            //             alignTicks: true,
            //             nameTextStyle: {
            //                 fontWeight: "bold",
            //                 fontSize: 12,
            //                 color: "#333",
            //                 overflow: "truncate",
            //                 width: 60,
            //             },
            //             axisLine: { show: true, lineStyle: { color: "#333" } },
            //             axisLabel: {
            //                 color: "#333",
            //                 formatter: (v) => formatValue(v, yAxisFormats[0]),
            //             },
            //         }] :
            //         // Create axes for each scale group
            //         Array.from(new Set(seriesWithAxisAssignment.map(s => s.yAxisIndex))).map((axisIndex) => {
            //             const seriesInThisAxis = seriesWithAxisAssignment.filter(s => s.yAxisIndex === axisIndex);
            //             const representativeSeries = seriesInThisAxis[0]; // Use first series for axis naming
            //             const originalIdx = representativeSeries.originalIndex;

            //             // Create axis name based on scale
            //             let axisName = representativeSeries.scale === 'millions' ? 'Values (M)' : 
            //                           representativeSeries.scale === 'thousands' ? 'Values (K)' : 'Values';

            //             return {
            //                 type: "value",
            //                 min: (yAxisMins[originalIdx] ?? 0) >= 0 ? 0 : undefined,
            //                 name: axisName,
            //                 nameLocation: "end",
            //                 position: axisIndex % 2 ? "right" : "left",
            //                 offset: axisIndex > 1 ? 60 : 0,
            //                 alignTicks: true,
            //                 nameTextStyle: {
            //                     fontWeight: "bold",
            //                     fontSize: 12,
            //                     color: axisColors[axisIndex],
            //                     overflow: "truncate",
            //                     width: 60,
            //                 },
            //                 axisLine: { show: true, lineStyle: { color: axisColors[axisIndex] } },
            //                 axisLabel: {
            //                     color: axisColors[axisIndex],
            //                     formatter: (v) => formatValue(v, yAxisFormats[originalIdx]),
            //                 },
            //             };
            //         });

            //     return {
            //         color: axisColors,
            //         legend: { data: echartsSeries.map((s) => s.name), top: 20, left: "center" },
            //         tooltip: {
            //             trigger: "axis",
            //             axisPointer: { type: "shadow" },
            //             formatter: (params) => {
            //                 const lines = params
            //                     .map((p) => {
            //                         const seriesInfo = seriesWithAxisAssignment.find(s => s.series.name === p.seriesName);
            //                         const originalIdx = seriesInfo ? seriesInfo.originalIndex : 0;
            //                         return `${p.marker} ${p.seriesName}: ${formatValue(
            //                             p.value,
            //                             yAxisFormats[useSingleAxis ? 0 : originalIdx],
            //                             false
            //                         )}`;
            //                     })
            //                     .join("<br/>");
            //                 return `${params[0].axisValue}<br/>${lines}`;
            //             },
            //         },
            //         grid: {
            //             bottom: 130
            //         },
            //         ...(zoom.length && { dataZoom: zoom }),
            //         xAxis: {
            //             type: "category",
            //             data: sortedCats,
            //             name: xAxis,
            //             nameLocation: "middle",
            //             nameGap: rotate ? 85 : 45,
            //             nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
            //             axisLabel: {
            //                 interval: 0,
            //                 rotate: rotate ? 45 : 0,
            //                 margin: 16,
            //                 formatter: wrapLabel,
            //                 align: "right",
            //             },
            //             axisPointer: { type: "shadow" },
            //         },
            //         yAxis: yAxesObj,
            //         series: echartsSeries,
            //     };
            // }

            /* ─────────────────────  MULTI-AXIS BAR  ───────────────────── */
            // if (type === "Multi Axis Bar Chart") {
            //     const {
            //         xAxis,
            //         yAxes = [],
            //         yAxisFormats = [],
            //         series = [],
            //         categories: catsFromMap,
            //         yAxisMins = []
            //     } = mapping;

            //     let categories = [];
            //     if (Array.isArray(catsFromMap) && catsFromMap.length) categories = catsFromMap;
            //     else if (series.length && typeof series[0].data[0] === "object")
            //         categories = series[0].data.map((d) => d.name);
            //     else if (results.length) categories = results.map((r) => String(r[xAxis]));
            //     else if (series[0]?.data) categories = series[0].data.map((_, i) => `${i + 1}`);

            //     if (!categories.length || series.length < 2)
            //         return autoOption(type, chartName);

            //     const getVal = (s, cat, idx) =>
            //         typeof s.data[0] === "object"
            //             ? Number(s.data.find((d) => d.name === cat)?.value ?? 0)
            //             : Number(s.data[idx] ?? 0);

            //     const sortedCats = sortData(
            //         categories.map((c, i) => ({
            //             category: c,
            //             value: getVal(series[0], c, i),
            //         })),
            //         sortDirection,
            //         type,
            //         xAxis
            //     ).map((p) => p.category);

            //     const rotate = shouldRotateLabels(sortedCats);
            //     const zoom = autoZoom(sortedCats, rotate, 'x');

            //     // ← KEY FIX: Calculate max values and group by scale
            //     const seriesWithStats = series.map((s, idx) => {
            //         const values = sortedCats.map((cat, i) => getVal(s, cat, i));
            //         const maxVal = Math.max(...values);
            //         const avgVal = values.reduce((a, b) => a + b, 0) / values.length;

            //         // ← IMPROVED: Better scale detection based on typical values, not just max
            //         const typicalVal = Math.max(maxVal, avgVal);
            //         let scale, scaleLabel;

            //         if (typicalVal >= 1000000) {
            //             scale = 'millions';
            //             scaleLabel = 'M';
            //         } else if (typicalVal >= 1000) {
            //             scale = 'thousands'; 
            //             scaleLabel = 'K';
            //         } else {
            //             scale = 'units';
            //             scaleLabel = '';
            //         }

            //         return {
            //             series: s,
            //             originalIndex: idx,
            //             maxValue: maxVal,
            //             avgValue: avgVal,
            //             scale: scale,
            //             scaleLabel: scaleLabel
            //         };
            //     });

            //     // ← IMPROVED: Group series by scale, then sort by value within each scale
            //     const scaleGroups = {
            //         millions: seriesWithStats.filter(s => s.scale === 'millions').sort((a, b) => b.maxValue - a.maxValue),
            //         thousands: seriesWithStats.filter(s => s.scale === 'thousands').sort((a, b) => b.maxValue - a.maxValue),
            //         units: seriesWithStats.filter(s => s.scale === 'units').sort((a, b) => b.maxValue - a.maxValue)
            //     };

            //     // ← DEBUG: Log the scale groupings to help debug
            //     console.log('Scale groupings:', {
            //         millions: scaleGroups.millions.map(s => ({ name: s.series.name, maxValue: s.maxValue })),
            //         thousands: scaleGroups.thousands.map(s => ({ name: s.series.name, maxValue: s.maxValue })),
            //         units: scaleGroups.units.map(s => ({ name: s.series.name, maxValue: s.maxValue }))
            //     });

            //     // ← KEY FIX: Assign axis indices based on scale groups
            //     const seriesWithAxisAssignment = [];
            //     let currentAxisIndex = 0;

            //     // Process each scale group
            //     ['millions', 'thousands', 'units'].forEach(scale => {
            //         if (scaleGroups[scale].length > 0) {
            //             // All series in same scale group share the same axis
            //             scaleGroups[scale].forEach((seriesInfo, groupIndex) => {
            //                 seriesWithAxisAssignment.push({
            //                     ...seriesInfo,
            //                     yAxisIndex: currentAxisIndex
            //                 });
            //             });
            //             currentAxisIndex++;
            //         }
            //     });

            //     const useSingleAxis = yAxes.length === 1;

            //     // ← FIXED: Create axis color mapping - each axis gets color from the most appropriate series
            //     const axisColorMapping = new Map();

            //     // For each unique axis, assign the color strategically
            //     const uniqueAxes = [...new Set(seriesWithAxisAssignment.map(s => s.yAxisIndex))];

            //     uniqueAxes.forEach(axisIndex => {
            //         // Find all series that use this axis
            //         const seriesOnThisAxis = seriesWithAxisAssignment.filter(s => s.yAxisIndex === axisIndex);

            //         if (seriesOnThisAxis.length > 0) {
            //             if (seriesOnThisAxis.length === 1) {
            //                 // Single series on this axis - use its color
            //                 axisColorMapping.set(axisIndex, paletteColors[seriesOnThisAxis[0].originalIndex]);
            //             } else {
            //                 // Multiple series on this axis - use the first series color (lowest original index)
            //                 const firstSeries = seriesOnThisAxis.sort((a, b) => a.originalIndex - b.originalIndex)[0];
            //                 axisColorMapping.set(axisIndex, paletteColors[firstSeries.originalIndex]);
            //             }
            //         }
            //     });

            //     // ← KEY FIX: Create series with proper axis assignment
            //     const echartsSeries = seriesWithAxisAssignment.map((seriesInfo) => {
            //         const s = seriesInfo.series;
            //         const originalIdx = seriesInfo.originalIndex;

            //         return {
            //             name: s.name || yAxes[useSingleAxis ? 0 : originalIdx] || `Series ${originalIdx + 1}`,
            //             type: "bar",
            //             format: yAxisFormats[useSingleAxis ? 0 : originalIdx],
            //             yAxisIndex: useSingleAxis ? 0 : seriesInfo.yAxisIndex,
            //             data: sortedCats.map((cat, i) => getVal(s, cat, i)),
            //             label: {
            //                 show: true,
            //                 position: 'inside',
            //                 rotate: 90,
            //                 formatter: (p) => formatValue(p.value, yAxisFormats[useSingleAxis ? 0 : originalIdx]),
            //                 color: '#000',
            //                 fontWeight: 'semibold',
            //                 fontSize: 12
            //             }
            //         };
            //     });

            //     // const axisColors = paletteColors.slice(0, Math.min(3, series.length));

            //     const seriesColors = paletteColors.slice(0, seriesWithAxisAssignment.length);
            //     // ← KEY FIX: Create axes for each scale group with correct colors
            //     const yAxesObj = useSingleAxis ? 
            //         [{
            //             type: "value",
            //             min: Math.min(...yAxisMins) >= 0 ? 0 : undefined,
            //             name: yAxes[0].length > 10 ? yAxes[0].slice(0, 10) + "…" : yAxes[0],
            //             nameLocation: "end",
            //             position: "left",
            //             alignTicks: true,
            //             nameTextStyle: {
            //                 fontWeight: "bold",
            //                 fontSize: 12,
            //                 color: "#333",
            //                 overflow: "truncate",
            //                 width: 60,
            //             },
            //             axisLine: { show: true, lineStyle: { color: "#333" } },
            //             axisLabel: {
            //                 color: "#333",
            //                 formatter: (v) => formatValue(v, yAxisFormats[0]),
            //             },
            //         }] :
            //         // Create axes for each scale group with correct colors
            //         Array.from(new Set(seriesWithAxisAssignment.map(s => s.yAxisIndex))).map((axisIndex) => {
            //             const seriesInThisAxis = seriesWithAxisAssignment.filter(s => s.yAxisIndex === axisIndex);
            //             const representativeSeries = seriesInThisAxis[0]; // Use first series for axis naming
            //             const originalIdx = representativeSeries.originalIndex;

            //             // ← FIXED: Get the correct color for this axis
            //             const axisColor = axisColorMapping.get(axisIndex) || axisColors[axisIndex];

            //             // ← IMPROVED: Create axis name based on the series in this axis
            //             const seriesNamesInAxis = seriesInThisAxis.map(s => s.series.name || yAxes[s.originalIndex] || `Series ${s.originalIndex + 1}`);
            //             const scaleLabel = representativeSeries.scaleLabel;

            //             let axisName;
            //             if (seriesNamesInAxis.length === 1) {
            //                 // Single series on this axis - use series name with scale
            //                 const singleName = seriesNamesInAxis[0];
            //                 axisName = scaleLabel ? `${singleName} (${scaleLabel})` : singleName;
            //             } else {
            //                 // Multiple series on this axis - use generic name with scale
            //                 axisName = scaleLabel ? `Values (${scaleLabel})` : 'Values';
            //             }

            //             // Truncate if too long
            //             if (axisName.length > 15) {
            //                 axisName = axisName.substring(0, 12) + '...';
            //             }

            //             return {
            //                 type: "value",
            //                 min: (yAxisMins[originalIdx] ?? 0) >= 0 ? 0 : undefined,
            //                 name: axisName,
            //                 nameLocation: "end",
            //                 position: axisIndex % 2 ? "right" : "left",
            //                 offset: axisIndex > 1 ? 60 : 0,
            //                 alignTicks: true,
            //                 nameTextStyle: {
            //                     fontWeight: "bold",
            //                     fontSize: 12,
            //                     color: axisColor,
            //                     overflow: "truncate",
            //                     width: 60,
            //                 },
            //                 axisLine: { show: true, lineStyle: { color: axisColor } },
            //                 axisLabel: {
            //                     color: axisColor,
            //                     formatter: (v) => formatValue(v, yAxisFormats[originalIdx]),
            //                 },
            //             };
            //         });

            //     return {
            //         color: axisColors,
            //         legend: { data: echartsSeries.map((s) => s.name), top: 20, left: "center" },
            //         tooltip: {
            //             trigger: "axis",
            //             axisPointer: { type: "shadow" },
            //             formatter: (params) => {
            //                 const lines = params
            //                     .map((p) => {
            //                         const seriesInfo = seriesWithAxisAssignment.find(s => s.series.name === p.seriesName);
            //                         const originalIdx = seriesInfo ? seriesInfo.originalIndex : 0;
            //                         return `${p.marker} ${p.seriesName}: ${formatValue(
            //                             p.value,
            //                             yAxisFormats[useSingleAxis ? 0 : originalIdx],
            //                             false
            //                         )}`;
            //                     })
            //                     .join("<br/>");
            //                 return `${params[0].axisValue}<br/>${lines}`;
            //             },
            //         },
            //         grid: {
            //             bottom: 130
            //         },
            //         ...(zoom.length && { dataZoom: zoom }),
            //         xAxis: {
            //             type: "category",
            //             data: sortedCats,
            //             name: xAxis,
            //             nameLocation: "middle",
            //             nameGap: rotate ? 85 : 45,
            //             nameTextStyle: { fontWeight: "bold", padding: [20, 0, 0, 0] },
            //             axisLabel: {
            //                 interval: 0,
            //                 rotate: rotate ? 45 : 0,
            //                 margin: 16,
            //                 formatter: wrapLabel,
            //                 align: "right",
            //             },
            //             axisPointer: { type: "shadow" },
            //         },
            //         yAxis: yAxesObj,
            //         series: echartsSeries,
            //     };
            // }

            /* ─────────────────────  MULTI-AXIS BAR  ───────────────────── */
            if (type === "Multi Axis Bar Chart") {
                const {
                    xAxis,
                    yAxes = [],
                    yAxisFormats = [],
                    series = [],
                    categories: catsFromMap,
                    yAxisMins = []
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
                const zoom = autoZoom(sortedCats, rotate, 'x');

                // ← KEY FIX: Calculate max values and group by scale
                const seriesWithStats = series.map((s, idx) => {
                    const values = sortedCats.map((cat, i) => getVal(s, cat, i));
                    const maxVal = Math.max(...values);
                    const avgVal = values.reduce((a, b) => a + b, 0) / values.length;

                    // ← IMPROVED: Better scale detection based on typical values, not just max
                    const typicalVal = Math.max(maxVal, avgVal);
                    let scale, scaleLabel;

                    if (typicalVal >= 1000000) {
                        scale = 'millions';
                        scaleLabel = 'M';
                    } else if (typicalVal >= 1000) {
                        scale = 'thousands';
                        scaleLabel = 'K';
                    } else {
                        scale = 'units';
                        scaleLabel = '';
                    }

                    return {
                        series: s,
                        originalIndex: idx,
                        maxValue: maxVal,
                        avgValue: avgVal,
                        scale: scale,
                        scaleLabel: scaleLabel
                    };
                });

                // ← IMPROVED: Group series by scale, then sort by value within each scale
                const scaleGroups = {
                    millions: seriesWithStats.filter(s => s.scale === 'millions').sort((a, b) => b.maxValue - a.maxValue),
                    thousands: seriesWithStats.filter(s => s.scale === 'thousands').sort((a, b) => b.maxValue - a.maxValue),
                    units: seriesWithStats.filter(s => s.scale === 'units').sort((a, b) => b.maxValue - a.maxValue)
                };

                // ← DEBUG: Log the scale groupings to help debug
                console.log('Scale groupings:', {
                    millions: scaleGroups.millions.map(s => ({ name: s.series.name, maxValue: s.maxValue })),
                    thousands: scaleGroups.thousands.map(s => ({ name: s.series.name, maxValue: s.maxValue })),
                    units: scaleGroups.units.map(s => ({ name: s.series.name, maxValue: s.maxValue }))
                });

                // ← KEY FIX: Assign axis indices based on scale groups
                const seriesWithAxisAssignment = [];
                let currentAxisIndex = 0;

                // Process each scale group
                ['millions', 'thousands', 'units'].forEach(scale => {
                    if (scaleGroups[scale].length > 0) {
                        // All series in same scale group share the same axis
                        scaleGroups[scale].forEach((seriesInfo, groupIndex) => {
                            seriesWithAxisAssignment.push({
                                ...seriesInfo,
                                yAxisIndex: currentAxisIndex
                            });
                        });
                        currentAxisIndex++;
                    }
                });

                const useSingleAxis = yAxes.length === 1;

                // ← FIXED: Create axis color mapping - each axis gets color from the most appropriate series
                const axisColorMapping = new Map();

                // For each unique axis, assign the color strategically
                const uniqueAxes = [...new Set(seriesWithAxisAssignment.map(s => s.yAxisIndex))];

                uniqueAxes.forEach(axisIndex => {
                    // Find all series that use this axis
                    const seriesOnThisAxis = seriesWithAxisAssignment.filter(s => s.yAxisIndex === axisIndex);

                    if (seriesOnThisAxis.length > 0) {
                        if (seriesOnThisAxis.length === 1) {
                            // Single series on this axis - use its color
                            axisColorMapping.set(axisIndex, paletteColors[seriesOnThisAxis[0].originalIndex]);
                        } else {
                            // Multiple series on this axis - use the first series color (lowest original index)
                            const firstSeries = seriesOnThisAxis.sort((a, b) => a.originalIndex - b.originalIndex)[0];
                            axisColorMapping.set(axisIndex, paletteColors[firstSeries.originalIndex]);
                        }
                    }
                });

                // ← KEY FIX: Create series with proper axis assignment
                const echartsSeries = seriesWithAxisAssignment.map((seriesInfo) => {
                    const s = seriesInfo.series;
                    const originalIdx = seriesInfo.originalIndex;

                    return {
                        name: s.name || yAxes[useSingleAxis ? 0 : originalIdx] || `Series ${originalIdx + 1}`,
                        type: "bar",
                        format: yAxisFormats[useSingleAxis ? 0 : originalIdx],
                        yAxisIndex: useSingleAxis ? 0 : seriesInfo.yAxisIndex,
                        data: sortedCats.map((cat, i) => getVal(s, cat, i)),
                        label: {
                            show: true,
                            position: 'inside',
                            rotate: 90,
                            formatter: (p) => formatValue(p.value, yAxisFormats[useSingleAxis ? 0 : originalIdx]),
                            color: '#000',
                            fontWeight: 'semibold',
                            fontSize: 12
                        }
                    };
                });

                const axisColors = paletteColors.slice(0, Math.min(3, series.length));

                // ← KEY FIX: Create axes for each scale group with correct colors
                const yAxesObj = useSingleAxis ?
                    [{
                        type: "value",
                        min: Math.min(...yAxisMins) >= 0 ? 0 : undefined,
                        name: yAxes[0].length > 10 ? yAxes[0].slice(0, 10) + "…" : yAxes[0],
                        nameLocation: "end",
                        position: "left",
                        alignTicks: true,
                        nameTextStyle: {
                            fontWeight: "bold",
                            fontSize: 12,
                            color: "#333",
                            overflow: "truncate",
                            width: 60,
                        },
                        axisLine: { show: true, lineStyle: { color: "#333" } },
                        axisLabel: {
                            color: "#333",
                            formatter: (v) => formatValue(v, yAxisFormats[0]),
                        },
                    }] :
                    // Create axes for each scale group with correct colors
                    Array.from(new Set(seriesWithAxisAssignment.map(s => s.yAxisIndex))).map((axisIndex) => {
                        const seriesInThisAxis = seriesWithAxisAssignment.filter(s => s.yAxisIndex === axisIndex);
                        const representativeSeries = seriesInThisAxis[0]; // Use first series for axis naming
                        const originalIdx = representativeSeries.originalIndex;

                        // ← FIXED: Get the correct color for this axis
                        const axisColor = axisColorMapping.get(axisIndex) || axisColors[axisIndex];

                        // ← IMPROVED: Create axis name based on the series in this axis
                        const seriesNamesInAxis = seriesInThisAxis.map(s => s.series.name || yAxes[s.originalIndex] || `Series ${s.originalIndex + 1}`);
                        const scaleLabel = representativeSeries.scaleLabel;

                        let axisName;
                        if (seriesNamesInAxis.length === 1) {
                            // Single series on this axis - use series name with scale
                            const singleName = seriesNamesInAxis[0];
                            axisName = scaleLabel ? `${singleName} (${scaleLabel})` : singleName;
                        } else {
                            // Multiple series on this axis - use generic name with scale
                            axisName = scaleLabel ? `Values (${scaleLabel})` : 'Values';
                        }

                        // Truncate if too long
                        if (axisName.length > 15) {
                            axisName = axisName.substring(0, 12) + '...';
                        }

                        return {
                            type: "value",
                            min: (yAxisMins[originalIdx] ?? 0) >= 0 ? 0 : undefined,
                            name: axisName,
                            nameLocation: "end",
                            position: axisIndex % 2 ? "right" : "left",
                            offset: axisIndex > 1 ? 60 : 0,
                            alignTicks: true,
                            nameTextStyle: {
                                fontWeight: "bold",
                                fontSize: 12,
                                color: axisColor,
                                overflow: "truncate",
                                width: 60,
                            },
                            axisLine: { show: true, lineStyle: { color: axisColor } },
                            axisLabel: {
                                color: axisColor,
                                formatter: (v) => formatValue(v, yAxisFormats[originalIdx]),
                            },
                        };
                    });

                return {
                    color: axisColors,
                    legend: { data: echartsSeries.map((s) => s.name), top: 20, left: "center" },
                    tooltip: {
                        trigger: "axis",
                        axisPointer: { type: "shadow" },
                        formatter: (params) => {
                            const lines = params
                                .map((p) => {
                                    const seriesInfo = seriesWithAxisAssignment.find(s => s.series.name === p.seriesName);
                                    const originalIdx = seriesInfo ? seriesInfo.originalIndex : 0;
                                    return `${p.marker} ${p.seriesName}: ${formatValue(
                                        p.value,
                                        yAxisFormats[useSingleAxis ? 0 : originalIdx],
                                        false
                                    )}`;
                                })
                                .join("<br/>");
                            return `${params[0].axisValue}<br/>${lines}`;
                        },
                    },
                    grid: {
                        bottom: 130
                    },
                    ...(zoom.length && { dataZoom: zoom }),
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
                // const lineColors = chartColors.slice(1, 1 + lineData.length);
                const barColors = paletteColors.slice(0, barData.length);
                const lineColors = paletteColors.slice(barData.length,
                    barData.length + lineData.length);

                // primary bar axis
                const yAxes = [
                    {
                        type: "value",
                        name: barSeries[0]?.name || "",
                        axisLabel: { formatter: (v) => formatValue(v, barFormat) },
                    },
                ];

                const formatToAxisIndex = { [barFormat]: 0 };
                // const formatColorMap = { [barFormat]: chartColors[0] };
                const formatColorMap = { [barFormat]: barColors[0] };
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
                const zoom = autoZoom(sortedCats, rotate, 'x');

                return {
                    //     color: [...chartColors.slice(0, barSeries.length), ...lineColors.slice(0, lineSeries.length)],
                    color: [...barColors, ...lineColors],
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
                    ...(zoom.length && { dataZoom: zoom }),
                    // grid: {
                    //     ...getStandardGridConfig(rotate, type),
                    //     right: 60 + ((currentAxisIndex - 2) * 60),   // extra room for extra axes
                    // },
                    grid: {
                        bottom: 130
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
                const zoom = autoZoom(cats, rotate, 'x');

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
                    // grid: getStandardGridConfig(rotate, type),
                    grid: {
                        bottom: 130
                    },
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
                    ...(zoom.length && { dataZoom: zoom }),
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



    /* legacy auto-detect charts (updated to include chart name) */
    const autoOption = (type, chartName = "") => {
        const base = {
            color: paletteColors,                // ← softer palette
            textStyle: {                         // global font like the others
                fontSize: FONT_SIZE,
                fontFamily: 'Inter, sans-serif',
                color: theme.palette.mode === 'dark' ? '#e0e0e0' : '#222'
            },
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



