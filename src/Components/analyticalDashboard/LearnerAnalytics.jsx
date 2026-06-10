// import React, { useState, useMemo, useCallback } from "react";
// import ReactECharts from "echarts-for-react";
// import * as echarts from "echarts";
// import Select from "react-select";
// import { TbBook, TbCertificate, TbClock, TbCalendarStats, TbChartBar, TbTable, TbArrowLeft } from "react-icons/tb";
// import Tooltip from "@mui/material/Tooltip";
// import {
//     flexRender,
//     getCoreRowModel,
//     getSortedRowModel,
//     getFilteredRowModel,
//     useReactTable,
// } from "@tanstack/react-table";
// import { dummyAnalytics, generateDetailedDrilldown } from "./DummyData";

// // --- NUMBER FORMATTING UTILITIES ---
// const formatCompactNumber = (number) => {
//     return new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "short", maximumFractionDigits: 1 }).format(number);
// };
// const formatStandardNumber = (number) => {
//     return new Intl.NumberFormat("en-US").format(number);
// };

// // --- REUSABLE TANSTACK TABLE COMPONENT WITH FILTERS ---
// const DataTable = ({ data, columns, minWidth = "min-w-[500px]", maxHeight = "max-h-[500px]", onRowClick, absolute = true }) => {
//     const [sorting, setSorting] = useState([]);
//     const [columnFilters, setColumnFilters] = useState([]);

//     const table = useReactTable({
//         data,
//         columns,
//         state: { sorting, columnFilters },
//         onSortingChange: setSorting,
//         onColumnFiltersChange: setColumnFilters,
//         getCoreRowModel: getCoreRowModel(),
//         getSortedRowModel: getSortedRowModel(),
//         getFilteredRowModel: getFilteredRowModel(),
//     });

//     return (
//         <div className={`${absolute ? 'absolute inset-0' : 'w-full'} overflow-auto rounded-xl border border-gray-100 bg-white ${!absolute && maxHeight}`}>
//             <table className={`w-full text-left border-collapse ${minWidth}`}>
//                 <thead className="sticky top-0 bg-[#F0F1F3] z-10 shadow-sm">
//                     {table.getHeaderGroups().map((headerGroup) => (
//                         <tr key={headerGroup.id}>
//                             {headerGroup.headers.map((header) => (
//                                 <th key={header.id} className="px-4 py-3  font-semibold text-[#282828] text-sm align-top whitespace-nowrap">
//                                     <div className="flex flex-col gap-2">
//                                         <div 
//                                             className="flex items-center gap-2 cursor-pointer select-none"
//                                             onClick={header.column.getToggleSortingHandler()}
//                                         >
//                                             {flexRender(header.column.columnDef.header, header.getContext())}
//                                             <span className="text-xs text-[#828A9A]">
//                                                 {{ asc: " ▲", desc: " ▼" }[header.column.getIsSorted()] ?? " ↕"}
//                                             </span>
//                                         </div>
//                                         {header.column.getCanFilter() ? (
//                                             <input
//                                                 type="text"
//                                                 value={(header.column.getFilterValue() ?? '')}
//                                                 onChange={e => header.column.setFilterValue(e.target.value)}
//                                                 placeholder="Filter..."
//                                                 className="w-full px-2 py-1 text-xs font-normal text-[#282828] bg-white border border-gray-200 rounded outline-none focus:border-[#3A86FF]"
//                                                 onClick={e => e.stopPropagation()} 
//                                             />
//                                         ) : null}
//                                     </div>
//                                 </th>
//                             ))}
//                         </tr>
//                     ))}
//                 </thead>
//                 <tbody>
//                     {table.getRowModel().rows.map((row) => (
//                         <tr 
//                             key={row.id} 
//                             onClick={() => onRowClick && onRowClick(row.original)}
//                             className={`border-b border-gray-50 transition-colors ${
//                                 onRowClick ? "cursor-pointer hover:bg-[#E9F1FF]" : "hover:bg-[#F6F6F6]"
//                             }`}
//                         >
//                             {row.getVisibleCells().map((cell) => (
//                                 <td key={cell.id} className="px-4 py-3 text-sm text-[#828A9A]  whitespace-nowrap">
//                                     {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                                 </td>
//                             ))}
//                         </tr>
//                     ))}
//                     {table.getRowModel().rows.length === 0 && (
//                         <tr><td colSpan={columns.length} className="text-center py-8 text-[#828A9A] text-sm ">No records found.</td></tr>
//                     )}
//                 </tbody>
//             </table>
//         </div>
//     );
// };

