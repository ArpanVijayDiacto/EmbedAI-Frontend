import React, {
    useEffect,
    useState,
    useMemo,
    useRef,
    useContext,
} from "react";
import axios from "axios";
import { baseURL } from "../../constants";
import Loader from "../../utils/loader/Loader.jsx";
import NoData from "../../utils/NoData.jsx";
import {
    TbTrash,
    TbEdit,
    TbEye,
    TbChevronDown,
    TbCheck,
} from "../../icons/Icons.jsx";

import SnowflakeLogo from "../../assets/snowflake.png";
import MySQLLogo from "../../assets/mysqllogo3.png";
import MsSQLLogo from "../../assets/MsSql.png";
import LakehouseLogo from "../../assets/lakehouse.png";
import ClickhouseLogo from "../../assets/clickhouse_logo.png";

import { FormatDate } from "./../../utils/FormatDate.jsx";
import SortFilterDropdown from "../../utils/SortFilterDropdown.jsx";
import { FeatureContext } from "../../context/FeatureContext.jsx";

const PLATFORM_FILTERS = [
    { value: "snowflake", label: "Snowflake" },
    { value: "mysql", label: "MySQL" },
    { value: "mssql", label: "MSSQL" },
    { value: "lakehouse", label: "Lakehouse" },
    { value: "clickhouse", label: "Clickhouse" },
];

// For DB platform feature flags mapping
const DB_PLATFORM_FEATURE_KEYS = {
    snowflake: "snowflake",
    mysql: "mysql",
    mssql: "mssql",
    lakehouse: "lakehouse",
    clickhouse: "clickhouse",
};

