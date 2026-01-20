


// DatasetDetails.jsx
import React, { useState, useRef, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";

import Overview from "./Overview";
import AiReadiness from "./AiReadiness";
import User from "../../assets/user.png";

import axios from "axios";
import jwt_decode from "jwt-decode";
import { useSnackbar } from "notistack";

import { TbApps, TbClock } from "../../icons/Icons.jsx";



import AIInteractButton from "../../utils/AIInteractButton/AIInteractButton.jsx";

/* platform icons */
import SnowflakeIcon from "../../assets/snowflake.png";
import MySQLIcon from "../../assets/mysqllogo3.png";
import MssqlIcon from "../../assets/MsSql.png";
import ExcelIcon from "../../assets/excel.png";
import ClickhouseIcon from "../../assets/clickhouse_logo.png";
import DatabaseIcon from "../../assets/database-icon.jpg";

import Skeleton from "@mui/material/Skeleton";

/* MUI Tabs */
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Box from "@mui/material/Box";

import { useTheme } from "../../ThemeContext.jsx";
import { baseURL } from "../../constants";

// helper skeleton text used in header
const SText = ({ w = 120 }) => (
    <Skeleton variant="text" width={w} height={20} />
);

const BRAND_PRIMARY = "var(--brand-button-primary-bg, #4f46e5)";


const platformIcon = (plat) => {
    switch (plat) {
        case "Snowflake":
            return (
                <img
                    src={SnowflakeIcon}
                    alt="Snowflake icon"
                    className="w-6 h-6 object-contain"
                />
            );
        case "MySQL":
            return (
                <img
                    src={MySQLIcon}
                    alt="MySQL icon"
                    className="w-6 h-6 object-contain"
                />
            );
        case "MSSQL":
            return (
                <img
                    src={MssqlIcon}
                    alt="MSSQL icon"
                    className="w-6 h-6 object-contain"
                />
            );
        case "Excel":
            return (
                <img
                    src={ExcelIcon}
                    alt="Excel icon"
                    className="w-6 h-6 object-contain"
                />
            );
        case "Lakehouse":
            return (
                <img
                    src={DatabaseIcon}
                    alt="Lakehouse icon"
                    className="w-6 h-6 object-contain"
                />
            );
        case "Clickhouse":
            return (
                <img
                    src={ClickhouseIcon}
                    alt="Clickhouse icon"
                    className="w-6 h-6 object-contain"
                />
            );
        default:
            return (
                <img
                    src={DatabaseIcon}
                    alt="Database icon"
                    className="w-6 h-6 object-contain"
                />
            );
    }
};

const DatasetDetails = () => {
    const [activeTab, setActiveTab] = useState("overview");
    const [activeTableTab, setActiveTableTab] = useState(""); // For table switching
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const _theme = useTheme(); // keep hook wired if you style by theme later

    // Support routes like /view/:id OR /dataset/:assetId
    const { id, assetId: assetIdParam } = useParams();
    const assetId = assetIdParam || id;

    // Live dataset state
    const [loading, setLoading] = useState(true);
    const [assetData, setAssetData] = useState({
        asset_type: "single", // 'single' or 'combined'
        platform: "Snowflake",
        name: "",
        tables: [],
        _raw: null, // full payload for child tabs if needed
    });

    /* ──────────────────────────────────────────────────────────────── *
     *  Fetch dataset details (auto-detect platform on backend)
     * ──────────────────────────────────────────────────────────────── */
    useEffect(() => {
        if (!assetId) return;
        let cancelled = false;

        (async () => {
            setLoading(true);
            try {
                const { data } = await axios.get(`${baseURL}/dataset/${assetId}`);
                if (cancelled) return;

                // include 'lakehouse' here
                const {
                    asset,
                    snowflake,
                    mysql,
                    mssql,
                    excel,
                    lakehouse,
                    clickhouse,
                    combined,
                } = data || {};

                // SINGLE asset flow
                if ((asset?.type || "").toLowerCase() === "single") {
                    const section =
                        asset?.platform === "Snowflake" ? snowflake :
                            asset?.platform === "MySQL" ? mysql :
                                asset?.platform === "MSSQL" ? mssql :
                                    asset?.platform === "Excel" ? excel :
                                        asset?.platform === "Lakehouse" ? lakehouse :
                                            asset?.platform === "Clickhouse" ? clickhouse :
                                                null;

                    const tables = (section?.tables || []).map((t) => ({
                        id: t.tableName,
                        name: t.tableName,
                        label: (t.tableName || "").toUpperCase(),
                    }));

                    setAssetData({
                        asset_type: asset?.type || "single",
                        platform: asset?.platform || "Snowflake",
                        name: asset?.name || "",
                        tables: [],
                        _raw: data,
                    });

                    setActiveTableTab(tables[0]?.id || "");
                    setLoading(false);
                    return;
                }

                // COMBINED asset flow
                if ((asset?.type || "").toLowerCase() === "combined") {
                    const items = Array.isArray(combined?.items) ? combined.items : [];

                    // Build one tab per constituent asset/table
                    const tabs = items.map((item) => {
                        const plat = item.platform;
                        let tname =
                            plat === "Snowflake" ? item.snowflake?.tables?.[0]?.tableName :
                                plat === "MySQL" ? item.mysql?.tables?.[0]?.tableName :
                                    plat === "MSSQL" ? item.mssql?.tables?.[0]?.tableName :
                                        plat === "Excel" ? item.excel?.tables?.[0]?.tableName :
                                            plat === "Lakehouse" ? item.lakehouse?.tables?.[0]?.tableName :
                                                plat === "Clickhouse" ? item.clickhouse?.tables?.[0]?.tableName :
                                                    null;

                        const labelBase = (tname || item.assetName || "TABLE").toString();
                        const label = labelBase.toUpperCase();
                        return {
                            id: item.assetId, // use child assetId as stable key
                            name: tname || item.assetName || "Table",
                            label,
                        };
                    });

                    setAssetData({
                        asset_type: "combined",
                        platform: "Combined",
                        name: asset?.name || "COMBINED DATASET",
                        tables: tabs,
                        _raw: data,
                    });

                    setActiveTableTab(tabs[0]?.id || "");
                    setLoading(false);
                    return;
                }

                // Fallback (unknown type)
                setAssetData({
                    asset_type: asset?.type || "single",
                    platform: asset?.platform || "Snowflake",
                    name: asset?.name || "",
                    tables: [],
                    _raw: data,
                });
                setActiveTableTab("");
            } catch (err) {
                console.error("Failed to load dataset details:", err);
                enqueueSnackbar("Failed to load dataset details.", { variant: "error" });
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [assetId, enqueueSnackbar]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleEdit = () => {
        console.log("Edit dataset");
        setIsDropdownOpen(false);
    };

    const handleDelete = () => {
        console.log("Delete dataset");
        setIsDropdownOpen(false);
    };

    /* ---------------- general-info numbers for header ---------------- */
    const { platformLabel, createdAtDisplay, rowsCount, columnsCount } =
        useMemo(() => {
            const data = assetData._raw;
            if (loading || !data) {
                return {
                    platformLabel: "",
                    createdAtDisplay: "",
                    rowsCount: 0,
                    columnsCount: 0,
                };
            }

            const result = {
                platformLabel: data?.asset?.platform || "",
                createdAtDisplay: data?.asset?.createdAt
                    ? new Date(data.asset.createdAt).toLocaleDateString()
                    : "—",
                rowsCount: 0,
                columnsCount: 0,
            };

            const assetType = (assetData.asset_type || "").toLowerCase();

            // ---- SINGLE ----
            if (assetType === "single") {
                const platform = (data?.asset?.platform || "").toString();
                result.platformLabel = platform || "—";

                const section =
                    platform === "Snowflake" ? data?.snowflake :
                        platform === "MySQL" ? data?.mysql :
                            platform === "MSSQL" ? data?.mssql :
                                platform === "Excel" ? data?.excel :
                                    platform === "Lakehouse" ? data?.lakehouse :
                                        platform === "Clickhouse" ? data?.clickhouse :
                                            null;

                const tList = section?.tables || [];
                const t =
                    tList.find((x) => x.tableName === activeTableTab) || tList[0];

                if (t) {
                    result.rowsCount =
                        Number(t.rowCount ?? 0) || (t.sampleRows?.length || 0);
                    result.columnsCount =
                        Number(t.columnCount ?? 0) ||
                        (t.sampleRows?.[0]
                            ? Object.keys(t.sampleRows[0]).length
                            : 0);
                }

                return result;
            }

            // ---- COMBINED ----
            if (assetType === "combined") {
                const items = Array.isArray(data?.combined?.items)
                    ? data.combined.items
                    : [];
                const selected =
                    items.find((x) => x.assetId === activeTableTab) || items[0];
                if (!selected) return result;

                result.platformLabel = selected.platform || "—";

                let t;
                switch (selected.platform) {
                    case "Snowflake": t = selected.snowflake?.tables?.[0]; break;
                    case "MySQL": t = selected.mysql?.tables?.[0]; break;
                    case "MSSQL": t = selected.mssql?.tables?.[0]; break;
                    case "Excel": t = selected.excel?.tables?.[0]; break;
                    case "Lakehouse": t = selected.lakehouse?.tables?.[0]; break;
                    case "Clickhouse": t = selected.clickhouse?.tables?.[0]; break;
                    default: t = null;
                }


                if (t) {
                    result.rowsCount =
                        Number(t.rowCount ?? 0) || (t.sampleRows?.length || 0);
                    result.columnsCount =
                        Number(t.columnCount ?? 0) ||
                        (t.sampleRows?.[0]
                            ? Object.keys(t.sampleRows[0]).length
                            : 0);
                }

                return result;
            }

            return result;
        }, [loading, assetData, activeTableTab]);

    const tabs = [
        { id: "overview", label: "OVERVIEW" },
        { id: "aireadiness", label: "AI READINESS" },
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case "overview":
                return (
                    <Overview
                        loading={loading}
                        activeTable={activeTableTab}
                        assetType={assetData.asset_type}
                        data={assetData._raw}
                    />
                );
            case "aireadiness":
                return (
                    <AiReadiness
                        loading={loading}
                        activeTable={activeTableTab}
                        assetType={assetData.asset_type}
                        data={assetData._raw}
                        onDataUpdate={handleTableMetaUpdate}
                    />
                );
            default:
                return (
                    <Overview
                        loading={loading}
                        activeTable={activeTableTab}
                        assetType={assetData.asset_type}
                        data={assetData._raw}
                    />
                );
        }
    };

    const handleBackButton = () => {
        navigate("/dashboard/settings/add-assets", {
            state: { primaryTab: "Datasets" },
        });
    };

    // Optimistically patch the table metadata inside _raw after save/delete
    const handleTableMetaUpdate = (updatedTable, ctx) => {
        setAssetData((prev) => {
            if (!prev?._raw) return prev;
            const raw = { ...prev._raw };

            const platKey = (p) =>
                p === "Snowflake" ? "snowflake" :
                    p === "MySQL" ? "mysql" :
                        p === "MSSQL" ? "mssql" :
                            p === "Excel" ? "excel" :
                                p === "Lakehouse" ? "lakehouse" :
                                    p === "Clickhouse" ? "clickhouse" :
                                        null;

            if ((ctx.assetType || "").toLowerCase() === "single") {
                const key = platKey(raw.asset?.platform);
                if (key && raw[key]?.tables) {
                    const nextTables = raw[key].tables.map((t) =>
                        // safest match by tableName (what you already use everywhere)
                        t.tableName === (updatedTable.tableName || t.tableName)
                            ? { ...t, ...updatedTable }
                            : t
                    );
                    raw[key] = { ...raw[key], tables: nextTables };
                }
            } else if ((ctx.assetType || "").toLowerCase() === "combined") {
                const items = Array.isArray(raw?.combined?.items)
                    ? [...raw.combined.items]
                    : [];
                const idx = items.findIndex((i) => i.assetId === ctx.childId);
                if (idx !== -1) {
                    const item = { ...items[idx] };
                    const key = platKey(item.platform);
                    if (key && item[key]?.tables?.length) {
                        const t0 = item[key].tables[0];
                        item[key] = { ...item[key], tables: [{ ...t0, ...updatedTable }] };
                        items[idx] = item;
                        raw.combined = { ...raw.combined, items };
                    }
                }
            }

            return { ...prev, _raw: raw };
        });
    };

    const handleInteractClick = () => {
        // adapt this if you add an AI tab later
        setActiveTab("ai");
    };

    // MUI Tabs change handlers
    const handleMainTabsChange = (event, newValue) => {
        setActiveTab(newValue);
    };

    const handleTableTabsChange = (event, newValue) => {
        setActiveTableTab(newValue);
    };

    return (
        <div
            className="h-full min-h-0 flex flex-col bg-white"

        >
            <div className="flex flex-col h-full">
                {/* Sticky Header */}
                <div className="sticky top-0 z-30 bg-white border-b border-gray-200">
                    {/* Top section: icon + title + interact */}
                    <div className="px-4 py-3">
                        <div className="flex flex-col space-y-3 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                            {/* Left: Icon + dataset name + GENERAL INFO  */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-3">
                                    <div className="flex-shrink-0">
                                        <div
                                            className="w-10 h-10 rounded-md flex items-center justify-center shadow-lg"
                                            style={{ backgroundColor: BRAND_PRIMARY }}
                                        >
                                            <TbApps className="w-5 h-5 text-white" />
                                        </div>
                                    </div>
                                    <div className="min-w-0">
                                        <h1 className="text-lg 2xl:text-xl font-semibold text-gray-900 tracking-normal truncate">
                                            {assetData?.name || "Dataset"}
                                        </h1>

                                        {/* GENERAL INFORMATION */}
                                        <div className="mt-1">
                                            <div className="flex items-center flex-wrap gap-3 text-xs 2xl:text-sm text-gray-600">
                                                <div className="flex items-center space-x-2">

                                                    <span>
                                                        {loading ? <SText w={80} /> : platformLabel || "—"}
                                                    </span>
                                                </div>

                                                <span className="text-gray-400">•</span>

                                                <div className="flex items-center">
                                                    {loading ? (
                                                        <SText w={90} />
                                                    ) : (
                                                        <span>{columnsCount} columns</span>
                                                    )}
                                                </div>

                                                <span className="text-gray-400">•</span>

                                                <div className="flex items-center">
                                                    {loading ? (
                                                        <SText w={80} />
                                                    ) : (
                                                        <span>{rowsCount.toLocaleString()} rows</span>
                                                    )}
                                                </div>

                                                <span className="text-gray-400">•</span>

                                                <div className="flex items-center space-x-2">
                                                    <TbClock size={16} />
                                                    <span>
                                                        {loading ? (
                                                            <SText w={140} />
                                                        ) : (
                                                            <>Created at : {createdAtDisplay}</>
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        {/* END GENERAL INFORMATION */}
                                    </div>
                                </div>
                            </div>

                            {/* Right: INTERACT button */}
                            <div className="flex-shrink-0 flex items-center space-x-2">
                                <AIInteractButton onClick={handleInteractClick} />
                            </div>
                        </div>
                    </div>

                    {/* Tabs row: left main tabs, right combined-table tabs */}
                    <div className="border-t border-gray-100">
                        <Box
                            sx={{
                                px: 2,
                                py: 0.5,
                                display: "flex",
                                alignItems: "center",
                                width: "100%",
                                overflowX: "auto",
                                "& .MuiTabs-root": {
                                    minHeight: 32,
                                },
                                "& .MuiTab-root": {
                                    minHeight: 32,
                                    textTransform: "none",
                                },
                            }}
                            aria-label="Dataset sections"
                        >
                            {/* LEFT: Overview / AI Readiness MUI Tabs */}
                            <Tabs
                                value={activeTab}
                                onChange={handleMainTabsChange}
                                aria-label="dataset main tabs"
                                sx={{
                                    minHeight: 32,
                                    "& .MuiTab-root": {
                                        textTransform: "none",
                                        fontSize: "0.8rem",
                                        paddingX: 1.5,
                                        color: "#6b7280",
                                        fontFamily: "inherit",        // 👈 add this line
                                    },
                                    "& .MuiTab-root.Mui-selected": {
                                        color: BRAND_PRIMARY,
                                        fontWeight: 600,
                                    },
                                    "& .MuiTabs-indicator": {
                                        backgroundColor: BRAND_PRIMARY,
                                        height: 3,
                                        borderRadius: "999px",
                                    },
                                }}
                            >

                                {tabs.map((tab) => (
                                    <Tab
                                        key={tab.id}
                                        value={tab.id}
                                        label={tab.label}
                                        wrapped
                                    />
                                ))}
                            </Tabs>

                            {/* Spacer */}
                            <Box sx={{ flex: 1 }} />

                            {/* RIGHT: Combined tables MUI Tabs */}
                            {assetData?.asset_type === "combined" &&
                                Array.isArray(assetData.tables) &&
                                assetData.tables.length > 0 && (
                                    <Tabs
                                        value={activeTableTab}
                                        onChange={handleTableTabsChange}
                                        aria-label="combined dataset tables"
                                        variant="scrollable"
                                        scrollButtons="auto"
                                        sx={{
                                            minHeight: 32,
                                            "& .MuiTab-root": {
                                                textTransform: "none",
                                                fontSize: "0.75rem",
                                                paddingX: 1.5,
                                                color: "#6b7280",
                                                maxWidth: 180,
                                                alignItems: "flex-start",
                                                fontFamily: "inherit",        // 👈 add this line
                                            },
                                            "& .MuiTab-root.Mui-selected": {
                                                color: BRAND_PRIMARY,
                                                fontWeight: 600,
                                            },
                                            "& .MuiTabs-indicator": {
                                                backgroundColor: BRAND_PRIMARY,
                                                height: 3,
                                                borderRadius: "999px",
                                            },
                                        }}
                                    >

                                        {assetData.tables.map((table) => (
                                            <Tab
                                                key={table.id}
                                                value={table.id}
                                                label={table.label}
                                                wrapped
                                            />
                                        ))}
                                    </Tabs>
                                )}
                        </Box>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 min-h-0 min-w-0 overflow-hidden bg-slate-50">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
};

export default DatasetDetails;
