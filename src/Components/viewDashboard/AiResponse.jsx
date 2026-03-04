
// // AiResponse.jsx
// import React, { useState, useMemo, useRef, useEffect } from "react";
// import {
//     useReactTable,
//     getCoreRowModel,
//     getSortedRowModel,
//     getPaginationRowModel,
//     flexRender
// } from "@tanstack/react-table";
// import AiCharts from "./AiCharts";
// import {
//     TbDownload, TbDeviceFloppy, TbPencil, TbRefresh, TbBulb, TbCopy,
//     TbDatabase, TbCode, TbChevronUp, TbChevronDown, TbArrowsSort,
//     TbLoader2, TbCheck, TbChartBar, TbAlertCircle, TbChartPie
// } from "../../icons/Icons";

// // ----------------------------------------------------------------------
// // ✅ HELPER: COMPACT STATUS MESSAGE (Step-based Loader)
// // ----------------------------------------------------------------------

// const StatusMessage = ({ status, icon: Icon, text, subText, onRetry }) => (
//     <div className={`w-full max-w-2xl mx-auto rounded-lg border p-3 flex items-start gap-3 transition-all duration-300 ${status === "error" ? "bg-red-50/50 border-red-100" : status === "empty" ? "bg-slate-50 border-slate-200" : "bg-blue-50/30 border-blue-100"}`}>
//         <div className={`p-1.5 rounded-md flex items-center justify-center shrink-0 ${status === "error" ? "bg-red-100 text-red-600" : status === "empty" ? "bg-slate-200 text-slate-500" : "bg-white text-[var(--brand-button-primary-bg)] shadow-sm border border-blue-100"}`}>
//             {status === "error" ? <TbAlertCircle className="w-4 h-4" /> : status === "empty" ? <TbDatabase className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
//         </div>
//         <div className="flex-1 min-w-0 pt-0.5">
//             <div className="flex items-center gap-2">
//                 <p className={`text-sm font-medium ${status === "error" ? "text-red-700" : status === "empty" ? "text-slate-600" : "text-slate-700"}`}>{text}</p>
//                 {status === "loading" && <TbLoader2 className="w-3.5 h-3.5 text-[var(--brand-button-primary-bg)] animate-spin" />}
//             </div>
//             {subText && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{subText}</p>}
//             {status === "error" && onRetry && <button onClick={onRetry} className="mt-2 text-xs font-medium text-red-600 hover:text-red-800 flex items-center gap-1 transition-colors"><TbRefresh className="w-3 h-3" /> Retry generation</button>}
//         </div>
//     </div>
// );

// // ----------------------------------------------------------------------
// // ✅ HELPER COMPONENTS
// // ----------------------------------------------------------------------

// const SectionHeader = ({ icon: Icon, title, actions }) => (
//     <div className="flex items-center justify-between mb-3 mt-6 first:mt-0">
//         <div className="flex items-center gap-2">
//             <div className="p-1.5 rounded-md text-amber-400 bg-amber-50 border border-amber-300"><Icon className="w-4 h-4" /></div>
//             <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
//         </div>
//         {actions && <div className="flex items-center gap-1">{actions}</div>}
//     </div>
// );

// const PaginationDropdown = ({ table }) => {
//     const [isOpen, setIsOpen] = useState(false);
//     const menuRef = useRef(null);
//     const pageSize = table.getState().pagination.pageSize;
//     useEffect(() => {
//         const handleClickOutside = (event) => { if (menuRef.current && !menuRef.current.contains(event.target)) setIsOpen(false); };
//         document.addEventListener("mousedown", handleClickOutside);
//         return () => document.removeEventListener("mousedown", handleClickOutside);
//     }, []);
//     const options = [10, 25, 50];
//     return (
//         <div className="relative" ref={menuRef}>
//             <button type="button" onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 transition-colors">
//                 <span>Show {pageSize}</span><TbChevronDown className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
//             </button>
//             <div className={`absolute bottom-full mb-1 left-0 w-24 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden origin-bottom-left transition-[opacity,transform] duration-200 ease-out ${isOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2 pointer-events-none"}`}>
//                 <div className="py-1">
//                     {options.map((size) => (
//                         <button key={size} onClick={() => { table.setPageSize(size); setIsOpen(false); }} className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${pageSize === size ? "bg-gray-100 text-[var(--brand-button-primary-bg)] font-medium" : "text-gray-700 hover:bg-gray-50"}`}>
//                             {size} rows {pageSize === size && <TbCheck className="w-3 h-3" />}
//                         </button>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// };



// export default function AiResponse({ queryId, responseResult, responseQuery, onRunQuery }) {
//     const [isEditingSql, setIsEditingSql] = useState(false);
//     const [isSqlExpanded, setIsSqlExpanded] = useState(false);
//     const [sqlQuery, setSqlQuery] = useState(responseQuery || "");

//     useEffect(() => { if (responseQuery) setSqlQuery(responseQuery); }, [responseQuery]);

//     // --- LOADING STATES (Independent) ---
//     const [chartsStatus, setChartsStatus] = useState("loading");
//     const [insightsStatus, setInsightsStatus] = useState("loading");

//     // --- DATA PARSING ---
//     // 1. Map Backend Columns
//     // const columns = useMemo(() => {
//     //     if (!responseResult?.columns) return [];

//     //     return responseResult.columns.map((col, idx) => ({
//     //         accessorFn: (row) => row[idx],
//     //         id: col.name,
//     //         header: col.name,
//     //         cell: info => {
//     //             const val = info.getValue();
//     //             if (val === null || val === undefined) return <span className="text-slate-300 italic">null</span>;

//     //             if (col.format === "currency") {
//     //                 return <span className="font-semibold text-slate-800">{col.currencySymbol}{Number(val).toLocaleString()}</span>;
//     //             }
//     //             if (col.format === "percent") {
//     //                 return <span className="text-blue-600 font-medium">{Number(val).toFixed(col.precision || 2)}%</span>;
//     //             }
//     //             if (col.format === "trend") {
//     //                 const styles = { up: "bg-green-100 text-green-700", down: "bg-red-100 text-red-700", stable: "bg-blue-100 text-blue-700" };
//     //                 const vLower = String(val).toLowerCase();
//     //                 const style = styles[vLower] || "bg-slate-100 text-slate-600";
//     //                 return <span className={`px-2 py-0.5 rounded-full text-xs ${style}`}>{val}</span>;
//     //             }
//     //             return <span className="text-slate-700">{String(val)}</span>;
//     //         }
//     //     }));
//     // }, [responseResult]);

//     const columns = useMemo(() => {
//         if (!responseResult?.columns) return [];

//         // 🔍 DEBUG: Check what you're actually receiving
//         console.log("Response columns:", responseResult.columns);


//         return responseResult.columns.map((col, idx) => ({

//             accessorFn: (row) => row[idx],
//             id: col.name,
//             header: col.name,
//             cell: info => {
//                 const val = info.getValue();
//                 if (val === null || val === undefined) return <span className="text-slate-300 italic">null</span>;

