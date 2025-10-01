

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

// USE THIS FOR API CALLS
import { baseURL } from "../../constants";
import axios from "axios";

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

// normalize cells for the table & charts
const fmtCell = (v) =>
  v === null
    ? "null"
    : typeof v === "string"
      ? v.trim() === ""
        ? "-"
        : v
      : v === undefined
        ? "-"
        : v;

const normDept = (v) => {
  if (v === null || v === undefined) return "Not Defined";
  const s = String(v).trim();
  if (!s || s.toLowerCase() === "other") return "Not Defined";
  return s;
};


const ViewAnalyticsDashboard = () => {
  // zoom state
  const [scale, setScale] = useState(1);
  const [fitMode, setFitMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const wrapperRef = useRef(null);

  // KPIs (skeleton values while loading)
  const [kpis, setKpis] = useState([
    { label: "TOTAL USERS", value: "—" },
    { label: "TOTAL DASHBOARDS", value: "—" },
    { label: "TOTAL DASHBOARD VIEWS", value: "—" },
    { label: "TOTAL DATASETS", value: "—" },
    { label: "TOTAL AI INTERACTIONS", value: "—" },
  ]);

  // Dept-wise + Users table
  const [deptWise, setDeptWise] = useState([]);
  const [usersRows, setUsersRows] = useState([]);

  // Dataset Configured (pie)
  const [datasetConfigured, setDatasetConfigured] = useState([]);

  // Dashboard Activity + Top Viewed Dashboards
  const [activityLogs, setActivityLogs] = useState([]); // full table from backend
  const [topDashboards, setTopDashboards] = useState([]); // [{name, views}]

  // Top interacted datasets table
  const [datasetsTop, setDatasetsTop] = useState([]); // [{name, databaseType, assetType, interactions}]

  // Most Active Users (word cloud)
  const [activeUsers, setActiveUsers] = useState([]);

  const totalInteractions = useMemo(
    () => datasetsTop.reduce((s, d) => s + (Number(d.interactions) || 0), 0),
    [datasetsTop]
  );

  useEffect(() => {
    // KPIs
    axios
      .post(`${baseURL}/getKPIInformation`)
      .then(({ data }) => {
        const d = data?.data || {};
        setKpis([
          { label: "TOTAL USERS", value: d.totalUsers ?? 0 },
          { label: "TOTAL DASHBOARDS", value: d.totalDashboards ?? 0 },
          { label: "TOTAL DASHBOARD VIEWS", value: d.totalDashboardViews ?? 0 },
          { label: "TOTAL DATASETS", value: d.totalAssets ?? 0 },
          { label: "TOTAL AI INTERACTIONS", value: "—" }, // placeholder, will update after datasetsTop loads
        ]);
      })
      .catch((e) => console.error("KPI load failed:", e));

    // Users info + Dept-wise  (accepts both departmentWise and deptWise)
    axios
      .post(`${baseURL}/getAllUsersInfo`)
      .then(({ data }) => {
        const payload = data?.data || {};

        // users table
        const users = Array.isArray(payload.users) ? payload.users : [];
        const ROLE_MAP = { 0: "super admin", 1: "admin", 2: "user" };
        setUsersRows(
          users.map((u, index) => ({
            id: index + 1,
            name: fmtCell(`${u.first_name || ""} ${u.last_name || ""}`.trim()),
            email: fmtCell(u.work_email),
            phone: fmtCell(u.phone),
            department: normDept(u.department),
            role:
              typeof u.role === "number"
                ? (ROLE_MAP[u.role] ?? String(u.role))
                : (u.role?.toString().toLowerCase() || "user"),
            jobTitle: fmtCell(u.job_title),
            location: fmtCell(u.location),
          }))
        );

        // dept-wise: handle both keys
        const deptRaw =
          payload.departmentWise ??
          payload.deptWise ??
          [];

        const dept = Array.isArray(deptRaw)
          ? deptRaw.map((d) => ({
            dept: normDept(d.dept ?? d.department ?? d.name),
            users: Number(d.users ?? d.count ?? d.total ?? d.value ?? 0),
          }))
          : [];

        setDeptWise(dept);
      })
      .catch((e) => console.error("Users load failed:", e));

    // Dataset Configured pie
    axios
      .post(`${baseURL}/getDatasetConfigured`)
      .then(({ data }) => {
        // backend shape: { message, data: { datasets: [ { datasetType, count }, ... ] } }
        const list = data?.data?.datasets ?? [];
        const normalized = list.map((r) => ({
          name: r.datasetType ?? r.database_type ?? r.name ?? "Unknown",
          value: Number(r.count ?? r.total ?? r.value ?? 0),
        }));
        setDatasetConfigured(normalized);
      })
      .catch((e) => console.error("Dataset config load failed:", e));

    // Dashboard activity + Top viewed dashboards
    axios
      .post(`${baseURL}/getDashboardActivityLog`)
      .then(({ data }) => {
        const logs = Array.isArray(data?.data?.activityLogs)
          ? data.data.activityLogs
          : [];
        setActivityLogs(
          logs.map((r) => ({
            id: r.id,
            created_at: r.created_at,
            event_type: r.event_type,
            dashboard_id: r.dashboard_id ?? "-",
            user_id: r.user_id ?? "-",
            user_name: r.user_name || "-",
          }))
        );

        const tops = Array.isArray(data?.data?.topDashboards)
          ? data.data.topDashboards
          : [];
        setTopDashboards(
          tops.map((t, i) => ({
            id: i + 1,
            name: t.dashboard_name || `#${t.dashboard_id}`,
            views: Number(t.views ?? 0),
          }))
        );
      })
      .catch((e) => console.error("Dashboard activity load failed:", e));

    // Top Interacted Datasets (table)
    axios
      .post(`${baseURL}/getTopInteractedDatasets`)
      .then(({ data }) => {
        const list = Array.isArray(data?.data?.datasets)
          ? data.data.datasets
          : [];
        const datasets = list.map((d, i) => ({
          id: i + 1,
          name: d.name ?? "-",
          databaseType: d.databaseType ?? "-",
          assetType: d.assetType ?? "-",
          interactions: Number(d.interactions ?? 0),
        }));
        setDatasetsTop(datasets);

        // Update KPI for TOTAL AI INTERACTIONS after datasetsTop loads
        setKpis(prev =>
          prev.map(k =>
            k.label === "TOTAL AI INTERACTIONS"
              ? { ...k, value: datasets.reduce((s, d) => s + (Number(d.interactions) || 0), 0) }
              : k
          )
        );
      })

      .catch((e) => console.error("Top interacted datasets load failed:", e));
    // Most Active Users (word cloud source)
    axios
      .post(`${baseURL}/getMostActiveUsers`)
      .then(({ data }) => {
        const list = Array.isArray(data?.data?.users) ? data.data.users : [];
        // normalize now so the chart can be a pure mapping
        const normalized = list.map((u) => ({
          name:
            (u.fullName && String(u.fullName).trim()) ||
            `${u.firstName || ""} ${u.lastName || ""}`.trim() ||
            `User #${u.userId}`,
          totals: {
            dashboardViews: Number(u.dashboardViews || 0),
            aiInteractions: Number(u.aiInteractions || 0),
            assetEvents: Number(u.assetEvents || 0),
          },
          totalActivity: Number(u.totalActivity || 0),
        }));
        setActiveUsers(normalized);
      })
      .catch((e) => console.error("Most active users load failed:", e));
  }, []);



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



  // ---- ECharts options

  // A) Heatmap (dept x role) — pure counts
  const deptRoleHeatmapOption = useMemo(() => {
    // fixed role order (lowercase to match table)
    const roleOrder = ["user", "admin", "super admin"];

    // which roles are actually present anywhere
    const rolesPresent = Array.from(
      new Set(usersRows.map((r) => (r.role || "user")))
    ).filter((r) => roleOrder.includes(r));

    const roles = roleOrder.filter((r) => rolesPresent.includes(r));

    // department totals (using normalized names)
    const deptCounts = new Map();
    usersRows.forEach((r) => {
      const d = normDept(r.department);
      deptCounts.set(d, (deptCounts.get(d) || 0) + 1);
    });

    // y-axis order: departments by total desc
    const departments = Array.from(deptCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([d]) => d);

    // exact counts per (dept, role)
    const base = new Map(); // key: `${dept}|${role}` -> count
    usersRows.forEach((r) => {
      const d = normDept(r.department);
      const role = (r.role || "user");
      const key = `${d}|${role}`;
      base.set(key, (base.get(key) || 0) + 1);
    });

    // build series data with PURE counts
    const data = [];
    let maxVal = 0;
    departments.forEach((dept, y) => {
      roles.forEach((role, x) => {
        const key = `${dept}|${role}`;
        const val = base.get(key) || 0; // <-- pure count
        if (val > maxVal) maxVal = val;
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
        max: Math.max(1, maxVal), // keep legend sensible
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
  }, [usersRows]);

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

  // C) Dataset Configured pie
  const datasetPieOption = useMemo(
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
          data: datasetConfigured.length ? datasetConfigured : [{ name: "No Data", value: 0 }],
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
    [datasetConfigured]
  );

  //  // D) Word Cloud — Most Active Users (from /getMostActiveUsers)
  // const wordCloudOption = useMemo(() => {
  //   // take top N by activity
  //   const topN = 50;
  //   const sorted = [...activeUsers]
  //     .filter((u) => u.totalActivity > 0)
  //     .sort((a, b) => b.totalActivity - a.totalActivity)
  //     .slice(0, topN);

  //   // scale size [16..96] by relative activity
  //   const maxVal = Math.max(1, ...sorted.map((u) => u.totalActivity));
  //   const minFont = 16;
  //   const maxFont = 96;
  //   const data = sorted.map((u) => {
  //     const ratio = u.totalActivity / maxVal; // 0..1
  //     const value = Math.round(minFont + ratio * (maxFont - minFont));
  //     return {
  //       name: u.name || "Unknown",
  //       value,
  //       _meta: u, // keep for tooltip
  //     };
  //   });

  //   return {
  //     tooltip: {
  //       show: true,
  //       formatter: (p) => {
  //         const m = p.data?._meta;
  //         if (!m) return p.name;
  //         return [
  //           `<b>${p.name}</b>`,
  //           `Activity: ${m.totalActivity}`,
  //           `• Dashboard Views: ${m.totals.dashboardViews}`,
  //           `• AI Interactions: ${m.totals.aiInteractions}`,
  //           `• Asset Events: ${m.totals.assetEvents}`,
  //         ].join("<br/>");
  //       },
  //     },
  //     series: [
  //       {
  //         type: "wordCloud",
  //         left: "center",
  //         top: "center",
  //         width: "90%",
  //         height: "90%",
  //         gridSize: 6,
  //         rotationRange: [0, 0],
  //         sizeRange: [16, 96],
  //         layoutAnimation: false,
  //         textStyle: {
  //           fontFamily:
  //             "Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
  //           color: (params) =>
  //             PALETTE.chartVibrant[params.dataIndex % PALETTE.chartVibrant.length],
  //           fontWeight: 700,
  //         },
  //         emphasis: {
  //           focus: "self",
  //           textStyle: { textShadowBlur: 8, textShadowColor: "rgba(0,0,0,0.25)" },
  //         },
  //         data: data.length ? data : [{ name: "No Activity", value: 24 }],
  //       },
  //     ],
  //   };
  // }, [activeUsers]);
// D) Word Cloud — Most Active Users (from /getMostActiveUsers)
  const wordCloudOption = useMemo(() => {
    // if (!activeUsers || activeUsers.length === 0) {
    //   return {
    //     title: {
    //       text: "No user data available",
    //       left: "center",
    //       top: "center",
    //       textStyle: { color: "#94a3b8", fontSize: 14 }
    //     },
    //     series: []
    //   };
    // }

    // Sort by activity
    const sorted = [...activeUsers].sort((a, b) => b.totalActivity - a.totalActivity);
    
    // Create word cloud data with proper scaling
    const maxActivity = Math.max(...sorted.map(u => u.totalActivity), 1);
    
    const data = sorted.map((u) => {
      // Scale: inactive users get weight 1, active users scaled 1-20
      let weight;
      if (u.totalActivity === 0) {
        weight = 1;
      } else {
        weight = 1 + Math.floor((u.totalActivity / maxActivity) * 19);
      }
      
      return {
        name: u.name,
        value: weight,
        totalActivity: u.totalActivity,
        dashboardViews: u.totals.dashboardViews,
        aiInteractions: u.totals.aiInteractions,
        assetEvents: u.totals.assetEvents,
      };
    });

    return {
      tooltip: {
        show: true,
        backgroundColor: "rgba(0, 0, 0, 0.85)",
        borderColor: "#4b5563",
        borderWidth: 1,
        textStyle: { color: "#fff" },
        formatter: (p) => {
          if (!p.data) return "";
          const isActive = p.data.totalActivity > 0;
          return [
            `<b>${p.name}</b>`,
            `<span style="color: ${isActive ? '#10b981' : '#ef4444'}">Total Activity: ${p.data.totalActivity}</span>`,
            `• Dashboard Views: ${p.data.dashboardViews}`,
            `• AI Interactions: ${p.data.aiInteractions}`,
            `• Asset Events: ${p.data.assetEvents}`,
          ].join("<br/>");
        },
      },
      series: [
        {
          type: "wordCloud",
          shape: "circle",
          left: "center",
          top: "center",
          width: "100%",
          height: "100%",
          right: null,
          bottom: null,
          sizeRange: [12, 60],
          rotationRange: [0, 0],
          rotationStep: 0,
          gridSize: 8,
          drawOutOfBound: false,
          layoutAnimation: true,
          textStyle: {
            fontFamily: "Inter, system-ui, sans-serif",
            fontWeight: "bold",
          },
          emphasis: {
            focus: "self",
            textStyle: {
              textShadowBlur: 10,
              textShadowColor: "rgba(0,0,0,0.3)",
            },
          },
          data,
        },
      ],
    };
  }, [activeUsers]);

  /* ------------------------------------------
     Dashboard Stats (new section)
  -------------------------------------------*/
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

  // Right panel: Top Interacted Datasets
  const datasetsTopColumns = useMemo(
    () => [
      { field: "name", headerName: "Dataset Name", flex: 1.4, minWidth: 220 },
      { field: "databaseType", headerName: "Platform", width: 120 },
      { field: "assetType", headerName: "Type", width: 100 },
      { field: "interactions", headerName: "Interactions", width: 120 },
    ],
    []
  );



  // Activity log grid (use backend shape "as-is")
  // const activityGridColumns = useMemo(
  //   () => [
  //     { field: "created_at", headerName: "Event Timestamp", flex: 1.2, minWidth: 180 },
  //     { field: "event_type", headerName: "Event Type", flex: 1, minWidth: 160 },
  //     { field: "dashboard_id", headerName: "Dashboard ID", flex: 1, minWidth: 140 },
  //     { field: "user_id", headerName: "User ID", flex: 1, minWidth: 140 },
  //     // { field: "user_name", headerName: "User Name", flex: 1, minWidth: 140 },
  //   ],
  //   []
  // );

  // Activity log grid (use backend shape "as-is")
  const activityGridColumns = useMemo(
    () => [
      { 
        field: "created_at", 
        headerName: "Event Timestamp", 
        flex: 1.2, 
        minWidth: 180,
        valueFormatter: (value) => {
          if (!value) return "-";
          try {
            const date = new Date(value);
            if (isNaN(date.getTime())) return "-";
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const seconds = String(date.getSeconds()).padStart(2, '0');
            return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
          } catch (e) {
            return "-";
          }
        }
      },
      { field: "event_type", headerName: "Event Type", flex: 1, minWidth: 160 },
      { field: "dashboard_id", headerName: "Dashboard ID", flex: 1, minWidth: 140 },
      { field: "user_id", headerName: "User ID", flex: 1, minWidth: 140 },
      // { field: "user_name", headerName: "User Name", flex: 1, minWidth: 140 },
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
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
                <div className="text-lg font-semibold text-gray-800 mb-4 text-center">Dataset Configured</div>
                <ReactECharts option={datasetPieOption} style={{ height: 400, width: "100%" }} />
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
                  rows={usersRows}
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
                    "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", fontSize: "0.8rem", padding: "4px 16px" },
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

              {/* Right: Top Interacted Datasets table */}
              <div className="rounded-lg bg-gray-50 border border-gray-100 p-6">
                <div className="flex items-baseline justify-between mb-3">
                  <div className="text-lg font-semibold text-gray-800">Top Interacted Datasets</div>
                  <div className="text-sm text-gray-600">
                    <span className="font-semibold">{totalInteractions}</span> Total Interactions
                  </div>
                </div>
                <Box sx={{
                  height: 400, width: "100%", bgcolor: "white", border: "1px solid", borderColor: "grey.200", borderRadius: 2, overflow: "hidden",
                  "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f8fafc", borderBottom: "2px solid #e2e8f0" },
                }}>
                  <DataGrid
                    rows={datasetsTop}
                    columns={datasetsTopColumns}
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
                      "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", fontSize: "0.85rem", padding: "4px 16px" },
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
                  rows={activityLogs}
                  columns={activityGridColumns}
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
                    "& .MuiDataGrid-cell": { borderBottom: "1px solid #f1f5f9", fontSize: "0.8rem", padding: "4px 16px" },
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