const Databases = ({
    refreshToken,
    onOpenEdit,
    onOpenDelete,
    page,
    pageSize,
    onTotalChange,
    featureObject: featureObjectProp, // optional, passed from Configure
}) => {
    const [items, setItems] = useState([]); // flattened list
    const [loading, setLoading] = useState(true);

    // ─────────────────────────────────────────────
    // Feature flags via FeatureContext / prop
    // ─────────────────────────────────────────────
    const contextValue = useContext(FeatureContext) || {};

    // const featureObject =
    //     featureObjectProp ||
    //     (contextValue && typeof contextValue === "object"
    //         ? contextValue.featureObject || contextValue
    //         : {});

    // const dbFeatureConfig =
    //     (featureObject &&
    //         (featureObject.databases || featureObject.db || featureObject.DB)) ||
    //     featureObject;

    const featureObject =
        featureObjectProp ||
        (contextValue && typeof contextValue === "object"
            ? contextValue.featureObject || contextValue
            : {});

    // Normalize DB feature flags from "AI Chat"
    const aiChatRaw =
        (featureObject &&
            (featureObject["AI Chat"] ||
                featureObject.AIChat ||
                featureObject.aiChat)) ||
        null;

    let aiChatDbConfig = null;

    if (aiChatRaw === false) {
        // "AI Chat": false => all DB platforms disabled
        aiChatDbConfig = {
            snowflake: false,
            mysql: false,
            mssql: false,
            lakehouse: false,
            clickhouse: false,
        };
    } else if (aiChatRaw && typeof aiChatRaw === "object") {
        aiChatDbConfig = {
            snowflake: aiChatRaw.Snowflake,
            mysql: aiChatRaw.MySQL,
            mssql: aiChatRaw.MSSQL,
            lakehouse: aiChatRaw.Lakehouse,
            clickhouse: aiChatRaw.Clickhouse,
        };
    }

    const dbFeatureConfig =
        (featureObject &&
            (featureObject.databases || featureObject.db || featureObject.DB)) ||
        aiChatDbConfig ||
        featureObject;


    const availableDbPlatforms = useMemo(() => {
        if (!dbFeatureConfig || typeof dbFeatureConfig !== "object") {
            return PLATFORM_FILTERS;
        }

        return PLATFORM_FILTERS.filter((p) => {
            const key = DB_PLATFORM_FEATURE_KEYS[p.value] || p.value;
            const val = dbFeatureConfig[key];
            if (val === undefined) return true;
            return !!val;
        });
    }, [dbFeatureConfig]);

    const enabledPlatformValues = useMemo(
        () => new Set(availableDbPlatforms.map((p) => p.value)),
        [availableDbPlatforms]
    );

    // ─────────────────────────────────────────────
    // Sort & Filter state
    // ─────────────────────────────────────────────
    const [sortState, setSortState] = useState({
        mode: "none", // "none" | "name" | "createdAt"
        direction: "asc",
    });
    const [filterPlatforms, setFilterPlatforms] = useState([]);
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const sortDropdownRef = useRef(null);
    const filterDropdownRef = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (
                sortDropdownRef.current &&
                !sortDropdownRef.current.contains(e.target)
            ) {
                setIsSortOpen(false);
            }
            if (
                filterDropdownRef.current &&
                !filterDropdownRef.current.contains(e.target)
            ) {
                setIsFilterOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // ─────────────────────────────────────────────
    // Fetch DB configs
    // ─────────────────────────────────────────────
    useEffect(() => {
        let cancelled = false;

        const fetchAll = async () => {
            setLoading(true);
            try {
                const [sfRes, myRes, msRes, lhRes, chRes] = await Promise.all([
                    axios.get(`${baseURL}/getSnowflakeConfigById`),
                    axios.get(`${baseURL}/getMysqlConfigById`),
                    axios.get(`${baseURL}/getMssqlConfigById`),
                    axios.get(`${baseURL}/getLakehouseConfigById`),
                    axios.get(`${baseURL}/getClickhouseConfigById`),
                ]);

                if (cancelled) return;

                const snowflake = sfRes.data?.snowflakeConfig || [];
                const mysql = myRes.data?.mysqlConfig || [];
                const mssql = msRes.data?.mssqlConfig || [];
                const lakehouse = lhRes.data?.lakehouseConfig || [];
                const clickhouse = chRes.data?.clickhouseConfig || [];

                const allRows = [
                    ...snowflake.map((row) => ({
                        row,
                        label: "Snowflake",
                        logo: SnowflakeLogo,
                        platformValue: "snowflake",
                        primary: row.username,
                    })),
                    ...mysql.map((row) => ({
                        row,
                        label: "MySQL",
                        logo: MySQLLogo,
                        platformValue: "mysql",
                        primary: row.username,
                    })),
                    ...mssql.map((row) => ({
                        row,
                        label: "MSSQL",
                        logo: MsSQLLogo,
                        platformValue: "mssql",
                        primary: row.username,
                    })),
                    ...lakehouse.map((row) => ({
                        row,
                        label: "Lakehouse",
                        logo: LakehouseLogo,
                        platformValue: "lakehouse",
                        primary: row.username || row.azure_client_id,
                    })),
                    ...clickhouse.map((row) => ({
                        row,
                        label: "Clickhouse",
                        logo: ClickhouseLogo,
                        platformValue: "clickhouse",
                        primary: row.username || row.host,
                    })),
                ];

                setItems(allRows);
            } catch (err) {
                if (!cancelled) {
                    console.error("[Databases] fetch error:", err);
                    setItems([]);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchAll();
        return () => {
            cancelled = true;
        };
    }, [refreshToken]);

    // ─────────────────────────────────────────────
    // Derived: feature gating + filter + sort
    // ─────────────────────────────────────────────
    const processedItems = useMemo(() => {
        // 0) Feature gating
        let filtered = items.filter((it) => enabledPlatformValues.has(it.platformValue));

        // 1) User filters
        if (filterPlatforms.length > 0) {
            const set = new Set(filterPlatforms);
            filtered = filtered.filter((it) => set.has(it.platformValue));
        }

        if (sortState.mode === "none") {
            return filtered;
        }

        const arr = [...filtered];

        if (sortState.mode === "name") {
            arr.sort((a, b) => {
                const aName = (a.primary || "").toLowerCase();
                const bName = (b.primary || "").toLowerCase();
                const cmp = aName.localeCompare(bName);
                return sortState.direction === "asc" ? cmp : -cmp;
            });
        } else if (sortState.mode === "createdAt") {
            const getTime = (r) => {
                const raw = r.row.created_at || r.row.created_on;
                if (!raw) return 0;
                const t = new Date(raw).getTime();
                return Number.isNaN(t) ? 0 : t;
            };

            arr.sort((a, b) => {
                const cmp = getTime(a) - getTime(b);
                return sortState.direction === "asc" ? cmp : -cmp;
            });
        }

        return arr;
    }, [items, filterPlatforms, sortState, enabledPlatformValues]);

    // Notify parent of filtered + gated count
    useEffect(() => {
        if (onTotalChange) {
            onTotalChange(processedItems.length);
        }
    }, [processedItems.length, onTotalChange]);

    if (loading) return <Loader />;

    if (!items || items.length === 0) {
        return (
            <NoData message='No database credentials added yet. Click “Add” to create one.' />
        );
    }

    const start = (page - 1) * pageSize;
    const displayRows = processedItems.slice(start, start + pageSize);

    const ActionButtons = ({ onView, onEdit, onDelete }) => (
        <div className="flex items-center gap-2">
            <button
                type="button"
                onClick={onView}
                className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-600 hover:border-gray-200 transition-colors"
                aria-label="View"
            >
                <TbEye className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-gray-300"></div>
            <button
                type="button"
                onClick={onEdit}
                className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-600 hover:border-gray-200 transition-colors"
                aria-label="Edit"
            >
                <TbEdit className="w-4 h-4" />
            </button>
            <div className="w-px h-5 bg-gray-300"></div>
            <button
                type="button"
                onClick={onDelete}
                className="p-2 rounded-md text-gray-500 hover:bg-red-100 hover:text-red-600 hover:border-red-200 transition-colors"
                aria-label="Delete"
            >
                <TbTrash className="w-4 h-4" />
            </button>
        </div>
    );

    const Tile = ({
        logo,
        title,
        primaryText,
        createdAt,
        onView,
        onEdit,
        onDelete,
    }) => (
        <div className="flex items-center gap-4 px-4 py-3 bg-white border border-gray-200 rounded hover:shadow-sm transition-shadow cursor-pointer">
            <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="flex items-center justify-center w-9 h-9 2xl:w-11 2xl:h-11 bg-gray-50 overflow-hidden flex-shrink-0">
                    {logo ? (
                        <img
                            src={logo}
                            alt={title}
                            className="w-5 h-5 2xl:w-6 2xl:h-6 object-contain"
                        />
                    ) : (
                        <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wide">
                            {title.slice(0, 3)}
                        </span>
                    )}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-[9px] 2xl:text-[10px] font-medium text-gray-500 uppercase tracking-wide">
                        User name
                    </p>
                    <p className="text-sm 2xl:text-base font-medium text-gray-800 truncate tracking-wide ">
                        {primaryText || "—"}
                    </p>
                </div>
                <div className="hidden sm:flex flex-col items-start flex-1 min-w-0">
                    <p className="text-[9px] 2xl:text-[10px] font-medium text-gray-500 uppercase tracking-wide">
                        Created at
                    </p>
                    <p className="text-sm 2xl:text-sm text-gray-700 truncate">
                        {FormatDate(createdAt)}
                    </p>
                </div>
            </div>

            <div className="flex-shrink-0">
                <ActionButtons onView={onView} onEdit={onEdit} onDelete={onDelete} />
            </div>
        </div>
    );

    const filterOptions = PLATFORM_FILTERS.filter((f) =>
        enabledPlatformValues.has(f.value)
    );

    if (processedItems.length === 0) {
        return (
            <div className="space-y-3">
                <SortFilterDropdown
                    sortState={sortState}
                    onSortChange={setSortState}
                    nameSortLabel="By Username"
                    nameSortMode="name"
                    createdAtSortMode="createdAt"
                    filterTitle="Filter"
                    allLabel="All platforms"
                    filterGroupLabel="Platforms"
                    filters={filterOptions}
                    selectedFilters={filterPlatforms}
                    onSelectedFiltersChange={setFilterPlatforms}
                />
                <NoData message="No database credentials match the selected filters or enabled platforms." />
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <SortFilterDropdown
                sortState={sortState}
                onSortChange={setSortState}
                nameSortLabel="By Username"
                nameSortMode="name"
                createdAtSortMode="createdAt"
                filterTitle="Filter"
                allLabel="All platforms"
                filterGroupLabel="Platforms"
                filters={filterOptions}
                selectedFilters={filterPlatforms}
                onSelectedFiltersChange={setFilterPlatforms}
            />
            {displayRows.map(({ row, label, logo, platformValue, primary }) => {
                const createdAt = row.created_at || row.created_on || "-";
                const primaryText = primary;

                const meta = {
                    section: "databases",
                    platform: platformValue,
                    config: row,
                };

                const handleEditClick = () => {
                    if (onOpenEdit) onOpenEdit(meta);
                };

                const handleDeleteClick = () => {
                    if (onOpenDelete) onOpenDelete(meta);
                };

                const keyValue =
                    row.id != null
                        ? `${label}-${row.id}`
                        : `${label}-${primaryText}-${createdAt}`;

                return (
                    <Tile
                        key={keyValue}
                        logo={logo}
                        title={label}
                        primaryText={primaryText}
                        createdAt={createdAt}
                        onView={handleEditClick}
                        onEdit={handleEditClick}
                        onDelete={handleDeleteClick}
                    />
                );
            })}
        </div>
    );
};

export default Databases;
