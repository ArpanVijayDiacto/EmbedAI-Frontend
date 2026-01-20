


// Dashboards.jsx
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



import { TbTrash, TbEdit, TbEye, TbShare, TbDotsVertical } from "../../icons/Icons.jsx";

import DomoLogo from "../../assets/domo.png";
import PowerBiLogo from "../../assets/powerbi.png";
import TableauLogo from "../../assets/tableau.png";

import { FormatDate } from "../../utils/FormatDate.jsx";
import SortFilterDropdown from "../../utils/SortFilterDropdown.jsx";
import { FeatureContext } from "../../context/FeatureContext.jsx";
import AIInteractButton from "../../utils/AIInteractButton/AIInteractButton.jsx";
import { useNavigate } from "react-router-dom";

// Static list for filter dropdown
const PLATFORM_FILTERS = [
    { value: "domo", label: "Domo" },
    { value: "powerbi", label: "Power BI" },
    { value: "tableau", label: "Tableau" },
];

const DASHBOARD_FEATURE_KEYS = {
    domo: "domo",
    powerbi: "powerbi",
    tableau: "tableau",
};

const PLATFORM_META = {
    domo: { label: "Domo", logo: DomoLogo },
    powerbi: { label: "Power BI", logo: PowerBiLogo },
    tableau: { label: "Tableau", logo: TableauLogo },
};

// Mapping from backend dashboard_platform_flag → frontend platform value
const PLATFORM_FLAG_TO_VALUE = {
    0: "domo",
    1: "powerbi",
    2: "tableau",
};