//                 if (col.format === "currency") {
//                     return <span className="font-semibold text-slate-800">{col.currencySymbol || '$'}{Number(val).toLocaleString()}</span>;
//                 }
//                 if (col.format === "percent") {
//                     return <span className="text-blue-600 font-medium">{Number(val).toFixed(col.precision || 2)}%</span>;
//                 }
//                 if (col.format === "number") {
//                     return <span className="text-slate-600">{Number(val).toLocaleString()}</span>;
//                 }
//                 if (col.format === "margin") {
//                     const numVal = Number(val);
//                     return (
//                         <span className={`font-medium ${numVal > 30 ? "text-green-600" : numVal > 20 ? "text-blue-600" : "text-slate-600"}`}>
//                             {numVal}%
//                         </span>
//                     );
//                 }
//                 if (col.format === "growth") {
//                     const numVal = Number(val);
//                     return (
//                         <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${numVal > 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
//                             {numVal > 0 ? "+" : ""}{numVal}%
//                         </span>
//                     );
//                 }
//                 console.log(`Column ${col.name}: format="${col.format}", semanticType="${col.semanticType}"`);
//                 // if (col.format === "trend") {
//                 //      console.log("TREND DETECTED:", { colName: col.name, value: val, format: col.format });
//                 //     const styles = { up: "bg-green-100 text-green-700", down: "bg-red-100 text-red-700", stable: "bg-blue-100 text-blue-700" };
//                 //     const icons = { up: "↗", down: "↘", stable: "→" };
//                 //     const vLower = String(val).toLowerCase();
//                 //     const style = styles[vLower] || "bg-slate-100 text-slate-600";
//                 //     const icon = icons[vLower] || "";
//                 //     return (
//                 //         <span className={`px-2 py-1 rounded-full text-xs font-medium ${style}`}>
//                 //             {icon} {String(val).charAt(0).toUpperCase() + String(val).slice(1)}
//                 //         </span>
//                 //     );
//                 // }

//                 if (col.format === "trend") {
//                     const numVal = Number(val);
//                     const isNumeric = !isNaN(numVal);

//                     if (isNumeric) {
//                         // Handle numeric trends (treat like growth/delta)
//                         const isPositive = numVal > 0;
//                         const isNegative = numVal < 0;
//                         const style = isPositive
//                             ? "bg-green-100 text-green-700"
//                             : isNegative
//                                 ? "bg-red-100 text-red-700"
//                                 : "bg-blue-100 text-blue-700";
//                         const icon = isPositive ? "↗" : isNegative ? "↘" : "→";

//                         return (
//                             <span className={`px-2 py-1 rounded-full text-xs font-medium ${style}`}>
//                                 {icon} {numVal.toLocaleString()}
//                             </span>
//                         );
//                     } else {
//                         // Handle text trends (up/down/stable)
//                         const styles = {
//                             up: "bg-green-100 text-green-700",
//                             down: "bg-red-100 text-red-700",
//                             stable: "bg-blue-100 text-blue-700",
//                             high: "bg-green-100 text-green-700",
//                             low: "bg-red-100 text-red-700",
//                             medium: "bg-blue-100 text-blue-700",
//                             increasing: "bg-green-100 text-green-700",
//                             decreasing: "bg-red-100 text-red-700",
//                             flat: "bg-blue-100 text-blue-700"
//                         };
//                         const icons = {
//                             up: "↗",
//                             down: "↘",
//                             stable: "→",
//                             high: "↗",
//                             low: "↘",
//                             medium: "→",
//                             increasing: "↗",
//                             decreasing: "↘",
//                             flat: "→"
//                         };
//                         const vLower = String(val).toLowerCase().trim();
//                         const style = styles[vLower] || "bg-slate-100 text-slate-600";
//                         const icon = icons[vLower] || "";

//                         return (
//                             <span className={`px-2 py-1 rounded-full text-xs font-medium ${style}`}>
//                                 {icon} {String(val).charAt(0).toUpperCase() + String(val).slice(1)}
//                             </span>
//                         );
//                     }
//                 }
//                 if (col.format === "label") {
//                     return <span className="font-medium text-slate-700">{String(val)}</span>;
//                 }
//                 if (col.format === "text-sm") {
//                     return <span className="text-slate-600 text-sm">{String(val)}</span>;
//                 }
//                 return <span className="text-slate-700">{String(val)}</span>;
//             }
//         }));
//     }, [responseResult]);

//     // 2. Map Rows
//     const data = useMemo(() => responseResult?.rows || [], [responseResult]);

//     // 3. Chart Data (Array of Objects)
//     const chartData = useMemo(() => {
//         if (!responseResult?.columns || !responseResult?.rows) return [];
//         return responseResult.rows.map(rowArray => {
//             const obj = {};
//             responseResult.columns.forEach((col, idx) => {
//                 obj[col.name] = rowArray[idx];
//             });
//             return obj;
//         });
//     }, [responseResult]);

//     // --- MOCK INSIGHTS DATA (Until backend is ready) ---
//     const [insights, setInsights] = useState([]);

//     // --- SIMULATE ASYNC STAGGERED LOADING ---
//     useEffect(() => {
//         setChartsStatus("loading");
//         setInsightsStatus("loading");

//         // 1. Charts
//         const chartTimer = setTimeout(() => {
//             if (chartData.length > 0) setChartsStatus("success");
//             else setChartsStatus("empty");
//         }, 2000); // 2s delay

//         // 2. Insights
//         const insightsTimer = setTimeout(() => {
//             setInsights([
//                 "Data loaded successfully from the database.",
//                 "Showing top results based on your query.",
//                 "Review the visual distribution below."
//             ]);
//             setInsightsStatus("success");
//         }, 3500); // 3.5s delay

//         return () => { clearTimeout(chartTimer); clearTimeout(insightsTimer); };
//     }, [chartData]);


//     // --- TANSTACK TABLE ---
//     const table = useReactTable({
//         data,
//         columns,
//         getCoreRowModel: getCoreRowModel(),
//         getSortedRowModel: getSortedRowModel(),
//         getPaginationRowModel: getPaginationRowModel(),
//         initialState: { pagination: { pageSize: 10 } },
//     });

//     const [isDownloading, setIsDownloading] = useState(false);
//     const [isCopying, setIsCopying] = useState(false);
//     const [isSavingQuery, setIsSavingQuery] = useState(false);

//     const handleDownload = () => {
//         setIsDownloading(true);
//         setTimeout(() => setIsDownloading(false), 800);
//     };

//     const handleCopyInsights = () => {
//         setIsCopying(true);
//         navigator.clipboard.writeText(insights.join("\n")).then(() => {
//             setTimeout(() => setIsCopying(false), 2000);
//         });
//     };

//     const handleSaveQuery = () => {
//         setIsSavingQuery(true);
//         setTimeout(() => setIsSavingQuery(false), 1000);
//     };

//     const handleRunClick = () => {
//         setIsEditingSql(false); // Close edit mode
//         if (onRunQuery) {
//             onRunQuery(sqlQuery); // ✅ Trigger the re-run in parent
//         }
//     };

//     if (!data.length) {
//         return (
//             <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center">
//                 <TbDatabase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
//                 <p className="text-sm text-slate-500">No data found for this query.</p>
//                 <div className="mt-4 text-left border rounded-lg overflow-hidden">
//                     <div className="px-3 py-2 bg-slate-100 border-b flex justify-between items-center">
//                         <span className="text-xs font-medium text-slate-600">Executed SQL</span>
//                         <button onClick={handleRunClick} className="text-[10px] text-blue-600 hover:underline">Run Again</button>
//                     </div>
//                     <textarea value={sqlQuery} onChange={(e) => setSqlQuery(e.target.value)} className="w-full p-3 text-xs font-mono bg-white text-slate-700 h-24 focus:outline-none" />
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="w-full space-y-6 animate-in fade-in duration-500">

//             {/* 1. DATA GRID */}
//             <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
//                 <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
//                     <div className="flex items-center gap-2">
//                         <TbDatabase className="w-4 h-4 text-slate-500" />
//                         <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Result Data</span>
//                     </div>

//                     <div className="flex items-center gap-1">
//                         <button onClick={handleSaveQuery} className="p-1.5 text-slate-400 hover:text-[var(--brand-button-primary-bg)] transition-colors" title="Save Query">
//                             {isSavingQuery ? <TbLoader2 className="w-4 h-4 animate-spin text-[var(--brand-button-primary-bg)]" /> : <TbDeviceFloppy className="w-4 h-4" />}
//                         </button>
//                         <div className="w-px h-3 bg-slate-300 mx-1" />
//                         <button onClick={handleDownload} className="p-1.5 text-slate-400 hover:text-[var(--brand-button-primary-bg)] transition-colors" title="Download CSV">
//                             {isDownloading ? <TbLoader2 className="w-4 h-4 animate-spin text-[var(--brand-button-primary-bg)]" /> : <TbDownload className="w-4 h-4" />}
//                         </button>
//                     </div>
//                 </div>