// // --- REACT-SELECT STYLES ---
// const selectStyles = {
//     control: (base) => ({ ...base, backgroundColor: "#F0F1F3", border: "none", boxShadow: "none", borderRadius: "8px", cursor: "pointer", minHeight: "36px", width: "160px", fontSize: "14px", fontWeight: "500", color: "#282828" }),
//     singleValue: (base) => ({ ...base, color: "#282828" }),
//     option: (base, state) => ({ ...base, fontSize: "14px", backgroundColor: state.isFocused ? "#E9F1FF" : "white", color: state.isFocused ? "#3A86FF" : "#282828", cursor: "pointer" }),
//     menuList: (base) => ({ ...base, padding: 0, borderRadius: "8px" }),
//     menu: (base) => ({ ...base, borderRadius: "8px", overflow: "hidden", zIndex: 50 }),
// };

// const weekOptions = [
//     { value: 8, label: "Last 8 Weeks" },
//     { value: 12, label: "Last 12 Weeks" },
//     { value: 24, label: "Last 24 Weeks" },
// ];

// export default function LearnerAnalytics() {
//     // --- KPI DATA ---
//     const learnerData = {
//         coursesEnrolled: 34500, certificatesIssued: 12800, totalHours: 145200, learningDays: 24,
//     };

//     // --- STATE MANAGEMENT ---
//     const [pointsWeeks, setPointsWeeks] = useState(weekOptions[2]);
//     const [viewMode, setViewMode] = useState({ points: "chart" });
//     const [drilldownData, setDrilldownData] = useState({ points: { title: "", data: [] } });

//     const chartStyle = useMemo(() => ({ height: "100%", width: "100%", position: "absolute", cursor: "pointer" }), []);

//     // Shared Drilldown Columns
//     const detailedColumns = useMemo(() => [
//         { accessorKey: "id", header: "User ID" },
//         { accessorKey: "name", header: "Full Name", cell: info => <span className="font-semibold text-[#282828]">{info.getValue()}</span> },
//         { accessorKey: "email", header: "Email Address" },
//         { accessorKey: "role", header: "User Role" },
//         { accessorKey: "location", header: "Location" },
//         { accessorKey: "time", header: "Timestamp" },
//         { accessorKey: "metricValue", header: "Points", cell: info => <span className="text-[#3A86FF] font-medium">+{info.getValue()}</span> },
//     ], []);


//     // ==========================================
//     // CHART: POINTS EARNED BY WEEK
//     // ==========================================
//     const handlePointsDrilldown = useCallback((dateName, countValue) => {
//         const parsedCount = typeof countValue === "string" && countValue.includes('k') ? parseFloat(countValue) * 1000 : countValue;
//         const details = generateDetailedDrilldown(dateName, Math.min(parsedCount, 100), "points");
//         setDrilldownData(prev => ({ ...prev, points: { title: `Points Earned: ${dateName}`, data: details } }));
//         setViewMode(prev => ({ ...prev, points: "drilldown" }));
//     }, []);

//     const onPointsChartClick = useCallback((params) => handlePointsDrilldown(params.name, params.value), [handlePointsDrilldown]);
//     const pointsEvents = useMemo(() => ({ click: onPointsChartClick }), [onPointsChartClick]);

//     const pointsChartOptions = useMemo(() => {
//         const pointDates = dummyAnalytics.weeklyDates.slice(-pointsWeeks.value);
//         const pointData = dummyAnalytics.weeklyPoints.slice(-pointsWeeks.value);