const Dashboards = ({
    refreshToken,
    onOpenEdit,
    onOpenDelete,
    onOpenShare,
    page,
    pageSize,
    onTotalChange,
    featureObject: featureObjectProp,
}) => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const [searchQuery, setSearchQuery] = useState("");

    const navigate = useNavigate();

    const contextValue = useContext(FeatureContext) || {};
    const featureObject =
        featureObjectProp ||
        (contextValue && typeof contextValue === "object"
            ? contextValue.featureObject || contextValue
            : {});

    // Normalize BI feature flags from "Embed"
    const embedRaw =
        featureObject && typeof featureObject === "object"
            ? featureObject["Embed"] ?? featureObject["embed"]
            : undefined;

    let embedDashboardConfig = null;
    if (embedRaw === false) {
        embedDashboardConfig = {
            domo: false,
            powerbi: false,
            tableau: false,
        };
    } else if (embedRaw && typeof embedRaw === "object") {
        embedDashboardConfig = {
            domo: embedRaw.DOMO,
            powerbi: embedRaw.PowerBi,
            tableau: embedRaw.Tableau,
        };
    }

    const dashboardFeatureConfig =
        (featureObject &&
            (featureObject.dashboards ||
                featureObject.assetsDashboards ||
                featureObject.BIAssets)) ||
        embedDashboardConfig ||
        featureObject;

    const availableDashboardPlatforms = useMemo(() => {
        if (!dashboardFeatureConfig || typeof dashboardFeatureConfig !== "object") {
            return PLATFORM_FILTERS;
        }

        return PLATFORM_FILTERS.filter((p) => {
            const key = DASHBOARD_FEATURE_KEYS[p.value] || p.value;
            const val = dashboardFeatureConfig[key];
            if (val === undefined) return true;
            return !!val;
        });
    }, [dashboardFeatureConfig]);

    const enabledPlatformValues = useMemo(
        () => new Set(availableDashboardPlatforms.map((p) => p.value)),
        [availableDashboardPlatforms]
    );

    // Sort & filter state
    const [sortState, setSortState] = useState({
        mode: "none",
        direction: "asc",
    });
    const [filterPlatforms, setFilterPlatforms] = useState([]);

    // ─────────────────────────────────────────────
    // FETCH DASHBOARDS FROM /getDashboardsById
    // ─────────────────────────────────────────────
    useEffect(() => {
        let cancelled = false;

        const fetchAll = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${baseURL}/getDashboardsById`);

                const raw = res.data?.dashboards || [];

                const allRows = raw.map((row) => {
                    const flag = row.dashboard_platform_flag;
                    const numericFlag = flag !== undefined && flag !== null ? Number(flag) : null;
                    const platformValue =
                        numericFlag !== null && !Number.isNaN(numericFlag)
                            ? PLATFORM_FLAG_TO_VALUE[numericFlag] || null
                            : null;

                    const meta = PLATFORM_META[platformValue] || {
                        label: platformValue || "Unknown",
                        logo: null,
                    };

                    return {
                        row,
                        platformValue,
                        label: meta.label,
                        logo: meta.logo,
                        primary: row.dashboard_name || row.name || "",
                    };
                });

                if (!cancelled) {
                    setItems(allRows);
                }
            } catch (err) {
                if (!cancelled) {
                    console.error("[Dashboards] fetch error:", err);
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

    // Derived: feature gating + filter + sort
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
    }, [items, filterPlatforms, sortState, enabledPlatformValues, searchQuery]);

    // Notify parent of total visible count
    useEffect(() => {
        if (onTotalChange) {
            onTotalChange(processedItems.length);
        }
    }, [processedItems.length, onTotalChange]);

    if (loading) return <Loader />;

    if (!items || items.length === 0) {
        return <NoData message="Dashboards" />;
    }

    const start = (page - 1) * pageSize;
    const displayRows = processedItems.slice(start, start + pageSize);

    // Updated Tile component with smooth dropdown animations
    const Tile = ({
        logo,
        title,
        primaryText,
        createdAt,
        onView,
        onEdit,
        onDelete,
        onShare,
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
                            Dashboard name
                        </p>
                        <p className="text-sm 2xl:text-base font-medium text-gray-800 truncate tracking-wide">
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

                <div className="flex-shrink-0 flex items-center gap-2">
                    {/* VIEW button */}
                    <button
                        type="button"
                        onClick={onView}
                        className="
                          group inline-flex items-center px-4 py-2
                          rounded-md shadow-md
                          bg-[var(--brand-button-primary-bg)]
                          hover:bg-[var(--brand-button-bg-hover-two)]
                          text-white font-medium
                          hover:shadow-lg
                          transition-all duration-200
                          disabled:cursor-not-allowed disabled:opacity-60
                        "
                    >

                        <span className="text-sm 2xl:text-sm">View</span>
                    </button>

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
                                absolute right-0 mt-1 w-40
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
                                        onEdit();
                                    }}
                                >
                                    <TbEdit className="w-4 h-4 mr-3 flex-shrink-0" />
                                    <span>Edit</span>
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
                    nameSortLabel="By Dashboard name"
                    nameSortMode="name"
                    createdAtSortMode="createdAt"
                    filterTitle="Filter"
                    allLabel="All platforms"
                    filterGroupLabel="Platforms"
                    filters={filterOptions}
                    selectedFilters={filterPlatforms}
                    onSelectedFiltersChange={setFilterPlatforms}
                    showSearch
                    searchValue={searchQuery}
                    onSearchChange={setSearchQuery}
                    searchPlaceholder="Search dashboards..."
                />
                <NoData message="Dashboards" />
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <SortFilterDropdown
                sortState={sortState}
                onSortChange={setSortState}
                nameSortLabel="By Dashboard name"
                nameSortMode="name"
                createdAtSortMode="createdAt"
                filterTitle="Filter"
                allLabel="All platforms"
                filterGroupLabel="Platforms"
                filters={filterOptions}
                selectedFilters={filterPlatforms}
                onSelectedFiltersChange={setFilterPlatforms}
                showSearch
                searchValue={searchQuery}
                onSearchChange={setSearchQuery}
                searchPlaceholder="Search dashboards..."
            />
            {displayRows.map(({ row, label, logo, platformValue, primary }) => {
                const createdAt = row.created_at || row.created_on || "-";
                const primaryText = primary;

                const normalizedRow = { ...row, id: row.id ?? row.dashboard_id };

                const meta = {
                    section: "dashboards",
                    platform: platformValue,
                    config: normalizedRow,
                };

                const handleViewClick = () => {
                    const id = row.id ?? row.dashboard_id;

                    // use backend flag (0/1/2) in the URL
                    const flag = row.dashboard_platform_flag;
                    const numericFlag = flag !== undefined && flag !== null ? Number(flag) : null;

                    if (!id || numericFlag === null || Number.isNaN(numericFlag)) return;

                    navigate(`/dashboard/settings/dashboards/view-dashboard/${id}/${numericFlag}`);
                };


                const handleEditClick = () => {
                    if (onOpenEdit) onOpenEdit(meta);
                };

                const handleDeleteClick = () => {
                    if (onOpenDelete) onOpenDelete(meta);
                };

                const handleShareClick = () => {
                    if (onOpenShare) onOpenShare(meta);
                };

                const effectiveId = row.id ?? row.dashboard_id;
                const keyValue =
                    effectiveId != null
                        ? `${label}-${effectiveId}`
                        : `${label}-${primaryText}-${createdAt}`;

                return (
                    <Tile
                        key={keyValue}
                        logo={logo}
                        title={label}
                        primaryText={primaryText}
                        createdAt={createdAt}
                        onView={handleViewClick}
                        onEdit={handleEditClick}
                        onDelete={handleDeleteClick}
                        onShare={handleShareClick}
                    />
                );
            })}
        </div>
    );
};

export default Dashboards;