//                 <div className="overflow-x-auto">
//                     <table className="w-full text-left text-sm text-slate-600">
//                         <thead className="bg-gray-100 border-b border-slate-200 text-xs text-slate-600 uppercase font-semibold">
//                             {table.getHeaderGroups().map(headerGroup => (
//                                 <tr key={headerGroup.id}>
//                                     {headerGroup.headers.map(header => (
//                                         <th key={header.id} className="px-5 py-3 cursor-pointer select-none hover:bg-slate-200 transition-colors group" onClick={header.column.getToggleSortingHandler()}>
//                                             <div className="flex items-center gap-1">
//                                                 {flexRender(header.column.columnDef.header, header.getContext())}
//                                                 <span className="text-slate-400 group-hover:text-slate-600">
//                                                     {{ asc: <TbChevronUp className="w-3 h-3 text-[var(--brand-button-primary-bg)]" />, desc: <TbChevronDown className="w-3 h-3 text-[var(--brand-button-primary-bg)]" /> }[header.column.getIsSorted()] ?? <TbArrowsSort className="w-3 h-3" />}
//                                                 </span>
//                                             </div>
//                                         </th>
//                                     ))}
//                                 </tr>
//                             ))}
//                         </thead>
//                         <tbody className="divide-y divide-slate-50">
//                             {table.getRowModel().rows.map(row => (
//                                 <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
//                                     {row.getVisibleCells().map(cell => (
//                                         <td key={cell.id} className="px-5 py-3">
//                                             {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                                         </td>
//                                     ))}
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>

//                 <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between bg-slate-100/30">
//                     <div className="flex items-center gap-4 border border-slate-200 rounded-md p-2">
//                         <PaginationDropdown table={table} />
//                     </div>
//                     <div className="flex items-center gap-4">
//                         <span className="text-xs text-slate-600 ">
//                             Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
//                         </span>
//                     </div>
//                     <div className="flex items-center gap-2">
//                         <button className="text-xs font-medium border border-slate-200 rounded-md p-2 text-slate-500 disabled:opacity-50 hover:text-slate-800 transition-colors" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</button>
//                         <button className="text-xs font-medium border border-slate-200 rounded-md p-2 text-slate-500 disabled:opacity-50 hover:text-slate-800 transition-colors" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</button>
//                     </div>
//                 </div>
//             </div>

//             {/* 2. VISUALIZATION (Staggered Step-Loader) */}
//             <div className="w-full transition-all duration-300">
//                 {chartsStatus === "loading" && (
//                     <StatusMessage status="loading" icon={TbChartBar} text="Preparing Visualizations..." subText="Analyzing data points to generate relevant charts." />
//                 )}
//                 {chartsStatus === "error" && (
//                     <StatusMessage status="error" icon={TbAlertCircle} text="Unable to generate charts" subText="The data structure might be incompatible." onRetry={() => setChartsStatus("loading")} />
//                 )}
//                 {chartsStatus === "empty" && (
//                     <StatusMessage status="empty" icon={TbChartPie} text="No chart data available" subText="There wasn't enough numerical data." />
//                 )}
//                 {chartsStatus === "success" && (
//                     <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
//                         <AiCharts
//                             responseData={responseResult} // ✅ Pass the FULL result object (columns/rows)
//                             question={responseQuery}      // ✅ Pass the user's question (or SQL) for context
//                         />
//                     </div>
//                 )}
//             </div>

//             {/* 3. INSIGHTS (Staggered Step-Loader) */}
//             <div className="w-full transition-all duration-300">
//                 {insightsStatus === "loading" && (
//                     <StatusMessage status="loading" icon={TbBulb} text="Generating Key Insights..." subText="Processing patterns and trends from the result set." />
//                 )}
//                 {insightsStatus === "error" && (
//                     <StatusMessage status="error" icon={TbAlertCircle} text="Failed to generate insights" subText="Our AI model encountered an issue processing the text summary." onRetry={() => setInsightsStatus("loading")} />
//                 )}
//                 {insightsStatus === "empty" && (
//                     <StatusMessage status="empty" icon={TbBulb} text="No insights found" subText="The data result is too small." />
//                 )}
//                 {insightsStatus === "success" && (
//                     <div className="bg-amber-50/50 rounded-xl border border-amber-100 p-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
//                         <SectionHeader
//                             icon={TbBulb}
//                             title="Key Insights"
//                             actions={
//                                 <button onClick={handleCopyInsights} className={`p-1.5 rounded-md transition-colors ${isCopying ? "text-green-600 hover:text-green-700 border border-green-300" : "text-amber-400 hover:text-amber-600 border border-amber-300"}`} title="Copy">
//                                     {isCopying ? <TbCheck className="w-4 h-4 animate-in zoom-in duration-200" /> : <TbCopy className="w-4 h-4" />}
//                                 </button>
//                             }
//                         />
//                         <ul className="space-y-3">
//                             {insights.map((insight, idx) => (
//                                 <li key={idx} className="flex gap-3 text-sm text-slate-700 leading-relaxed">
//                                     <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 shadow-sm" />
//                                     {insight}
//                                 </li>
//                             ))}
//                         </ul>
//                     </div>
//                 )}
//             </div>

//             {/* 4. SQL QUERY */}
//             <div className="group rounded-xl border border-slate-200 bg-[#1e293b] overflow-hidden shadow-md transition-all duration-300">
//                 <div className="flex items-center justify-between px-4 py-2.5 bg-[#0f172a] border-b border-slate-700 cursor-pointer hover:bg-[#162032] transition-colors" onClick={() => setIsSqlExpanded(!isSqlExpanded)}>
//                     <div className="flex items-center gap-2">
//                         <TbCode className="w-4 h-4 text-indigo-400" />
//                         <span className="text-xs font-mono font-medium text-slate-200">Generated SQL</span>
//                     </div>
//                     <div className="flex items-center gap-3">
//                         <span className="text-[10px] text-slate-200 font-medium uppercase tracking-wider">{isSqlExpanded ? "Hide Query" : "Show Query"}</span>
//                         <TbChevronDown className={`w-3.5 h-3.5 text-slate-200 transition-transform duration-300 ${isSqlExpanded ? "rotate-180" : ""}`} />
//                     </div>
//                 </div>
//                 <div className={`transition-[max-height] duration-300 ease-in-out overflow-hidden ${isSqlExpanded ? "max-h-96" : "max-h-0"}`}>
//                     <div className="border-t border-slate-700">
//                         <div className="flex items-center justify-end px-3 py-1.5 bg-[#162032] border-b border-slate-700">
//                             {!isEditingSql ? (
//                                 <button onClick={() => setIsEditingSql(true)} className="flex items-center gap-1.5 text-[10px] font-medium text-indigo-400 hover:text-indigo-300 px-2 py-1 transition-all"><TbPencil className="w-3 h-3" /> Edit</button>
//                             ) : (
//                                 <div className="flex items-center gap-2">
//                                     <button onClick={() => setIsEditingSql(false)} className="text-[10px] font-medium text-slate-400 hover:text-slate-300 px-2 py-1">Cancel</button>
//                                     <button onClick={handleRunClick} className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-400 hover:text-emerald-300 px-2 py-1 transition-all"><TbRefresh className="w-3 h-3" /> Run</button>
//                                 </div>
//                             )}
//                         </div>
//                         {isEditingSql ? (
//                             <textarea value={sqlQuery} onChange={(e) => setSqlQuery(e.target.value)} className="w-full h-40 p-4 bg-[#1e293b] text-indigo-100 font-mono text-xs focus:outline-none resize-none leading-relaxed" spellCheck="false" />
//                         ) : (
//                             <pre className="p-4 bg-[#1e293b] text-indigo-100 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed selection:bg-indigo-500/30">{sqlQuery}</pre>
//                         )}
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// }


