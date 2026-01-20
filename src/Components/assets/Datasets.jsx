
// Datasets.jsx
import React, {
    useEffect,
    useState,
    useMemo,
    useRef,
    useContext,
} from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { baseURL } from "../../constants";
import Loader from "../../utils/loader/Loader.jsx";
import NoData from "../../utils/NoData.jsx";
import { TbTrash, TbEye, TbShare, TbDotsVertical, HiOutlineWrenchScrewdriver } from "../../icons/Icons.jsx";

import SnowflakeLogo from "../../assets/snowflake.png";
import MySQLLogo from "../../assets/mysqllogo3.png";
import MsSQLLogo from "../../assets/MsSql.png";
import LakehouseLogo from "../../assets/lakehouse.png";
import ClickhouseLogo from "../../assets/clickhouse_logo.png";
import ExcelLogo from "../../assets/excel.png";

import { FormatDate } from "../../utils/FormatDate.jsx";
import SortFilterDropdown from "../../utils/SortFilterDropdown.jsx";
import { FeatureContext } from "../../context/FeatureContext.jsx";
import AIInteractButton from "../../utils/AIInteractButton/AIInteractButton.jsx";



const PLATFORM_FILTERS = [
    { value: "snowflake", label: "Snowflake" },
    { value: "mysql", label: "MySQL" },
    { value: "mssql", label: "MSSQL" },
    { value: "lakehouse", label: "Lakehouse" },
    { value: "clickhouse", label: "Clickhouse" },
    { value: "excel", label: "Excel" }
];

const DATASET_TYPE_FILTERS = [
    { value: "single", label: "Single" },
    { value: "combined", label: "Combined" },
];

const DATASET_FEATURE_KEYS = {
    snowflake: "snowflake",
    mysql: "mysql",
    mssql: "mssql",
    lakehouse: "lakehouse",
    clickhouse: "clickhouse",
    excel: "excel",
};

const PLATFORM_META = {
    snowflake: { label: "Snowflake", logo: SnowflakeLogo },
    mysql: { label: "MySQL", logo: MySQLLogo },
    mssql: { label: "MSSQL", logo: MsSQLLogo },
    lakehouse: { label: "Lakehouse", logo: LakehouseLogo },
    clickhouse: { label: "Clickhouse", logo: ClickhouseLogo },
    excel: { label: "Excel", logo: ExcelLogo },
};

// map backend keys → platformValue
const ASSET_KEY_TO_PLATFORM = {
    snowflakeAssets: "snowflake",
    mysqlAssets: "mysql",
    mssqlAssets: "mssql",
    lakehouseAssets: "lakehouse",
    clickhouseAssets: "clickhouse",
    excelAssets: "excel",
};

