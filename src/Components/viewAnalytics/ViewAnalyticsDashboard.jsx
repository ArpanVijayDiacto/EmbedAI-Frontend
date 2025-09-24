// ViewAnalyticsDashboard.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";

// TABLER ICONS ONLY
import {
  IconArrowLeft,
  IconMinus,
  IconPlus,
  IconArrowsHorizontal,
  IconMaximize,
  IconMinimize,
} from "@tabler/icons-react";

// MUI
import Box from "@mui/material/Box";
import { DataGrid } from "@mui/x-data-grid";

// ECHARTS
import ReactECharts from "echarts-for-react";
// word cloud plugin
import "echarts-wordcloud";

/* ------------------------------------------
   Shared palettes (single source of truth)
-------------------------------------------*/
const PALETTE = {
  brandBlue: "#3b82f6", // tie to app chrome
  chartVibrant: [
    "#f59e0b", "#f97316", "#22c55e", "#10b981", "#06b6d4", "#14b8a6",
    "#a78bfa", "#8b5cf6", "#eab308", "#34d399", "#38bdf8", "#60a5fa", "#93c5fd"
  ],
  heatmap: [
    "#e0f2fe", "#93c5fd", "#60a5fa", "#34d399",
    "#10b981", "#fcd34d", "#f59e0b", "#f97316"
  ],
};