// import React, { useState, useMemo, useRef, useEffect } from "react";
// import {
//     useReactTable,
//     getCoreRowModel,
//     getSortedRowModel,
//     getPaginationRowModel,
//     flexRender,
// } from "@tanstack/react-table";
// import axios from "axios";
// import { baseURL } from "../../constants";
// import AiCharts from "./AiCharts";
// import {
//     TbDownload,
//     TbDeviceFloppy,
//     TbPencil,
//     TbRefresh,
//     TbBulb,
//     TbCopy,
//     TbDatabase,
//     TbCode,
//     TbChevronUp,
//     TbChevronDown,
//     TbArrowsSort,
//     TbLoader2,
//     TbCheck,
//     TbChartBar,
//     TbAlertCircle,
//     TbChartPie,
// } from "../../icons/Icons";

// // ----------------------------------------------------------------------
// // ✅ HELPER: COMPACT STATUS MESSAGE (Step-based Loader)
// // ----------------------------------------------------------------------

// const StatusMessage = ({ status, icon: Icon, text, subText, onRetry }) => (
//     <div
//         className={`w-full max-w-2xl mx-auto rounded-lg border p-3 flex items-start gap-3 transition-all duration-300 ${status === "error"
//             ? "bg-red-50/50 border-red-100"
//             : status === "empty"
//                 ? "bg-slate-50 border-slate-200"
//                 : "bg-blue-50/30 border-blue-100"
//             }`}
//     >
//         <div
//             className={`p-1.5 rounded-md flex items-center justify-center shrink-0 ${status === "error"
//                 ? "bg-red-100 text-red-600"
//                 : status === "empty"
//                     ? "bg-slate-200 text-slate-500"
//                     : "bg-white text-[var(--brand-button-primary-bg)] shadow-sm border border-blue-100"
//                 }`}
//         >
//             {status === "error" ? (
//                 <TbAlertCircle className="w-4 h-4" />
//             ) : status === "empty" ? (
//                 <TbDatabase className="w-4 h-4" />
//             ) : (
//                 <Icon className="w-4 h-4" />
//             )}
//         </div>
//         <div className="flex-1 min-w-0 pt-0.5">
//             <div className="flex items-center gap-2">
//                 <p
//                     className={`text-sm font-medium ${status === "error"
//                         ? "text-red-700"
//                         : status === "empty"
//                             ? "text-slate-600"
//                             : "text-slate-700"
//                         }`}
//                 >
//                     {text}
//                 </p>
//                 {status === "loading" && (
//                     <TbLoader2 className="w-3.5 h-3.5 text-[var(--brand-button-primary-bg)] animate-spin" />
//                 )}
//             </div>
//             {subText && (
//                 <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
//                     {subText}
//                 </p>
//             )}
//             {status === "error" && onRetry && (
//                 <button
//                     onClick={onRetry}
//                     className="mt-2 text-xs font-medium text-red-600 hover:text-red-800 flex items-center gap-1 transition-colors"
//                 >
//                     <TbRefresh className="w-3 h-3" /> Retry generation
//                 </button>
//             )}
//         </div>
//     </div>
// );

// // ----------------------------------------------------------------------
// // ✅ HELPER COMPONENTS
// // ----------------------------------------------------------------------

// const SectionHeader = ({ icon: Icon, title, actions }) => (
//     <div className="flex items-center justify-between mb-3 mt-6 first:mt-0">
//         <div className="flex items-center gap-2">
//             <div className="p-1.5 rounded-md text-amber-400 bg-amber-50 border border-amber-300">
//                 <Icon className="w-4 h-4" />
//             </div>
//             <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
//         </div>
//         {actions && <div className="flex items-center gap-1">{actions}</div>}
//     </div>
// );

// const PaginationDropdown = ({ table }) => {
//     const [isOpen, setIsOpen] = useState(false);
//     const menuRef = useRef(null);
//     const pageSize = table.getState().pagination.pageSize;
//     useEffect(() => {
//         const handleClickOutside = (event) => {
//             if (menuRef.current && !menuRef.current.contains(event.target))
//                 setIsOpen(false);
//         };
//         document.addEventListener("mousedown", handleClickOutside);
//         return () => document.removeEventListener("mousedown", handleClickOutside);
//     }, []);
//     const options = [10, 25, 50];
//     return (
//         <div className="relative" ref={menuRef}>
//             <button
//                 type="button"
//                 onClick={() => setIsOpen(!isOpen)}
//                 className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 transition-colors"
//             >
//                 <span>Show {pageSize}</span>
//                 <TbChevronDown
//                     className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""
//                         }`}
//                 />
//             </button>
//             <div
//                 className={`absolute bottom-full mb-1 left-0 w-24 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden origin-bottom-left transition-[opacity,transform] duration-200 ease-out ${isOpen
//                     ? "opacity-100 scale-100 translate-y-0"
//                     : "opacity-0 scale-95 translate-y-2 pointer-events-none"
//                     }`}
//             >
//                 <div className="py-1">
//                     {options.map((size) => (
//                         <button
//                             key={size}
//                             onClick={() => {
//                                 table.setPageSize(size);
//                                 setIsOpen(false);
//                             }}
//                             className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${pageSize === size
//                                 ? "bg-gray-100 text-[var(--brand-button-primary-bg)] font-medium"
//                                 : "text-gray-700 hover:bg-gray-50"
//                                 }`}
//                         >
//                             {size} rows {pageSize === size && <TbCheck className="w-3 h-3" />}
//                         </button>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default function AiResponse({
//     queryId,
//     responseResult,
//     responseQuery,
//     platform, // ✅ Receive Platform
//     assetId,  // ✅ Receive AssetId
//     onRunQuery,
// }) {
//     const [isEditingSql, setIsEditingSql] = useState(false);
//     const [isSqlExpanded, setIsSqlExpanded] = useState(false);
//     const [sqlQuery, setSqlQuery] = useState(responseQuery || "");

//     useEffect(() => {
//         if (responseQuery) setSqlQuery(responseQuery);
//     }, [responseQuery]);

//     // --- LOADING STATES ---
//     // Default to loading on mount. AiCharts handles its own state, but we track insights here.
//     const [insightsStatus, setInsightsStatus] = useState("loading");
//     const [insights, setInsights] = useState([]);

//     // --- DATA PARSING ---
//     const columns = useMemo(() => {
//         if (!responseResult?.columns) return [];

//         return responseResult.columns.map((col, idx) => ({
//             accessorFn: (row) => row[idx],
//             id: col.name,
//             header: col.name,
//             cell: (info) => {
//                 const val = info.getValue();
//                 if (val === null || val === undefined)
//                     return <span className="text-slate-300 italic">null</span>;

//                 if (col.format === "currency") {
//                     return (
//                         <span className="font-semibold text-slate-800">
//                             {col.currencySymbol || "$"}
//                             {Number(val).toLocaleString()}
//                         </span>
//                     );
//                 }
//                 if (col.format === "percent") {
//                     return (
//                         <span className="text-blue-600 font-medium">
//                             {Number(val).toFixed(col.precision || 2)}%
//                         </span>
//                     );
//                 }
//                 if (col.format === "number") {
//                     return (
//                         <span className="text-slate-600">
//                             {Number(val).toLocaleString()}
//                         </span>
//                     );
//                 }
//                 if (col.format === "trend") {
//                     const numVal = Number(val);
//                     const isPositive = numVal > 0;
//                     const isNegative = numVal < 0;
//                     const style = isPositive
//                         ? "bg-green-100 text-green-700"
//                         : isNegative
//                             ? "bg-red-100 text-red-700"
//                             : "bg-blue-100 text-blue-700";
//                     const icon = isPositive ? "↗" : isNegative ? "↘" : "→";

//                     if (!isNaN(numVal)) {
//                         return (
//                             <span
//                                 className={`px-2 py-1 rounded-full text-xs font-medium ${style}`}
//                             >
//                                 {icon} {numVal.toLocaleString()}
//                             </span>
//                         );
//                     }
//                     return (
//                         <span className="text-slate-700">{String(val)}</span>
//                     );
//                 }
//                 return <span className="text-slate-700">{String(val)}</span>;
//             },
//         }));
//     }, [responseResult]);