const Datasets = ({
    refreshToken,
    // onOpenEdit,   // 👈 not used anymore – left in Assets but ignored here
    onOpenDelete,
    onOpenShare,
    onOpenEditCombined,
    page,
    pageSize,
    onTotalChange,
    featureObject: featureObjectProp,
}) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState("");

    const contextValue = useContext(FeatureContext) || {};
    const featureObject =
        featureObjectProp ||
        (contextValue && typeof contextValue === "object"
            ? contextValue.featureObject || contextValue
            : {});

    // Normalize from AI Chat
    const aiChatRaw =
        featureObject && typeof featureObject === "object"
            ? featureObject["AI Chat"] ??
            featureObject["AIChat"] ??
            featureObject["aiChat"]
            : undefined;

    let aiChatDatasetConfig = null;
    if (aiChatRaw === false) {
        aiChatDatasetConfig = {
            snowflake: false,
            mysql: false,
            mssql: false,
            lakehouse: false,
            clickhouse: false,
            excel: false,
        };
    } else if (aiChatRaw && typeof aiChatRaw === "object") {
        aiChatDatasetConfig = {
            snowflake: aiChatRaw.Snowflake,
            mysql: aiChatRaw.MySQL,
            mssql: aiChatRaw.MSSQL,
            lakehouse: aiChatRaw.Lakehouse,
            clickhouse: aiChatRaw.Clickhouse,
            excel: aiChatRaw.Excel,
        };
    }

    const datasetFeatureConfig =
        (featureObject &&
            (featureObject.datasets ||
                featureObject.datasetAssets ||
                featureObject.DBAssets)) ||
        aiChatDatasetConfig ||
        featureObject;

    const availableDatasetPlatforms = useMemo(() => {
        if (!datasetFeatureConfig || typeof datasetFeatureConfig !== "object") {
            return PLATFORM_FILTERS;
        }

        return PLATFORM_FILTERS.filter((p) => {
            const key = DATASET_FEATURE_KEYS[p.value] || p.value;
            const val = datasetFeatureConfig[key];
            if (val === undefined) return true;
            return !!val;
        });
    }, [datasetFeatureConfig]);

    const enabledPlatformValues = useMemo(
        () => new Set(availableDatasetPlatforms.map((p) => p.value)),
        [availableDatasetPlatforms]
    );

    const [sortState, setSortState] = useState({
        mode: "none",
        direction: "asc",
    });
    const [filterPlatforms, setFilterPlatforms] = useState([]);
    const [filterDatasetTypes, setFilterDatasetTypes] = useState([]); // ✅ new


    // ─────────────────────────────────────────────
    // FETCH DATASETS FROM /getUserAssets
    // ─────────────────────────────────────────────
    useEffect(() => {
        let cancelled = false;

        const fetchAll = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${baseURL}/getUserAssets`);

                const data = res.data || {};
                const allRows = [];

                Object.entries(ASSET_KEY_TO_PLATFORM).forEach(
                    ([backendKey, platformValue]) => {
                        const arr = data[backendKey] || [];
                        const meta = PLATFORM_META[platformValue] || {
                            label: platformValue,
                            logo: null,
                        };

                        arr.forEach((row) => {
                            allRows.push({
                                row: { ...row, platform: platformValue },
                                platformValue,
                                label: meta.label,
                                logo: meta.logo,
                                primary:
                                    row.name ||
                                    row.table_name ||
                                    row.dataset_name ||
                                    "",
                            });
                        });
                    }
                );

                if (!cancelled) {
                    setItems(allRows);
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("[Datasets] fetch error:", err);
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

    const processedItems = useMemo(() => {
        let filtered = items.filter((it) =>
            enabledPlatformValues.has(it.platformValue)
        );

        if (filterPlatforms.length > 0) {
            const set = new Set(filterPlatforms);
            filtered = filtered.filter((it) => set.has(it.platformValue));
        }

        // ✅ SEARCH
        const q = (searchQuery || "").trim().toLowerCase();
        if (q) {
            filtered = filtered.filter((it) => {
                const name = (it.primary || "").toLowerCase();
                const platform = (it.label || it.platformValue || "").toLowerCase();
                return name.includes(q) || platform.includes(q);
            });
        }

        if (sortState.mode === "none") return filtered;

        // ✅ Dataset type filter (single/combined)
        if (filterDatasetTypes.length > 0) {
            const typeSet = new Set(filterDatasetTypes);
            filtered = filtered.filter((it) => {
                const raw = it.row.asset_type || it.row.assetType || "";
                const type = String(raw).toLowerCase() === "combined" ? "combined" : "single";
                return typeSet.has(type);
            });
        }

        if (sortState.mode === "none") return filtered;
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
    }, [items, filterPlatforms, filterDatasetTypes, sortState, enabledPlatformValues, searchQuery]);

    useEffect(() => {
        if (onTotalChange) {
            onTotalChange(processedItems.length);
        }
    }, [processedItems.length, onTotalChange]);

    if (loading) return <Loader />;

    if (!items || items.length === 0) {
        return <NoData message="Datasets" />;
    }

    const start = (page - 1) * pageSize;
    const displayRows = processedItems.slice(start, start + pageSize);



    // Updated Tile component with smooth dropdown animations
    const Tile = ({
        logo,
        title,
        primaryText,
        assetType,
        createdAt,
        platformValue,
        onView,
        onDelete,
        onShare,
        onEditCombined,
    }) => {
        const [isMenuOpen, setIsMenuOpen] = useState(false);
        const menuRef = useRef(null);

        useEffect(() => {
            const handler = (e) => {
                if (menuRef.current && !menuRef.current.contains(e.target)) {
                    setIsMenuOpen(false);
                }
            };
            document.addEventListener("mousedown", handler);
            return () => document.removeEventListener("mousedown", handler);
        }, []);

        return (
            <div className="flex items-center gap-4 px-4 py-3 bg-white border border-gray-200 rounded hover:shadow-sm transition-shadow">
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
                            Dataset name
                        </p>
                        <p className="text-sm 2xl:text-base font-medium text-gray-800 truncate tracking-wide">
                            {primaryText || "—"}
                        </p>
                    </div>

                    {/* Asset Type (Single / Combined) */}
                    <div className="hidden sm:flex flex-col items-start w-36 2xl:w-44 flex-shrink-0">
                        <p className="text-[9px] 2xl:text-[10px] font-medium text-gray-500 uppercase tracking-wide">
                            Asset type
                        </p>
                        <p className="text-sm 2xl:text-sm text-gray-700 truncate">
                            {assetType === "combined" ? "Combined" : "Single"}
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

                <div className="flex-shrink-0 flex items-center gap-2">
                    {/* INTERACT button -> same as View */}



                    <AIInteractButton
                        onClick={onView}
                        text="INTERACT"
                    />
                    {/* Dots menu with smooth animations */}
                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((o) => !o)}
                            className={`p-2 rounded-md transition-colors duration-200 ${isMenuOpen
                                ? "bg-gray-100 text-gray-700"
                                : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                                }`}
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                        >
                            <TbDotsVertical
                                className={`w-4 h-4 transition-transform duration-200 ${isMenuOpen ? "rotate-90" : ""
                                    }`}
                            />
                        </button>

                        {/* Animated dropdown menu */}
                        <div
                            role="menu"
                            aria-hidden={!isMenuOpen}
                            className={`
        absolute right-0 mt-1 ${assetType === "combined" ? "w-60" : "w-40"}
        bg-white border border-gray-200 rounded-md shadow-lg
        z-20 text-sm
        origin-top-right
        transition-[opacity,transform] duration-200 ease-out
        ${isMenuOpen
                                    ? "opacity-100 scale-100 translate-y-0"
                                    : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                                }
    `}
                        >
                            <div className="py-1">
                                <button
                                    type="button"
                                    className="w-full flex items-center px-3 py-2 text-left text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        onView();
                                    }}
                                >
                                    <TbEye className="w-4 h-4 mr-3 flex-shrink-0" />
                                    <span>View</span>
                                </button>
                                <button
                                    type="button"
                                    className="w-full flex items-center px-3 py-2 text-left text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        onShare();
                                    }}
                                >
                                    <TbShare className="w-4 h-4 mr-3 flex-shrink-0" />
                                    <span>Share</span>
                                </button>
                                {assetType === "combined" && (
                                    <button
                                        type="button"
                                        className="w-full flex items-center px-3 py-2 text-left text-gray-700 hover:bg-gray-50 transition-colors duration-150"
                                        onClick={() => {
                                            setIsMenuOpen(false);
                                            onEditCombined?.();
                                        }}
                                    >
                                        <HiOutlineWrenchScrewdriver className="w-4 h-4 mr-3 flex-shrink-0" />
                                        <span>Edit Combined Tables</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className="w-full flex items-center px-3 py-2 text-left text-red-600 hover:bg-red-50 transition-colors duration-150"
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        onDelete();
                                    }}
                                >
                                    <TbTrash className="w-4 h-4 mr-3 flex-shrink-0" />
                                    <span>Delete</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const filterOptions = PLATFORM_FILTERS.filter((f) =>
        enabledPlatformValues.has(f.value)
    );

    if (processedItems.length === 0) {
        return (
            <div className="space-y-3">
                <SortFilterDropdown
                    sortState={sortState}
                    onSortChange={setSortState}
                    nameSortLabel="By Dataset name"
                    nameSortMode="name"
                    createdAtSortMode="createdAt"
                    filterTitle="Filter"
                    allLabel="All platforms"
                    filterGroupLabel="Platforms"
                    filters={filterOptions}
                    selectedFilters={filterPlatforms}
                    onSelectedFiltersChange={setFilterPlatforms}
                    extraFilterGroupLabel="Dataset type"
                    extraFilters={DATASET_TYPE_FILTERS}
                    extraSelectedFilters={filterDatasetTypes}
                    onExtraSelectedFiltersChange={setFilterDatasetTypes}
                    extraAllLabel="All types"
                    showSearch
                    searchValue={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Search datasets..."
                />
                <NoData message="Datasets" />
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <SortFilterDropdown
                sortState={sortState}
                onSortChange={setSortState}
                nameSortLabel="By Dataset name"
                nameSortMode="name"
                createdAtSortMode="createdAt"
                filterTitle="Filter"
                allLabel="All platforms"
                filterGroupLabel="Platforms"
                filters={filterOptions}
                selectedFilters={filterPlatforms}
                onSelectedFiltersChange={setFilterPlatforms}
                extraFilterGroupLabel="Dataset type"
                extraFilters={DATASET_TYPE_FILTERS}
                extraSelectedFilters={filterDatasetTypes}
                onExtraSelectedFiltersChange={setFilterDatasetTypes}
                extraAllLabel="All types"
                showSearch
                searchValue={searchQuery}
                onSearchChange={setSearchQuery}
                searchPlaceholder="Search datasets..."
            />
            {displayRows.map(({ row, label, logo, platformValue, primary }) => {
                const createdAt = row.created_at || row.created_on || "-";
                const primaryText = primary;
                const assetId = row.assetId ?? row.id;

                const handleViewClick = () => {
                    if (!assetId) return;
                    navigate(`view/${assetId}`);
                };

                const meta = {
                    section: "datasets",
                    platform: platformValue,
                    config: row,
                };

                const handleDeleteClick = () => {
                    if (onOpenDelete) onOpenDelete(meta);
                };

                const handleShareClick = () => {
                    if (onOpenShare) onOpenShare(meta);
                };

                const keyValue =
                    row.id != null
                        ? `${label}-${row.id}`
                        : `${label}-${primaryText}-${createdAt}`;

                const assetTypeRaw = row.asset_type || row.assetType || "";
                const assetType =
                    String(assetTypeRaw).toLowerCase() === "combined" ? "combined" : "single";

                const handleEditCombinedClick = () => {
                    if (!assetId) return;
                    onOpenEditCombined?.(assetId);
                };

                return (
                    <Tile
                        key={keyValue}
                        logo={logo}
                        title={label}
                        primaryText={primaryText}
                        assetType={assetType}
                        createdAt={createdAt}
                        platformValue={platformValue}
                        onView={handleViewClick}
                        onDelete={handleDeleteClick}
                        onShare={handleShareClick}
                        onEditCombined={handleEditCombinedClick}
                    />
                );

            })}
        </div>
    );
};

export default Datasets;
