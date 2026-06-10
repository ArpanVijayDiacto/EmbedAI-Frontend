




import React, { useState, useMemo, useCallback } from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts";
import Select from "react-select";
import {
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { dummyAnalytics, generateDetailedDrilldown } from "./DummyData";

import { TbChartBar, TbTable, TbArrowLeft, TbDownload } from "react-icons/tb";
import Tooltip from "@mui/material/Tooltip";

// --- REUSABLE TANSTACK TABLE COMPONENT WITH FILTERS & ROW CLICKS ---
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
                                <th
                                    key={header.id}
                                    className="px-4 py-3 font-semibold text-[#282828] text-sm align-top whitespace-nowrap"
                                >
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
                                <td key={cell.id} className="px-4 py-3 text-sm text-[#828A9A] whitespace-nowrap">
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                            ))}
                        </tr>
                    ))}
                    {table.getRowModel().rows.length === 0 && (
                        <tr>
                            <td colSpan={columns.length} className="text-center py-8 text-[#828A9A] text-sm">
                                No records found for this filter.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

// --- REACT-SELECT CUSTOM STYLES ---
const selectStyles = {
    control: (base) => ({
        ...base,
        backgroundColor: "#F0F1F3",
        border: "none",
        boxShadow: "none",
        borderRadius: "8px",
        cursor: "pointer",
        minHeight: "36px",
        width: "160px",
        fontSize: "14px",
        fontWeight: "500",
        color: "#282828",
    }),
    singleValue: (base) => ({ ...base, color: "#282828" }),
    option: (base, state) => ({
        ...base,
        fontSize: "14px",
        backgroundColor: state.isFocused ? "#E9F1FF" : "white",
        color: state.isFocused ? "#3A86FF" : "#282828",
        cursor: "pointer",
    }),
    menuList: (base) => ({ ...base, padding: 0, borderRadius: "8px" }),
    menu: (base) => ({ ...base, borderRadius: "8px", overflow: "hidden", zIndex: 50 }),
};

const timeOptions = [
    { value: 10, label: "Last 10 Days" },
    { value: 20, label: "Last 20 Days" },
    { value: 30, label: "Last 30 Days" },
];

// NEW: Options for Top Performers
const topOptions = [
    { value: 10, label: "Top 10" },
    { value: 20, label: "Top 20" },
    { value: 30, label: "Top 30" },
    { value: 50, label: "Top 50" },
];

export default function Overview({ timeFilter }) {
    const [loginDays, setLoginDays] = useState(timeOptions[0]);
    const [pointsDays, setPointsDays] = useState(timeOptions[0]);
    const [topCount, setTopCount] = useState(topOptions[0]); // Default Top 10

    const [viewMode, setViewMode] = useState({
        login: "chart",
        points: "chart",
        top: "chart",
        growth: "chart",
    });

    const [drilldownData, setDrilldownData] = useState({
        login: { title: "", data: [] },
        points: { title: "", data: [] },
        top: { title: "", data: [] },
        growth: { title: "", data: [] },
    });

    const toggleView = (cardKey) => {
        setViewMode((prev) => ({
            ...prev,
            [cardKey]: prev[cardKey] === "chart" ? "table" : "chart",
        }));
    };

    // Stable chart styling to prevent ECharts re-mounts
    const chartStyle = useMemo(() => ({ height: "100%", width: "100%", position: "absolute", cursor: "pointer" }), []);

    // --- DETAILED DRILLDOWN COLUMNS ---
    const detailedColumns = useMemo(() => [
        { accessorKey: "id", header: "User ID" },
        { accessorKey: "name", header: "Full Name", cell: info => <span className="font-semibold text-[#282828]">{info.getValue()}</span> },
        { accessorKey: "email", header: "Email Address" },
        { accessorKey: "role", header: "User Role" },
        { accessorKey: "location", header: "Location" },
        { accessorKey: "device", header: "Device Used" },
        { accessorKey: "time", header: "Timestamp" },
        { accessorKey: "metricValue", header: "Metric Value", cell: info => <span className="text-[#3A86FF] font-medium">{info.getValue()}</span> },
        {
            accessorKey: "status",
            header: "Status",
            cell: info => (
                <span className={`px-2 py-1 rounded-md text-xs font-bold ${info.getValue() === 'Success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {info.getValue()}
                </span>
            )
        },
    ], []);


    // ==========================================
    // 1. LOGIN ACTIVITY
    // ==========================================
    const handleLoginDrilldown = useCallback((dateName, countValue) => {
        const details = generateDetailedDrilldown(dateName, countValue, "logins");
        setDrilldownData(prev => ({ ...prev, login: { title: `Login Details: ${dateName}`, data: details } }));
        setViewMode(prev => ({ ...prev, login: "drilldown" }));
    }, []);

    const onLoginChartClick = useCallback((params) => {
        handleLoginDrilldown(params.name, params.value);
    }, [handleLoginDrilldown]);

    const loginEvents = useMemo(() => ({ click: onLoginChartClick }), [onLoginChartClick]);

    const loginChartOptions = useMemo(() => {
        // Slicing inside useMemo prevents dependency loops
        const loginDates = dummyAnalytics.dates.slice(-loginDays.value);
        const loginData = dummyAnalytics.logins.slice(-loginDays.value);

        return {
            tooltip: { trigger: "axis", backgroundColor: "rgba(255, 255, 255, 0.9)", textStyle: { color: "#282828" }, borderRadius: 8, padding: 12 },
            grid: { left: 70, right: 30, bottom: 50, top: 20 },
            xAxis: {
                type: "category",
                data: loginDates,
                boundaryGap: false,
                name: "Dates",
                nameLocation: "middle",
                nameGap: 35,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                axisLine: { lineStyle: { color: "#E9EBED" } },
                axisLabel: { color: "#828A9A" },
            },
            yAxis: {
                type: "value",
                name: "Total Logins",
                nameLocation: "middle",
                nameGap: 45,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                splitLine: { lineStyle: { color: "#F0F1F3", type: "dashed" } },
                axisLabel: { color: "#828A9A" },
            },
            series: [{
                name: "Logins",
                type: "line",
                smooth: true,
                symbol: "circle",
                symbolSize: 8,
                itemStyle: { color: "#3b82f6", borderColor: "#3b82f6", borderWidth: 2.5 },
                lineStyle: { color: "#3A86FF", width: 4, shadowColor: "rgba(58, 134, 255, 0.3)", shadowBlur: 10, shadowOffsetY: 5 },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: "rgba(58, 134, 255, 0.5)" },
                        { offset: 1, color: "rgba(58, 134, 255, 0.0)" }
                    ])
                },
                data: loginData,
            }]
        };
    }, [loginDays.value]);

    const loginTableData = useMemo(() => {
        const loginDates = dummyAnalytics.dates.slice(-loginDays.value);
        const loginData = dummyAnalytics.logins.slice(-loginDays.value);
        return loginDates.map((date, i) => ({ date, logins: loginData[i] }));
    }, [loginDays.value]);

    const loginTableColumns = useMemo(() => [
        { accessorKey: "date", header: "Date" },
        { accessorKey: "logins", header: "Login Count" },
    ], []);


    // ==========================================
    // 2. COURSE POINTS
    // ==========================================
    const handlePointsDrilldown = useCallback((dateName, countValue) => {
        const details = generateDetailedDrilldown(dateName, countValue, "points");
        setDrilldownData(prev => ({ ...prev, points: { title: `Points Breakdown: ${dateName}`, data: details } }));
        setViewMode(prev => ({ ...prev, points: "drilldown" }));
    }, []);

    const onPointsChartClick = useCallback((params) => {
        handlePointsDrilldown(params.name, params.value);
    }, [handlePointsDrilldown]);

    const pointsEvents = useMemo(() => ({ click: onPointsChartClick }), [onPointsChartClick]);

    const pointsChartOptions = useMemo(() => {
        const pointsDates = dummyAnalytics.dates.slice(-pointsDays.value);
        const pointsData = dummyAnalytics.coursePoints.slice(-pointsDays.value);

        return {
            tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, backgroundColor: "rgba(255, 255, 255, 0.9)", textStyle: { color: "#282828" }, borderRadius: 8, padding: 12 },
            grid: { left: 70, right: 30, bottom: 50, top: 20 },
            xAxis: {
                type: "category",
                data: pointsDates,
                name: "Dates",
                nameLocation: "middle",
                nameGap: 35,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                axisLine: { lineStyle: { color: "#E9EBED" } },
                axisLabel: { color: "#828A9A" },
            },
            yAxis: {
                type: "value",
                name: "Points Earned",
                nameLocation: "middle",
                nameGap: 45,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                splitLine: { lineStyle: { color: "#F0F1F3", type: "dashed" } },
                axisLabel: { color: "#828A9A" },
            },
            series: [{
                name: "Points",
                type: "bar",
                barWidth: "30%",
                itemStyle: {
                    borderRadius: [6, 6, 0, 0],
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: "#8338EC" },
                        { offset: 1, color: "#3A86FF" }
                    ])
                },
                data: pointsData,
            }]
        };
    }, [pointsDays.value]);

    const pointsTableData = useMemo(() => {
        const pointsDates = dummyAnalytics.dates.slice(-pointsDays.value);
        const pointsData = dummyAnalytics.coursePoints.slice(-pointsDays.value);
        return pointsDates.map((date, i) => ({ date, points: pointsData[i] }));
    }, [pointsDays.value]);

    const pointsTableColumns = useMemo(() => [
        { accessorKey: "date", header: "Date" },
        { accessorKey: "points", header: "Points Earned" },
    ], []);


    // ==========================================
    // 3. TOP PERFORMERS
    // ==========================================
    const handleTopDrilldown = useCallback((learnerName, countValue) => {
        const details = generateDetailedDrilldown(learnerName, Math.min(countValue, 100), "points");
        setDrilldownData(prev => ({ ...prev, top: { title: `Activity Breakdown: ${learnerName}`, data: details } }));
        setViewMode(prev => ({ ...prev, top: "drilldown" }));
    }, []);

    const onTopChartClick = useCallback((params) => {
        handleTopDrilldown(params.name, params.value);
    }, [handleTopDrilldown]);

    const topEvents = useMemo(() => ({ click: onTopChartClick }), [onTopChartClick]);

    const topChartOptions = useMemo(() => {
        // Slice the massive array down to the selected topCount limit
        const currentTop = dummyAnalytics.topPerformers.slice(0, topCount.value);
        const topNames = [...currentTop].reverse().map(p => p.name);
        const topPoints = [...currentTop].reverse().map(p => p.points);

        return {
            tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, backgroundColor: "rgba(255, 255, 255, 0.9)", textStyle: { color: "#282828" }, borderRadius: 8, padding: 12 },
            // Adjust right padding to fit the scroller if active
            grid: { left: 110, right: topCount.value > 10 ? 40 : 50, bottom: 50, top: 20 },

            // NEW: Inbuilt ECharts Scroller (dataZoom)
            dataZoom: topCount.value > 10 ? [
                {
                    type: 'slider',
                    yAxisIndex: 0,
                    width: 8,
                    right: 10,
                    startValue: topCount.value - 10, // Always show the top 10 initially
                    endValue: topCount.value - 1,
                    showDetail: false,
                    fillerColor: 'rgba(58, 134, 255, 0.2)',
                    borderColor: 'transparent',
                    backgroundColor: '#F0F1F3',
                    handleSize: 0,
                    brushSelect: false
                },
                {
                    type: 'inside',
                    yAxisIndex: 0,
                    zoomOnMouseWheel: false,
                    moveOnMouseWheel: true,
                    moveOnMouseMove: true
                }
            ] : [],

            xAxis: {
                type: "value",
                name: "Points Accumulated",
                nameLocation: "middle",
                nameGap: 35,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                splitLine: { lineStyle: { color: "#F0F1F3", type: "dashed" } },
                axisLabel: { color: "#828A9A" },
            },
            yAxis: {
                type: "category",
                data: topNames,
                nameGap: 90,
                nameTextStyle: { color: "#828A9A", fontWeight: 600 },
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { color: "#282828", fontWeight: 600 },
            },
            series: [{
                name: "Total Points",
                type: "bar",
                barWidth: "40%",
                itemStyle: {
                    borderRadius: [0, 8, 8, 0],
                    color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
                        { offset: 0, color: "#FFBE0B" },
                        { offset: 1, color: "#FB5607" }
                    ])
                },
                label: { show: true, position: "right", color: "#282828", fontWeight: "bold" },
                data: topPoints,
            }]
        };
    }, [topCount.value]);

    const topTableData = useMemo(() => dummyAnalytics.topPerformers.slice(0, topCount.value), [topCount.value]);
    const topTableColumns = useMemo(() => [
        { accessorKey: "name", header: "Learner Name" },
        { accessorKey: "points", header: "Total Points" },
    ], []);


    // ==========================================
    // 4. USER GROWTH
    // ==========================================
    const handleGrowthDrilldown = useCallback((monthName, countValue) => {
        const details = generateDetailedDrilldown(monthName, Math.min(countValue, 100), "logins");
        setDrilldownData(prev => ({ ...prev, growth: { title: `New Users Acquisition: ${monthName}`, data: details } }));
        setViewMode(prev => ({ ...prev, growth: "drilldown" }));
    }, []);

    const onGrowthChartClick = useCallback((params) => {
        handleGrowthDrilldown(params.name, params.value);
    }, [handleGrowthDrilldown]);

    const growthEvents = useMemo(() => ({ click: onGrowthChartClick }), [onGrowthChartClick]);

    const growthChartOptions = useMemo(() => ({
        tooltip: { trigger: "axis", backgroundColor: "rgba(255, 255, 255, 0.9)", textStyle: { color: "#282828" }, borderRadius: 8, padding: 12 },
        grid: { left: 70, right: 30, bottom: 50, top: 20 },
        xAxis: {
            type: "category",
            data: dummyAnalytics.months,
            boundaryGap: false,
            name: "Months",
            nameLocation: "middle",
            nameGap: 35,
            nameTextStyle: { color: "#828A9A", fontWeight: 600 },
            axisLine: { lineStyle: { color: "#E9EBED" } },
            axisLabel: { color: "#828A9A" },
        },
        yAxis: {
            type: "value",
            name: "Cumulative Users",
            nameLocation: "middle",
            nameGap: 50,
            nameTextStyle: { color: "#828A9A", fontWeight: 600 },
            splitLine: { lineStyle: { color: "#F0F1F3", type: "dashed" } },
            axisLabel: { color: "#828A9A" },
        },
        series: [{
            name: "Total Users",
            type: "line",
            smooth: true,
            symbol: "circle",
            symbolSize: 8,
            itemStyle: { color: "#06D6A0" },
            lineStyle: { width: 4, shadowColor: "rgba(6, 214, 160, 0.4)", shadowBlur: 10, shadowOffsetY: 5 },
            areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                    { offset: 0, color: "rgba(6, 214, 160, 0.4)" },
                    { offset: 1, color: "rgba(6, 214, 160, 0.0)" }
                ])
            },
            data: dummyAnalytics.userGrowth,
        }]
    }), []); // Dependencies empty because dummyAnalytics.months is static

    const growthTableData = useMemo(() => dummyAnalytics.months.map((month, i) => ({ month, users: dummyAnalytics.userGrowth[i] })), []);
    const growthTableColumns = useMemo(() => [
        { accessorKey: "month", header: "Month" },
        { accessorKey: "users", header: "Total Users" },
    ], []);


    return (
        <div className="flex flex-col gap-6 w-full">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* --- CHART 1: Login Activity --- */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col h-[450px]">


                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        <div className="flex items-center gap-3">
                            {viewMode.login === "drilldown" && (
                                <button onClick={() => setViewMode(prev => ({ ...prev, login: "chart" }))} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-[#828A9A]">
                                    <TbArrowLeft size={20} />
                                </button>
                            )}
                            <h2 className="text-lg font-bold text-[#282828]">
                                {viewMode.login === "drilldown" ? drilldownData.login.title : "Login Activity"}
                            </h2>
                        </div>
                        <div className="flex items-center gap-3">
                            {viewMode.login !== "drilldown" && (
                                <div className="flex items-center gap-3 animate-fade-in">
                                    <Select options={timeOptions} value={loginDays} onChange={setLoginDays} styles={selectStyles} isSearchable={false} />
                                    <Tooltip title={viewMode.login === "chart" ? "Aggregate Table View" : "Chart View"} placement="top" arrow>
                                        <button onClick={() => toggleView("login")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#3A86FF] hover:bg-blue-50 transition-colors">
                                            {viewMode.login === "chart" ? <TbTable size={18} /> : <TbChartBar size={18} />}
                                        </button>
                                    </Tooltip>
                                </div>
                            )}
                            <Tooltip title="Export Data" placement="top" arrow>
                                <button onClick={() => handleExport("login")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#828A9A] hover:bg-gray-50 hover:text-[#3A86FF] transition-colors">
                                    <TbDownload size={18} />
                                </button>
                            </Tooltip>
                        </div>
                    </div>
                    <div className="flex-1 w-full relative min-h-0">
                        {viewMode.login === "chart" && (
                            <ReactECharts option={loginChartOptions} style={chartStyle} onEvents={loginEvents} />
                        )}
                        {viewMode.login === "table" && (
                            <DataTable data={loginTableData} columns={loginTableColumns} onRowClick={(row) => handleLoginDrilldown(row.date, row.logins)} />
                        )}
                        {viewMode.login === "drilldown" && (
                            <DataTable data={drilldownData.login.data} columns={detailedColumns} minWidth="min-w-[1200px]" />
                        )}
                    </div>
                </div>

                {/* --- CHART 2: Course Points Earned --- */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col h-[450px]">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                        <div className="flex items-center gap-3">
                            {viewMode.points === "drilldown" && (
                                <button onClick={() => setViewMode(prev => ({ ...prev, points: "chart" }))} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-[#828A9A]">
                                    <TbArrowLeft size={20} />
                                </button>
                            )}
                            <h2 className="text-lg font-bold text-[#282828]">
                                {viewMode.points === "drilldown" ? drilldownData.points.title : "Course Points Earned"}
                            </h2>
                        </div>
                        {viewMode.points !== "drilldown" && (
                            <div className="flex items-center gap-3 animate-fade-in">
                                <Select options={timeOptions} value={pointsDays} onChange={setPointsDays} styles={selectStyles} isSearchable={false} />
                                <Tooltip title={viewMode.points === "chart" ? "Aggregate Table View" : "Chart View"} placement="top" arrow>
                                    <button onClick={() => toggleView("points")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#3A86FF] hover:bg-blue-50 transition-colors">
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
                            <DataTable data={pointsTableData} columns={pointsTableColumns} onRowClick={(row) => handlePointsDrilldown(row.date, row.points)} />
                        )}
                        {viewMode.points === "drilldown" && (
                            <DataTable data={drilldownData.points.data} columns={detailedColumns} minWidth="min-w-[1200px]" />
                        )}
                    </div>
                </div>

                {/* --- CHART 3: Top Performers --- */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col h-[450px]">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            {viewMode.top === "drilldown" && (
                                <button onClick={() => setViewMode(prev => ({ ...prev, top: "chart" }))} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-[#828A9A]">
                                    <TbArrowLeft size={20} />
                                </button>
                            )}
                            <h2 className="text-lg font-bold text-[#282828]">
                                {viewMode.top === "drilldown" ? drilldownData.top.title : "Top Performers"}
                            </h2>
                        </div>
                        {viewMode.top !== "drilldown" && (
                            <div className="flex items-center gap-3 animate-fade-in">
                                <Select options={topOptions} value={topCount} onChange={setTopCount} styles={selectStyles} isSearchable={false} />
                                <Tooltip title={viewMode.top === "chart" ? "Aggregate Table View" : "Chart View"} placement="top" arrow>
                                    <button onClick={() => toggleView("top")} className="px-2 py-2 text-sm font-semibold rounded-lg border border-gray-200 text-[#3A86FF] hover:bg-blue-50 transition-colors">
                                        {viewMode.top === "chart" ? <TbTable size={18} /> : <TbChartBar size={18} />}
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
                        {viewMode.top === "chart" && (
                            <ReactECharts option={topChartOptions} style={chartStyle} onEvents={topEvents} />
                        )}
                        {viewMode.top === "table" && (
                            <DataTable data={topTableData} columns={topTableColumns} onRowClick={(row) => handleTopDrilldown(row.name, row.points)} />
                        )}
                        {viewMode.top === "drilldown" && (
                            <DataTable data={drilldownData.top.data} columns={detailedColumns} minWidth="min-w-[1200px]" />
                        )}
                    </div>
                </div>

                {/* --- CHART 4: User Growth --- */}
                <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col h-[450px]">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            {viewMode.growth === "drilldown" && (
                                <button onClick={() => setViewMode(prev => ({ ...prev, growth: "chart" }))} className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-[#828A9A]">
                                    <TbArrowLeft size={20} />
                                </button>
                            )}
                            <h2 className="text-lg font-bold text-[#282828]">
                                {viewMode.growth === "drilldown" ? drilldownData.growth.title : "User Growth"}
                            </h2>
                        </div>
                        {viewMode.growth !== "drilldown" && (
                            <div className="flex items-center gap-3 animate-fade-in">
                                <span className="text-xs font-semibold text-[#828A9A] bg-[#F0F1F3] px-3 py-1.5 rounded-lg">YTD 2026</span>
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
                            <DataTable data={growthTableData} columns={growthTableColumns} onRowClick={(row) => handleGrowthDrilldown(row.month, row.users)} />
                        )}
                        {viewMode.growth === "drilldown" && (
                            <DataTable data={drilldownData.growth.data} columns={detailedColumns} minWidth="min-w-[1200px]" />
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}