//     const data = useMemo(
//         () => responseResult?.rows || [],
//         [responseResult]
//     );

//     // --- REAL INSIGHTS FETCHING (No Timeout) ---
//     useEffect(() => {
//         let active = true;
//         if (!responseResult || !responseResult.rows || responseResult.rows.length === 0) {
//             setInsightsStatus("empty");
//             return;
//         }

//         const fetchInsights = async () => {
//             setInsightsStatus("loading");
//             try {
//                 const token = localStorage.getItem("auth");
//                 // Replace with your actual Insights Endpoint
//                 const res = await axios.post(
//                     `${baseURL}/v1/ai/api/getInsights`,
//                     {
//                         responseData: responseResult,
//                         question: responseQuery,
//                         platform: platform, // ✅ Pass Platform
//                         assetId: assetId    // ✅ Pass AssetId
//                     },
//                     { headers: { accessToken: token } }
//                 );

//                 if (active) {
//                     if (res.data && res.data.insights && res.data.insights.length > 0) {
//                         setInsights(res.data.insights);
//                         setInsightsStatus("success");
//                     } else {
//                         setInsightsStatus("empty");
//                     }
//                 }
//             } catch (err) {
//                 if (active) {
//                     console.error("Insights API Error:", err);
//                     // Fallback logic could go here, or just set error
//                     setInsightsStatus("error");
//                 }
//             }
//         };

//         fetchInsights();
//         return () => { active = false; };
//     }, [responseResult, responseQuery, platform, assetId]);

//     // --- TANSTACK TABLE ---
//     const table = useReactTable({
//         data,
//         columns,
//         getCoreRowModel: getCoreRowModel(),
//         getSortedRowModel: getSortedRowModel(),
//         getPaginationRowModel: getPaginationRowModel(),
//         initialState: { pagination: { pageSize: 10 } },
//     });

//     const [isDownloading, setIsDownloading] = useState(false);
//     const [isCopying, setIsCopying] = useState(false);
//     const [isSavingQuery, setIsSavingQuery] = useState(false);

//     const handleDownload = () => {
//         setIsDownloading(true);
//         setTimeout(() => setIsDownloading(false), 800);
//     };

//     const handleCopyInsights = () => {
//         setIsCopying(true);
//         navigator.clipboard.writeText(insights.join("\n")).then(() => {
//             setTimeout(() => setIsCopying(false), 2000);
//         });
//     };

//     const handleSaveQuery = () => {
//         setIsSavingQuery(true);
//         setTimeout(() => setIsSavingQuery(false), 1000);
//     };

//     const handleRunClick = () => {
//         setIsEditingSql(false);
//         if (onRunQuery) {
//             onRunQuery(sqlQuery);
//         }
//     };

//     if (!data.length) {
//         return (
//             <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center">
//                 <TbDatabase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
//                 <p className="text-sm text-slate-500">No data found for this query.</p>
//                 <div className="mt-4 text-left border rounded-lg overflow-hidden">
//                     <div className="px-3 py-2 bg-slate-100 border-b flex justify-between items-center">
//                         <span className="text-xs font-medium text-slate-600">
//                             Executed SQL
//                         </span>
//                         <button
//                             onClick={handleRunClick}
//                             className="text-[10px] text-blue-600 hover:underline"
//                         >
//                             Run Again
//                         </button>
//                     </div>
//                     <textarea
//                         value={sqlQuery}
//                         onChange={(e) => setSqlQuery(e.target.value)}
//                         className="w-full p-3 text-xs font-mono bg-white text-slate-700 h-24 focus:outline-none"
//                     />
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="w-full space-y-6 animate-in fade-in duration-500">
//             {/* 1. DATA GRID */}
//             <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
//                 <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
//                     <div className="flex items-center gap-2">
//                         <TbDatabase className="w-4 h-4 text-slate-500" />
//                         <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
//                             Result Data
//                         </span>
//                     </div>

//                     <div className="flex items-center gap-1">
//                         <button
//                             onClick={handleSaveQuery}
//                             className="p-1.5 text-slate-400 hover:text-[var(--brand-button-primary-bg)] transition-colors"
//                             title="Save Query"
//                         >
//                             {isSavingQuery ? (
//                                 <TbLoader2 className="w-4 h-4 animate-spin text-[var(--brand-button-primary-bg)]" />
//                             ) : (
//                                 <TbDeviceFloppy className="w-4 h-4" />
//                             )}
//                         </button>
//                         <div className="w-px h-3 bg-slate-300 mx-1" />
//                         <button
//                             onClick={handleDownload}
//                             className="p-1.5 text-slate-400 hover:text-[var(--brand-button-primary-bg)] transition-colors"
//                             title="Download CSV"
//                         >
//                             {isDownloading ? (
//                                 <TbLoader2 className="w-4 h-4 animate-spin text-[var(--brand-button-primary-bg)]" />
//                             ) : (
//                                 <TbDownload className="w-4 h-4" />
//                             )}
//                         </button>
//                     </div>
//                 </div>

//                 <div className="overflow-x-auto">
//                     <table className="w-full text-left text-sm text-slate-600">
//                         <thead className="bg-gray-100 border-b border-slate-200 text-xs text-slate-600 uppercase font-semibold">
//                             {table.getHeaderGroups().map((headerGroup) => (
//                                 <tr key={headerGroup.id}>
//                                     {headerGroup.headers.map((header) => (
//                                         <th
//                                             key={header.id}
//                                             className="px-5 py-3 cursor-pointer select-none hover:bg-slate-200 transition-colors group"
//                                             onClick={header.column.getToggleSortingHandler()}
//                                         >
//                                             <div className="flex items-center gap-1">
//                                                 {flexRender(
//                                                     header.column.columnDef.header,
//                                                     header.getContext()
//                                                 )}
//                                                 <span className="text-slate-400 group-hover:text-slate-600">
//                                                     {{
//                                                         asc: (
//                                                             <TbChevronUp className="w-3 h-3 text-[var(--brand-button-primary-bg)]" />
//                                                         ),
//                                                         desc: (
//                                                             <TbChevronDown className="w-3 h-3 text-[var(--brand-button-primary-bg)]" />
//                                                         ),
//                                                     }[header.column.getIsSorted()] ?? (
//                                                             <TbArrowsSort className="w-3 h-3" />
//                                                         )}
//                                                 </span>
//                                             </div>
//                                         </th>
//                                     ))}
//                                 </tr>
//                             ))}
//                         </thead>
//                         <tbody className="divide-y divide-slate-50">
//                             {table.getRowModel().rows.map((row) => (
//                                 <tr
//                                     key={row.id}
//                                     className="hover:bg-slate-50/80 transition-colors"
//                                 >
//                                     {row.getVisibleCells().map((cell) => (
//                                         <td key={cell.id} className="px-5 py-3">
//                                             {flexRender(
//                                                 cell.column.columnDef.cell,
//                                                 cell.getContext()
//                                             )}
//                                         </td>
//                                     ))}
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>

//                 <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between bg-slate-100/30">
//                     <div className="flex items-center gap-4 border border-slate-200 rounded-md p-2">
//                         <PaginationDropdown table={table} />
//                     </div>
//                     <div className="flex items-center gap-4">
//                         <span className="text-xs text-slate-600 ">
//                             Page {table.getState().pagination.pageIndex + 1} of{" "}
//                             {table.getPageCount()}
//                         </span>
//                     </div>
//                     <div className="flex items-center gap-2">
//                         <button
//                             className="text-xs font-medium border border-slate-200 rounded-md p-2 text-slate-500 disabled:opacity-50 hover:text-slate-800 transition-colors"
//                             onClick={() => table.previousPage()}
//                             disabled={!table.getCanPreviousPage()}
//                         >
//                             Previous
//                         </button>
//                         <button
//                             className="text-xs font-medium border border-slate-200 rounded-md p-2 text-slate-500 disabled:opacity-50 hover:text-slate-800 transition-colors"
//                             onClick={() => table.nextPage()}
//                             disabled={!table.getCanNextPage()}
//                         >
//                             Next
//                         </button>
//                     </div>
//                 </div>
//             </div>