//         return {
//             tooltip: { trigger: "axis", backgroundColor: "rgba(255, 255, 255, 0.9)", textStyle: { color: "#282828" }, borderRadius: 8, padding: 12 },
//             grid: { left: 70, right: 30, bottom: 50, top: 30 },
//             xAxis: {
//                 type: "category", data: pointDates, boundaryGap: false, name: "Weeks", nameLocation: "middle", nameGap: 35,
//                 nameTextStyle: { color: "#828A9A", fontWeight: 600 },
//                 axisLine: { lineStyle: { color: "#E9EBED" } }, axisLabel: { color: "#828A9A" },
//             },
//             yAxis: {
//                 type: "value", name: "Points Earned", nameLocation: "middle", nameGap: 50,
//                 nameTextStyle: { color: "#828A9A", fontWeight: 600 },
//                 splitLine: { lineStyle: { color: "#F0F1F3", type: "dashed" } },
//                 axisLabel: { color: "#828A9A", formatter: (value) => value >= 1000 ? (value / 1000) + 'k' : value },
//             },
//             series: [{
//                 name: "Points", type: "line", smooth: true, symbol: "circle", symbolSize: 8,
//                 itemStyle: { color: "#10B981", borderColor: "#ffffff", borderWidth: 2 }, 
//                 lineStyle: { width: 4, shadowColor: "rgba(16, 185, 129, 0.3)", shadowBlur: 10, shadowOffsetY: 5 },
//                 areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "rgba(16, 185, 129, 0.4)" }, { offset: 1, color: "rgba(16, 185, 129, 0.0)" }]) },
//                 data: pointData,
//             }]
//         };
//     }, [pointsWeeks.value]);

//     const pointsTableData = useMemo(() => {
//         const pointDates = dummyAnalytics.weeklyDates.slice(-pointsWeeks.value);
//         const pointData = dummyAnalytics.weeklyPoints.slice(-pointsWeeks.value);
//         return pointDates.map((date, i) => ({ date, points: formatStandardNumber(pointData[i]), rawPoints: pointData[i] }));
//     }, [pointsWeeks.value]);

//     const pointsTableColumns = useMemo(() => [
//         { accessorKey: "date", header: "Week Of" },
//         { accessorKey: "points", header: "Points Earned" },
//     ], []);


//     // ==========================================
//     // STATIC TABLES (COURSE PROGRESS & ASSESSMENTS)
//     // ==========================================
//     const courseProgressColumns = useMemo(() => [
//         { accessorKey: "courseName", header: "Course Name", cell: info => <span className="font-semibold text-[#282828]">{info.getValue()}</span> },
//         { accessorKey: "learnerName", header: "Learner Full Name" },
//         { accessorKey: "totalHours", header: "Total Hours Learning", cell: info => `${info.getValue()} hrs` },
//         { accessorKey: "pointsEarned", header: "Points Earned", cell: info => <span className="text-[#3A86FF] font-medium">{formatStandardNumber(info.getValue())}</span> },
//         { accessorKey: "totalPoints", header: "Total Points", cell: info => formatStandardNumber(info.getValue()) },
//         {
//             accessorKey: "receivedPercentage", header: "Received (%)",
//             cell: info => (
//                 <div className="flex items-center gap-2">
//                     <span className="w-8 font-medium">{info.getValue()}%</span>
//                     <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
//                         <div className={`h-full rounded-full ${info.getValue() >= 80 ? 'bg-green-500' : info.getValue() >= 50 ? 'bg-yellow-400' : 'bg-red-500'}`} style={{ width: `${info.getValue()}%` }} />
//                     </div>
//                 </div>
//             )
//         },
//     ], []);

//     const assessmentColumns = useMemo(() => [
//         { accessorKey: "courseName", header: "Course Name", cell: info => <span className="font-semibold text-[#282828]">{info.getValue()}</span> },
//         { accessorKey: "testName", header: "Test Name" },
//         { accessorKey: "learnerName", header: "Learner Name" },
//         { accessorKey: "learnerClass", header: "Class", cell: info => `Std ${info.getValue()}` },
//         { accessorKey: "attempts", header: "Attempts" },
//         { accessorKey: "result", header: "Result", cell: info => <span className={`px-3 py-1 rounded-full text-xs font-bold ${info.getValue() === 'Pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{info.getValue()}</span> },
//         { accessorKey: "totalQuestions", header: "Total Qs" },
//         { accessorKey: "correctAnswers", header: "Correct Qs" },
//         { accessorKey: "totalMarks", header: "Total Marks" },
//         { accessorKey: "marksGained", header: "Marks Gained", cell: info => <span className="text-[#3A86FF] font-medium">{info.getValue()}</span> },
//         { accessorKey: "receivedPercentage", header: "Received (%)", cell: info => <span className={`font-bold ${info.getValue() >= 50 ? 'text-green-500' : 'text-red-500'}`}>{info.getValue()}%</span> },
//         { accessorKey: "completionTime", header: "Time (Mins)", cell: info => `${info.getValue()}m` },
//     ], []);


