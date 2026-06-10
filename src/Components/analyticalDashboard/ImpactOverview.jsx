import React, { useState, useMemo, useCallback } from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";
import Select from "react-select";
import { TbUsers, TbBook, TbCoin, TbClock, TbUserPlus, TbDownload } from "react-icons/tb";
import { TbChartBar, TbTable, TbArrowLeft } from "react-icons/tb";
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
    return new Intl.NumberFormat("en-US", {
        notation: "compact",
        compactDisplay: "short",
        maximumFractionDigits: 1,
    }).format(number);
};

const formatStandardNumber = (number) => {
    return new Intl.NumberFormat("en-US").format(number);
};

// --- REUSABLE TANSTACK TABLE COMPONENT WITH FILTERS ---
const DataTable = ({ data, columns, minWidth = "min-w-[500px]", onRowClick }) => {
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
    });

    return (
        <div className="absolute inset-0 overflow-auto rounded-xl border border-gray-100 bg-white">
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

// --- REACT-SELECT CUSTOM STYLES ---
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

export default function ImpactOverview() {
    // --- DUMMY KPI DATA ---
    const impactData = {
        totalUsers: 1452000,
        courseCreated: 12450,
        totalPoints: 2400000000,
        totalHours: 84530,
        newUsersMTD: 4200,
        newUsersGrowth: 12.5,
    };

    // --- STATE MANAGEMENT ---
    const [growthWeeks, setGrowthWeeks] = useState(weekOptions[2]);
    const [wauWeeks, setWauWeeks] = useState(weekOptions[2]);

    const [viewMode, setViewMode] = useState({ growth: "chart", wau: "chart" });
    const [drilldownData, setDrilldownData] = useState({ growth: { title: "", data: [] }, wau: { title: "", data: [] } });

    const toggleView = (cardKey) => {
        setViewMode((prev) => ({ ...prev, [cardKey]: prev[cardKey] === "chart" ? "table" : "chart" }));
    };

    const chartStyle = useMemo(() => ({ height: "100%", width: "100%", position: "absolute", cursor: "pointer" }), []);

    // --- SHARED DRILLDOWN COLUMNS ---
    const detailedColumns = useMemo(() => [
        { accessorKey: "id", header: "User ID" },
        { accessorKey: "name", header: "Full Name", cell: info => <span className="font-semibold text-[#282828]">{info.getValue()}</span> },
        { accessorKey: "email", header: "Email Address" },
        { accessorKey: "role", header: "User Role" },
        { accessorKey: "location", header: "Location" },
        { accessorKey: "device", header: "Device Used" },
        { accessorKey: "time", header: "Timestamp" },
        { accessorKey: "status", header: "Status", cell: info => <span className={`px-2 py-1 rounded-md text-xs font-bold ${info.getValue() === 'Success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{info.getValue()}</span> },
    ], []);


    // ==========================================
    // 1. MIXED ACQUISITION VS TOTAL GROWTH
    // ==========================================
    const handleGrowthDrilldown = useCallback((dateName, countValue) => {
        // Cleaning string e.g., '24k' -> 24000 to ensure generator doesn't crash on parsed values
        const parsedCount = typeof countValue === "string" && countValue.includes('k') ? parseFloat(countValue) * 1000 : countValue;
        const details = generateDetailedDrilldown(dateName, Math.min(parsedCount, 100), "logins");
        setDrilldownData(prev => ({ ...prev, growth: { title: `User Growth Trend : ${dateName}`, data: details } }));
        setViewMode(prev => ({ ...prev, growth: "drilldown" }));
    }, []);

    const onGrowthChartClick = useCallback((params) => handleGrowthDrilldown(params.name, params.value), [handleGrowthDrilldown]);
    const growthEvents = useMemo(() => ({ click: onGrowthChartClick }), [onGrowthChartClick]);

    const growthChartOptions = useMemo(() => {
        const growthDates = dummyAnalytics.weeklyDates.slice(-growthWeeks.value);
        const cumulativeData = dummyAnalytics.userGrowthWeekly.slice(-growthWeeks.value);
        const newUsersData = cumulativeData.map((total, index) => index === 0 ? Math.floor(total * 0.02) : total - cumulativeData[index - 1]);

        return {
            tooltip: { trigger: "axis", axisPointer: { type: "cross" }, backgroundColor: "rgba(255, 255, 255, 0.9)", textStyle: { color: "#282828" }, borderRadius: 8, padding: 12 },
            grid: { left: 70, right: 70, bottom: 50, top: 50 },
            legend: { data: ['New Users', 'Total Users'], top: 0, textStyle: { fontFamily: "Poppins", color: "#828A9A" } },
            xAxis: {
                type: "category", data: growthDates, name: "Weeks", nameLocation: "middle", nameGap: 35,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                axisLine: { lineStyle: { color: "#E9EBED" } }, axisLabel: { color: "#828A9A" },
            },
            yAxis: [
                {
                    type: "value", name: "New Users", nameLocation: "middle", nameGap: 50,
                    nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                    splitLine: { lineStyle: { color: "#F0F1F3", type: "dashed" } }, axisLabel: { color: "#828A9A" },
                },
                {
                    type: "value", name: "Total Users", nameLocation: "middle", nameGap: 50,
                    nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                    splitLine: { show: false },
                    axisLabel: { color: "#828A9A", formatter: (value) => value >= 1000 ? (value / 1000) + 'k' : value },
                }
            ],
            series: [
                {
                    name: "New Users", type: "bar", yAxisIndex: 0, barWidth: "40%",
                    itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "#818CF8" }, { offset: 1, color: "#4F46E5" }]), borderRadius: [4, 4, 0, 0] },
                    data: newUsersData,
                },
                {
                    name: "Total Users", type: "line", yAxisIndex: 1, smooth: true, symbol: "circle", symbolSize: 8,
                    itemStyle: { color: "#3A86FF", borderColor: "#ffffff", borderWidth: 2 },
                    lineStyle: { width: 3, shadowColor: "rgba(58, 134, 255, 0.4)", shadowBlur: 8, shadowOffsetY: 4 },
                    data: cumulativeData,
                }
            ]
        };
    }, [growthWeeks.value]);

    const growthTableData = useMemo(() => {
        const growthDates = dummyAnalytics.weeklyDates.slice(-growthWeeks.value);
        const cumulativeData = dummyAnalytics.userGrowthWeekly.slice(-growthWeeks.value);
        const newUsersData = cumulativeData.map((total, index) => index === 0 ? Math.floor(total * 0.02) : total - cumulativeData[index - 1]);
        return growthDates.map((date, i) => ({ date, newUsers: formatStandardNumber(newUsersData[i]), totalUsers: formatStandardNumber(cumulativeData[i]), rawNew: newUsersData[i] }));
    }, [growthWeeks.value]);

    const growthTableColumns = useMemo(() => [
        { accessorKey: "date", header: "Week Of" },
        { accessorKey: "newUsers", header: "New Users Added" },
        { accessorKey: "totalUsers", header: "Cumulative Users" },
    ], []);


    // ==========================================
    // 2. WEEKLY ACTIVE USERS TREND
    // ==========================================
    const handleWauDrilldown = useCallback((dateName, countValue) => {
        const parsedCount = typeof countValue === "string" && countValue.includes('k') ? parseFloat(countValue) * 1000 : countValue;
        const details = generateDetailedDrilldown(dateName, Math.min(parsedCount, 100), "logins");
        setDrilldownData(prev => ({ ...prev, wau: { title: `WAU Details: ${dateName}`, data: details } }));
        setViewMode(prev => ({ ...prev, wau: "drilldown" }));
    }, []);

    const onWauChartClick = useCallback((params) => handleWauDrilldown(params.name, params.value), [handleWauDrilldown]);
    const wauEvents = useMemo(() => ({ click: onWauChartClick }), [onWauChartClick]);

    const wauChartOptions = useMemo(() => {
        const wauDates = dummyAnalytics.weeklyDates.slice(-wauWeeks.value);
        const wauData = dummyAnalytics.wauWeekly.slice(-wauWeeks.value);

        return {
            tooltip: { trigger: "axis", axisPointer: { type: "line" }, backgroundColor: "rgba(255, 255, 255, 0.9)", textStyle: { color: "#282828" }, borderRadius: 8, padding: 12 },
            grid: { left: 70, right: 30, bottom: 50, top: 30 },
            xAxis: {
                type: "category", data: wauDates, boundaryGap: false, name: "Weeks", nameLocation: "middle", nameGap: 35,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                axisLine: { lineStyle: { color: "#E9EBED" } }, axisLabel: { color: "#828A9A" },
            },
            yAxis: {
                type: "value", name: "Active Users (WAU)", nameLocation: "middle", nameGap: 50,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                splitLine: { lineStyle: { color: "#F0F1F3", type: "dashed" } },
                axisLabel: { color: "#828A9A", formatter: (value) => value >= 1000 ? (value / 1000) + 'k' : value },
            },
            series: [{
                name: "Active Users", type: "line", smooth: true, symbol: "circle", symbolSize: 8,
                itemStyle: { color: "#06D6A0", borderColor: "#ffffff", borderWidth: 2 },
                lineStyle: { width: 4, shadowColor: "rgba(6, 214, 160, 0.4)", shadowBlur: 10, shadowOffsetY: 5 },
                areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "rgba(6, 214, 160, 0.4)" }, { offset: 1, color: "rgba(6, 214, 160, 0.0)" }]) },
                data: wauData,
            }]
        };
    }, [wauWeeks.value]);

    const wauTableData = useMemo(() => {
        const wauDates = dummyAnalytics.weeklyDates.slice(-wauWeeks.value);
        const wauData = dummyAnalytics.wauWeekly.slice(-wauWeeks.value);
        return wauDates.map((date, i) => ({ date, users: formatStandardNumber(wauData[i]), rawUsers: wauData[i] }));
    }, [wauWeeks.value]);

    const wauTableColumns = useMemo(() => [
        { accessorKey: "date", header: "Week Of" },
        { accessorKey: "users", header: "Active Users" },
    ], []);


    return (
        <div className="flex flex-col gap-6 w-full  animate-fade-in">

            {/* --- KPI ROW (5 Columns) --- */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {/* KPI Cards... (Unchanged for brevity in visual layout) */}
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Total Users</span><div className="p-2 bg-blue-50 text-[#3A86FF] rounded-lg"><TbUsers size={20} /></div></div>
                    <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatCompactNumber(impactData.totalUsers)}</span></div>
                </div>
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Course Created</span><div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><TbBook size={20} /></div></div>
                    <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatCompactNumber(impactData.courseCreated)}</span></div>
                </div>
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Total Points Earned</span><div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg"><TbCoin size={20} /></div></div>
                    <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatCompactNumber(impactData.totalPoints)}</span></div>
                </div>
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">Total Hours (Learning)</span><div className="p-2 bg-green-50 text-green-600 rounded-lg"><TbClock size={20} /></div></div>
                    <div className="flex items-end gap-2"><span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatStandardNumber(impactData.totalHours)}<span className="text-sm font-medium text-[#828A9A] ml-1 mb-1">hrs</span></span></div>
                </div>
                <div className="bg-white p-5 rounded-[20px] shadow-sm border border-gray-100 flex flex-col gap-3">
                    <div className="flex items-center justify-between"><span className="text-[#828A9A] text-sm font-medium">New Users (MTD)</span><div className="p-2 bg-orange-50 text-orange-500 rounded-lg"><TbUserPlus size={20} /></div></div>
                    <div className="flex items-end gap-2">
                        <span className="text-2xl xl:text-3xl font-bold text-[#282828]">{formatStandardNumber(impactData.newUsersMTD)}</span>
                        <span className={`text-xs font-bold mb-1.5 ${impactData.newUsersGrowth >= 0 ? "text-green-500" : "text-red-500"}`}>{impactData.newUsersGrowth >= 0 ? "▲" : "▼"} {Math.abs(impactData.newUsersGrowth)}%</span>
                    </div>
                </div>
            </div>

            {/* --- FULL-WIDTH CHARTS --- */}
            <div className="grid grid-cols-1 gap-6">

                {/* CHART 1: User Growth Trend */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col h-[450px]">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        <div className="flex items-center gap-3">
                            {viewMode.growth === "drilldown" && (
                                <button onClick={() => setViewMode(prev => ({ ...prev, growth: "chart" }))} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-[#828A9A]">
                                    <TbArrowLeft size={20} />
                                </button>
                            )}
                            <h2 className="text-lg font-bold text-[#282828]">
                                {viewMode.growth === "drilldown" ? drilldownData.growth.title : "User Growth Trend (by week)"}
                            </h2>
                        </div>
                        {viewMode.growth !== "drilldown" && (
                            <div className="flex items-center gap-3 animate-fade-in">
                                <Select options={weekOptions} value={growthWeeks} onChange={setGrowthWeeks} styles={selectStyles} isSearchable={false} />
                                <Tooltip title={viewMode.growth === "chart" ? "Aggregate Table View" : "Chart View"} placement="top" arrow>
                                    <button onClick={() => toggleView("growth")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#3A86FF] hover:bg-blue-50 transition-colors">
                                        {viewMode.growth === "chart" ? <TbTable size={18} /> : <TbChartBar size={18} />}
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
                        {viewMode.growth === "chart" && (
                            <ReactECharts option={growthChartOptions} style={chartStyle} onEvents={growthEvents} />
                        )}
                        {viewMode.growth === "table" && (
                            <DataTable data={growthTableData} columns={growthTableColumns} onRowClick={(row) => handleGrowthDrilldown(row.date, row.rawNew)} />
                        )}
                        {viewMode.growth === "drilldown" && (
                            <DataTable data={drilldownData.growth.data} columns={detailedColumns} minWidth="min-w-[1200px]" />
                        )}
                    </div>
                </div>

                {/* CHART 2: Weekly Active Users Trend */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col h-[450px]">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        <div className="flex items-center gap-3">
                            {viewMode.wau === "drilldown" && (
                                <button onClick={() => setViewMode(prev => ({ ...prev, wau: "chart" }))} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-[#828A9A]">
                                    <TbArrowLeft size={20} />
                                </button>
                            )}
                            <h2 className="text-lg font-bold text-[#282828]">
                                {viewMode.wau === "drilldown" ? drilldownData.wau.title : "Weekly Active Users Trend"}
                            </h2>
                        </div>
                        {viewMode.wau !== "drilldown" && (
                            <div className="flex items-center gap-3 animate-fade-in">
                                <Select options={weekOptions} value={wauWeeks} onChange={setWauWeeks} styles={selectStyles} isSearchable={false} />
                                <Tooltip title={viewMode.wau === "chart" ? "Aggregate Table View" : "Chart View"} placement="top" arrow>
                                    <button onClick={() => toggleView("wau")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#3A86FF] hover:bg-blue-50 transition-colors">
                                        {viewMode.wau === "chart" ? <TbTable size={18} /> : <TbChartBar size={18} />}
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
                        {viewMode.wau === "chart" && (
                            <ReactECharts option={wauChartOptions} style={chartStyle} onEvents={wauEvents} />
                        )}
                        {viewMode.wau === "table" && (
                            <DataTable data={wauTableData} columns={wauTableColumns} onRowClick={(row) => handleWauDrilldown(row.date, row.rawUsers)} />
                        )}
                        {viewMode.wau === "drilldown" && (
                            <DataTable data={drilldownData.wau.data} columns={detailedColumns} minWidth="min-w-[1200px]" />
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}