//             {/* 2. VISUALIZATION (AiCharts handles its own loader) */}
//             <div className="w-full transition-all duration-300">
//                 <AiCharts
//                     responseData={responseResult}
//                     question={responseQuery}
//                 />
//             </div>

//             {/* 3. INSIGHTS (Real Fetch logic implemented above) */}
//             <div className="w-full transition-all duration-300">
//                 {insightsStatus === "loading" && (
//                     <StatusMessage
//                         status="loading"
//                         icon={TbBulb}
//                         text="Generating Key Insights..."
//                         subText="Processing patterns and trends from the result set."
//                     />
//                 )}
//                 {insightsStatus === "error" && (
//                     <StatusMessage
//                         status="error"
//                         icon={TbAlertCircle}
//                         text="Failed to generate insights"
//                         subText="Our AI model encountered an issue processing the text summary."
//                         onRetry={() => setInsightsStatus("loading")}
//                     />
//                 )}
//                 {insightsStatus === "empty" && (
//                     // Only show empty if user really wants to know, otherwise hide or show mild msg
//                     <StatusMessage
//                         status="empty"
//                         icon={TbBulb}
//                         text="No specific insights found"
//                         subText="Try asking a more specific question."
//                     />
//                 )}
//                 {insightsStatus === "success" && (
//                     <div className="bg-amber-50/50 rounded-xl border border-amber-100 p-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
//                         <SectionHeader
//                             icon={TbBulb}
//                             title="Key Insights"
//                             actions={
//                                 <button
//                                     onClick={handleCopyInsights}
//                                     className={`p-1.5 rounded-md transition-colors ${isCopying
//                                         ? "text-green-600 hover:text-green-700 border border-green-300"
//                                         : "text-amber-400 hover:text-amber-600 border border-amber-300"
//                                         }`}
//                                     title="Copy"
//                                 >
//                                     {isCopying ? (
//                                         <TbCheck className="w-4 h-4 animate-in zoom-in duration-200" />
//                                     ) : (
//                                         <TbCopy className="w-4 h-4" />
//                                     )}
//                                 </button>
//                             }
//                         />
//                         <ul className="space-y-3">
//                             {/* {insights.map((insight, idx) => (
//                                 <li
//                                     key={idx}
//                                     className="flex gap-3 text-sm text-slate-700 leading-relaxed"
//                                 >
//                                     <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 shadow-sm" />
//                                     {insight}
//                                 </li>
//                             ))} */}
//                             {insights.map((insight, idx) => {
//                                 // ✅ SAFETY CHECK: If backend still sends object, handle it
//                                 const text = typeof insight === 'object' ? (insight.insight || JSON.stringify(insight)) : insight;
//                                 return (
//                                     <li key={idx} className="flex gap-3 text-sm text-slate-700 leading-relaxed">
//                                         <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 shadow-sm" />
//                                         {text}
//                                     </li>
//                                 );
//                             })}
//                         </ul>
//                     </div>
//                 )}
//             </div>

//             {/* 4. SQL QUERY */}
//             <div className="group rounded-xl border border-slate-200 bg-[#1e293b] overflow-hidden shadow-md transition-all duration-300">
//                 <div
//                     className="flex items-center justify-between px-4 py-2.5 bg-[#0f172a] border-b border-slate-700 cursor-pointer hover:bg-[#162032] transition-colors"
//                     onClick={() => setIsSqlExpanded(!isSqlExpanded)}
//                 >
//                     <div className="flex items-center gap-2">
//                         <TbCode className="w-4 h-4 text-indigo-400" />
//                         <span className="text-xs font-mono font-medium text-slate-200">
//                             Generated SQL
//                         </span>
//                     </div>
//                     <div className="flex items-center gap-3">
//                         <span className="text-[10px] text-slate-200 font-medium uppercase tracking-wider">
//                             {isSqlExpanded ? "Hide Query" : "Show Query"}
//                         </span>
//                         <TbChevronDown
//                             className={`w-3.5 h-3.5 text-slate-200 transition-transform duration-300 ${isSqlExpanded ? "rotate-180" : ""
//                                 }`}
//                         />
//                     </div>
//                 </div>
//                 <div
//                     className={`transition-[max-height] duration-300 ease-in-out overflow-hidden ${isSqlExpanded ? "max-h-96" : "max-h-0"
//                         }`}
//                 >
//                     <div className="border-t border-slate-700">
//                         <div className="flex items-center justify-end px-3 py-1.5 bg-[#162032] border-b border-slate-700">
//                             {!isEditingSql ? (
//                                 <button
//                                     onClick={() => setIsEditingSql(true)}
//                                     className="flex items-center gap-1.5 text-[10px] font-medium text-indigo-400 hover:text-indigo-300 px-2 py-1 transition-all"
//                                 >
//                                     <TbPencil className="w-3 h-3" /> Edit
//                                 </button>
//                             ) : (
//                                 <div className="flex items-center gap-2">
//                                     <button
//                                         onClick={() => setIsEditingSql(false)}
//                                         className="text-[10px] font-medium text-slate-400 hover:text-slate-300 px-2 py-1"
//                                     >
//                                         Cancel
//                                     </button>
//                                     <button
//                                         onClick={handleRunClick}
//                                         className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-400 hover:text-emerald-300 px-2 py-1 transition-all"
//                                     >
//                                         <TbRefresh className="w-3 h-3" /> Run
//                                     </button>
//                                 </div>
//                             )}
//                         </div>
//                         {isEditingSql ? (
//                             <textarea
//                                 value={sqlQuery}
//                                 onChange={(e) => setSqlQuery(e.target.value)}
//                                 className="w-full h-40 p-4 bg-[#1e293b] text-indigo-100 font-mono text-xs focus:outline-none resize-none leading-relaxed"
//                                 spellCheck="false"
//                             />
//                         ) : (
//                             <pre className="p-4 bg-[#1e293b] text-indigo-100 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed selection:bg-indigo-500/30">
//                                 {sqlQuery}
//                             </pre>
//                         )}
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// }


import React, { useState, useMemo, useRef, useEffect } from "react";
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getPaginationRowModel,
    flexRender,
} from "@tanstack/react-table";
import axios from "axios";
import { baseURL } from "../../constants";
import AiCharts from "./AiCharts";
import {
    TbDownload,
    TbDeviceFloppy,
    TbPencil,
    TbRefresh,
    TbBulb,
    TbCopy,
    TbDatabase,
    TbCode,
    TbChevronUp,
    TbChevronDown,
    TbArrowsSort,
    TbLoader2,
    TbCheck,
    TbChartBar,
    TbAlertCircle,
    TbChartPie,
} from "../../icons/Icons";

// ----------------------------------------------------------------------
// ✅ HELPER: COMPACT STATUS MESSAGE
// ----------------------------------------------------------------------