//     return (
//         <div className="flex flex-col gap-8 w-full  animate-fade-in">

//             {/* --- KPI ROW (4 Columns) --- */}
//             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
//                 {/* KPI Cards... (Unchanged visual wrapper) */}
//                 <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
//                     <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Courses Enrolled</span><div className="p-2 bg-blue-50 text-[#3A86FF] rounded-lg"><TbBook size={20} /></div></div>
//                     <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatCompactNumber(learnerData.coursesEnrolled)}</span></div>
//                 </div>
//                 <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
//                     <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Certificates Issued</span><div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><TbCertificate size={20} /></div></div>
//                     <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatCompactNumber(learnerData.certificatesIssued)}</span></div>
//                 </div>
//                 <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
//                     <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Total Hours (Learning)</span><div className="p-2 bg-green-50 text-green-600 rounded-lg"><TbClock size={20} /></div></div>
//                     <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatStandardNumber(learnerData.totalHours)}<span className="text-sm font-medium text-[#828A9A] ml-1 mb-1">hrs</span></span></div>
//                 </div>
//                 <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
//                     <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Avg. Learning Days</span><div className="p-2 bg-orange-50 text-orange-500 rounded-lg"><TbCalendarStats size={20} /></div></div>
//                     <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{learnerData.learningDays}<span className="text-sm font-medium text-[#828A9A] ml-1 mb-1">days/mo</span></span></div>
//                 </div>
//             </div>

//             {/* --- FULL-WIDTH CHART: POINTS EARNED BY WEEK --- */}
//             <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col h-[450px]">
//                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
//                     <div className="flex items-center gap-3">
//                         {viewMode.points === "drilldown" && (
//                             <button onClick={() => setViewMode(prev => ({ ...prev, points: "chart" }))} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-[#828A9A]">
//                                 <TbArrowLeft size={20} />
//                             </button>
//                         )}
//                         <h2 className="text-lg font-bold text-[#282828]">
//                             {viewMode.points === "drilldown" ? drilldownData.points.title : "Points Earned (by week)"}
//                         </h2>
//                     </div>
//                     {viewMode.points !== "drilldown" && (
//                         <div className="flex items-center gap-3 animate-fade-in">
//                             <Select options={weekOptions} value={pointsWeeks} onChange={setPointsWeeks} styles={selectStyles} isSearchable={false} />
//                             <Tooltip title={viewMode.points === "chart" ? "Aggregate Table View" : "Chart View"} placement="top" arrow>
//                                 <button onClick={() => setViewMode(prev => ({ ...prev, points: prev.points === "chart" ? "table" : "chart" }))} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#3A86FF] hover:bg-blue-50 transition-colors">
//                                     {viewMode.points === "chart" ? <TbTable size={18} /> : <TbChartBar size={18} />}
//                                 </button>
//                             </Tooltip>
//                         </div>
//                     )}
//                 </div>
//                 <div className="flex-1 w-full relative min-h-0">
//                     {viewMode.points === "chart" && (
//                         <ReactECharts option={pointsChartOptions} style={chartStyle} onEvents={pointsEvents} />
//                     )}
//                     {viewMode.points === "table" && (
//                         <DataTable data={pointsTableData} columns={pointsTableColumns} onRowClick={(row) => handlePointsDrilldown(row.date, row.rawPoints)} />
//                     )}
//                     {viewMode.points === "drilldown" && (
//                         <DataTable data={drilldownData.points.data} columns={detailedColumns} minWidth="min-w-[1200px]" />
//                     )}
//                 </div>
//             </div>

//             {/* --- STATIC TABLE 1: COURSE PROGRESS --- */}
//             {/* Note: absolute=false allows this table to dictate its own height up to maxHeight */}
//             <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col gap-4 relative">
//                 <h2 className="text-lg font-bold text-[#282828] mb-2">Course Progress</h2>
//                 <DataTable data={dummyAnalytics.courseProgressData} columns={courseProgressColumns} minWidth="min-w-[900px]" maxHeight="max-h-[500px]" absolute={false} />
//             </div>

