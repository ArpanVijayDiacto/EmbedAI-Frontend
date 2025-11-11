import React, { useState, useEffect, useRef, useMemo } from "react";
import { alpha, styled } from "@mui/material/styles";
import { DataGrid, gridClasses } from "@mui/x-data-grid";
import * as XLSX from "xlsx";
import { Tooltip } from "@mui/material";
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
    IconChartBar,
    IconBulb,
    IconBookmark,
} from "@tabler/icons-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

import ChartRenderer from "./Charts.jsx"; // We will still use our clean chart renderer

// --- HELPERS & STYLED COMPONENTS (RESTORED FROM YOUR ORIGINAL CODE) ---

function abbreviateRaw(value, decimals = 2) {
    const num = Number(value);
    const abs = Math.abs(num);
    const opts = { minimumFractionDigits: 0, maximumFractionDigits: decimals };
    if (abs >= 1e9) return (num / 1e9).toLocaleString("en-IN", opts) + "B";
    if (abs >= 1e6) return (num / 1e6).toLocaleString("en-IN", opts) + "M";
    if (abs >= 1e3) return (num / 1e3).toLocaleString("en-IN", opts) + "K";
    return num.toLocaleString("en-IN", opts);
}

// CORRECTED CURRENCY LOGIC
function formatValue(value, fmt, abbreviate = true, decimals = 2, colMeta = null) {
    if (value === null || value === undefined || value === "") return "";
    const num = Number(value);

    if (fmt === "money" || fmt === "$") {
        const d = typeof decimals === "number" ? decimals : 2;
        // const n = abbreviate
        //     ? abbreviateRaw(num, d)
        //     : num.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

        const n = abbreviate
            ? abbreviateRaw(num, d)                           // -> 1.23K / 4.56M / 7.89B
            : num.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

        // if (colMeta?.currencyCode) {
        //     try {
        //         return new Intl.NumberFormat("en-IN", {
        //             style: "currency",
        //             currency: colMeta.currencyCode,
        //             minimumFractionDigits: d,
        //             maximumFractionDigits: d,
        //         }).format(num);
        //     } catch {
        //         /* fall through */
        //     }
        // }
        // if (colMeta?.currencySymbol) {
        //     return `${colMeta.currencySymbol}\u00A0${num.toLocaleString("en-IN", {
        //         minimumFractionDigits: d,
        //         maximumFractionDigits: d,
        //     })}`;
        // }
        // return `$ ${num.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d })}`;

        // If we have currency info and abbreviate=true, keep the symbol and show the abbreviated number.
        if (colMeta?.currencySymbol) return `${colMeta.currencySymbol}\u00A0${n}`;
        if (colMeta?.currencyCode) return `${colMeta.currencyCode}\u00A0${n}`;
        return `$ ${n}`;
    }

    if (fmt === "percent" || fmt === "%") {
        const d = typeof decimals === "number" ? decimals : 2;
        const pct = Math.abs(num) <= 1 && Math.abs(num) !== 0 ? num * 100 : num;
        return `${pct.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d })}%`;
    }

    // return typeof value === "number" ? value.toLocaleString("en-IN") : String(value);
    // Default: do not format numeric keys/dimensions—return raw
    return String(value);
}

function normalizeCurrencyInText(text, colMeta) {
    if (!text) return text;
    const precision = typeof colMeta?.precision === "number" ? colMeta.precision : 2;
    const moneyRegex = /\$\s*(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)/g;
    return text.replace(moneyRegex, (_m, amt) => {
        const num = Number(String(amt).replace(/,/g, ""));
        if (!Number.isFinite(num)) return _m;
        return formatValue(num, "money", false, precision, colMeta);
    });
}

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

const StripedDataGrid = styled(DataGrid)(({ theme }) => ({
    [`& .${gridClasses.row}.even`]: { backgroundColor: theme.palette.grey[100] },
    "& .MuiDataGrid-columnHeader": { backgroundColor: "#ffffff", color: "#000000", fontWeight: "bold" },
    "& .MuiDataGrid-footerContainer": { backgroundColor: "#ffffff", color: "#000000" },
}));