const StatusMessage = ({ status, icon: Icon, text, subText, onRetry }) => (
    <div
        className={`w-full max-w-2xl mx-auto rounded-lg border p-3 flex items-start gap-3 transition-all duration-300 ${status === "error"
                ? "bg-red-50/50 border-red-100"
                : status === "empty"
                    ? "bg-slate-50 border-slate-200"
                    : "bg-blue-50/30 border-blue-100"
            }`}
    >
        <div
            className={`p-1.5 rounded-md flex items-center justify-center shrink-0 ${status === "error"
                    ? "bg-red-100 text-red-600"
                    : status === "empty"
                        ? "bg-slate-200 text-slate-500"
                        : "bg-white text-[var(--brand-button-primary-bg)] shadow-sm border border-blue-100"
                }`}
        >
            {status === "error" ? (
                <TbAlertCircle className="w-4 h-4" />
            ) : status === "empty" ? (
                <TbDatabase className="w-4 h-4" />
            ) : (
                <Icon className="w-4 h-4" />
            )}
        </div>
        <div className="flex-1 min-w-0 pt-0.5">
            <div className="flex items-center gap-2">
                <p
                    className={`text-sm font-medium ${status === "error"
                            ? "text-red-700"
                            : status === "empty"
                                ? "text-slate-600"
                                : "text-slate-700"
                        }`}
                >
                    {text}
                </p>
                {status === "loading" && (
                    <TbLoader2 className="w-3.5 h-3.5 text-[var(--brand-button-primary-bg)] animate-spin" />
                )}
            </div>
            {subText && (
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                    {subText}
                </p>
            )}
            {status === "error" && onRetry && (
                <button
                    onClick={onRetry}
                    className="mt-2 text-xs font-medium text-red-600 hover:text-red-800 flex items-center gap-1 transition-colors"
                >
                    <TbRefresh className="w-3 h-3" /> Retry generation
                </button>
            )}
        </div>
    </div>
);

// ----------------------------------------------------------------------
// ✅ HELPER COMPONENTS
// ----------------------------------------------------------------------

const SectionHeader = ({ icon: Icon, title, actions }) => (
    <div className="flex items-center justify-between mb-3 mt-6 first:mt-0">
        <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md text-amber-400 bg-amber-50 border border-amber-300">
                <Icon className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        </div>
        {actions && <div className="flex items-center gap-1">{actions}</div>}
    </div>
);