//             {/* --- STATIC TABLE 2: LEARNER ASSESSMENT --- */}
//             <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col gap-4 relative">
//                 <h2 className="text-lg font-bold text-[#282828] mb-2">Learner Assessment</h2>
//                 <DataTable data={dummyAnalytics.learnerAssessmentData} columns={assessmentColumns} minWidth="min-w-[1400px]" maxHeight="max-h-[600px]" absolute={false} />
//             </div>

//         </div>
//     );
// }


import React, { useState, useMemo, useCallback } from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";
import Select from "react-select";
import { TbBook, TbCertificate, TbClock, TbCalendarStats, TbChartBar, TbTable, TbArrowLeft, TbDownload } from "react-icons/tb";
import Tooltip from "@mui/material/Tooltip";
import {
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { dummyAnalytics, generateDetailedDrilldown } from "./DummyData";

// --- NUMBER FORMATTING UTILITIES ---
const formatCompactNumber = (number) => {
    return new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "short", maximumFractionDigits: 1 }).format(number);
};
const formatStandardNumber = (number) => {
    return new Intl.NumberFormat("en-US").format(number);
};

// --- REUSABLE TANSTACK TABLE COMPONENT WITH FILTERS ---
const DataTable = ({ data, columns, minWidth = "min-w-[500px]", maxHeight = "max-h-[500px]", onRowClick, absolute = true }) => {
    const [sorting, setSorting] = useState([]);
    const [columnFilters, setColumnFilters] = useState([]);

    const table = useReactTable({
        data,
        columns,
        state: { sorting, columnFilters },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        // BUG FIX: Custom global filter function that forces numeric fields to be treated as searchable strings
        filterFns: {
            smartSearch: (row, columnId, filterValue) => {
                const val = row.getValue(columnId);
                if (val == null) return false;
                return String(val).toLowerCase().includes(String(filterValue).toLowerCase());
            }
        },
        // Apply the custom filter to every column by default
        defaultColumn: {
            filterFn: "smartSearch"
        }
    });

    return (
        <div className={`${absolute ? 'absolute inset-0' : 'w-full'} overflow-auto rounded-xl border border-gray-100 bg-white ${!absolute && maxHeight}`}>
            <table className={`w-full text-left border-collapse ${minWidth}`}>
                <thead className="sticky top-0 bg-[#F0F1F3] z-10 shadow-sm">
                    {table.getHeaderGroups().map((headerGroup) => (
                        <tr key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <th key={header.id} className="px-4 py-3  font-semibold text-[#282828] text-sm align-top whitespace-nowrap">
                                    <div className="flex flex-col gap-2">
                                        <div
                                            className="flex items-center gap-2 cursor-pointer select-none"
                                            onClick={header.column.getToggleSortingHandler()}
                                        >
                                            {flexRender(header.column.columnDef.header, header.getContext())}
                                            <span className="text-xs text-[#828A9A]">
                                                {{ asc: " ▲", desc: " ▼" }[header.column.getIsSorted()] ?? " ↕"}
                                            </span>
                                        </div>
                                        {header.column.getCanFilter() ? (
                                            <input
                                                type="text"
                                                value={(header.column.getFilterValue() ?? '')}
                                                onChange={e => header.column.setFilterValue(e.target.value)}
                                                placeholder="Filter..."
                                                className="w-full px-2 py-1 text-xs font-normal text-[#282828] bg-white border border-gray-200 rounded outline-none focus:border-[#3A86FF]"
                                                onClick={e => e.stopPropagation()}
                                            />
                                        ) : null}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>
                <tbody>
                    {table.getRowModel().rows.map((row) => (
                        <tr
                            key={row.id}
                            onClick={() => onRowClick && onRowClick(row.original)}
                            className={`border-b border-gray-50 transition-colors ${onRowClick ? "cursor-pointer hover:bg-[#E9F1FF]" : "hover:bg-[#F6F6F6]"
                                }`}
                        >
                            {row.getVisibleCells().map((cell) => (
                                <td key={cell.id} className="px-4 py-3 text-sm text-[#828A9A]  whitespace-nowrap">
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                            ))}
                        </tr>
                    ))}
                    {table.getRowModel().rows.length === 0 && (
                        <tr><td colSpan={columns.length} className="text-center py-8 text-[#828A9A] text-sm ">No records found.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

// --- REACT-SELECT STYLES ---
const selectStyles = {
    control: (base) => ({ ...base, backgroundColor: "#F0F1F3", border: "none", boxShadow: "none", borderRadius: "8px", cursor: "pointer", minHeight: "36px", width: "160px", fontSize: "14px", fontWeight: "500", color: "#282828" }),
    singleValue: (base) => ({ ...base, color: "#282828" }),
    option: (base, state) => ({ ...base, fontSize: "14px", backgroundColor: state.isFocused ? "#E9F1FF" : "white", color: state.isFocused ? "#3A86FF" : "#282828", cursor: "pointer" }),
    menuList: (base) => ({ ...base, padding: 0, borderRadius: "8px" }),
    menu: (base) => ({ ...base, borderRadius: "8px", overflow: "hidden", zIndex: 50 }),
};

const weekOptions = [
    { value: 8, label: "Last 8 Weeks" },
    { value: 12, label: "Last 12 Weeks" },
    { value: 24, label: "Last 24 Weeks" },
];

export default function LearnerAnalytics() {
    // --- KPI DATA ---
    const learnerData = {
        coursesEnrolled: 34500, certificatesIssued: 12800, totalHours: 145200, learningDays: 24,
    };

    // --- CHART STATE ---
    const [pointsWeeks, setPointsWeeks] = useState(weekOptions[2]);
    const [viewMode, setViewMode] = useState({ points: "chart" });
    const [drilldownData, setDrilldownData] = useState({ points: { title: "", data: [] } });

    const chartStyle = useMemo(() => ({ height: "100%", width: "100%", position: "absolute", cursor: "pointer" }), []);

    // Shared Drilldown Columns
    const detailedColumns = useMemo(() => [
        { accessorKey: "id", header: "User ID" },
        { accessorKey: "name", header: "Full Name", cell: info => <span className="font-semibold text-[#282828]">{info.getValue()}</span> },
        { accessorKey: "email", header: "Email Address" },
        { accessorKey: "role", header: "User Role" },
        { accessorKey: "location", header: "Location" },
        { accessorKey: "time", header: "Timestamp" },
        { accessorKey: "metricValue", header: "Points", cell: info => <span className="text-[#3A86FF] font-medium">+{info.getValue()}</span> },
    ], []);


    // ==========================================
    // CHART: POINTS EARNED BY WEEK
    // ==========================================
    const handlePointsDrilldown = useCallback((dateName, countValue) => {
        const parsedCount = typeof countValue === "string" && countValue.includes('k') ? parseFloat(countValue) * 1000 : countValue;
        const details = generateDetailedDrilldown(dateName, Math.min(parsedCount, 100), "points");
        setDrilldownData(prev => ({ ...prev, points: { title: `Points Earned: ${dateName}`, data: details } }));
        setViewMode(prev => ({ ...prev, points: "drilldown" }));
    }, []);

    const onPointsChartClick = useCallback((params) => handlePointsDrilldown(params.name, params.value), [handlePointsDrilldown]);
    const pointsEvents = useMemo(() => ({ click: onPointsChartClick }), [onPointsChartClick]);

    const pointsChartOptions = useMemo(() => {
        const pointDates = dummyAnalytics.weeklyDates.slice(-pointsWeeks.value);
        const pointData = dummyAnalytics.weeklyPoints.slice(-pointsWeeks.value);

        return {
            tooltip: { trigger: "axis", backgroundColor: "rgba(255, 255, 255, 0.9)", textStyle: { color: "#282828" }, borderRadius: 8, padding: 12 },
            grid: { left: 70, right: 30, bottom: 50, top: 30 },
            xAxis: {
                type: "category", data: pointDates, boundaryGap: false, name: "Weeks", nameLocation: "middle", nameGap: 35,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                axisLine: { lineStyle: { color: "#E9EBED" } }, axisLabel: { color: "#828A9A" },
            },
            yAxis: {
                type: "value", name: "Points Earned", nameLocation: "middle", nameGap: 50,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                splitLine: { lineStyle: { color: "#F0F1F3", type: "dashed" } },
                axisLabel: { color: "#828A9A", formatter: (value) => value >= 1000 ? (value / 1000) + 'k' : value },
            },
            series: [{
                name: "Points", type: "line", smooth: true, symbol: "circle", symbolSize: 8,
                itemStyle: { color: "#10B981", borderColor: "#ffffff", borderWidth: 2 },
                lineStyle: { width: 4, shadowColor: "rgba(16, 185, 129, 0.3)", shadowBlur: 10, shadowOffsetY: 5 },
                areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "rgba(16, 185, 129, 0.4)" }, { offset: 1, color: "rgba(16, 185, 129, 0.0)" }]) },
                data: pointData,
            }]
        };
    }, [pointsWeeks.value]);

    const pointsTableData = useMemo(() => {
        const pointDates = dummyAnalytics.weeklyDates.slice(-pointsWeeks.value);
        const pointData = dummyAnalytics.weeklyPoints.slice(-pointsWeeks.value);
        return pointDates.map((date, i) => ({ date, points: formatStandardNumber(pointData[i]), rawPoints: pointData[i] }));
    }, [pointsWeeks.value]);

    const pointsTableColumns = useMemo(() => [
        { accessorKey: "date", header: "Week Of" },
        { accessorKey: "points", header: "Points Earned" },
    ], []);


    // ==========================================
    // STATIC TABLES (COURSE PROGRESS & ASSESSMENTS)
    // ==========================================
    const courseProgressColumns = useMemo(() => [
        { accessorKey: "courseName", header: "Course Name", cell: info => <span className="font-semibold text-[#282828]">{info.getValue()}</span> },
        { accessorKey: "learnerName", header: "Learner Full Name" },
        { accessorKey: "totalHours", header: "Total Hours Learning", cell: info => `${info.getValue()} hrs` },
        { accessorKey: "pointsEarned", header: "Points Earned", cell: info => <span className="text-[#3A86FF] font-medium">{formatStandardNumber(info.getValue())}</span> },
        { accessorKey: "totalPoints", header: "Total Points", cell: info => formatStandardNumber(info.getValue()) },
        {
            accessorKey: "receivedPercentage", header: "Received (%)",
            cell: info => (
                <div className="flex items-center gap-2">
                    <span className="w-8 font-medium">{info.getValue()}%</span>
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${info.getValue() >= 80 ? 'bg-green-500' : info.getValue() >= 50 ? 'bg-yellow-400' : 'bg-red-500'}`} style={{ width: `${info.getValue()}%` }} />
                    </div>
                </div>
            )
        },
    ], []);

    const assessmentColumns = useMemo(() => [
        { accessorKey: "courseName", header: "Course Name", cell: info => <span className="font-semibold text-[#282828]">{info.getValue()}</span> },
        { accessorKey: "testName", header: "Test Name" },
        { accessorKey: "learnerName", header: "Learner Name" },
        { accessorKey: "learnerClass", header: "Class", cell: info => `Std ${info.getValue()}` },
        { accessorKey: "attempts", header: "Attempts" },
        { accessorKey: "result", header: "Result", cell: info => <span className={`px-3 py-1 rounded-full text-xs font-bold ${info.getValue() === 'Pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{info.getValue()}</span> },
        { accessorKey: "totalQuestions", header: "Total Qs" },
        { accessorKey: "correctAnswers", header: "Correct Qs" },
        { accessorKey: "totalMarks", header: "Total Marks" },
        { accessorKey: "marksGained", header: "Marks Gained", cell: info => <span className="text-[#3A86FF] font-medium">{info.getValue()}</span> },
        { accessorKey: "receivedPercentage", header: "Received (%)", cell: info => <span className={`font-bold ${info.getValue() >= 50 ? 'text-green-500' : 'text-red-500'}`}>{info.getValue()}%</span> },
        { accessorKey: "completionTime", header: "Time (Mins)", cell: info => `${info.getValue()}m` },
    ], []);


    return (
        <div className="flex flex-col gap-8 w-full  animate-fade-in">

            {/* --- KPI ROW (4 Columns) --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* KPI Cards... (Unchanged visual wrapper) */}
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Courses Enrolled</span><div className="p-2 bg-blue-50 text-[#3A86FF] rounded-lg"><TbBook size={20} /></div></div>
                    <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatCompactNumber(learnerData.coursesEnrolled)}</span></div>
                </div>
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Certificates Issued</span><div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><TbCertificate size={20} /></div></div>
                    <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatCompactNumber(learnerData.certificatesIssued)}</span></div>
                </div>
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Total Hours (Learning)</span><div className="p-2 bg-green-50 text-green-600 rounded-lg"><TbClock size={20} /></div></div>
                    <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatStandardNumber(learnerData.totalHours)}<span className="text-sm font-medium text-[#828A9A] ml-1 mb-1">hrs</span></span></div>
                </div>
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Avg. Learning Days</span><div className="p-2 bg-orange-50 text-orange-500 rounded-lg"><TbCalendarStats size={20} /></div></div>
                    <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{learnerData.learningDays}<span className="text-sm font-medium text-[#828A9A] ml-1 mb-1">days/mo</span></span></div>
                </div>
            </div>

            {/* --- FULL-WIDTH CHART: POINTS EARNED BY WEEK --- */}
            <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col h-[450px]">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                    <div className="flex items-center gap-3">
                        {viewMode.points === "drilldown" && (
                            <button onClick={() => setViewMode(prev => ({ ...prev, points: "chart" }))} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-[#828A9A]">
                                <TbArrowLeft size={20} />
                            </button>
                        )}
                        <h2 className="text-lg font-bold text-[#282828]">
                            {viewMode.points === "drilldown" ? drilldownData.points.title : "Points Earned (by week)"}
                        </h2>
                    </div>
                    {viewMode.points !== "drilldown" && (
                        <div className="flex items-center gap-3 animate-fade-in">
                            <Select options={weekOptions} value={pointsWeeks} onChange={setPointsWeeks} styles={selectStyles} isSearchable={false} />
                            <Tooltip title={viewMode.points === "chart" ? "Aggregate Table View" : "Chart View"} placement="top" arrow>
                                <button onClick={() => setViewMode(prev => ({ ...prev, points: prev.points === "chart" ? "table" : "chart" }))} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#3A86FF] hover:bg-blue-50 transition-colors">
                                    {viewMode.points === "chart" ? <TbTable size={18} /> : <TbChartBar size={18} />}
                                </button>
                            </Tooltip>
                            <Tooltip title="Export Data" placement="top" arrow>
                                <button onClick={() => handleExport("login")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#828A9A] hover:bg-gray-50 hover:text-[#3A86FF] transition-colors">
                                    <TbDownload size={18} />
                                </button>
                            </Tooltip>
                        </div>
                    )}
                </div>
                <div className="flex-1 w-full relative min-h-0">
                    {viewMode.points === "chart" && (
                        <ReactECharts option={pointsChartOptions} style={chartStyle} onEvents={pointsEvents} />
                    )}
                    {viewMode.points === "table" && (
                        <DataTable data={pointsTableData} columns={pointsTableColumns} onRowClick={(row) => handlePointsDrilldown(row.date, row.rawPoints)} />
                    )}
                    {viewMode.points === "drilldown" && (
                        <DataTable data={drilldownData.points.data} columns={detailedColumns} minWidth="min-w-[1200px]" />
                    )}
                </div>
            </div>

            {/* --- STATIC TABLE 1: COURSE PROGRESS --- */}
            {/* Note: absolute=false allows this table to dictate its own height up to maxHeight */}
            {/* --- STATIC TABLE 1: COURSE PROGRESS --- */}
            <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col gap-4 relative">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#282828]">Course Progress</h2>
                    <Tooltip title="Export Data" placement="top" arrow>
                        <button onClick={() => handleExport("login")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#828A9A] hover:bg-gray-50 hover:text-[#3A86FF] transition-colors">
                            <TbDownload size={18} />
                        </button>
                    </Tooltip>
                </div>
                <DataTable data={dummyAnalytics.courseProgressData} columns={courseProgressColumns} minWidth="min-w-[900px]" maxHeight="max-h-[500px]" absolute={false} />
            </div>

            {/* --- STATIC TABLE 2: LEARNER ASSESSMENT --- */}
            <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col gap-4 relative">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[#282828]">Learner Assessment</h2>
                    <Tooltip title="Export Data" placement="top" arrow>
                        <button onClick={() => handleExport("login")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#828A9A] hover:bg-gray-50 hover:text-[#3A86FF] transition-colors">
                            <TbDownload size={18} />
                        </button>
                    </Tooltip>
                </div>
                <DataTable data={dummyAnalytics.learnerAssessmentData} columns={assessmentColumns} minWidth="min-w-[1400px]" maxHeight="max-h-[600px]" absolute={false} />
            </div>

        </div>
    );
}