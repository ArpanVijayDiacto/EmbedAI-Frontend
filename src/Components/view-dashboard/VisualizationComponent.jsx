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


const smartSort = (arr, dir = 'ascending') => {
    const mult = dir === 'ascending' ? 1 : -1;

    if (arr.every(isMonthLabel))
        return [...arr].sort((a, b) => (monthIdx(a) - monthIdx(b)) * mult);

    if (arr.every(isNumericLabel))
        return [...arr].sort((a, b) => (Number(a) - Number(b)) * mult);

    return [...arr].sort((a, b) => mult * String(a).localeCompare(String(b)));
};



function abbreviateRaw(value, decimals = 2) {
    const num = Number(value);
    const abs = Math.abs(num);
    const opts = { minimumFractionDigits: 0, maximumFractionDigits: decimals };

    if (abs >= 1e9) return (num / 1e9).toLocaleString('en-US', opts) + 'B';
    if (abs >= 1e6) return (num / 1e6).toLocaleString('en-US', opts) + 'M';
    if (abs >= 1e3) return (num / 1e3).toLocaleString('en-US', opts) + 'K';

    // < 1000 → still clamp to 2 decimals
    return num.toLocaleString('en-US', opts);
}



/* prefix $ / suffix % and use the same 2‑decimals rule everywhere */
// function formatValue(value, fmt, abbreviate = true, decimals = 2) {
//     if (value === null || value === undefined || value === "") return "";
//     const num = Number(value);
//     const opts = { minimumFractionDigits: 0, maximumFractionDigits: decimals };

//     const n = abbreviate
//         ? abbreviateRaw(num, decimals)
//         : num.toLocaleString('en-US', opts); // <-- cap decimals even when not abbreviated

//     if (fmt === "$" || fmt?.toLowerCase() === "currency") return `$ ${n}`;
//     if (fmt === "%" || fmt?.toLowerCase() === "percent") {
//         const pct = Math.abs(num) <= 1 ? num * 100 : num; // 0–1 → scale to %
//         return `${pct.toLocaleString('en-US', opts)}%`;
//     }
//     return n; // number
// }