const ViewAnalyticsDashboard = () => {
  // zoom state
  const [scale, setScale] = useState(1);
  const [fitMode, setFitMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const wrapperRef = useRef(null);

  

  // ----- Dummy data (inline)
  const kpis = [
    { label: "TOTAL USERS", value: 60 },
    { label: "TOTAL VIEWS", value: 450 },
    { label: "TOTAL Dashboards", value: 24 },
    { label: "TOTAL Datasets", value: 8 },
  ];

  const deptWise = [
    { dept: "Panin Dai-ichi Life", users: 8 },
    { dept: "PT CHUBB LIFE", users: 6 },
    { dept: "PT PANIN DAI-ICHI INSURANCE (GROUP)", users: 3 },
    { dept: "Enterprise Partnership", users: 2 },
    { dept: "C Suite", users: 2 },
    { dept: "BC LIFE INSURANCE", users: 2 },
    { dept: "PT SUNLIFE INDONESIA", users: 2 },
    { dept: "PT ASURANSI TAKAFUL KELUARGA", users: 2 },
    { dept: "ACA ASURANSI", users: 2 },
    { dept: "Dana Insurance", users: 2 },
    { dept: "UPMO INSURANCE", users: 2 },
    { dept: "Other", users: 11 },
  ];

  const rows = [
    { id: 1, name: "DIACTO Admin", email: "emredabadmin@diacto.com", phone: "9875653210", department: "admin", role: "Super Admin", jobTitle: "admin", location: "pune" },
    { id: 308, name: "Diacto Support", email: "rajat.harbola@diacto.com", phone: "3432432", department: "change", role: "Admin", jobTitle: "test", location: "Nagpur" },
    { id: 324, name: "Dieter Werwath", email: "dieter.verwaarth@gooddoctor.co.id", phone: "747842", department: "Analytics", role: "Admin", jobTitle: "COO", location: "Jakarta" },
    { id: 328, name: "Muhammad Husni", email: "muhammad.husni@gooddoctor.co.id", phone: "", department: "Management", role: "User", jobTitle: "SVP Technology", location: "jakarta" },
    { id: 330, name: "Santi Santy", email: "santy@gooddoctor.com.sg", phone: "", department: "Enterprise Partnership", role: "User", jobTitle: "Head of Enterprise Ops", location: "Jakarta" },
    { id: 338, name: "Danu Wicaksana", email: "danu.wicaksana@gooddoctor.co.id", phone: "", department: "C Suite", role: "User", jobTitle: "CEO", location: "Jakarta" },
    { id: 340, name: "Yandi Nopri", email: "nopri.yandi@gooddoctor.co.id", phone: "08567115101", department: "Customer Excellence", role: "User", jobTitle: "CS Lead", location: "Jakarta" },
    { id: 341, name: "Randi Saputra", email: "randi.saputra@gooddoctor.co.id", phone: "", department: "TM", role: "User", jobTitle: "TM Lead", location: "Jakarta" },
    { id: 357, name: "Mohammadi Wildan", email: "wildan.wildarta@gooddoctor.co.id", phone: "", department: "DATA", role: "User", jobTitle: "Data Analyst", location: "Jakarta" },
    { id: 358, name: "Ahmad Zenaal", email: "ahmad.zeenal@gooddoctor.co.id", phone: "", department: "DA", role: "Admin", jobTitle: "Lead", location: "Jakarta" },
  ];

  // extra names for the word cloud (>= 20 total)
  const extraActiveNames = [
    "Emmilia Hapsari", "Julian Chan", "Iqbal Ambardy", "Olivia Ardaputri", "Try Zico",
    "Rinela Agrippina", "Siska Tamba", "Michael Gunawan", "Test MIH", "Fenty Nur Ariawati",
    "Randi Saputra", "Danu Wicaksana", "Olivia Ardaputri", "Andrie Yogatama", "Novi Herawati",
    "Insurer Demo", "Corporate Demo", "Diacto Support 2", "Test GoodDoctor", "Shekinah Sherry"
  ];

  // ----- DataGrid columns
  const columns = useMemo(() => [
    { field: "id", headerName: "ID", width: 80 },
    { field: "name", headerName: "Name", flex: 1, minWidth: 160 },
    { field: "email", headerName: "Email", flex: 1.4, minWidth: 220 },
    { field: "phone", headerName: "Phone", width: 140 },
    { field: "department", headerName: "Department", width: 160 },
    { field: "role", headerName: "Role", width: 140 },
    { field: "jobTitle", headerName: "Job Title", flex: 1, minWidth: 160 },
    { field: "location", headerName: "Location", width: 120 },
  ], []);

  const activityRows = [
    { id: 1, timestamp: "2024-03-27 17:18:34", event: "user updated", user: "—", admin: "Diacto Support" },
    { id: 2, timestamp: "2024-04-01 16:52:43", event: "user deleted", user: "Shubham Sagdeo", admin: "Diacto Support" },
    { id: 3, timestamp: "2024-04-01 20:08:26", event: "user created", user: "—", admin: "Diacto Support" },
    { id: 4, timestamp: "2024-04-01 20:09:29", event: "user deleted", user: "shubham user-2", admin: "Diacto Support" },
    { id: 5, timestamp: "2024-04-01 20:09:33", event: "user deleted", user: "Shubham Sagdeo", admin: "Diacto Support" },
    { id: 6, timestamp: "2024-04-30 17:13:00", event: "user created", user: "—", admin: "Dieter Werwath" },
    { id: 7, timestamp: "2024-09-03 15:14:48", event: "user deleted", user: "Adhiatma Gunawan", admin: "Dieter Werwath" },
    { id: 8, timestamp: "2024-09-03 15:15:44", event: "user deleted", user: "Viona Pardede", admin: "Dieter Werwath" },
    { id: 9, timestamp: "2024-09-03 15:14:59", event: "user deleted", user: "Said Faisal", admin: "Dieter Werwath" },
    { id: 10, timestamp: "2024-09-03 15:15:03", event: "user deleted", user: "Lyvia Vanessia", admin: "Dieter Werwath" },
  ];
  const activityColumns = useMemo(() => [
    { field: "timestamp", headerName: "Event Timestamp", flex: 1.2, minWidth: 180 },
    { field: "event", headerName: "Event", flex: 1, minWidth: 160 },
    { field: "user", headerName: "User Name", flex: 1, minWidth: 160 },
    { field: "admin", headerName: "Admin Name", flex: 1, minWidth: 160 },
  ], []);

  // ---- ECharts options

  // A) Heatmap (dept x role) with mixed values
  const deptRoleHeatmapOption = useMemo(() => {
    const roleOrder = ["User", "Admin", "Super Admin"];
    const rolesPresent = Array.from(new Set(rows.map((r) => r.role || "User")))
      .filter((r) => roleOrder.includes(r));
    const roles = roleOrder.filter((r) => rolesPresent.includes(r));

    // departments sorted by total users desc
    const deptCounts = new Map();
    rows.forEach((r) => {
      const d = r.department || "Unknown";
      deptCounts.set(d, (deptCounts.get(d) || 0) + 1);
    });
    const departments = Array.from(deptCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([d]) => d);

    // base counts
    const base = new Map(); // dept|role -> count
    rows.forEach((r) => {
      const d = r.department || "Unknown";
      const role = r.role || "User";
      const key = `${d}|${role}`;
      base.set(key, (base.get(key) || 0) + 1);
    });

    const roleMult = { User: 1, Admin: 2, "Super Admin": 3 };

    const data = [];
    let maxVal = 0;
    departments.forEach((dept, y) => {
      roles.forEach((role, x) => {
        const key = `${dept}|${role}`;
        // mix: base count * role multiplier + small deterministic bump
        const bump = ((y + 1) * (x + 2)) % 3; // 0..2
        const val = (base.get(key) || 0) * roleMult[role] + bump;
        maxVal = Math.max(maxVal, val);
        data.push([x, y, val]);
      });
    });

    return {
      tooltip: {
        position: "top",
        formatter: (p) => {
          const [x, y, v] = p.value;
          return `${departments[y]}<br/>${roles[x]}: <b>${v}</b>`;
        },
      },
      grid: { left: 24, right: 24, top: 24, bottom: 60, containLabel: true },
      xAxis: {
        type: "category",
        data: roles,
        position: "top",
        axisTick: { show: false },
        axisLine: { lineStyle: { color: "#cbd5e1" } },
        axisLabel: { fontSize: 12, color: "#334155" },
      },
      yAxis: {
        type: "category",
        data: departments,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: "#e2e8f0" } },
        axisLabel: { fontSize: 12, color: "#334155" },
        splitArea: { show: true, areaStyle: { color: ["#f8fafc", "#ffffff"] } },
      },
      visualMap: {
        min: 0,
        max: Math.max(3, maxVal),
        orient: "horizontal",
        left: "center",
        bottom: 10,
        calculable: true,
        inRange: { color: PALETTE.heatmap },
        text: ["High", "Low"],
      },
      series: [
        {
          type: "heatmap",
          data,
          label: {
            show: true,
            formatter: ({ value }) => (value[2] ? value[2] : ""),
            color: "#0f172a",
            fontSize: 11,
          },
          emphasis: { itemStyle: { borderColor: "#64748b", borderWidth: 1 } },
        },
      ],
    };
  }, [rows]);

  // B) Department-wise totals bar (with dataZoom when long)
  const deptBarOption = useMemo(() => {
    const names = deptWise.map((d) => d.dept);
    const values = deptWise.map((d) => d.users);
    const many = names.length > 8;

    return {
      grid: {
        left: 30,
        right: 40,
        top: 40,
        bottom: many ? 80 : 20, // leave room for dataZoom
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: names,
        axisLabel: {
          interval: 0,
          rotate: many ? 90 : 0, // wrap/tilt if many
          fontSize: 11,
          overflow: "truncate",
          width: many ? 100 : 120,
        },
      },
      yAxis: { type: "value", axisLabel: { fontSize: 11 } },
      series: [
        {
          type: "bar",
          data: values,
          label: { show: true, position: "top", fontSize: 11 },
          itemStyle: { color: PALETTE.brandBlue },
          barWidth: "60%",
        },
      ],
      dataZoom: many
        ? [
            { type: "slider", show: true, height: 18, bottom: 10, start: 0, end: 100 },
            { type: "inside" },
          ]
        : [],
      tooltip: {
        trigger: "axis",
        formatter: (params) =>
          `${params[0].name}<br/>${params[0].marker}Users: ${params[0].value}`,
      },
    };
  }, [deptWise]);

  // C) Company/Group pie
  const companyPieOption = useMemo(
    () => ({
      tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
      legend: {
        orient: "vertical",
        left: "10px",
        top: "middle",
        textStyle: { fontSize: 11 },
        formatter: (name) => (name.length > 20 ? name.substring(0, 20) + "..." : name),
        itemWidth: 14,
        itemHeight: 14,
      },
      series: [
        {
          type: "pie",
          radius: "70%",
          center: ["65%", "50%"],
          data: deptWise.map((d) => ({ name: d.dept, value: d.users })),
          label: { show: false },
          labelLine: { show: false },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
          color: PALETTE.chartVibrant,
        },
      ],
    }),
    [deptWise]
  );

  // D) Word Cloud — rank by activity only (no role weighting)
  const wordCloudOption = useMemo(() => {
    const baseNames = rows.map((r) => r.name);
    const allNames = new Set([...baseNames, ...extraActiveNames]);

    const counts = new Map();
    const bump = (name) => {
      if (!name || name === "—") return;
      counts.set(name, (counts.get(name) || 0) + 1);
    };
    activityRows.forEach((a) => {
      bump(a.user);
      bump(a.admin);
    });
    allNames.forEach((n) => {
      if (!counts.has(n)) counts.set(n, 1);
    });
    const nudge = (s) =>
      (s.charCodeAt(0) + (s.charCodeAt(1) || 0) + s.length) % 3;
    Array.from(counts.keys()).forEach((n) =>
      counts.set(n, counts.get(n) + nudge(n) * 0.1)
    );

    const ranked = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 30);

    const data = ranked.map(([name], idx) => ({
      name,
      value: Math.max(18, Math.round(100 * Math.pow(0.87, idx))),
    }));

    return {
      tooltip: { show: true, formatter: (p) => `#${p.dataIndex + 1} ${p.name}` },
      series: [
        {
          type: "wordCloud",
          left: "center",
          top: "center",
          width: "90%",
          height: "90%",
          gridSize: 6,
          rotationRange: [0, 0],
          sizeRange: [16, 96],
          layoutAnimation: false,
          textStyle: {
            fontFamily:
              "Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
            color: (params) => PALETTE.chartVibrant[params.dataIndex % PALETTE.chartVibrant.length],
            fontWeight: 700,
          },
          emphasis: {
            focus: "self",
            textStyle: { textShadowBlur: 8, textShadowColor: "rgba(0,0,0,0.25)" },
          },
          data,
        },
      ],
    };
  }, [rows, extraActiveNames, activityRows]);

  /* ------------------------------------------
     Dashboard Stats (new section)
  -------------------------------------------*/
  const dashboards = [
    { name: "Client Portal - Corporate", views: 128 },
    { name: "Client Checker", views: 61 },
    { name: "Year To Date", views: 31 },
    { name: "Call Overview", views: 28 },
    { name: "Excess Claims", views: 20 },
    { name: "Fraud Flagging", views: 15 },
    { name: "Demo - Client Portal (GD HTS DEMO - Corporate)", views: 14 },
    { name: "KAM Performance", views: 13 },
    { name: "User Cohorts", views: 7 },
    { name: "Client Portal - Broker", views: 2 },
  ];

  const totalDashboardViews = dashboards.reduce((s, d) => s + d.views, 0);

  const topDashboards = [...dashboards].sort((a, b) => b.views - a.views).slice(0, 10);

  const dashboardBarOption = useMemo(() => {
    const cats = topDashboards.map((d) => d.name);
    const vals = topDashboards.map((d) => d.views);

    const many = cats.length > 8;

    return {
      grid: { left: 30, right: 24, top: 24, bottom: many ? 80 : 40, containLabel: true },
      xAxis: {
        type: "category",
        data: cats,
        axisLabel: {
          interval: 0,
          rotate: many ? 90 : 0,
          fontSize: 11,
          overflow: "truncate",
          width: many ? 100 : 120,
        },
      },
      yAxis: { type: "value", min: 0 },
      series: [
        {
          type: "bar",
          data: vals,
          itemStyle: { color: PALETTE.brandBlue },
          label: { show: true, position: "top" },
          barWidth: "55%",
        },
      ],
      dataZoom: many
        ? [
            { type: "slider", show: true, height: 18, bottom: 10, start: 0, end: 100 },
            { type: "inside" },
          ]
        : [],
      tooltip: { trigger: "axis" },
    };
  }, [topDashboards]);

  const dashboardViewsColumns = useMemo(
    () => [
      { field: "name", headerName: "Dashboard Name", flex: 1.4, minWidth: 220 },
      { field: "views", headerName: "Total Views", width: 140 },
    ],
    []
  );

  const dashboardViewsRows = useMemo(
    () =>
      dashboards.map((d, i) => ({
        id: i + 1,
        name: d.name,
        views: d.views,
      })),
    [dashboards]
  );

  const dashboardActivityRows = [
    { id: 1, timestamp: "2023-09-13 11:06:16", event: "dashboard deleted", dashboard: "Client Checker", user: "", admin: "Dieter Werwath" },
    { id: 2, timestamp: "2023-09-13 11:06:59", event: "dashboard deleted", dashboard: "Fraud Flagging", user: "", admin: "Dieter Werwath" },
    { id: 3, timestamp: "2023-09-13 11:07:04", event: "dashboard deleted", dashboard: "YTD Summary", user: "", admin: "Dieter Werwath" },
    { id: 4, timestamp: "2023-09-13 11:08:05", event: "dashboard saved", dashboard: "Client Checker", user: "", admin: "Dieter Werwath" },
    { id: 5, timestamp: "2023-09-13 11:08:50", event: "dashboard saved", dashboard: "Fraud Flagging", user: "", admin: "Dieter Werwath" },
    { id: 6, timestamp: "2023-09-13 11:09:37", event: "dashboard saved", dashboard: "Excess Claims", user: "", admin: "Dieter Werwath" },
    { id: 7, timestamp: "2023-09-13 11:10:04", event: "dashboard shared", dashboard: "Client Checker", user: "Santy Santy", admin: "Dieter Werwath" },
    { id: 8, timestamp: "2023-09-13 11:11:05", event: "dashboard shared", dashboard: "Client Checker", user: "Santy Santy", admin: "Dieter Werwath" },
    { id: 9, timestamp: "2023-09-13 11:11:06", event: "dashboard shared", dashboard: "Client Checker", user: "Santy Santy", admin: "Dieter Werwath" },
    { id: 10, timestamp: "2023-09-13 11:12:41", event: "dashboard shared", dashboard: "Client Checker", user: "", admin: "Dieter Werwath" },
  ];

  const dashboardActivityColumns = useMemo(
    () => [
      { field: "timestamp", headerName: "Event Timestamp", flex: 1.2, minWidth: 170 },
      { field: "event", headerName: "Event", flex: 1, minWidth: 150 },
      { field: "dashboard", headerName: "Dashboard Name", flex: 1.4, minWidth: 220 },
      { field: "user", headerName: "User Name", flex: 1, minWidth: 140 },
      { field: "admin", headerName: "Admin Name", flex: 1, minWidth: 140 },
    ],
    []
  );

  // ----- Fullscreen controls
  const requestFs = async () => {
    const node = wrapperRef.current;
    if (!node) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        await node.requestFullscreen();
        setIsFullscreen(true);
      }
    } catch (e) {
      console.error("Fullscreen error", e);
    }
  };
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // ----- Zoom actions
  const zoomIn = () => { setFitMode(false); setScale(s => Math.min(2.0, Number((s + 0.1).toFixed(2)))); };
  const zoomOut = () => { setFitMode(false); setScale(s => Math.max(0.5, Number((s - 0.1).toFixed(2)))); };
  const fitToScreen = () => { setFitMode(true); setScale(1); };

  return (
    <div className="flex flex-col h-full relative">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0 relative z-40">
        <div className="flex items-center justify-between">
          {/* Left */}
          <div className="flex items-center space-x-4">
            <button className="flex items-center text-gray-600 hover:text-gray-900" aria-label="Go back" onClick={() => window.history.back()}>
              <IconArrowLeft size={20} className="mr-1" />
            </button>
            <div className="h-7 w-px bg-gray-300" />
            <div className="text-gray-700 text-sm"><span className="font-medium">USER STATS DASHBOARD</span></div>
          </div>
          {/* Right */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-1">
              <button onClick={zoomOut} className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all" aria-label="Zoom out" title="Zoom out"><IconMinus size={16} /></button>
              <div className="px-3 py-2 text-sm font-medium text-gray-700 min-w-[70px] text-center">{(scale * 100).toFixed(0)}%</div>
              <button onClick={zoomIn} className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all" aria-label="Zoom in" title="Zoom in"><IconPlus size={16} /></button>
            </div>
            <div className="flex items-center space-x-2">
              <button onClick={fitToScreen} className={`p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all ${fitMode ? "ring-2 ring-blue-200" : ""}`} title="Reset (100%)">
                <IconArrowsHorizontal size={18} />
              </button>
              <button onClick={requestFs} className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all" title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}>
                {isFullscreen ? <IconMinimize size={18} /> : <IconMaximize size={18} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div ref={wrapperRef} className="flex-1 overflow-auto bg-gray-50 px-4 md:px-8 py-6">
        <div className="mx-auto max-w-[1400px]" style={{ transform: `scale(${scale})`, transformOrigin: "top center" }}>
          {/* KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {kpis.map((k) => (
              <div key={k.label} className="rounded-md text-white py-6 px-6 flex flex-col items-center justify-center shadow-lg transition-transform bg-gradient-to-br from-blue-900 to-blue-500">
                <div className="text-sm font-medium opacity-90 mb-2">{k.label}</div>
                <div className="text-3xl font-bold">{k.value}</div>
              </div>
            ))}
          </div>

          {/* Title */}
          <div className="mb-8">
            <div className="w-full rounded-md text-white bg-gradient-to-br from-blue-900 to-blue-500 py-4 px-8 shadow-lg text-center">
              <h2 className="text-2xl font-bold tracking-wide">USER ANALYTICS OVERVIEW</h2>
            </div>
          </div>

          {/* Existing section: bar + pie + tables */}
          <div className="rounded-md border border-gray-200 bg-white shadow-lg p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <div className="rounded-lg bg-gray-50 border border-gray-100 p-6">
                <div className="text-lg font-semibold text-gray-800 mb-4 text-center">Department wise Users</div>
                <ReactECharts option={deptBarOption} style={{ height: 400, width: "100%" }} />
              </div>

              <div className="rounded-lg bg-gray-50 border border-gray-100 p-6">
                <div className="text-lg font-semibold text-gray-800 mb-4 text-center">Company / Group Distribution</div>
                <ReactECharts option={companyPieOption} style={{ height: 400, width: "100%" }} />
              </div>
            </div>

            {/* User Information */}
            <div className="mt-8">
              <div className="text-lg font-semibold text-gray-800 mb-4">User Information</div>
              <Box sx={{
                height: 500, width: "100%", bgcolor: "white", border: "1px solid", borderColor: "grey.200", borderRadius: 2, overflow: "hidden",
                "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f8fafc", borderBottom: "2px solid #e2e8f0" },
              }}>
                <DataGrid
                  rows={rows}
                  columns={columns}
                  pageSizeOptions={[5, 10, 25]}
                  initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
                  disableSelectionOnClick
                  disableRowSelectionOnClick
                  rowHeight={50}
                  columnHeaderHeight={56}
                  sx={{
                    border: "none", height: "100%",
                    "& .MuiDataGrid-main": { minHeight: 0, overflow: "hidden" },
                    "& .MuiDataGrid-virtualScroller": { overflowY: "auto", overflowX: "auto", height: "calc(500px - 120px)" },
                    "& .MuiDataGrid-columnHeaders, & .MuiDataGrid-columnHeader": { backgroundColor: "#f8fafc", borderBottom: "2px solid #e2e8f0" },
                    "& .MuiDataGrid-pinnedColumnHeaders": { backgroundColor: "#f8fafc" },
                    "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 600, color: "#1f2937", fontSize: "0.875rem" },
                    "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", fontSize: "0.8rem", padding: "8px 16px" },
                    "& .MuiDataGrid-row:hover": { backgroundColor: "#f8fafc" },
                    "& .MuiDataGrid-columnSeparator": { display: "none" },
                    "& .MuiDataGrid-footerContainer": { borderTop: "2px solid #e5e7eb", backgroundColor: "#fafafa", minHeight: "60px" },
                  }}
                />
              </Box>
            </div>

            {/* Heatmap + Word Cloud */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
              <div className="rounded-lg bg-gray-50 border border-gray-100 p-6">
                <div className="text-lg font-semibold text-gray-800 mb-4 text-center">User Departments &amp; Roles</div>
                <ReactECharts option={deptRoleHeatmapOption} style={{ height: 420, width: "100%" }} />
              </div>

              <div className="rounded-lg bg-gray-50 border border-gray-100 p-6">
                <div className="text-lg font-semibold text-gray-800 mb-4 text-center">Most Active Users</div>
                <ReactECharts option={wordCloudOption} style={{ height: 420, width: "100%" }} />
              </div>
            </div>
          </div>

          {/* ===================== Dashboard Stats ===================== */}
          <div className="mt-10 mb-8">
            <div className="w-full rounded-md text-white bg-gradient-to-br from-blue-900 to-blue-500 py-4 px-8 shadow-lg text-center">
              <h2 className="text-2xl font-bold tracking-wide">Dashboard Stats</h2>
            </div>
          </div>

          <div className="rounded-md border border-gray-200 bg-white shadow-lg p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left: Top Viewed Dashboards (bar) */}
              <div className="rounded-lg bg-gray-50 border border-gray-100 p-6">
                <div className="text-lg font-semibold text-gray-800 mb-4 text-center">Top Viewed Dashboards</div>
                <ReactECharts option={dashboardBarOption} style={{ height: 400, width: "100%" }} />
              </div>

              {/* Right: Dashboard Views table */}
              <div className="rounded-lg bg-gray-50 border border-gray-100 p-6">
                <div className="flex items-baseline justify-between mb-3">
                  <div className="text-lg font-semibold text-gray-800">Dashboard Views</div>
                  <div className="text-sm text-gray-600">
                    <span className="font-semibold">{totalDashboardViews}</span> Total Views
                  </div>
                </div>
                <Box sx={{
                  height: 400, width: "100%", bgcolor: "white", border: "1px solid", borderColor: "grey.200", borderRadius: 2, overflow: "hidden",
                  "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f8fafc", borderBottom: "2px solid #e2e8f0" },
                }}>
                  <DataGrid
                    rows={dashboardViewsRows}
                    columns={dashboardViewsColumns}
                    hideFooterSelectedRowCount
                    pageSizeOptions={[5, 10]}
                    initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
                    disableSelectionOnClick
                    disableRowSelectionOnClick
                    rowHeight={48}
                    columnHeaderHeight={52}
                    sx={{
                      border: "none",
                      "& .MuiDataGrid-main": { minHeight: 0, overflow: "hidden" },
                      "& .MuiDataGrid-virtualScroller": { overflowY: "auto", height: "calc(400px - 110px)" },
                      "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 600, color: "#1f2937", fontSize: "0.875rem" },
                      "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", fontSize: "0.85rem", padding: "8px 16px" },
                      "& .MuiDataGrid-row:hover": { backgroundColor: "#f8fafc" },
                      "& .MuiDataGrid-columnSeparator": { display: "none" },
                      "& .MuiDataGrid-footerContainer": { borderTop: "2px solid #e5e7eb", backgroundColor: "#fafafa", minHeight: "58px" },
                    }}
                  />
                </Box>
              </div>
            </div>

            {/* Dashboard Activity Log */}
            <div className="mt-8">
              <div className="text-lg font-semibold text-gray-800 mb-4">Dashboard Activity Log</div>
              <Box sx={{
                height: 480, width: "100%", bgcolor: "white", border: "1px solid", borderColor: "grey.200", borderRadius: 2, overflow: "hidden",
                "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f8fafc", borderBottom: "2px solid #e2e8f0" },
              }}>
                <DataGrid
                  rows={dashboardActivityRows}
                  columns={dashboardActivityColumns}
                  pageSizeOptions={[5, 10, 25]}
                  initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
                  disableSelectionOnClick
                  disableRowSelectionOnClick
                  rowHeight={48}
                  columnHeaderHeight={56}
                  sx={{
                    border: "none", height: "100%",
                    "& .MuiDataGrid-main": { minHeight: 0, overflow: "hidden" },
                    "& .MuiDataGrid-virtualScroller": { overflowY: "auto", overflowX: "auto", height: "calc(480px - 120px)" },
                    "& .MuiDataGrid-columnHeaders, & .MuiDataGrid-columnHeader": { backgroundColor: "#f8fafc", borderBottom: "2px solid #e2e8f0" },
                    "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 600, color: "#1f2937", fontSize: "0.875rem" },
                    "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", fontSize: "0.8rem", padding: "8px 16px" },
                    "& .MuiDataGrid-row:hover": { backgroundColor: "#f8fafc" },
                    "& .MuiDataGrid-columnSeparator": { display: "none" },
                    "& .MuiDataGrid-footerContainer": { borderTop: "2px solid #e5e7eb", backgroundColor: "#fafafa", minHeight: "60px" },
                  }}
                />
              </Box>
            </div>
          </div>
          {/* ===================== /Dashboard Stats ===================== */}
        </div>
      </div>
    </div>
  );
};

export default ViewAnalyticsDashboard;
