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
import DomoLogo from "../../assets/domo.png";
import PowerBiLogo from "../../assets/powerbi.png";
import TableauLogo from "../../assets/tableau.png";
import { FormatDate } from "./../../utils/FormatDate.jsx";
import SortFilterDropdown from "../../utils/SortFilterDropdown.jsx";
import { FeatureContext } from "../../context/FeatureContext.jsx";

// Static list used for filter dropdown (will be filtered by feature flags)
const PLATFORM_FILTERS = [
    { value: "domo", label: "Domo" },
    { value: "powerbi", label: "Power BI" },
    { value: "tableau", label: "Tableau" },
];

// For BI platforms feature flags mapping
const BI_PLATFORM_FEATURE_KEYS = {
    domo: "domo",
    powerbi: "powerbi",
    tableau: "tableau",
};

const BiPlatforms = ({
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

    const featureObject =
        featureObjectProp ||
        (contextValue && typeof contextValue === "object"
            ? contextValue.featureObject || contextValue
            : {});

    // Normalize BI feature flags from "Embed"
    const embedRaw = featureObject?.Embed || featureObject?.embed;
    let embedBiConfig = null;

    if (embedRaw === false) {
        // "Embed": false => all BI platforms disabled
        embedBiConfig = {
            domo: false,
            powerbi: false,
            tableau: false,
        };
    } else if (embedRaw && typeof embedRaw === "object") {
        embedBiConfig = {
            domo: embedRaw.DOMO,
            powerbi: embedRaw.PowerBi,
            tableau: embedRaw.Tableau,
        };
    }

    // Main BI feature config (explicit bi*/BI wins, then Embed, then whole object)
    const biFeatureConfig =
        (featureObject &&
            (featureObject.biPlatforms || featureObject.bi || featureObject.BI)) ||
        embedBiConfig ||
        featureObject;


    // List of BI platforms allowed by feature flags
    const availableBiPlatforms = useMemo(() => {
        if (!biFeatureConfig || typeof biFeatureConfig !== "object") {
            // If no config, treat all as enabled
            return PLATFORM_FILTERS;
        }

        return PLATFORM_FILTERS.filter((p) => {
            const key = BI_PLATFORM_FEATURE_KEYS[p.value] || p.value;
            const val = biFeatureConfig[key];

            // If flag missing, treat as enabled
            if (val === undefined) return true;
            return !!val;
        });
    }, [biFeatureConfig]);

    const enabledPlatformValues = useMemo(
        () => new Set(availableBiPlatforms.map((p) => p.value)),
        [availableBiPlatforms]
    );

    // ─────────────────────────────────────────────
    // Sort & Filter state
    // ─────────────────────────────────────────────
    const [sortState, setSortState] = useState({
        mode: "none", // "none" | "name" | "createdAt"
        direction: "asc", // "asc" | "desc"
    });
    const [filterPlatforms, setFilterPlatforms] = useState([]); // array of platformValue
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const sortDropdownRef = useRef(null);
    const filterDropdownRef = useRef(null);

    // Close dropdowns on outside click (kept for future if needed, safe even if refs are unused in JSX)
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
    // Fetch BI configs
    // ─────────────────────────────────────────────
    useEffect(() => {
        let cancelled = false;

        const fetchAll = async () => {
            setLoading(true);
            try {
                const [domoRes, pbiRes, tabRes] = await Promise.all([
                    axios.get(`${baseURL}/getClientInfoById`),
                    axios.get(`${baseURL}/getPowerBiClientInfoById`),
                    axios.get(`${baseURL}/getTableauClientInfoById`),
                ]);

                if (cancelled) return;

                const domo = domoRes.data?.clientDetails || [];
                const powerbi = pbiRes.data?.clientDetails || [];
                const tableau = tabRes.data?.clientDetails || [];

                const allRows = [
                    ...domo.map((row) => ({
                        row,
                        label: "Domo",
                        logo: DomoLogo,
                        platformValue: "domo",
                    })),
                    ...powerbi.map((row) => ({
                        row,
                        label: "Power BI",
                        logo: PowerBiLogo,
                        platformValue: "powerbi",
                    })),
                    ...tableau.map((row) => ({
                        row,
                        label: "Tableau",
                        logo: TableauLogo,
                        platformValue: "tableau",
                    })),
                ];

                setItems(allRows);
            } catch (err) {
                if (!cancelled) {
                    console.error("[BiPlatforms] fetch error:", err);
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
    // Derived list: feature gating + filter + sort
    // ─────────────────────────────────────────────
    const processedItems = useMemo(() => {
        // 0) Feature gating — only keep rows whose platform is enabled
        let filtered = items.filter((it) => enabledPlatformValues.has(it.platformValue));

        // 1) User-selected platform filters
        if (filterPlatforms.length > 0) {
            const selected = new Set(filterPlatforms);
            filtered = filtered.filter((it) => selected.has(it.platformValue));
        }

        // 2) Sorting
        if (sortState.mode === "none") {
            return filtered;
        }

        const arr = [...filtered];

        if (sortState.mode === "name") {
            arr.sort((a, b) => {
                const aName = (a.row.account_name || a.row.accountName || "").toLowerCase();
                const bName = (b.row.account_name || b.row.accountName || "").toLowerCase();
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

    // Notify parent of *filtered + feature-gated* length
    useEffect(() => {
        if (onTotalChange) {
            onTotalChange(processedItems.length);
        }
    }, [processedItems.length, onTotalChange]);

    if (loading) return <Loader />;

    // If absolutely nothing (even before feature gating), show base NoData message
    if (!items || items.length === 0) {
        return (
            <NoData message='No BI platform credentials added yet. Click “Add” to create one.' />
        );
    }

    // ─────────────────────────────────────────────
    // Pagination on processed items
    // ─────────────────────────────────────────────
    const start = (page - 1) * pageSize;
    const displayRows = processedItems.slice(start, start + pageSize);

    // ─────────────────────────────────────────────
    // Small toolbar components
    // ─────────────────────────────────────────────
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
        accountName,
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
                        Account name
                    </p>
                    <p className="text-sm 2xl:text-base font-medium text-gray-800 truncate tracking-wide">
                        {accountName || "—"}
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

    // Filter options after applying feature gating
    const filterOptions = PLATFORM_FILTERS.filter((f) =>
        enabledPlatformValues.has(f.value)
    );

    // If feature gating / filters hide everything
    if (processedItems.length === 0) {
        return (
            <div className="space-y-3">
                <SortFilterDropdown
                    sortState={sortState}
                    onSortChange={setSortState}
                    nameSortLabel="By Account name"
                    nameSortMode="name"
                    createdAtSortMode="createdAt"
                    filterTitle="Filter"
                    allLabel="All platforms"
                    filterGroupLabel="Platforms"
                    filters={filterOptions}
                    selectedFilters={filterPlatforms}
                    onSelectedFiltersChange={setFilterPlatforms}
                />
                <NoData message="No BI platform credentials match the selected filters or enabled platforms." />
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <SortFilterDropdown
                sortState={sortState}
                onSortChange={setSortState}
                nameSortLabel="By Account name"
                nameSortMode="name"
                createdAtSortMode="createdAt"
                filterTitle="Filter"
                allLabel="All platforms"
                filterGroupLabel="Platforms"
                filters={filterOptions}
                selectedFilters={filterPlatforms}
                onSelectedFiltersChange={setFilterPlatforms}
            />
            {displayRows.map(({ row, label, logo, platformValue }) => {
                const accountName = row.account_name || row.accountName;
                const createdAt = row.created_on || row.created_at || "-";

                const meta = {
                    section: "biPlatforms",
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
                        : `${label}-${accountName}-${createdAt}`;

                return (
                    <Tile
                        key={keyValue}
                        logo={logo}
                        title={label}
                        accountName={accountName}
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

export default BiPlatforms;