function VisualizationComponent({
    data,
    messageIndex,
    chartsLoading,
    onSaveQuery,
    isSaving,
    isSaved,
    messageId,
    onRefreshWithSQL,
}) {
    const fullScreenRef = useRef(null);
    const viewDropdownRef = useRef(null);
    const exportDropdownRef = useRef(null);

    const { domoResult, insights = [], chart_types = [], chart_type_mappings = {}, query, message } = data || {};
    const [sortState, setSortState] = useState({ mode: 'none', seriesName: null, direction: 'asc' });
    const sortDropdownRef = useRef(null);
    const [isSortOpen, setIsSortOpen] = useState(false);


    const [activeChartType, setActiveChartType] = useState(null);
    const [insightPoints, setInsightPoints] = useState([]);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isViewDropdownOpen, setIsViewDropdownOpen] = useState(false);
    const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
    const [isSqlOpen, setIsSqlOpen] = useState(false);
    const [isEditingSql, setEditingSql] = useState(false);
    const [editedQuery, setEditedQuery] = useState(query);
    const [isCopied, setCopied] = useState(false);

    const [showSaveInput, setShowSaveInput] = useState(false);
    const [saveText, setSaveText] = useState("");
    const [saveTextError, setSaveTextError] = useState("");

    useEffect(() => {
        // 🔁 Adjust these keys to match your real data structure
        const previousQ =
            data?.previousQuestion ||
            data?.prevQuestion ||
            ""; // previous asked question

        const currentQ =
            data?.currentQuestion ||
            data?.question ||
            ""; // actual question for this answer

        const combined = [previousQ, currentQ].filter(Boolean).join(" | ");

        setSaveText(combined);
        setSaveTextError("");
    }, [data]);

    useEffect(() => {
        if (isSaved) {
            setShowSaveInput(false);
        }
    }, [isSaved]);


    useEffect(() => {
        setEditedQuery(query);
        const moneyCol =
            domoResult?.columns?.find((c) => c.semanticType === "money" || c.format === "$") || null;
        const processedInsights = (insights || []).map((s) =>
            normalizeCurrencyInText(String(s).trim(), moneyCol)
        );
        setInsightPoints(processedInsights);
        if (chart_types?.length > 0) {
            setActiveChartType((prev) => (chart_types.includes(prev) ? prev : chart_types[0]));
        }
    }, [data]);

    useEffect(() => {
        setEditedQuery(query);
        const moneyCol =
            domoResult?.columns?.find((c) => c.semanticType === "money" || c.format === "$") || null;
        const processedInsights = insights.map((s) =>
            normalizeCurrencyInText(s.trim(), moneyCol)
        );
        setInsightPoints(processedInsights);
        if (chart_types?.length > 0) {
            setActiveChartType((prev) => (chart_types.includes(prev) ? prev : chart_types[0]));
        }
    }, [data]);

    useEffect(() => {
        const handler = (e) => {
            if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target))
                setIsExportDropdownOpen(false);
            if (viewDropdownRef.current && !viewDropdownRef.current.contains(e.target))
                setIsViewDropdownOpen(false);
            if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target))
                setIsSortOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    useEffect(() => {
        const onFsChange = () => setIsFullScreen(Boolean(document.fullscreenElement));
        document.addEventListener("fullscreenchange", onFsChange);
        return () => document.removeEventListener("fullscreenchange", onFsChange);
    }, []);

    const columnsDG = useMemo(() => {
        if (!domoResult?.columns) return [];
        return domoResult.columns.map((col) => ({
            field: col.name,
            headerName: col.name.replace(/_/g, " "),
            flex: 1,
            minWidth: 150,
            renderCell: (params) => {
                const { value, field } = params;
                const meta = domoResult.columns.find((c) => c.name === field) || {};
                if (value === null || value === undefined) return "";
                return formatValue(value, meta.semanticType || meta.format, false, meta.precision, meta);
            },
        }));
    }, [domoResult?.columns]);

    const rowsDG = useMemo(() => {
        if (!domoResult?.rows) return [];
        return domoResult.rows.map((row, index) => {
            const rowObject = { id: index };
            domoResult.columns.forEach((col, i) => {
                rowObject[col.name] = row[i];
            });
            return rowObject;
        });
    }, [domoResult?.columns, domoResult?.rows]);

    const toggleFullScreen = () => {
        if (!fullScreenRef.current) return;
        if (!document.fullscreenElement) {
            fullScreenRef.current.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    };

    const handleExport = (format) => {
        if (!domoResult?.rows) return;
        const headers = domoResult.columns.map((c) => c.name);
        const dataToExport = domoResult.rows.map((row) =>
            row.reduce((acc, val, i) => ({ ...acc, [headers[i]]: val }), {})
        );
        const ws = XLSX.utils.json_to_sheet(dataToExport);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data");
        XLSX.writeFile(wb, `export.${format}`);
        setIsExportDropdownOpen(false);
    };

    if (chartsLoading && !data) {
        return (
            <div className="flex items-center gap-2 text-sm text-gray-600 italic max-w-max">
                <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
                AI is thinking...
            </div>
        );
    }

    if (message) {
        return (
            <div className="bg-white border shadow-sm rounded mb-6 p-6 text-center">
                <p className="text-gray-600 font-medium">{message}</p>
            </div>
        );
    }

    const hasCharts = chart_types.length > 0 && Object.keys(chart_type_mappings).length > 0;
    const hasInsights = insightPoints.length > 0;
    const hasDataGrid = columnsDG.length > 0 && rowsDG.length > 0;

    const isBuildingCharts = chartsLoading && !hasCharts;
    const isBuildingInsights = chartsLoading && !hasInsights;

    // return (
    //     <div
    //         ref={fullScreenRef}
    //         className={`bg-gray-50 rounded-lg p-3 shadow-sm w-full relative ${isFullScreen ? "overflow-auto bg-white" : ""
    //             }`}
    //     >
    //         <div className="flex justify-between items-center mb-3">
    //             {showSaveInput && (
    //                 <div className="mb-3 bg-white border rounded-md p-3 text-sm">
    //                     <label className="block text-gray-700 mb-1 font-medium">
    //                         Save query description <span className="text-red-500">*</span>
    //                     </label>
    //                     <input
    //                         type="text"
    //                         value={saveText}
    //                         onChange={(e) => {
    //                             setSaveText(e.target.value);
    //                             if (e.target.value.trim()) setSaveTextError("");
    //                         }}
    //                         className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 ${saveTextError
    //                                 ? "border-red-500 focus:ring-red-500"
    //                                 : "border-gray-300 focus:ring-blue-500"
    //                             }`}
    //                         placeholder="Add a short description for this saved query"
    //                     />
    //                     {saveTextError && (
    //                         <p className="text-xs text-red-500 mt-1">{saveTextError}</p>
    //                     )}

    //                     <div className="flex justify-end gap-2 mt-3">
    //                         <button
    //                             type="button"
    //                             onClick={() => {
    //                                 setShowSaveInput(false);
    //                                 setSaveTextError("");
    //                             }}
    //                             className="px-4 py-1.5 text-xs font-medium border rounded-md bg-white text-gray-700 hover:bg-gray-100"
    //                         >
    //                             Cancel
    //                         </button>
    //                         <button
    //                             type="button"
    //                             disabled={isSaving}
    //                             onClick={() => {
    //                                 if (!saveText.trim()) {
    //                                     setSaveTextError("This field is required.");
    //                                     return;
    //                                 }
    //                                 // ✅ keep payload exactly the same as before
    //                                 onSaveQuery?.(messageId, data);
    //                             }}
    //                             className={`px-4 py-1.5 text-xs font-medium rounded-md text-white ${isSaving ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
    //                                 }`}
    //                         >
    //                             {isSaving ? "Saving..." : "Save"}
    //                         </button>
    //                     </div>
    //                 </div>
    //             )}

    //             <h3 className="font-medium text-gray-800 text-sm">Answer</h3>
    //             <div className="flex items-center space-x-2">
    //                 <Tooltip title={isSaved ? "Saved" : "Save Query"}>
    //                     {/* <button
    //                         onClick={() => onSaveQuery?.(messageId, data)}
    //                         disabled={isSaved || isSaving}
    //                         className={`p-1.5 border rounded-md ${isSaved
    //                             ? "text-white bg-green-600 cursor-not-allowed"
    //                             : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
    //                             }`}
    //                     > */}
    //                     <button
    //                         onClick={() => {
    //                             if (isSaved || isSaving) return;
    //                             setShowSaveInput((prev) => !prev);
    //                             setSaveTextError("");
    //                         }}
    //                         disabled={isSaved || isSaving}
    //                         className={`p-1.5 border rounded-md ${isSaved
    //                             ? "text-white bg-green-600 cursor-not-allowed"
    //                             : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
    //                             }`}
    //                     >

    //                         {isSaving ? (
    //                             <span>Saving...</span>
    //                         ) : isSaved ? (
    //                             <div className="flex items-center gap-1">
    //                                 <IconCheck size={16} />
    //                                 <span>Saved</span>
    //                             </div>
    //                         ) : (
    //                             <div className="flex items-center gap-1">
    //                                 <IconBookmark size={16} />
    //                                 <span>Save Query</span>
    //                             </div>
    //                         )}
    //                     </button>
    //                 </Tooltip>

    //                 <div className="relative" ref={exportDropdownRef}>
    //                     <Tooltip title="Export Data">
    //                         <button
    //                             onClick={() => setIsExportDropdownOpen((o) => !o)}
    //                             className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition flex items-center"
    //                         >
    //                             <IconDownload className="h-4 w-4" />
    //                             <IconChevronDown className="h-3 w-3 ml-1" />
    //                         </button>
    //                     </Tooltip>

    //                     {isExportDropdownOpen && (
    //                         <div className="absolute right-0 mt-1 w-48 bg-white border rounded-md shadow-lg z-10">
    //                             <ul className="py-1 text-sm">
    //                                 <li>
    //                                     <button
    //                                         onClick={() => handleExport("csv")}
    //                                         className="block w-full text-left px-4 py-2 hover:bg-gray-100"
    //                                     >
    //                                         Export CSV
    //                                     </button>
    //                                 </li>
    //                                 <li>
    //                                     <button
    //                                         onClick={() => handleExport("xlsx")}
    //                                         className="block w-full text-left px-4 py-2 hover:bg-gray-100"
    //                                     >
    //                                         Export Excel
    //                                     </button>
    //                                 </li>
    //                             </ul>
    //                         </div>
    //                     )}
    //                 </div>

    //                 <Tooltip title={isFullScreen ? "Exit Fullscreen" : "Fullscreen"}>
    //                     <button
    //                         onClick={toggleFullScreen}
    //                         className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
    //                     >
    //                         {isFullScreen ? (
    //                             <IconArrowsDiagonalMinimize2 className="h-4 w-4" />
    //                         ) : (
    //                             <IconArrowsDiagonal className="h-4 w-4" />
    //                         )}
    //                     </button>
    //                 </Tooltip>
    //             </div>
    //         </div>

    //         {!hasDataGrid && !chartsLoading && (
    //             <div className="bg-white border shadow-sm rounded mb-6 p-6 text-center">
    //                 <p className="text-gray-600 font-medium">No data available to display.</p>
    //             </div>
    //         )}

    //         {hasDataGrid && (
    //             <div className="bg-white border shadow-sm rounded mb-6 overflow-hidden">
    //                 <StripedDataGrid
    //                     rows={rowsDG}
    //                     columns={columnsDG}
    //                     pagination
    //                     pageSizeOptions={[25, 50, 100]}
    //                     initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
    //                     disableSelectionOnClick
    //                     disableRowSelectionOnClick
    //                     rowHeight={40}
    //                     columnHeaderHeight={48}
    //                     autoHeight
    //                     sx={{
    //                         border: "none",
    //                         width: "100%",
    //                         maxWidth: "100%",
    //                         overflow: "hidden",
    //                         "& .MuiDataGrid-main": {
    //                             minHeight: 0,
    //                             maxWidth: "100%",
    //                             overflow: "hidden",
    //                         },
    //                         "& .MuiDataGrid-virtualScroller": {
    //                             overflowY: "auto",
    //                             overflowX: "auto",
    //                             maxWidth: "100%",
    //                         },
    //                         "& .MuiDataGrid-columnHeaders": {
    //                             backgroundColor: "#e5e7eb",
    //                             borderBottom: "1px solid #d1d5db",
    //                             maxWidth: "100%",
    //                         },
    //                         "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 700, color: "#111827" },
    //                         "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", fontSize: "0.775rem" },
    //                         "& .MuiDataGrid-row:hover": { backgroundColor: "#f8fafc" },
    //                         "& .MuiDataGrid-columnSeparator": { display: "none" },
    //                         "& .MuiDataGrid-footerContainer": {
    //                             borderTop: "1px solid #e5e7eb",
    //                             backgroundColor: "#fafafa",
    //                         },
    //                     }}
    //                 />
    //             </div>
    //         )}

    //         {isBuildingCharts ? (
    //             <TinyLoader msg="Building charts" />
    //         ) : hasCharts ? (
    //             <div className="bg-white border shadow-sm rounded mb-6 p-4">
    //                 <div className="flex items-center justify-between p-4 border-b">
    //                     <div className="relative" ref={viewDropdownRef}>
    //                         <button
    //                             onClick={() => setIsViewDropdownOpen((o) => !o)}
    //                             className="flex items-center px-4 py-2 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-md hover:bg-gray-100"
    //                         >
    //                             <IconChartBar size={16} className="mr-2" />
    //                             Available Charts
    //                             <IconChevronDown size={16} className="ml-2" />
    //                         </button>

    //                         {isViewDropdownOpen && (
    //                             <div className="absolute left-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
    //                                 <div className="py-1">
    //                                     {chart_types.map((ct) => (
    //                                         <button
    //                                             key={ct}
    //                                             onClick={() => {
    //                                                 setActiveChartType(ct);
    //                                                 setIsViewDropdownOpen(false);
    //                                             }}
    //                                             className="block w-full text-left px-4 py-2 hover:bg-gray-100 capitalize"
    //                                         >
    //                                             {ct}
    //                                         </button>
    //                                     ))}
    //                                 </div>
    //                             </div>
    //                         )}
    //                     </div>

    //                     {/* Sort dropdown (animated, click-outside close, active states) */}
    //                     <div className="relative" ref={sortDropdownRef}>
    //                         <button
    //                             type="button"
    //                             aria-haspopup="menu"
    //                             aria-expanded={isSortOpen}
    //                             onClick={() => {
    //                                 setIsViewDropdownOpen(false); // keep old behavior
    //                                 setIsSortOpen((o) => !o);
    //                             }}
    //                             className="ml-2 inline-flex items-center px-4 py-2 text-sm font-medium
    //             bg-white border border-gray-300 rounded-md text-gray-800
    //             hover:bg-gray-100 transition"
    //                         >
    //                             Sort
    //                             <IconChevronDown
    //                                 size={16}
    //                                 className={`ml-2 transition-transform duration-200 ${isSortOpen ? "rotate-180" : ""}`}
    //                             />
    //                         </button>

    //                         <div
    //                             role="menu"
    //                             aria-hidden={!isSortOpen}
    //                             className={`absolute right-0 mt-1 w-68 bg-white border border-gray-200 rounded-md shadow-lg z-20
    //             origin-top-right transform transition ease-out duration-150
    //             ${isSortOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
    //                         >
    //                             <div className="py-1 text-sm">
    //                                 {/* helper to render a button with active state */}
    //                                 {(() => {
    //                                     const isActive = (mode, dir, seriesName = null) =>
    //                                         sortState.mode === mode &&
    //                                         sortState.direction === dir &&
    //                                         (mode !== "series" || sortState.seriesName === seriesName);

    //                                     const baseBtn =
    //                                         "flex items-center w-full text-left px-4 py-2 hover:bg-gray-100";
    //                                     const activeCls =
    //                                         "bg-blue-50 text-blue-700 hover:bg-blue-50 font-medium";

    //                                     return (
    //                                         <>
    //                                             {/* None */}
    //                                             <button
    //                                                 role="menuitem"
    //                                                 className={`${baseBtn} ${sortState.mode === "none" ? activeCls : ""}`}
    //                                                 onClick={() => {
    //                                                     setSortState({ mode: "none", seriesName: null, direction: "asc" });
    //                                                     setIsSortOpen(false);
    //                                                 }}
    //                                             >
    //                                                 {sortState.mode === "none" ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
    //                                                 None (original)
    //                                             </button>

    //                                             <div className="border-t my-1" />
    //                                             <div className="px-4 py-1 text-xs text-gray-500 uppercase">By Category</div>

    //                                             {/* Category Asc */}
    //                                             <button
    //                                                 role="menuitem"
    //                                                 className={`${baseBtn} ${isActive("category", "asc") ? activeCls : ""}`}
    //                                                 onClick={() => {
    //                                                     setSortState({ mode: "category", seriesName: null, direction: "asc" });
    //                                                     setIsSortOpen(false);
    //                                                 }}
    //                                             >
    //                                                 {isActive("category", "asc") ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
    //                                                 A→Z / Small→Large
    //                                             </button>

    //                                             {/* Category Desc */}
    //                                             <button
    //                                                 role="menuitem"
    //                                                 className={`${baseBtn} ${isActive("category", "desc") ? activeCls : ""}`}
    //                                                 onClick={() => {
    //                                                     setSortState({ mode: "category", seriesName: null, direction: "desc" });
    //                                                     setIsSortOpen(false);
    //                                                 }}
    //                                             >
    //                                                 {isActive("category", "desc") ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
    //                                                 Z→A / Large→Small
    //                                             </button>

    //                                             <div className="border-t my-1" />
    //                                             <div className="px-4 py-1 text-xs text-gray-500 uppercase">By Series</div>

    //                                             {(chart_type_mappings[activeChartType]?.series || []).map((s) => (
    //                                                 <div key={s.name} className="px-2 pb-1">
    //                                                     <div className="px-2 py-1 text-[11px] text-gray-600">{s.name}</div>
    //                                                     <div className="flex">
    //                                                         {/* Series Asc */}
    //                                                         <button
    //                                                             role="menuitem"
    //                                                             className={`${baseBtn} flex-1 ${isActive("series", "asc", s.name) ? activeCls : ""}`}
    //                                                             onClick={() => {
    //                                                                 setSortState({ mode: "series", seriesName: s.name, direction: "asc" });
    //                                                                 setIsSortOpen(false);
    //                                                             }}
    //                                                         >
    //                                                             {isActive("series", "asc", s.name) ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
    //                                                             Ascending
    //                                                         </button>
    //                                                         {/* Series Desc */}
    //                                                         <button
    //                                                             role="menuitem"
    //                                                             className={`${baseBtn} flex-1 ${isActive("series", "desc", s.name) ? activeCls : ""}`}
    //                                                             onClick={() => {
    //                                                                 setSortState({ mode: "series", seriesName: s.name, direction: "desc" });
    //                                                                 setIsSortOpen(false);
    //                                                             }}
    //                                                         >
    //                                                             {isActive("series", "desc", s.name) ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
    //                                                             Descending
    //                                                         </button>
    //                                                     </div>
    //                                                 </div>
    //                                             ))}
    //                                         </>
    //                                     );
    //                                 })()}
    //                             </div>
    //                         </div>
    //                     </div>
    //                 </div>

    //                 {activeChartType && chart_type_mappings[activeChartType] && (
    //                     <ChartRenderer
    //                         chartType={activeChartType}
    //                         mapping={chart_type_mappings[activeChartType]}
    //                         columns={domoResult?.columns || []}
    //                         formatValueFunc={formatValue}
    //                         sortState={sortState}
    //                     />
    //                 )}
    //             </div>
    //         ) : (
    //             hasDataGrid && (
    //                 <div className="bg-white border shadow-sm rounded mb-6 p-4 text-center">
    //                     <p className="text-gray-700">No suitable chart could be generated for this data.</p>
    //                 </div>
    //             )
    //         )}

    //         {isBuildingInsights ? (
    //             <TinyLoader msg="Extracting key insights" />
    //         ) : (
    //             hasInsights && (
    //                 <div className="mb-6 px-4">
    //                     <div className="flex justify-between items-start mb-3">
    //                         <div className="flex items-center">
    //                             <IconBulb size={18} className="mr-2 text-yellow-500" />
    //                             <h3 className="font-medium text-gray-900">Key Insights</h3>
    //                         </div>

    //                         <Tooltip title={isCopied ? "Copied" : "Copy insights"}>
    //                             <button
    //                                 onClick={() => {
    //                                     navigator.clipboard
    //                                         .writeText(insightPoints.join("\n"))
    //                                         .then(() => {
    //                                             setCopied(true);
    //                                             setTimeout(() => setCopied(false), 2000);
    //                                         });
    //                                 }}
    //                                 className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
    //                             >
    //                                 {isCopied ? <IconCheck size={16} /> : <IconCopy size={16} />}
    //                             </button>
    //                         </Tooltip>
    //                     </div>

    //                     <ul className="list-none space-y-1 text-sm">
    //                         {insightPoints.map((insight, index) => (
    //                             <li key={index} className="flex">
    //                                 <span className="text-blue-600 mr-2">-</span>
    //                                 <span>{insight}</span>
    //                             </li>
    //                         ))}
    //                     </ul>
    //                 </div>
    //             )
    //         )}

    //         {query && (
    //             <div className="border-t">
    //                 <div className="px-4 py-3 flex justify-between items-center text-sm bg-gray-50">
    //                     <button onClick={() => setIsSqlOpen((o) => !o)} className="flex items-center">
    //                         <span>View SQL Query</span>
    //                         {isSqlOpen ? (
    //                             <IconChevronDown size={18} className="ml-2" />
    //                         ) : (
    //                             <IconChevronRight size={18} className="ml-2" />
    //                         )}
    //                     </button>

    //                     {isSqlOpen &&
    //                         (isEditingSql ? (
    //                             <div className="flex space-x-2">
    //                                 <button
    //                                     onClick={() => {
    //                                         setEditingSql(false);
    //                                         setEditedQuery(query);
    //                                     }}
    //                                     className="p-1.5 border rounded-md text-gray-600 hover:text-red-600 hover:bg-red-50 flex items-center"
    //                                 >
    //                                     <IconX size={16} className="mr-1" /> Cancel
    //                                 </button>
    //                                 <button
    //                                     onClick={() => {
    //                                         if (editedQuery.trim()) {
    //                                             setEditingSql(false);
    //                                             setIsSqlOpen(false);
    //                                             onRefreshWithSQL?.(messageId, editedQuery);
    //                                         }
    //                                     }}
    //                                     className="p-1.5 border rounded-md text-gray-600 hover:text-green-600 hover:bg-green-50 flex items-center"
    //                                 >
    //                                     <IconPlayerPlayFilled size={16} className="mr-1" /> Run
    //                                 </button>
    //                             </div>
    //                         ) : (
    //                             <button
    //                                 onClick={() => setEditingSql(true)}
    //                                 className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50 flex items-center"
    //                             >
    //                                 <IconEdit size={16} className="mr-1" /> Edit Query
    //                             </button>
    //                         ))}
    //                 </div>

    //                 {isSqlOpen && (
    //                     <div className="bg-gray-900 text-gray-100 p-4">
    //                         {isEditingSql ? (
    //                             <textarea
    //                                 value={editedQuery}
    //                                 onChange={(e) => setEditedQuery(e.target.value)}
    //                                 className="w-full h-40 p-2 text-sm font-mono bg-gray-800 text-white rounded-md"
    //                             />
    //                         ) : (
    //                             <ReactMarkdown
    //                                 children={`\`\`\`sql
    //                                     ${query}
    //                                     \`\`\``}

    //                                 remarkPlugins={[remarkGfm]}
    //                                 components={{
    //                                     code: ({ ...props }) => (
    //                                         <SyntaxHighlighter style={oneDark} language="sql" {...props} />
    //                                     ),
    //                                 }}
    //                             />
    //                         )}
    //                     </div>
    //                 )}
    //             </div>
    //         )}
    //     </div>
    // );

    return (
        <div
            ref={fullScreenRef}
            className={`bg-gray-50 rounded-lg p-3 shadow-sm w-full relative ${isFullScreen ? "overflow-auto bg-white" : ""
                }`}
        >
            <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-800 text-sm">Answer</h3>
                <div className="flex items-center space-x-2 relative">
                    <div className="relative">
                        <Tooltip title={isSaved ? "Saved" : "Save Query"}>
                            <button
                                onClick={() => {
                                    if (isSaved || isSaving) return;
                                    setShowSaveInput((prev) => !prev);
                                    setSaveTextError("");
                                }}
                                disabled={isSaved || isSaving}
                                className={`p-1.5 border rounded-md ${isSaved
                                    ? "text-white bg-green-600 cursor-not-allowed"
                                    : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                                    }`}
                            >
                                {isSaving ? (
                                    <span>Saving...</span>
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
                        {showSaveInput && (
                            <div className="absolute right-0 top-full mt-2 w-80 bg-white border rounded-md shadow-lg z-50 p-4">
                                <label className="block text-gray-700 mb-1 font-medium text-sm">
                                    Save query description <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={saveText}
                                    onChange={(e) => {
                                        setSaveText(e.target.value);
                                        if (e.target.value.trim()) setSaveTextError("");
                                    }}
                                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 text-sm resize-none overflow-y-auto max-h-32 ${saveTextError
                                        ? "border-red-500 focus:ring-red-500"
                                        : "border-gray-300 focus:ring-blue-500"
                                        }`}
                                    placeholder="Add a short description for this saved query"
                                    rows="3"
                                />
                                {saveTextError && (
                                    <p className="text-xs text-red-500 mt-1">{saveTextError}</p>
                                )}

                                <div className="flex justify-end gap-2 mt-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowSaveInput(false);
                                            setSaveTextError("");
                                        }}
                                        className="px-4 py-1.5 text-xs font-medium border rounded-md bg-white text-gray-700 hover:bg-gray-100"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isSaving}
                                        onClick={() => {
                                            if (!saveText.trim()) {
                                                setSaveTextError("This field is required.");
                                                return;
                                            }
                                            onSaveQuery?.(messageId, data);
                                        }}
                                        className={`px-4 py-1.5 text-xs font-medium rounded-md text-white ${isSaving ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                                            }`}
                                    >
                                        {isSaving ? "Saving..." : "Save"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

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
                                            onClick={() => handleExport("csv")}
                                            className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                                        >
                                            Export CSV
                                        </button>
                                    </li>
                                    <li>
                                        <button
                                            onClick={() => handleExport("xlsx")}
                                            className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                                        >
                                            Export Excel
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>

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

            {!hasDataGrid && !chartsLoading && (
                <div className="bg-white border shadow-sm rounded mb-6 p-6 text-center">
                    <p className="text-gray-600 font-medium">No data available to display.</p>
                </div>
            )}

            {hasDataGrid && (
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
                            border: "none",
                            width: "100%",
                            maxWidth: "100%",
                            overflow: "hidden",
                            "& .MuiDataGrid-main": {
                                minHeight: 0,
                                maxWidth: "100%",
                                overflow: "hidden",
                            },
                            "& .MuiDataGrid-virtualScroller": {
                                overflowY: "auto",
                                overflowX: "auto",
                                maxWidth: "100%",
                            },
                            "& .MuiDataGrid-columnHeaders": {
                                backgroundColor: "#e5e7eb",
                                borderBottom: "1px solid #d1d5db",
                                maxWidth: "100%",
                            },
                            "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 700, color: "#111827" },
                            "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", fontSize: "0.775rem" },
                            "& .MuiDataGrid-row:hover": { backgroundColor: "#f8fafc" },
                            "& .MuiDataGrid-columnSeparator": { display: "none" },
                            "& .MuiDataGrid-footerContainer": {
                                borderTop: "1px solid #e5e7eb",
                                backgroundColor: "#fafafa",
                            },
                        }}
                    />
                </div>
            )}

            {isBuildingCharts ? (
                <TinyLoader msg="Building charts" />
            ) : hasCharts ? (
                <div className="bg-white border shadow-sm rounded mb-6 p-4">
                    <div className="flex items-center justify-between p-4 border-b">
                        <div className="relative" ref={viewDropdownRef}>
                            <button
                                onClick={() => setIsViewDropdownOpen((o) => !o)}
                                className="flex items-center px-4 py-2 text-sm font-medium text-gray-800 bg-white border border-gray-300 rounded-md hover:bg-gray-100"
                            >
                                <IconChartBar size={16} className="mr-2" />
                                Available Charts
                                <IconChevronDown size={16} className="ml-2" />
                            </button>

                            {isViewDropdownOpen && (
                                <div className="absolute left-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                                    <div className="py-1">
                                        {chart_types.map((ct) => (
                                            <button
                                                key={ct}
                                                onClick={() => {
                                                    setActiveChartType(ct);
                                                    setIsViewDropdownOpen(false);
                                                }}
                                                className="block w-full text-left px-4 py-2 hover:bg-gray-100 capitalize"
                                            >
                                                {ct}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="relative" ref={sortDropdownRef}>
                            <button
                                type="button"
                                aria-haspopup="menu"
                                aria-expanded={isSortOpen}
                                onClick={() => {
                                    setIsViewDropdownOpen(false);
                                    setIsSortOpen((o) => !o);
                                }}
                                className="ml-2 inline-flex items-center px-4 py-2 text-sm font-medium bg-white border border-gray-300 rounded-md text-gray-800 hover:bg-gray-100 transition"
                            >
                                Sort
                                <IconChevronDown
                                    size={16}
                                    className={`ml-2 transition-transform duration-200 ${isSortOpen ? "rotate-180" : ""}`}
                                />
                            </button>

                            <div
                                role="menu"
                                aria-hidden={!isSortOpen}
                                className={`absolute right-0 mt-1 w-68 bg-white border border-gray-200 rounded-md shadow-lg z-20 origin-top-right transform transition ease-out duration-150 ${isSortOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
                            >
                                <div className="py-1 text-sm">
                                    {(() => {
                                        const isActive = (mode, dir, seriesName = null) =>
                                            sortState.mode === mode &&
                                            sortState.direction === dir &&
                                            (mode !== "series" || sortState.seriesName === seriesName);

                                        const baseBtn = "flex items-center w-full text-left px-4 py-2 hover:bg-gray-100";
                                        const activeCls = "bg-blue-50 text-blue-700 hover:bg-blue-50 font-medium";

                                        return (
                                            <>
                                                <button
                                                    role="menuitem"
                                                    className={`${baseBtn} ${sortState.mode === "none" ? activeCls : ""}`}
                                                    onClick={() => {
                                                        setSortState({ mode: "none", seriesName: null, direction: "asc" });
                                                        setIsSortOpen(false);
                                                    }}
                                                >
                                                    {sortState.mode === "none" ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
                                                    None (original)
                                                </button>

                                                <div className="border-t my-1" />
                                                <div className="px-4 py-1 text-xs text-gray-500 uppercase">By Category</div>

                                                <button
                                                    role="menuitem"
                                                    className={`${baseBtn} ${isActive("category", "asc") ? activeCls : ""}`}
                                                    onClick={() => {
                                                        setSortState({ mode: "category", seriesName: null, direction: "asc" });
                                                        setIsSortOpen(false);
                                                    }}
                                                >
                                                    {isActive("category", "asc") ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
                                                    A→Z / Small→Large
                                                </button>

                                                <button
                                                    role="menuitem"
                                                    className={`${baseBtn} ${isActive("category", "desc") ? activeCls : ""}`}
                                                    onClick={() => {
                                                        setSortState({ mode: "category", seriesName: null, direction: "desc" });
                                                        setIsSortOpen(false);
                                                    }}
                                                >
                                                    {isActive("category", "desc") ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
                                                    Z→A / Large→Small
                                                </button>

                                                <div className="border-t my-1" />
                                                <div className="px-4 py-1 text-xs text-gray-500 uppercase">By Series</div>

                                                {(chart_type_mappings[activeChartType]?.series || []).map((s) => (
                                                    <div key={s.name} className="px-2 pb-1">
                                                        <div className="px-2 py-1 text-[11px] text-gray-600">{s.name}</div>
                                                        <div className="flex">
                                                            <button
                                                                role="menuitem"
                                                                className={`${baseBtn} flex-1 ${isActive("series", "asc", s.name) ? activeCls : ""}`}
                                                                onClick={() => {
                                                                    setSortState({ mode: "series", seriesName: s.name, direction: "asc" });
                                                                    setIsSortOpen(false);
                                                                }}
                                                            >
                                                                {isActive("series", "asc", s.name) ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
                                                                Ascending
                                                            </button>
                                                            <button
                                                                role="menuitem"
                                                                className={`${baseBtn} flex-1 ${isActive("series", "desc", s.name) ? activeCls : ""}`}
                                                                onClick={() => {
                                                                    setSortState({ mode: "series", seriesName: s.name, direction: "desc" });
                                                                    setIsSortOpen(false);
                                                                }}
                                                            >
                                                                {isActive("series", "desc", s.name) ? <IconCheck size={16} className="mr-2" /> : <span className="w-4 mr-2" />}
                                                                Descending
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                    </div>

                    {activeChartType && chart_type_mappings[activeChartType] && (
                        <ChartRenderer
                            chartType={activeChartType}
                            mapping={chart_type_mappings[activeChartType]}
                            columns={domoResult?.columns || []}
                            formatValueFunc={formatValue}
                            sortState={sortState}
                        />
                    )}
                </div>
            ) : (
                hasDataGrid && (
                    <div className="bg-white border shadow-sm rounded mb-6 p-4 text-center">
                        <p className="text-gray-700">No suitable chart could be generated for this data.</p>
                    </div>
                )
            )}

            {isBuildingInsights ? (
                <TinyLoader msg="Extracting key insights" />
            ) : (
                hasInsights && (
                    <div className="mb-6 px-4">
                        <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center">
                                <IconBulb size={18} className="mr-2 text-yellow-500" />
                                <h3 className="font-medium text-gray-900">Key Insights</h3>
                            </div>

                            <Tooltip title={isCopied ? "Copied" : "Copy insights"}>
                                <button
                                    onClick={() => {
                                        navigator.clipboard
                                            .writeText(insightPoints.join("\n"))
                                            .then(() => {
                                                setCopied(true);
                                                setTimeout(() => setCopied(false), 2000);
                                            });
                                    }}
                                    className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                                >
                                    {isCopied ? <IconCheck size={16} /> : <IconCopy size={16} />}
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
                )
            )}

            {query && (
                <div className="border-t">
                    <div className="px-4 py-3 flex justify-between items-center text-sm bg-gray-50">
                        <button onClick={() => setIsSqlOpen((o) => !o)} className="flex items-center">
                            <span>View SQL Query</span>
                            {isSqlOpen ? (
                                <IconChevronDown size={18} className="ml-2" />
                            ) : (
                                <IconChevronRight size={18} className="ml-2" />
                            )}
                        </button>

                        {isSqlOpen &&
                            (isEditingSql ? (
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => {
                                            setEditingSql(false);
                                            setEditedQuery(query);
                                        }}
                                        className="p-1.5 border rounded-md text-gray-600 hover:text-red-600 hover:bg-red-50 flex items-center"
                                    >
                                        <IconX size={16} className="mr-1" /> Cancel
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (editedQuery.trim()) {
                                                setEditingSql(false);
                                                setIsSqlOpen(false);
                                                onRefreshWithSQL?.(messageId, editedQuery);
                                            }
                                        }}
                                        className="p-1.5 border rounded-md text-gray-600 hover:text-green-600 hover:bg-green-50 flex items-center"
                                    >
                                        <IconPlayerPlayFilled size={16} className="mr-1" /> Run
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setEditingSql(true)}
                                    className="p-1.5 border rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50 flex items-center"
                                >
                                    <IconEdit size={16} className="mr-1" /> Edit Query
                                </button>
                            ))}
                    </div>

                    {isSqlOpen && (
                        <div className="bg-gray-900 text-gray-100 p-4">
                            {isEditingSql ? (
                                <textarea
                                    value={editedQuery}
                                    onChange={(e) => setEditedQuery(e.target.value)}
                                    className="w-full h-40 p-2 text-sm font-mono bg-gray-800 text-white rounded-md"
                                />
                            ) : (
                                <ReactMarkdown
                                    children={`\`\`\`sql
${query}
\`\`\``}
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        code: ({ ...props }) => (
                                            <SyntaxHighlighter style={oneDark} language="sql" {...props} />
                                        ),
                                    }}
                                />
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );

}

function areVizPropsEqual(prev, next) {
    return (
        prev.messageId === next.messageId &&
        prev.chartsLoading === next.chartsLoading &&
        prev.isSaving === next.isSaving &&
        prev.isSaved === next.isSaved &&
        prev.data === next.data
    );
}

export default React.memo(VisualizationComponent, areVizPropsEqual);