// keep signature but add optional colMeta at the end
function formatValue(value, fmt, abbreviate = true, decimals = 2, colMeta = null) {
    if (value === null || value === undefined || value === "") return "";
    const num = Number(value);
    const opts = { minimumFractionDigits: 0, maximumFractionDigits: decimals };

    const n = abbreviate
        ? abbreviateRaw(num, decimals)
        : num.toLocaleString('en-IN', opts);

    // currency-aware branch
    if (fmt === "$" || fmt?.toLowerCase() === "currency") {
        // Prefer code -> Intl
        if (colMeta?.currencyCode) {
            try {
                return new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: colMeta.currencyCode,
                    minimumFractionDigits: decimals,
                    maximumFractionDigits: decimals
                }).format(num);
            } catch {/* fall through */ }
        }
        if (colMeta?.currencySymbol) return `${colMeta.currencySymbol}\u00A0${n}`;
        return `$ ${n}`;
    }

    if (fmt === "%" || fmt?.toLowerCase() === "percent") {
        const pct = Math.abs(num) <= 1 ? num * 100 : num;
        return `${pct.toLocaleString('en-IN', opts)}%`;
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

function VisualizationComponent({
    data,
    sendMessage,
    messageIndex,
    chartsLoading,
    // onHistoryAdd,
    // initialSaved = false,
    onSaveQuery,         // ⬅ parent callback
    isSaving,            // ⬅ parent-controlled saving state for this card
    isSaved,     // ⬅ parent-controlled saved state for this card
    messageId,
    onRefreshWithSQL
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


    const { noData: backendNoDataFlag, noVisual: backendNoVisualFlag, reason: backendReason } = data || {};

    // ⬇️ add this helper
    const isEmptyResult = (res) => {
        if (!res) return true;
        const { columns, rows } = res;
        return (
            !Array.isArray(columns) ||
            !Array.isArray(rows) ||
            columns.length === 0 ||
            rows.length === 0
        );
    };

    // ⬇️ compute once and reuse
    const isEmptyAsk = Boolean(backendNoDataFlag || isEmptyResult(domoResult));

    const uniqueKey = data?.messageId || messageIndex;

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
    // const [isSavedQuery, setIsSavedQuery] = useState(initialSaved);
    // const [isSaving, setIsSaving] = useState(false);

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

        // const chartMoneyMeta = useMemo(
        //     () => domoResult?.columns?.find(c => c.semanticType === "money" || c.format === "$") || null,
        //     [domoResult?.columns]
        // );

      

        const insightArr = Array.isArray(insights)
            ? insights
            : typeof insights === "string"
                ? insights.split("\n")
                : [];

        // find primary money column for currency context
        const moneyCol =
            domoResult?.columns?.find(c => c.semanticType === "money" || c.format === "$") || null;



        const normalized = insightArr
            .filter(Boolean)
            .map(s => normalizeCurrencyInText(s.trim(), moneyCol));

        setInsightPoints(normalized);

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


    // keep isFullScreen in sync even when user hits ESC
    useEffect(() => {
        const onFs = () => setIsFullScreen(Boolean(document.fullscreenElement));
        document.addEventListener('fullscreenchange', onFs);
        return () => document.removeEventListener('fullscreenchange', onFs);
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

    // ---- currency-aware formatter for the TABLE (no $ fallback) ----
    // ---- currency-aware formatter for the TABLE (robust, INR-first) ----
    function formatMoneyCell(value, colMeta) {
        if (value === null || value === undefined || value === "") return "";
        const num = Number(value);
        const precision =
            typeof colMeta?.precision === "number" ? colMeta.precision : 2;

        // 1) Best: use currency code -> Intl decides the correct symbol (₹ for INR)
        if (colMeta?.currencyCode) {
            try {
                return new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: colMeta.currencyCode,
                    minimumFractionDigits: precision,
                    maximumFractionDigits: precision
                }).format(num);
            } catch {
                // fall through
            }
        }

        // 2) Next: explicit symbol (insert NBSP to avoid line breaks/glitches)
        if (colMeta?.currencySymbol) {
            const pretty = num.toLocaleString("en-IN", {
                minimumFractionDigits: precision,
                maximumFractionDigits: precision
            });
            return `${colMeta.currencySymbol}\u00A0${pretty}`;
        }

        // 3) Last resort: fallback to $-prefixed number
        return `$ ${num.toLocaleString("en-IN", {
            minimumFractionDigits: precision,
            maximumFractionDigits: precision
        })}`;
    }





    function getCurrencySymbolFromMeta(colMeta) {
        if (!colMeta) return null;
        if (colMeta.currencySymbol) return colMeta.currencySymbol;
        if (colMeta.currencyCode) {
            try {
                const sample = (0).toLocaleString("en-IN", {
                    style: "currency",
                    currency: colMeta.currencyCode,
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                });
                return sample.replace(/[\d.,\s]/g, "").trim() || null;
            } catch { }
        }
        return null;
    }

    /**
     * Convert $12,345.67 (or $12345.67) to "₹ 12,345.67" using en-IN grouping.
     * Important: matches a single contiguous number after `$`, avoiding split re-matches.
     */
    // function normalizeCurrencyInText(text, colMeta) {
    //     const symbol = getCurrencySymbolFromMeta(colMeta);
    //     if (!symbol || !text) return text;

    //     const precision =
    //         typeof colMeta?.precision === "number" ? colMeta.precision : 2;

    //     // One money token after $, supporting either 1) comma style or 2) plain digits; optional decimal.
    //     const moneyRegex = /\$\s*(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)/g;

    //     return text.replace(moneyRegex, (_m, amt) => {
    //         // Guard: if this chunk already has the target currency symbol nearby, skip.
    //         // (prevents double-normalization if something upstream already changed it)
    //         if (text.includes(symbol)) return _m;

    //         const num = Number(String(amt).replace(/,/g, ""));
    //         if (!Number.isFinite(num)) return `${symbol} ${amt}`;

    //         const pretty = num.toLocaleString("en-IN", {
    //             minimumFractionDigits: precision,
    //             maximumFractionDigits: precision,
    //         });
    //         return `${symbol} ${pretty}`;
    //     });
    // }

    function normalizeCurrencyInText(text, colMeta) {
        if (!text) return text;

        const precision =
            typeof colMeta?.precision === "number" ? colMeta.precision : 2;

        // Prefer code -> Intl, then symbol, match $123,456.78-like tokens
        const moneyRegex = /\$\s*(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)/g;

        return text.replace(moneyRegex, (_m, amt) => {
            const raw = String(amt).replace(/,/g, "");
            const num = Number(raw);
            if (!Number.isFinite(num)) return _m;

            // 1) Code path
            if (colMeta?.currencyCode) {
                try {
                    return new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: colMeta.currencyCode,
                        minimumFractionDigits: precision,
                        maximumFractionDigits: precision
                    }).format(num);
                } catch {
                    /* ignore and try symbol */
                }
            }

            // 2) Symbol path
            if (colMeta?.currencySymbol) {
                const pretty = num.toLocaleString("en-IN", {
                    minimumFractionDigits: precision,
                    maximumFractionDigits: precision
                });
                return `${colMeta.currencySymbol}\u00A0${pretty}`;
            }

            // 3) Fallback: keep original with Indian grouping
            const pretty = num.toLocaleString("en-IN", {
                minimumFractionDigits: precision,
                maximumFractionDigits: precision
            });
            return `$ ${pretty}`;
        });
    }


    /* ───────────────────── field classification helpers ───────────────────── */
    // const ID_LIKE_NAME = /(^(?:id|pk|key)$|(?:^|_)(?:id|code|sku|asin|imei|msisdn|vin|iban|ifsc|account|cust|emp|txn)(?:_|$))/i;
    // const PHONE_ZIP_NAME = /(phone|mobile|zip|postal|pincode|pin|ssn)/i;

    // function isIdentifierField(fieldName, colMeta) {
    //     const name = String(fieldName || '');
    //     const sem = String(colMeta?.semanticType || '').toLowerCase();
    //     const fmt = String(colMeta?.format || '').toLowerCase();
    //     const dtype = String(colMeta?.dataType || '').toLowerCase();

    //     // Strong hints from metadata
    //     if (['id', 'identifier', 'key', 'code'].includes(sem)) return true;
    //     if (['id', 'identifier', 'key', 'code'].includes(fmt)) return true;

    //     // Strings that are actually IDs/codes should never be number-formatted
    //     if (dtype === 'string' || dtype === 'varchar' || dtype === 'char' || dtype === 'text') {
    //         if (ID_LIKE_NAME.test(name) || PHONE_ZIP_NAME.test(name)) return true;
    //     }

    //     // Name-based heuristics
    //     if (ID_LIKE_NAME.test(name) || PHONE_ZIP_NAME.test(name)) return true;

    //     return false;
    // }

    // much stricter: removed "account", "cust", etc.
    const ID_LIKE_NAME =
        /(^(?:id|pk|key)$|(?:^|_)(?:id|code|sku|asin|imei|msisdn|vin|iban|ifsc)(?:_|$))/i;

    const PHONE_ZIP_NAME = /(phone|mobile|zip|postal|pincode|pin|ssn)/i;

    function isIdentifierField(fieldName, colMeta) {
        const name = String(fieldName || '');
        const sem = String(colMeta?.semanticType || '').toLowerCase();
        const fmt = String(colMeta?.format || '').toLowerCase();
        const dtype = String(colMeta?.dataType || '').toLowerCase();

        // ⛔️ Never classify measures as IDs
        if (sem === 'money' || fmt === '$' || sem === 'percent' || fmt === '%') return false;

        // Strong hints from metadata
        if (['id', 'identifier', 'key', 'code'].includes(sem)) return true;
        if (['id', 'identifier', 'key', 'code'].includes(fmt)) return true;

        // Strings that are actually IDs/codes should never be number-formatted
        if (['string', 'varchar', 'char', 'text'].includes(dtype)) {
            if (ID_LIKE_NAME.test(name) || PHONE_ZIP_NAME.test(name)) return true;
        }

        // Name-based heuristics (stricter)
        if (ID_LIKE_NAME.test(name) || PHONE_ZIP_NAME.test(name)) return true;

        return false;
    }


    function isDateLikeValue(v) {
        if (v == null) return false;
        // ISO-like date/time or anything Date.parse can handle reliably
        const s = String(v).trim();
        if (!s) return false;
        // quick patterns
        if (/^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+\-]\d{2}:?\d{2})?)?$/.test(s)) return true;
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) return true;         // US style
        if (/^\d{2}-\d{2}-\d{4}$/.test(s)) return true;           // common dash style
        // parseable?
        const t = Date.parse(s);
        return Number.isFinite(t);
    }

    function isDateTimeField(fieldName, colMeta, sampleValue) {
        const name = String(fieldName || '').toLowerCase();
        const sem = String(colMeta?.semanticType || '').toLowerCase();
        const fmt = String(colMeta?.format || '').toLowerCase();
        const dtype = String(colMeta?.dataType || '').toLowerCase();

        if (['date', 'datetime', 'timestamp', 'time'].includes(sem)) return true;
        if (['date', 'datetime', 'timestamp', 'time'].includes(fmt)) return true;
        if (['date', 'datetime', 'timestamp'].includes(dtype)) return true;

        // name hints
        if (
            name.includes('date') ||
            name.includes('time') ||
            name.includes('created') ||
            name.includes('updated') ||
            name.includes('dt')
        ) {
            // verify by value shape
            if (isDateLikeValue(sampleValue)) return true;
        }
        return false;
    }

    /** measure-like: when we *do* want number formatting */
    function isMeasureField(colMeta) {
        const sem = String(colMeta?.semanticType || '').toLowerCase();
        const fmt = String(colMeta?.format || '').toLowerCase();
        const dtype = String(colMeta?.dataType || '').toLowerCase();

        if (['money', 'percent', 'measure', 'metric', 'count', 'quantity', 'number'].includes(sem)) return true;
        if (['$', '%', 'number'].includes(fmt)) return true;
        // numeric types from source
        if (['number', 'numeric', 'decimal', 'float', 'double', 'int', 'integer', 'bigint'].includes(dtype)) return true;

        return false;
    }




    const columnsDG = useMemo(() => {
        if (!results.length) return [];

        return Object.keys(results[0]).map((key) => {
            const headerName = key.replace(/_/g, " ");
            return {
                field: key,
                headerName,
                flex: 1,
                minWidth: 140,
                maxWidth: 400,


                // renderCell: (params) => {
                //     const value = params.value;
                //     const meta = domoResult?.columns?.find((c) => c.name === params.field) || {};
                //     const fmt = meta.format;               // "$" | "%" | "number" | etc.
                //     const semantic = meta.semanticType;    // "money" | "percent" | "count" | ...

                //     if (value === null || value === undefined || value === "") return "";

                //     const fieldName = String(params.field);

                //     // 1) IDs / codes / keys → show raw (no commas/decimals)
                //     if (isIdentifierField(fieldName, meta)) {
                //         return String(value);
                //     }

                //     // 2) date/time → show raw (or format if you want)
                //     if (isDateTimeField(fieldName, meta, value)) {
                //         return String(value); // or format to a preferred display
                //     }

                //     // 3) money → currency-aware
                //     if (semantic === "money" || fmt === "$") {
                //         return formatMoneyCell(value, meta);
                //     }

                //     // 4) percent → keep percent logic
                //     if (semantic === "percent" || fmt === "%") {
                //         return formatValue(Number(value), "%", /*abbrev*/ false);
                //     }

                //     // 5) true numeric measures → format nicely
                //     if (isMeasureField(meta) && (typeof value === "number" || (typeof value === "string" && !isNaN(Number(value))))) {
                //         const n = Number(value);
                //         return Number.isInteger(n)
                //             ? n.toLocaleString("en-IN")
                //             : n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                //     }

                //     // 6) everything else → show as-is
                //     return value;
                // }

                renderCell: (params) => {
                    const value = params.value;
                    const meta = domoResult?.columns?.find(c => c.name === params.field) || {};
                    const fmt = meta.format;
                    const sem = meta.semanticType;
                    const fieldName = String(params.field);

                    if (value === null || value === undefined || value === "") return "";

                    // 1) money → currency-aware (₹ with Indian grouping)
                    if (sem === "money" || fmt === "$") {
                        return formatMoneyCell(value, meta); // already uses en-IN + precision
                    }

                    // 2) percent
                    if (sem === "percent" || fmt === "%") {
                        return formatValue(Number(value), "%", false);
                    }

                    // 3) identifiers (after money/percent so totals aren’t misclassified)
                    if (isIdentifierField(fieldName, meta)) {
                        return String(value);
                    }

                    // 4) date/time
                    if (isDateTimeField(fieldName, meta, value)) {
                        return String(value);
                    }

                    // 5) numeric measures
                    if (isMeasureField(meta) && !Number.isNaN(Number(value))) {
                        const n = Number(value);
                        return Number.isInteger(n)
                            ? n.toLocaleString("en-IN")
                            : n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    }

                    // 6) everything else
                    return value;
                }


            };
        });
    }, [results, domoResult?.columns]);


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

      const chartMoneyMeta = useMemo(
            () =>
                domoResult?.columns?.find(
                    c => c.semanticType === "money" || c.format === "$"
                ) || null,
            [domoResult?.columns]
        );

        
    // Formats for charts with currency/percent signs, using column meta when needed
    const fmtChart = (value, fmt, {
        abbreviate = false,          // set to true if you want K/M/B on axes
        decimals = 2,
        meta = chartMoneyMeta        // default to the first detected money column
    } = {}) => {
        const useMeta = (fmt === "$" || String(fmt).toLowerCase() === "currency") ? meta : null;
        return formatValue(value, fmt, abbreviate, decimals, useMeta);
    };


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
                    // yAxisIndex: mixedScales && idx > 0 ? 1 : 0,
                    // until multi-axis is implemented for grouped bars, pin to 0
                    yAxisIndex: 0,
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
                        // formatter: p => formatValue(p.value, raw[0].format),
                        formatter: p => fmtChart(p.value, raw[0].format),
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
                        // axisLabel: fontified({ formatter: v => formatValue(v, raw[0].format) })
                        axisLabel: fontified({ formatter: v => fmtChart(v, raw[0].format) })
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
                    // xAxisIndex: mixedScales && idx > 0 ? 1 : 0,
                    xAxisIndex: 0,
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
                        // axisLabel: fontified({ formatter: v => formatValue(v, raw[0].format) })
                        axisLabel: fontified({ formatter: v => fmtChart(v, raw[0].format) })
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
                        // formatter: p =>
                        //     `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${formatValue(p[0].value, valueFormat, false)}`
                        formatter: p => `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${fmtChart(p[0].value, valueFormat)}`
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
                        axisLabel: fontified({ formatter: v => fmtChart(v, valueFormat) })
                    },
                    series: [{
                        name: yAxis,
                        type: 'bar',
                        data: vals,
                        label: {
                            show: true,
                            position: 'top',
                            // formatter: p => formatValue(p.value, valueFormat)
                            formatter: p => fmtChart(p.value, valueFormat)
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
                        // formatter: p =>
                        //     `${p[0].marker} ${yAxis}: ${p[0].name}<br/>${xAxis}: ${formatValue(p[0].value, valueFormat, false)}`
                        formatter: p => `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${fmtChart(p[0].value, valueFormat)}`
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
                        // axisLabel: fontified({ formatter: v => formatValue(v, valueFormat) })
                        axisLabel: fontified({ formatter: v => fmtChart(v, valueFormat) })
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
                            // formatter: p => formatValue(p.value, valueFormat)
                            formatter: p => fmtChart(p.value, valueFormat)
                        },
                        colorBy: 'data'
                    }]
                };
                return withZoom(option, zoom);
            }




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
                            // formatter: (p) => formatValue(p.value, yAxisFormats[useSingleAxis ? 0 : originalIdx]),
                            formatter: (p) => fmtChart(p.value, yAxisFormats[useSingleAxis ? 0 : originalIdx]),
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
                                // formatter: (v) => formatValue(v, yAxisFormats[originalIdx]),
                                formatter: (v) => fmtChart(v, yAxisFormats[originalIdx]),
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
                                    // return `${p.marker} ${p.seriesName}: ${formatValue(
                                    //     p.value,
                                    //     yAxisFormats[useSingleAxis ? 0 : originalIdx],
                                    //     false
                                    // )}`;
                                    return `${p.marker} ${p.seriesName}: ${fmtChart(p.value, yAxisFormats[useSingleAxis ? 0 : originalIdx])}`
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
                        // formatter: (p) => formatValue(p.value, barFormat),
                        formatter: (p) => fmtChart(p.value, barFormat),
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
                        // axisLabel: { formatter: (v) => formatValue(v, barFormat) },
                        axisLabel: { formatter: (v) => fmtChart(v, barFormat) },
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
                            // axisLabel: { formatter: (v) => formatValue(v, rawFmt), color: axisColor },
                            axisLabel: { formatter: (v) => fmtChart(v, rawFmt), color: axisColor },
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
                        // out += `${p.marker} ${p.seriesName}: ${formatValue(p.value, fmt)}<br/>`;
                        out += `${p.marker} ${p.seriesName}: ${fmtChart(p.value, fmt)}<br/>`;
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
                        // formatter: (p) =>
                        //     `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${formatValue(
                        //         p[0].value,
                        //         valueFormat,
                        //         false
                        //     )}`,
                        formatter: (p) => `${p[0].marker} ${xAxis}: ${p[0].name}<br/>${yAxis}: ${fmtChart(p[0].value, valueFormat)}`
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
                        // axisLabel: { formatter: (v) => formatValue(v, valueFormat) },
                        axisLabel: { formatter: (v) => fmtChart(v, valueFormat) },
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
                        // formatter: (p) =>
                        //     `${p.marker} ${p.name}: ${formatValue(
                        //         p.value,
                        //         valueFormat,
                        //         false
                        //     )}`,
                        formatter: (p) => `${p.marker} ${p.name}: ${fmtChart(p.value, valueFormat)}`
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
                            // label: {
                            //     formatter: (p) =>
                            //         `${p.name}: ${formatValue(p.value, valueFormat)}`,
                            // },
                            label: { formatter: (p) => `${p.name}: ${fmtChart(p.value, valueFormat)}` }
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



    /* ---------------------------- guards --------------------------------- */

    if (!domoResult) {
        if (chartsLoading) {
            return (
                <div className="flex items-center gap-2 text-sm text-gray-600 italic max-w-max">
                    <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
                    AI is thinking...
                </div>
            );
        }
        return <p className="text-sm text-gray-600 max-w-max">No data from AI.</p>;
    }


    const isBuildingCharts = chartsLoading && !chart_type_mappings.length;
    const isBuildingInsights = chartsLoading && !insightPoints.length
    /* ----------------------------- JSX ----------------------------------- */


    return (
        // <div
        //     ref={fullScreenRef}
        //     key={uniqueKey}
        //     className={`bg-gray-50 rounded-lg p-3 shadow-sm w-full relative ${isFullScreen ? "overflow-auto" : ""}`}
        //     style={isFullScreen ? { maxHeight: '100vh' } : undefined}
        // >
        <div
            ref={fullScreenRef}
            key={uniqueKey}
            className={`bg-gray-50 rounded-lg p-3 shadow-sm w-full max-w-full relative ${isFullScreen ? "overflow-auto" : "overflow-hidden"}`}
            style={isFullScreen ? { maxHeight: '100vh' } : undefined}
        >
            {/* ---- header controls ---- */}
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-800 text-sm">Answer</h3>
                <div className="flex items-center space-x-2">
                    {/* export */}
                    {/* <Tooltip title={isSavedQuery ? "Saved" : "Save Query"}> */}
                    <Tooltip title={isSaved ? "Saved" : "Save Query"}>
                        <button

                            onClick={() => onSaveQuery?.(messageId, data)}
                            disabled={isSaved}
                            className={`p-1.5 border rounded-md ${isSaved
                                ? "text-white bg-green-600 cursor-not-allowed"
                                : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                                }`}
                        >
                            {isSaving ? (
                                <div className="flex items-center">
                                    <span>Saving...</span>
                                </div>
                                // ) : isSavedQuery ? (
                            ) : isSaved ? (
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


            {/* ---- Table / Empty State ---- */}
            {isEmptyAsk ? (
                <div className="bg-white border shadow-sm rounded mb-6 overflow-hidden p-4 text-center">
                    <p className="text-gray-800 font-medium mb-1">No data available</p>
                    <p className="text-gray-600 text-sm">
                        {backendReason === "single_cell"
                            ? "This question returns a single value — no visual needed."
                            : "Try a different question, adjust filters, or broaden your query."}
                    </p>
                </div>
            ) : (
                <div className="bg-white border shadow-sm rounded mb-6 overflow-hidden">

                    <StripedDataGrid
                        rows={rowsDG}
                        columns={columnsDG}

                        pagination
                        pageSizeOptions={[25, 50, 100]}
                        initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
                        disableSelectionOnClick
                        disableRowSelectionOnClick
                        rowHeight={40}
                        columnHeaderHeight={48}
                        autoHeight
                        sx={{
                            border: 'none',
                            width: '100%',
                            maxWidth: '100%',
                            overflow: 'hidden',
                            '& .MuiDataGrid-main': {
                                minHeight: 0,
                                maxWidth: '100%',
                                overflow: 'hidden'
                            },
                            '& .MuiDataGrid-virtualScroller': {
                                overflowY: 'auto',
                                overflowX: 'auto',
                                maxWidth: '100%'
                            },
                            '& .MuiDataGrid-columnHeaders': {
                                backgroundColor: '#e5e7eb',
                                borderBottom: '1px solid #d1d5db',
                                maxWidth: '100%'
                            },
                            '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 700, color: '#111827' },
                            '& .MuiDataGrid-cell': { borderBottom: '1px solid #f1f5f9', fontSize: '0.775rem' },
                            '& .MuiDataGrid-row:hover': { backgroundColor: '#f8fafc' },
                            '& .MuiDataGrid-columnSeparator': { display: 'none' },
                            '& .MuiDataGrid-footerContainer': { borderTop: '1px solid #e5e7eb', backgroundColor: '#fafafa' },
                        }}


                    />
                </div>
            )}

            {/* ---- Charts + Insights only when we have data ---- */}
            {!isEmptyAsk && (
                <>
                    {isBuildingCharts && <TinyLoader msg="Building charts" />}

                    {/* // When not loading but no chart data */}
                    {!isBuildingCharts &&
                        (!chart_types.length || !chart_type_mappings.length) && (
                            <div className="bg-white border shadow-sm rounded mb-6 p-4 text-center">
                                <p className="text-gray-700">
                                    No chart data available for this query.
                                </p>
                            </div>
                        )}

                    {/* ---- Charts ---- */}
                    {!isBuildingCharts &&
                        chart_types.length > 0 &&
                        chart_type_mappings.length > 0 && (
                            <div className="bg-white border shadow-sm rounded mb-6 p-4">
                                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                                    {/* View dropdown */}
                                    <div className="relative" ref={viewDropdownRef}>
                                        <button
                                            onClick={() => setIsViewDropdownOpen((o) => !o)}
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
                                            <Tooltip
                                                title={`Sort ${sortDirection === "ascending" ? "Ascending" : "Descending"
                                                    }`}
                                            >
                                                <button
                                                    onClick={() =>
                                                        setSortDirection(
                                                            sortDirection === "descending"
                                                                ? "ascending"
                                                                : "descending"
                                                        )
                                                    }
                                                    className="flex items-center px-4 py-2 text-xs font-medium text-gray-900 bg-white border border-gray-300 rounded-md hover:bg-gray-100 transition"
                                                >
                                                    {sortDirection === "ascending" ? (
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
                                                onChange={(e) =>
                                                    setChartHeight(parseInt(e.target.value))
                                                }
                                                className="w-24"
                                            />
                                            <span className="text-sm text-gray-600">
                                                {chartHeight}px
                                            </span>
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
                                        maxHeight: 800, // Preoverscroll
                                    }}
                                    opts={{ renderer: "canvas" }}
                                />
                            </div>
                        )}

                    {/* ---- Insights ---- */}
                    {isBuildingInsights && <TinyLoader msg="Extracting key insights" />}

                    {!isBuildingInsights && insightPoints.length > 0 && (
                        <div className="mb-6 px-4">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center">
                                    <IconBulb size={18} className="mr-2 text-yellow-500" />
                                    <h3 className="font-medium text-gray-900">Key Insights</h3>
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
                                        {isCopiedIns ? (
                                            <IconCheck size={16} />
                                        ) : (
                                            <IconCopy size={16} />
                                        )}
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
                    )}
                </>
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
                                            // sendMessage(e, editedQuery);
                                            onRefreshWithSQL?.(messageId, editedQuery); // ✅ refresh same bubble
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
                    className={`transition-all origin-top ${isOpen
                        ? "max-h-[500px] opacity-100 scale-y-100 mb-4"
                        : "max-h-0 opacity-0 scale-y-0"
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



// --- memo comparator so each card re-renders only when its own props change ---
function areVizPropsEqual(prev, next) {
    return (
        prev.messageId === next.messageId &&
        prev.chartsLoading === next.chartsLoading &&
        prev.isSaving === next.isSaving &&
        prev.isSaved === next.isSaved &&
        prev.data === next.data // parent must replace the data object when it really changes
    );
}

export default React.memo(VisualizationComponent, areVizPropsEqual);