const PaginationDropdown = ({ table }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    const pageSize = table.getState().pagination.pageSize;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target))
                setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const options = [10, 25, 50];

    return (
        <div className="relative" ref={menuRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 transition-colors"
            >
                <span>Show {pageSize}</span>
                <TbChevronDown
                    className={`w-3 h-3 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
            </button>
            <div
                className={`absolute bottom-full mb-1 left-0 w-24 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden origin-bottom-left transition-[opacity,transform] duration-200 ease-out ${isOpen
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-2 pointer-events-none"
                    }`}
            >
                <div className="py-1">
                    {options.map((size) => (
                        <button
                            key={size}
                            onClick={() => {
                                table.setPageSize(size);
                                setIsOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors ${pageSize === size
                                    ? "bg-gray-100 text-[var(--brand-button-primary-bg)] font-medium"
                                    : "text-gray-700 hover:bg-gray-50"
                                }`}
                        >
                            {size} rows {pageSize === size && <TbCheck className="w-3 h-3" />}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default function AiResponse({
    queryId,
    responseResult,
    responseQuery,
    platform,
    assetId,
    onRunQuery,
}) {
    const [isEditingSql, setIsEditingSql] = useState(false);
    const [isSqlExpanded, setIsSqlExpanded] = useState(false);
    const [sqlQuery, setSqlQuery] = useState(responseQuery || "");

    useEffect(() => {
        if (responseQuery) setSqlQuery(responseQuery);
    }, [responseQuery]);

    const [insightsStatus, setInsightsStatus] = useState("loading");
    const [insights, setInsights] = useState([]);

    // --- DATA PARSING & FORMATTING ---
    const columns = useMemo(() => {
        if (!responseResult?.columns) return [];

        return responseResult.columns.map((col, idx) => ({
            accessorFn: (row) => row[idx],
            id: col.name,
            header: col.name,
            cell: (info) => {
                const val = info.getValue();
                if (val === null || val === undefined)
                    return <span className="text-slate-300 italic">null</span>;

                // ✅ CURRENCY
                if (col.format === "currency") {
                    return (
                        <span className="font-semibold text-slate-800">
                            {col.currencySymbol || "$"}
                            {Number(val).toLocaleString(undefined, { minimumFractionDigits: col.precision || 0 })}
                        </span>
                    );
                }

                // ✅ PERCENTAGE FIX: Auto-scale 0.025 -> 2.5%
                if (col.format === "percent") {
                    const num = Number(val);
                    // If value is between -1 and 1, assume it's a ratio and multiply by 100
                    // Otherwise assume it's already a percent (e.g. 45.5)
                    const isRatio = Math.abs(num) <= 1.0 && num !== 0;
                    const displayVal = isRatio ? num * 100 : num;

                    return (
                        <span className="text-blue-600 font-medium">
                            {displayVal.toFixed(2)}%
                        </span>
                    );
                }

                if (col.format === "number") {
                    return (
                        <span className="text-slate-600">
                            {Number(val).toLocaleString()}
                        </span>
                    );
                }

                if (col.format === "trend") {
                    const numVal = Number(val);
                    const isPositive = numVal > 0;
                    const isNegative = numVal < 0;
                    const style = isPositive
                        ? "bg-green-100 text-green-700"
                        : isNegative
                            ? "bg-red-100 text-red-700"
                            : "bg-blue-100 text-blue-700";
                    const icon = isPositive ? "↗" : isNegative ? "↘" : "→";

                    if (!isNaN(numVal)) {
                        return (
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${style}`}>
                                {icon} {numVal.toLocaleString()}
                            </span>
                        );
                    }
                    return <span className="text-slate-700">{String(val)}</span>;
                }
                return <span className="text-slate-700">{String(val)}</span>;
            },
        }));
    }, [responseResult]);

    const data = useMemo(
        () => responseResult?.rows || [],
        [responseResult]
    );

    // --- REAL INSIGHTS FETCHING ---
    useEffect(() => {
        let active = true;
        if (!responseResult || !responseResult.rows || responseResult.rows.length === 0) {
            setInsightsStatus("empty");
            return;
        }

        const fetchInsights = async () => {
            setInsightsStatus("loading");
            try {
                const token = localStorage.getItem("auth");
                const res = await axios.post(
                    `${baseURL}/v1/ai/api/getInsights`,
                    {
                        responseData: responseResult,
                        question: responseQuery,
                        platform: platform,
                        assetId: assetId
                    },
                    { headers: { accessToken: token } }
                );

                if (active) {
                    // Check for data presence
                    if (res.data && res.data.insights && Array.isArray(res.data.insights) && res.data.insights.length > 0) {
                        setInsights(res.data.insights);
                        setInsightsStatus("success");
                    } else {
                        setInsightsStatus("empty");
                    }
                }
            } catch (err) {
                if (active) {
                    console.error("Insights API Error:", err);
                    setInsightsStatus("error");
                }
            }
        };

        fetchInsights();
        return () => { active = false; };
    }, [responseResult, responseQuery, platform, assetId]);

    // --- TANSTACK TABLE ---
    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize: 10 } },
    });

    const [isDownloading, setIsDownloading] = useState(false);
    const [isCopying, setIsCopying] = useState(false);
    const [isSavingQuery, setIsSavingQuery] = useState(false);

    const handleDownload = () => {
        setIsDownloading(true);
        // Mock download delay
        setTimeout(() => setIsDownloading(false), 800);
    };

    const handleCopyInsights = () => {
        setIsCopying(true);
        // Flatten array to string for clipboard
        const textToCopy = insights.map(i => typeof i === 'string' ? i : JSON.stringify(i)).join('\n');
        navigator.clipboard.writeText(textToCopy).then(() => {
            setTimeout(() => setIsCopying(false), 2000);
        });
    };

    const handleSaveQuery = () => {
        setIsSavingQuery(true);
        setTimeout(() => setIsSavingQuery(false), 1000);
    };

    const handleRunClick = () => {
        setIsEditingSql(false);
        if (onRunQuery) {
            onRunQuery(sqlQuery);
        }
    };

    if (!data.length) {
        return (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center">
                <TbDatabase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No data found for this query.</p>
                <div className="mt-4 text-left border rounded-lg overflow-hidden">
                    <div className="px-3 py-2 bg-slate-100 border-b flex justify-between items-center">
                        <span className="text-xs font-medium text-slate-600">Executed SQL</span>
                        <button
                            onClick={handleRunClick}
                            className="text-[10px] text-blue-600 hover:underline"
                        >
                            Run Again
                        </button>
                    </div>
                    <textarea
                        value={sqlQuery}
                        onChange={(e) => setSqlQuery(e.target.value)}
                        className="w-full p-3 text-xs font-mono bg-white text-slate-700 h-24 focus:outline-none"
                    />
                </div>
            </div>
        );
    }

    return (
        <div className="w-full space-y-6 animate-in fade-in duration-500">
            {/* 1. DATA GRID */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-2">
                        <TbDatabase className="w-4 h-4 text-slate-500" />
                        <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                            Result Data
                        </span>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            onClick={handleSaveQuery}
                            className="p-1.5 text-slate-400 hover:text-[var(--brand-button-primary-bg)] transition-colors"
                            title="Save Query"
                        >
                            {isSavingQuery ? (
                                <TbLoader2 className="w-4 h-4 animate-spin text-[var(--brand-button-primary-bg)]" />
                            ) : (
                                <TbDeviceFloppy className="w-4 h-4" />
                            )}
                        </button>
                        <div className="w-px h-3 bg-slate-300 mx-1" />
                        <button
                            onClick={handleDownload}
                            className="p-1.5 text-slate-400 hover:text-[var(--brand-button-primary-bg)] transition-colors"
                            title="Download CSV"
                        >
                            {isDownloading ? (
                                <TbLoader2 className="w-4 h-4 animate-spin text-[var(--brand-button-primary-bg)]" />
                            ) : (
                                <TbDownload className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-gray-100 border-b border-slate-200 text-xs text-slate-600 uppercase font-semibold">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <th
                                            key={header.id}
                                            className="px-5 py-3 cursor-pointer select-none hover:bg-slate-200 transition-colors group"
                                            onClick={header.column.getToggleSortingHandler()}
                                        >
                                            <div className="flex items-center gap-1">
                                                {flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                                <span className="text-slate-400 group-hover:text-slate-600">
                                                    {{
                                                        asc: <TbChevronUp className="w-3 h-3 text-[var(--brand-button-primary-bg)]" />,
                                                        desc: <TbChevronDown className="w-3 h-3 text-[var(--brand-button-primary-bg)]" />,
                                                    }[header.column.getIsSorted()] ?? (
                                                            <TbArrowsSort className="w-3 h-3" />
                                                        )}
                                                </span>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {table.getRowModel().rows.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id} className="px-5 py-3">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between bg-slate-100/30">
                    <div className="flex items-center gap-4 border border-slate-200 rounded-md p-2">
                        <PaginationDropdown table={table} />
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-xs text-slate-600 ">
                            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            className="text-xs font-medium border border-slate-200 rounded-md p-2 text-slate-500 disabled:opacity-50 hover:text-slate-800 transition-colors"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            Previous
                        </button>
                        <button
                            className="text-xs font-medium border border-slate-200 rounded-md p-2 text-slate-500 disabled:opacity-50 hover:text-slate-800 transition-colors"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. VISUALIZATION */}
            <div className="w-full transition-all duration-300">
                <AiCharts responseData={responseResult} question={responseQuery} />
            </div>

            {/* 3. INSIGHTS (Fixed Rendering) */}
            <div className="w-full transition-all duration-300">
                {insightsStatus === "loading" && (
                    <StatusMessage
                        status="loading"
                        icon={TbBulb}
                        text="Generating Key Insights..."
                        subText="Processing patterns and trends from the result set."
                    />
                )}
                {insightsStatus === "error" && (
                    <StatusMessage
                        status="error"
                        icon={TbAlertCircle}
                        text="Failed to generate insights"
                        subText="Our AI model encountered an issue processing the text summary."
                        onRetry={() => setInsightsStatus("loading")}
                    />
                )}
                {insightsStatus === "empty" && (
                    <StatusMessage
                        status="empty"
                        icon={TbBulb}
                        text="No specific insights found"
                        subText="Try asking a more specific question."
                    />
                )}
                {insightsStatus === "success" && (
                    <div className="bg-amber-50/50 rounded-xl border border-amber-100 p-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <SectionHeader
                            icon={TbBulb}
                            title="Key Insights"
                            actions={
                                <button
                                    onClick={handleCopyInsights}
                                    className={`p-1.5 rounded-md transition-colors ${isCopying
                                            ? "text-green-600 hover:text-green-700 border border-green-300"
                                            : "text-amber-400 hover:text-amber-600 border border-amber-300"
                                        }`}
                                    title="Copy"
                                >
                                    {isCopying ? <TbCheck className="w-4 h-4" /> : <TbCopy className="w-4 h-4" />}
                                </button>
                            }
                        />
                        <ul className="space-y-3">
                            {insights.map((insight, idx) => {
                                // 🛡️ CRITICAL FIX: Ensure child is ALWAYS a string
                                let text = "";
                                if (typeof insight === "string") {
                                    text = insight;
                                } else if (typeof insight === "object" && insight !== null) {
                                    // If it's an object, try to extract 'insight' property or stringify
                                    text = insight.insight || insight.text || JSON.stringify(insight);
                                } else {
                                    text = String(insight);
                                }

                                return (
                                    <li key={idx} className="flex gap-3 text-sm text-slate-700 leading-relaxed">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 shadow-sm" />
                                        {text}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}
            </div>

            {/* 4. SQL QUERY */}
            <div className="group rounded-xl border border-slate-200 bg-[#1e293b] overflow-hidden shadow-md transition-all duration-300">
                <div
                    className="flex items-center justify-between px-4 py-2.5 bg-[#0f172a] border-b border-slate-700 cursor-pointer hover:bg-[#162032] transition-colors"
                    onClick={() => setIsSqlExpanded(!isSqlExpanded)}
                >
                    <div className="flex items-center gap-2">
                        <TbCode className="w-4 h-4 text-indigo-400" />
                        <span className="text-xs font-mono font-medium text-slate-200">
                            Generated SQL
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] text-slate-200 font-medium uppercase tracking-wider">
                            {isSqlExpanded ? "Hide Query" : "Show Query"}
                        </span>
                        <TbChevronDown
                            className={`w-3.5 h-3.5 text-slate-200 transition-transform duration-300 ${isSqlExpanded ? "rotate-180" : ""
                                }`}
                        />
                    </div>
                </div>
                <div
                    className={`transition-[max-height] duration-300 ease-in-out overflow-hidden ${isSqlExpanded ? "max-h-96" : "max-h-0"
                        }`}
                >
                    <div className="border-t border-slate-700">
                        <div className="flex items-center justify-end px-3 py-1.5 bg-[#162032] border-b border-slate-700">
                            {!isEditingSql ? (
                                <button
                                    onClick={() => setIsEditingSql(true)}
                                    className="flex items-center gap-1.5 text-[10px] font-medium text-indigo-400 hover:text-indigo-300 px-2 py-1 transition-all"
                                >
                                    <TbPencil className="w-3 h-3" /> Edit
                                </button>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setIsEditingSql(false)}
                                        className="text-[10px] font-medium text-slate-400 hover:text-slate-300 px-2 py-1"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleRunClick}
                                        className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-400 hover:text-emerald-300 px-2 py-1 transition-all"
                                    >
                                        <TbRefresh className="w-3 h-3" /> Run
                                    </button>
                                </div>
                            )}
                        </div>
                        {isEditingSql ? (
                            <textarea
                                value={sqlQuery}
                                onChange={(e) => setSqlQuery(e.target.value)}
                                className="w-full h-40 p-4 bg-[#1e293b] text-indigo-100 font-mono text-xs focus:outline-none resize-none leading-relaxed"
                                spellCheck="false"
                            />
                        ) : (
                            <pre className="p-4 bg-[#1e293b] text-indigo-100 font-mono text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed selection:bg-indigo-500/30">
                                {sqlQuery}
                            </pre>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}