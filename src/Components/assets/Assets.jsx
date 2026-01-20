// Assets.jsx
import React, {
    useCallback,
    useMemo,
    useState,
    useEffect,
    useContext,
    useRef,
} from "react";
import Select, { components } from "react-select";
import axios from "axios";
import { useSnackbar } from "notistack";



import {
    TbApps,
    TbPlus,
    TbInfoCircle,
    TbEye,
    TbEyeOff,
    RxCross2,
    TbShare,
    TbGitFork
} from "../../icons/Icons.jsx";

import Dashboards from "./Dashboards.jsx";
import Datasets from "./Datasets.jsx";
import ShareAssets from "./ShareAssets.jsx";
import CombineDatasets from "./CombineDatasets.jsx";
import DashboardAddModal from "./DashboardAddModal.jsx";


import DomoLogo from "../../assets/domo.png";
import PowerBiLogo from "../../assets/powerbi.png";
import TableauLogo from "../../assets/tableau.png";
import SnowflakeLogo from "../../assets/snowflake.png";
import MySQLLogo from "../../assets/mysqllogo3.png";
import MsSQLLogo from "../../assets/MsSql.png";
import LakehouseLogo from "../../assets/lakehouse.png";
import ClickhouseLogo from "../../assets/clickhouse_logo.png";
import ExcelLogo from "../../assets/excel.png";

import { baseURL } from "../../constants";
import Pagination from "../../utils/Pagination.jsx"; // or ../../components/common/Pagination.jsx
import { FeatureContext } from "../../context/FeatureContext.jsx";

// ─────────────────────────────────────────────────────────────
// Platform metadata for Assets
// ─────────────────────────────────────────────────────────────


const DASHBOARD_PLATFORMS = [
    { value: "domo", label: "Domo", icon: DomoLogo },
    { value: "powerbi", label: "Power BI", icon: PowerBiLogo },
    { value: "tableau", label: "Tableau", icon: TableauLogo },
];

const DATASET_PLATFORMS = [
    { value: "snowflake", label: "Snowflake", icon: SnowflakeLogo },
    { value: "mysql", label: "MySQL", icon: MySQLLogo },
    { value: "mssql", label: "MSSQL", icon: MsSQLLogo },
    { value: "lakehouse", label: "Lakehouse", icon: LakehouseLogo },
    { value: "clickhouse", label: "Clickhouse", icon: ClickhouseLogo },
    { value: "excel", label: "Excel", icon: ExcelLogo },
];

const DASHBOARD_FEATURE_KEYS = {
    domo: "domo",
    powerbi: "powerbi",
    tableau: "tableau",
};

const DATASET_FEATURE_KEYS = {
    snowflake: "snowflake",
    mysql: "mysql",
    mssql: "mssql",
    lakehouse: "lakehouse",
    clickhouse: "clickhouse",
    excel: "excel",
};

// ─────────────────────────────────────────────────────────────
// React-Select custom components & styles
// ─────────────────────────────────────────────────────────────

const PlatformOption = (props) => {
    const { data } = props;
    return (
        <components.Option {...props}>
            <div className="flex items-center gap-2">
                {data.icon && (
                    <img src={data.icon} alt={data.label} className="w-5 h-5 rounded" />
                )}
                <span className="text-sm">{data.label}</span>
            </div>
        </components.Option>
    );
};

const PlatformSingleValue = (props) => {
    const { data } = props;
    return (
        <components.SingleValue {...props}>
            <div className="flex items-center gap-2">
                {data.icon && (
                    <img src={data.icon} alt={data.label} className="w-4 h-4 rounded" />
                )}
                <span className="text-sm 2xl:text-base">{data.label}</span>
            </div>
        </components.SingleValue>
    );
};

const selectStyles = {
    control: (base, state) => ({
        ...base,
        minHeight: "40px",
        borderRadius: "0.375rem",
        borderColor: state.isFocused ? "#4f46e5" : "#d1d5db",
        boxShadow: "none",
        "&:hover": {
            borderColor: state.isFocused ? "#4f46e5" : "#9ca3af",
        },
        fontSize: "0.875rem",
    }),
    valueContainer: (base) => ({
        ...base,
        padding: "0 0.5rem",
    }),
    singleValue: (base) => ({
        ...base,
        margin: 0,
    }),
    input: (base) => ({
        ...base,
        margin: 0,
    }),
    placeholder: (base) => ({
        ...base,
        margin: 0,
    }),
    menu: (base) => ({
        ...base,
        zIndex: 60,
    }),
    menuPortal: (base) => ({
        ...base,
        zIndex: 60,
    }),
};



// Helper: "entirely false"
const isCategoryEntirelyFalse = (cat) => {
    if (cat === false) return true;
    if (cat && typeof cat === "object") {
        const values = Object.values(cat);
        if (values.length === 0) return true;
        return values.every((v) => v === false);
    }
    return false;
};

// ─────────────────────────────────────────────────────────────
// Assets Component
// section = "dashboards" | "datasets"
// ─────────────────────────────────────────────────────────────

const Assets = ({ section = "dashboards" }) => {
    const { enqueueSnackbar } = useSnackbar();

    const excelFileInputRef = useRef(null);

    // Feature flags
    const featureCtx = useContext(FeatureContext) || {};
    const featureObject =
        featureCtx && typeof featureCtx === "object"
            ? featureCtx.featureObject || featureCtx
            : {};

    // ── Dashboards features from Embed ──
    const embedRaw =
        featureObject && typeof featureObject === "object"
            ? featureObject["Embed"] ?? featureObject["embed"]
            : undefined;

    const embedIsEntirelyFalse = isCategoryEntirelyFalse(embedRaw);

    let dashboardsFeatureConfig = null;
    if (embedRaw && typeof embedRaw === "object") {
        dashboardsFeatureConfig = {
            domo: embedRaw.DOMO,
            powerbi: embedRaw.PowerBi,
            tableau: embedRaw.Tableau,
        };
    } else if (embedIsEntirelyFalse) {
        dashboardsFeatureConfig = {
            domo: false,
            powerbi: false,
            tableau: false,
        };
    }

    const dashboardFeatureObject =
        (featureObject &&
            (featureObject.dashboards ||
                featureObject.assetsDashboards ||
                featureObject.BIAssets)) ||
        dashboardsFeatureConfig ||
        featureObject;

    const availableDashboardPlatforms = useMemo(() => {
        if (
            !dashboardFeatureObject ||
            typeof dashboardFeatureObject !== "object"
        ) {
            return DASHBOARD_PLATFORMS;
        }

        return DASHBOARD_PLATFORMS.filter((p) => {
            const key = DASHBOARD_FEATURE_KEYS[p.value] || p.value;
            const val = dashboardFeatureObject[key];
            if (val === undefined) return true;
            return !!val;
        });
    }, [dashboardFeatureObject]);

    // ── Datasets features from AI Chat ──
    const aiChatRaw =
        featureObject && typeof featureObject === "object"
            ? featureObject["AI Chat"] ??
            featureObject["AIChat"] ??
            featureObject["aiChat"]
            : undefined;

    const aiChatEntirelyFalse = isCategoryEntirelyFalse(aiChatRaw);

    let datasetsFeatureConfig = null;
    if (aiChatRaw && typeof aiChatRaw === "object") {
        datasetsFeatureConfig = {
            snowflake: aiChatRaw.Snowflake,
            mysql: aiChatRaw.MySQL,
            mssql: aiChatRaw.MSSQL,
            lakehouse: aiChatRaw.Lakehouse,
            clickhouse: aiChatRaw.Clickhouse,
            excel: aiChatRaw.Excel,
        };
    } else if (aiChatEntirelyFalse) {
        datasetsFeatureConfig = {
            snowflake: false,
            mysql: false,
            mssql: false,
            lakehouse: false,
            clickhouse: false,
            excel: false,
        };
    }

    const datasetFeatureObject =
        (featureObject &&
            (featureObject.datasets ||
                featureObject.datasetAssets ||
                featureObject.DBAssets)) ||
        datasetsFeatureConfig ||
        featureObject;

    const availableDatasetPlatforms = useMemo(() => {
        if (!datasetFeatureObject || typeof datasetFeatureObject !== "object") {
            return DATASET_PLATFORMS;
        }

        return DATASET_PLATFORMS.filter((p) => {
            const key = DATASET_FEATURE_KEYS[p.value] || p.value;
            const val = datasetFeatureObject[key];
            if (val === undefined) return true;
            return !!val;
        });
    }, [datasetFeatureObject]);

    const hasAnyDashboardPlatforms = availableDashboardPlatforms.length > 0;
    const hasAnyDatasetPlatforms = availableDatasetPlatforms.length > 0;

    const currentSectionHasPlatforms =
        section === "datasets"
            ? hasAnyDatasetPlatforms
            : hasAnyDashboardPlatforms;

    // ── Modal / form state ──
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPlatform, setSelectedPlatform] = useState(null);
    const [formData, setFormData] = useState({});
    const [formError, setFormError] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);


    // ── Delete state  ──
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteMeta, setDeleteMeta] = useState(null);

    // ── Share state ──
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [shareMeta, setShareMeta] = useState(null);

    // ── Pagination / refresh ──
    const [page, setPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const pageSize = 10;
    const [refreshToken, setRefreshToken] = useState(0);

    // ── Combine Datasets modal state ──

    const [isCombineModalOpen, setIsCombineModalOpen] = useState(false);
    const [combineEditMeta, setCombineEditMeta] = useState(null);
    // shape: { mode: "create" | "edit", combinedAssetId: string }

    // const handleOpenCombine = () => setIsCombineModalOpen(true);
    const handleCloseCombine = () => setIsCombineModalOpen(false);

    const handleOpenCombine = () => {
        setCombineEditMeta({ mode: "create", combinedAssetId: null });
        setIsCombineModalOpen(true);
    };

    const handleOpenEditCombined = useCallback((combinedAssetId) => {
        if (!combinedAssetId) return;
        setCombineEditMeta({ mode: "edit", combinedAssetId });
        setIsCombineModalOpen(true);
    }, []);

    // ── Dashboard Add/Edit modal state ──
    const [isDashboardModalOpen, setIsDashboardModalOpen] = useState(false);
    const [dashboardEditMeta, setDashboardEditMeta] = useState(null);
    // shape: { mode: "create" | "edit", initialValue: any }


    useEffect(() => {
        setPage(1);
    }, [section]);

    useEffect(() => {
        const totalPages = Math.max(1, Math.ceil((totalItems || 0) / pageSize));
        if (page > totalPages) {
            setPage(totalPages);
        }
    }, [totalItems, page, pageSize]);

    const triggerRefresh = useCallback(() => {
        setRefreshToken((prev) => prev + 1);
    }, []);




    // ── Platform-specific dataset config state (Snowflake, MySQL) ──

    const initialDatasetPlatformState = {
        snowflake: {
            accounts: [],
            accountsLoading: false,
            accountsError: null,
            selectedAccount: null,

            warehouses: [],
            warehousesLoading: false,
            warehousesError: null,
            selectedWarehouse: null,

            databases: [],
            databasesLoading: false,
            databasesError: null,
            selectedDatabase: null,

            schemas: [],
            schemasLoading: false,
            schemasError: null,
            selectedSchema: null,

            tables: [], // [{ name, type }]
            tablesLoading: false,
            tablesError: null,
            selectedTables: [],
            tableNameOverrides: {},

            error: null, // optional generic
        },

        mysql: {
            hosts: [], // [{ id, host, username }]
            hostsLoading: false,
            hostsError: null,
            selectedHost: null,

            databases: [],
            databasesLoading: false,
            databasesError: null,
            selectedDatabase: null,

            tables: [],
            tablesLoading: false,
            tablesError: null,
            selectedTables: [],
            tableNameOverrides: {},

            error: null,
        },

        mssql: {
            servers: [], // [{ id, server_name, username }]
            serversLoading: false,
            serversError: null,
            selectedServer: null,

            databases: [],
            databasesLoading: false,
            databasesError: null,
            selectedDatabase: null,

            schemas: [],
            schemasLoading: false,
            schemasError: null,
            selectedSchema: null,

            tables: [],
            tablesLoading: false,
            tablesError: null,
            selectedTables: [],
            tableNameOverrides: {},

            error: null,
        },

        lakehouse: {
            configs: [], // [{ id, org_id, sql_server, sql_database }]
            configsLoading: false,
            configsError: null,
            selectedConfig: null,

            schemas: [],
            schemasLoading: false,
            schemasError: null,
            selectedSchema: null,

            tables: [],
            tablesLoading: false,
            tablesError: null,
            selectedTables: [],
            tableNameOverrides: {},

            error: null,
        },

        clickhouse: {
            hosts: [], // [{ id, host, username }]
            hostsLoading: false,
            hostsError: null,
            selectedHost: null,

            schemas: [],
            schemasLoading: false,
            schemasError: null,
            selectedSchema: null,

            tables: [],
            tablesLoading: false,
            tablesError: null,
            selectedTables: [],
            tableNameOverrides: {},

            error: null,
        },

        excel: {
            files: [],
            error: null,
        },
    };



    const [datasetPlatformState, setDatasetPlatformState] = useState(
        initialDatasetPlatformState
    );

    const updateDatasetPlatformState = useCallback((platform, updater) => {
        setDatasetPlatformState((prev) => ({
            ...prev,
            [platform]: {
                ...prev[platform],
                ...(typeof updater === "function" ? updater(prev[platform]) : updater),
            },
        }));
    }, []);




    // Small helper – Snowflake "SHOW ..." results don't always have the same key.
    // Try common keys, else first value.
    const getSnowflakeName = (row) => {
        if (!row) return "";
        return (
            row.name ||
            row.WAREHOUSE_NAME ||
            row.DATABASE_NAME ||
            row.SCHEMA_NAME ||
            row.TABLE_NAME ||
            row.VIEW_NAME ||
            Object.values(row)[0] ||
            ""
        );
    };

    // ── Snowflake fetchers ──

    const fetchSnowflakeAccounts = useCallback(async () => {
        updateDatasetPlatformState("snowflake", (prev) => ({
            ...prev,
            accountsLoading: true,
            accountsError: null,
            error: null,
        }));
        try {
            const res = await axios.get(`${baseURL}/api/snowflake/accounts`);
            const accounts = res.data?.accounts || [];
            updateDatasetPlatformState("snowflake", (prev) => ({
                ...prev,
                accounts,
                accountsLoading: false,
                accountsError: null,
            }));
        } catch (err) {
            console.error("[Snowflake] accounts error:", err);
            const backendMsg = err?.response?.data?.error;
            updateDatasetPlatformState("snowflake", (prev) => ({
                ...prev,
                accountsLoading: false,
                accountsError:
                    backendMsg ||
                    "Network error while fetching Snowflake accounts. Please try again.",
                error:
                    backendMsg ||
                    "Network error while fetching Snowflake accounts. Please try again.",
            }));
        }
    }, [updateDatasetPlatformState]);

    const fetchSnowflakeWarehouses = useCallback(
        async ({ account_id, username }) => {
            if (!account_id || !username) return;

            updateDatasetPlatformState("snowflake", (prev) => ({
                ...prev,
                warehousesLoading: true,
                warehousesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/snowflake/warehouses`, {
                    params: { accountId: account_id, username },
                });
                const rows = res.data?.warehouses || [];
                const warehouses = rows.map((r) => getSnowflakeName(r)).filter(Boolean);

                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    warehouses,
                    warehousesLoading: false,
                    warehousesError: null,
                }));
            } catch (err) {
                console.error("[Snowflake] warehouses error:", err);
                const backendMsg = err?.response?.data?.error;
                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    warehousesLoading: false,
                    warehousesError:
                        backendMsg ||
                        "Network error while fetching Snowflake warehouses. Please try again.",
                    error:
                        backendMsg ||
                        "Network error while fetching Snowflake warehouses. Please try again.",
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    const fetchSnowflakeDatabases = useCallback(
        async ({ warehouse, account_id, username }) => {
            if (!warehouse || !account_id || !username) return;

            updateDatasetPlatformState("snowflake", (prev) => ({
                ...prev,
                databasesLoading: true,
                databasesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/snowflake/databases`, {
                    params: { warehouse, accountId: account_id, username },
                });
                const rows = res.data?.databases || [];
                const databases = rows.map((r) => getSnowflakeName(r)).filter(Boolean);

                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    databases,
                    databasesLoading: false,
                    databasesError: null,
                }));
            } catch (err) {
                console.error("[Snowflake] databases error:", err);
                const backendMsg = err?.response?.data?.error;
                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    databasesLoading: false,
                    databasesError:
                        backendMsg ||
                        "Network error while fetching Snowflake databases. Please try again.",
                    error:
                        backendMsg ||
                        "Network error while fetching Snowflake databases. Please try again.",
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    const fetchSnowflakeSchemas = useCallback(
        async ({ warehouse, database, account_id, username }) => {
            if (!warehouse || !database || !account_id || !username) return;

            updateDatasetPlatformState("snowflake", (prev) => ({
                ...prev,
                schemasLoading: true,
                schemasError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/snowflake/schemas`, {
                    params: { warehouse, database, accountId: account_id, username },
                });
                const rows = res.data?.schemas || [];
                const schemas = rows.map((r) => getSnowflakeName(r)).filter(Boolean);

                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    schemas,
                    schemasLoading: false,
                    schemasError: null,
                }));
            } catch (err) {
                console.error("[Snowflake] schemas error:", err);
                const backendMsg = err?.response?.data?.error;
                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    schemasLoading: false,
                    schemasError:
                        backendMsg ||
                        "Network error while fetching Snowflake schemas. Please try again.",
                    error:
                        backendMsg ||
                        "Network error while fetching Snowflake schemas. Please try again.",
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    const fetchSnowflakeTables = useCallback(
        async ({ warehouse, database, schema, account_id, username }) => {
            if (!warehouse || !database || !schema || !account_id || !username) return;

            updateDatasetPlatformState("snowflake", (prev) => ({
                ...prev,
                tablesLoading: true,
                tablesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/snowflake/tables`, {
                    params: { warehouse, database, schema, accountId: account_id, username },
                });

                const rawTables = res.data?.tables || [];
                const rawViews = res.data?.views || [];

                const tables = [
                    ...rawTables.map((r) => ({
                        name: getSnowflakeName(r),
                        type: "TABLE",
                    })),
                    ...rawViews.map((r) => ({
                        name: getSnowflakeName(r),
                        type: "VIEW",
                    })),
                ].filter((t) => t.name);

                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    tables,
                    tablesLoading: false,
                    tablesError: null,
                    selectedTables: [],
                    tableNameOverrides: {},
                }));

            } catch (err) {
                console.error("[Snowflake] tables error:", err);
                const backendMsg = err?.response?.data?.error;
                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    tablesLoading: false,
                    tablesError:
                        backendMsg ||
                        "Network error while fetching Snowflake tables. Please try again.",
                    error:
                        backendMsg ||
                        "Network error while fetching Snowflake tables. Please try again.",
                }));
            }
        },
        [updateDatasetPlatformState]
    );


    // ── MySQL fetchers ──

    // ── MySQL fetchers ──

    const fetchMysqlHosts = useCallback(async () => {
        updateDatasetPlatformState("mysql", (prev) => ({
            ...prev,
            hostsLoading: true,
            hostsError: null,
            error: null,
        }));

        try {
            const res = await axios.get(`${baseURL}/api/mysql/hosts`);
            const hosts = res.data?.hosts || [];
            updateDatasetPlatformState("mysql", (prev) => ({
                ...prev,
                hosts,
                hostsLoading: false,
                hostsError: null,
            }));
        } catch (err) {
            console.error("[MySQL] hosts error:", err);
            const backendMsg = err?.response?.data?.error;
            const msg =
                backendMsg ||
                "Network error while fetching MySQL hosts. Please try again.";
            updateDatasetPlatformState("mysql", (prev) => ({
                ...prev,
                hostsLoading: false,
                hostsError: msg,
                error: msg,
            }));
        }
    }, [updateDatasetPlatformState]);

    const fetchMysqlDatabases = useCallback(
        async ({ id, host }) => {
            if (!id || !host) return;

            updateDatasetPlatformState("mysql", (prev) => ({
                ...prev,
                databasesLoading: true,
                databasesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/mysql/databases`, {
                    params: { mysqlConfigId: id, host },
                });
                const databases = res.data?.databases || [];

                updateDatasetPlatformState("mysql", (prev) => ({
                    ...prev,
                    databases,
                    databasesLoading: false,
                    databasesError: null,
                }));
            } catch (err) {
                console.error("[MySQL] databases error:", err);
                const backendMsg = err?.response?.data?.error;
                const msg =
                    backendMsg ||
                    "Network error while fetching MySQL databases. Please try again.";
                updateDatasetPlatformState("mysql", (prev) => ({
                    ...prev,
                    databasesLoading: false,
                    databasesError: msg,
                    error: msg,
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    const fetchMysqlTables = useCallback(
        async ({ id, host, database }) => {
            if (!id || !host || !database) return;

            updateDatasetPlatformState("mysql", (prev) => ({
                ...prev,
                tablesLoading: true,
                tablesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/mysql/tables`, {
                    params: { mysqlConfigId: id, host, database },
                });

                const rows = res.data?.tables || [];
                const tables = rows
                    .map((t) => ({
                        name: t.tableName,
                        type: "TABLE",
                    }))
                    .filter((t) => t.name);

                updateDatasetPlatformState("mysql", (prev) => ({
                    ...prev,
                    tables,
                    tablesLoading: false,
                    tablesError: null,
                    // 🔥 do NOT reset selectedTables or tableNameOverrides here
                }));
            } catch (err) {
                console.error("[MySQL] tables error:", err);
                const backendMsg = err?.response?.data?.error;
                const msg =
                    backendMsg ||
                    "Network error while fetching MySQL tables. Please try again.";
                updateDatasetPlatformState("mysql", (prev) => ({
                    ...prev,
                    tablesLoading: false,
                    tablesError: msg,
                    error: msg,
                }));
            }
        },
        [updateDatasetPlatformState]
    );


    // ── MSSQL fetchers ──


    // Small helper – MSSQL "SELECT name" rows
    const getMssqlName = (row) => {
        if (!row) return "";
        return (
            row.name ||
            row.TABLE_NAME ||
            row.table_name ||
            Object.values(row)[0] ||
            ""
        );
    };

    // GET list of configured servers for the admin (from mssql_config)
    const fetchMssqlServers = useCallback(async () => {
        updateDatasetPlatformState("mssql", (prev) => ({
            ...prev,
            serversLoading: true,
            serversError: null,
            error: null,
        }));

        try {
            // cookieDecoder will inject userDetails.adminId on backend, so no query/body needed
            const res = await axios.get(`${baseURL}/api/mssql/servers`);
            const servers = res.data?.servers || [];
            updateDatasetPlatformState("mssql", (prev) => ({
                ...prev,
                servers,
                serversLoading: false,
                serversError: null,
            }));
        } catch (err) {
            console.error("[MSSQL] servers error:", err);
            const backendMsg = err?.response?.data?.error;
            const msg =
                backendMsg ||
                "Network error while fetching MSSQL servers. Please try again.";
            updateDatasetPlatformState("mssql", (prev) => ({
                ...prev,
                serversLoading: false,
                serversError: msg,
                error: msg,
            }));
        }
    }, [updateDatasetPlatformState]);

    const fetchMssqlDatabases = useCallback(
        async ({ server_name, username }) => {
            if (!server_name || !username) return;

            updateDatasetPlatformState("mssql", (prev) => ({
                ...prev,
                databasesLoading: true,
                databasesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/mssql/databases`, {
                    params: { serverName: server_name, username },
                });

                const rows = res.data?.databases || [];
                const databases = rows.map((r) => getMssqlName(r)).filter(Boolean);

                updateDatasetPlatformState("mssql", (prev) => ({
                    ...prev,
                    databases,
                    databasesLoading: false,
                    databasesError: null,
                }));
            } catch (err) {
                console.error("[MSSQL] databases error:", err);
                const backendMsg = err?.response?.data?.error;
                const msg =
                    backendMsg ||
                    "Network error while fetching MSSQL databases. Please try again.";
                updateDatasetPlatformState("mssql", (prev) => ({
                    ...prev,
                    databasesLoading: false,
                    databasesError: msg,
                    error: msg,
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    const fetchMssqlSchemas = useCallback(
        async ({ server_name, username, database }) => {
            if (!server_name || !username || !database) return;

            updateDatasetPlatformState("mssql", (prev) => ({
                ...prev,
                schemasLoading: true,
                schemasError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/mssql/schemas`, {
                    params: { serverName: server_name, username, database },
                });

                const rows = res.data?.schemas || [];
                const schemas = rows.map((r) => getMssqlName(r)).filter(Boolean);

                updateDatasetPlatformState("mssql", (prev) => ({
                    ...prev,
                    schemas,
                    schemasLoading: false,
                    schemasError: null,
                }));
            } catch (err) {
                console.error("[MSSQL] schemas error:", err);
                const backendMsg = err?.response?.data?.error;
                const msg =
                    backendMsg ||
                    "Network error while fetching MSSQL schemas. Please try again.";
                updateDatasetPlatformState("mssql", (prev) => ({
                    ...prev,
                    schemasLoading: false,
                    schemasError: msg,
                    error: msg,
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    const fetchMssqlTables = useCallback(
        async ({ server_name, username, database, schema }) => {
            if (!server_name || !username || !database || !schema) return;

            updateDatasetPlatformState("mssql", (prev) => ({
                ...prev,
                tablesLoading: true,
                tablesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/mssql/tables`, {
                    params: { serverName: server_name, username, database, schema },
                });

                const rows = res.data?.tables || [];
                const tables = rows
                    .map((r) => ({
                        name: r.TABLE_NAME || r.table_name || getMssqlName(r),
                        type: "TABLE",
                    }))
                    .filter((t) => t.name);

                updateDatasetPlatformState("mssql", (prev) => ({
                    ...prev,
                    tables,
                    tablesLoading: false,
                    tablesError: null,
                    selectedTables: [],
                    tableNameOverrides: {},
                }));

            } catch (err) {
                console.error("[MSSQL] tables error:", err);
                const backendMsg = err?.response?.data?.error;
                const msg =
                    backendMsg ||
                    "Network error while fetching MSSQL tables. Please try again.";
                updateDatasetPlatformState("mssql", (prev) => ({
                    ...prev,
                    tablesLoading: false,
                    tablesError: msg,
                    error: msg,
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    // ── Lakehouse fetchers ──

    const fetchLakehouseConfigs = useCallback(async () => {
        updateDatasetPlatformState("lakehouse", (prev) => ({
            ...prev,
            configsLoading: true,
            configsError: null,
            error: null,
        }));

        try {
            const res = await axios.get(`${baseURL}/api/lakehouse/configs`);
            const configs = res.data?.configs || [];
            updateDatasetPlatformState("lakehouse", (prev) => ({
                ...prev,
                configs,
                configsLoading: false,
                configsError: null,
            }));
        } catch (err) {
            console.error("[Lakehouse] configs error:", err);
            const backendMsg = err?.response?.data?.error;
            updateDatasetPlatformState("lakehouse", (prev) => ({
                ...prev,
                configsLoading: false,
                configsError:
                    backendMsg ||
                    "Network error while fetching Lakehouse connections. Please try again.",
                error:
                    backendMsg ||
                    "Network error while fetching Lakehouse connections. Please try again.",
            }));
        }
    }, [updateDatasetPlatformState]);

    const fetchLakehouseSchemas = useCallback(
        async ({ org_id }) => {
            if (!org_id) return;

            updateDatasetPlatformState("lakehouse", (prev) => ({
                ...prev,
                schemasLoading: true,
                schemasError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/lakehouse/schemas`, {
                    params: { orgId: org_id },
                });

                const rows = res.data?.schemas || [];
                const schemas = rows
                    .map((r) => r.schema_name || r.SCHEMA_NAME || Object.values(r)[0])
                    .filter(Boolean);

                updateDatasetPlatformState("lakehouse", (prev) => ({
                    ...prev,
                    schemas,
                    schemasLoading: false,
                    schemasError: null,
                }));
            } catch (err) {
                console.error("[Lakehouse] schemas error:", err);
                const backendMsg = err?.response?.data?.error;
                updateDatasetPlatformState("lakehouse", (prev) => ({
                    ...prev,
                    schemasLoading: false,
                    schemasError:
                        backendMsg ||
                        "Network error while fetching Lakehouse schemas. Please try again.",
                    error:
                        backendMsg ||
                        "Network error while fetching Lakehouse schemas. Please try again.",
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    const fetchLakehouseTables = useCallback(
        async ({ org_id, schema }) => {
            if (!org_id || !schema) return;

            updateDatasetPlatformState("lakehouse", (prev) => ({
                ...prev,
                tablesLoading: true,
                tablesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/lakehouse/tables`, {
                    params: { orgId: org_id, schema },
                });

                const rows = res.data?.tables || [];
                const tables = rows
                    .map((r) => ({
                        name: r.table_name || r.TABLE_NAME,
                        type: r.table_type || r.TABLE_TYPE || "TABLE",
                    }))
                    .filter((t) => t.name);

                updateDatasetPlatformState("lakehouse", (prev) => ({
                    ...prev,
                    tables,
                    tablesLoading: false,
                    tablesError: null,
                    // 🔥 do NOT reset selectedTables or tableNameOverrides here
                }));
            } catch (err) {
                console.error("[Lakehouse] tables error:", err);
                const backendMsg = err?.response?.data?.error;
                updateDatasetPlatformState("lakehouse", (prev) => ({
                    ...prev,
                    tablesLoading: false,
                    tablesError:
                        backendMsg ||
                        "Network error while fetching Lakehouse tables. Please try again.",
                    error:
                        backendMsg ||
                        "Network error while fetching Lakehouse tables. Please try again.",
                }));
            }
        },
        [updateDatasetPlatformState]
    );



    // ── ClickHouse fetchers ──



    const fetchClickhouseHosts = useCallback(async () => {
        updateDatasetPlatformState("clickhouse", (prev) => ({
            ...prev,
            hostsLoading: true,
            hostsError: null,
            error: null,
        }));

        try {
            const res = await axios.get(`${baseURL}/api/clickhouse/hosts`);
            const hosts = res.data?.hosts || [];
            updateDatasetPlatformState("clickhouse", (prev) => ({
                ...prev,
                hosts,
                hostsLoading: false,
                hostsError: null,
            }));
        } catch (err) {
            console.error("[ClickHouse] hosts error:", err);
            const backendMsg = err?.response?.data?.error;
            const msg =
                backendMsg ||
                "Network error while fetching ClickHouse hosts. Please try again.";
            updateDatasetPlatformState("clickhouse", (prev) => ({
                ...prev,
                hostsLoading: false,
                hostsError: msg,
                error: msg,
            }));
        }
    }, [updateDatasetPlatformState]);

    const fetchClickhouseSchemas = useCallback(
        async ({ host, username }) => {
            if (!host || !username) return;

            updateDatasetPlatformState("clickhouse", (prev) => ({
                ...prev,
                schemasLoading: true,
                schemasError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/clickhouse/schemas`, {
                    params: { host, username },
                });

                const schemasRaw = res.data?.schemas || [];
                const schemas = schemasRaw
                    .map((s) =>
                        typeof s === "string" ? s : s.name || s.database
                    )
                    .filter(Boolean);

                updateDatasetPlatformState("clickhouse", (prev) => ({
                    ...prev,
                    schemas,
                    schemasLoading: false,
                    schemasError: null,
                }));
            } catch (err) {
                console.error("[ClickHouse] schemas error:", err);
                const backendMsg = err?.response?.data?.error;
                const msg =
                    backendMsg ||
                    "Network error while fetching ClickHouse schemas. Please try again.";
                updateDatasetPlatformState("clickhouse", (prev) => ({
                    ...prev,
                    schemasLoading: false,
                    schemasError: msg,
                    error: msg,
                }));
            }
        },
        [updateDatasetPlatformState]
    );

    const fetchClickhouseTables = useCallback(
        async ({ host, username, schema }) => {
            if (!host || !username || !schema) return;

            updateDatasetPlatformState("clickhouse", (prev) => ({
                ...prev,
                tablesLoading: true,
                tablesError: null,
                error: null,
            }));

            try {
                const res = await axios.get(`${baseURL}/api/clickhouse/tables`, {
                    params: { host, username, schema },
                });

                const tablesRaw = res.data?.tables || [];
                const tables = tablesRaw
                    .map((name) => ({
                        name:
                            typeof name === "string"
                                ? name
                                : name?.name || name?.table,
                        type: "TABLE",
                    }))
                    .filter((t) => t.name);

                updateDatasetPlatformState("clickhouse", (prev) => ({
                    ...prev,
                    tables,
                    tablesLoading: false,
                    tablesError: null,
                    selectedTables: [],
                    tableNameOverrides: {},
                }));

            } catch (err) {
                console.error("[ClickHouse] tables error:", err);
                const backendMsg = err?.response?.data?.error;
                const msg =
                    backendMsg ||
                    "Network error while fetching ClickHouse tables. Please try again.";
                updateDatasetPlatformState("clickhouse", (prev) => ({
                    ...prev,
                    tablesLoading: false,
                    tablesError: msg,
                    error: msg,
                }));
            }
        },
        [updateDatasetPlatformState]
    );



    const dashboardPlatformOptionsForSelect = useMemo(
        () => availableDashboardPlatforms,
        [availableDashboardPlatforms]
    );

    const datasetPlatformOptionsForSelect = useMemo(
        () => availableDatasetPlatforms,
        [availableDatasetPlatforms]
    );


    const isDatasetSectionForModal = section === "datasets";

    const platformOptionsForSelect = isDatasetSectionForModal
        ? datasetPlatformOptionsForSelect
        : dashboardPlatformOptionsForSelect;

    // ── Modal open/close ──


    const handleOpenModal = () => {
        if (section === "dashboards") {
            setDashboardEditMeta({ mode: "create", initialValue: null });
            setIsDashboardModalOpen(true);
            return;
        }

        // datasets = existing behavior
        setIsModalOpen(true);
        setSelectedPlatform(null);
        setFormData({});
        setFormError({});
        setDatasetPlatformState(initialDatasetPlatformState);
    };

    const handleCloseDashboardModal = () => {
        setIsDashboardModalOpen(false);
        setDashboardEditMeta(null);
    };


    // when user clicks Edit from Dashboards list
    const handleOpenEditDashboard = (meta) => {
        setDashboardEditMeta({
            mode: "edit",
            initialValue: {
                ...(meta?.config || {}),
                platform: meta?.platform, // IMPORTANT
            },
        });
        setIsDashboardModalOpen(true);
    };

    const handleOpenCreateDashboard = () => {
        setDashboardEditMeta({ mode: "create", initialValue: null });
        setIsDashboardModalOpen(true);
    };



    const handleCloseModal = () => {
        if (isSubmitting) return;
        setIsModalOpen(false);
        setSelectedPlatform(null);
        setFormData({});
        setFormError({});

        // optional: also reset when closing
        setDatasetPlatformState(initialDatasetPlatformState);
    };


    const handleInputChange = (e) => {
        const { name, value } = e.target || {};
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        if (name) {
            setFormError((prev) => {
                if (!prev[name]) return prev;
                const next = { ...prev };
                delete next[name];
                return next;
            });
        }
    };

    const handlePlatformChange = (option) => {
        setSelectedPlatform(option);
        setFormData({});
        setFormError((prev) => {
            const next = { ...prev };
            delete next.platform;
            return next;
        });

        // 🔥 Reset all dataset platform-specific wizards
        // so when you switch platforms, previous selections are cleared.
        // Safe even if current section is "dashboards" – it's just dataset state.
        setDatasetPlatformState(initialDatasetPlatformState);

        // Kick off platform-specific initial fetches
        if (!option) return;

        switch (option.value) {
            case "snowflake":
                fetchSnowflakeAccounts();
                break;
            case "mysql":
                fetchMysqlHosts();
                break;
            case "mssql":
                fetchMssqlServers();
                break;
            case "lakehouse":
                fetchLakehouseConfigs();
                break;
            case "clickhouse":
                fetchClickhouseHosts();
                break;
            // excel: no initial fetch needed
            default:
                break;
        }
    };




    // ── Common handlers for table selection & rename ──

    const handleTableSelectionChange = (platform, selectedNames) => {
        updateDatasetPlatformState(platform, (prev) => {
            const overrides = { ...prev.tableNameOverrides };
            // Add default alias for new tables
            selectedNames.forEach((name) => {
                if (!overrides[name]) overrides[name] = name;
            });
            // Remove aliases for deselected tables
            Object.keys(overrides).forEach((name) => {
                if (!selectedNames.includes(name)) {
                    delete overrides[name];
                }
            });

            return {
                ...prev,
                selectedTables: selectedNames,
                tableNameOverrides: overrides,
            };
        });
    };

    const handleTableAliasChange = (platform, originalName, alias) => {
        updateDatasetPlatformState(platform, (prev) => ({
            ...prev,
            tableNameOverrides: {
                ...prev.tableNameOverrides,
                [originalName]: alias,
            },
        }));
    };

    const handleSelectAllTables = (platform) => {
        updateDatasetPlatformState(platform, (prev) => {
            const allNames = prev.tables.map((t) => t.name);
            const alreadyAll =
                allNames.length > 0 &&
                prev.selectedTables.length === allNames.length;

            if (alreadyAll) {
                return {
                    ...prev,
                    selectedTables: [],
                    tableNameOverrides: {},
                };
            }

            const overrides = {};
            allNames.forEach((name) => {
                overrides[name] = name;
            });

            return {
                ...prev,
                selectedTables: allNames,
                tableNameOverrides: overrides,
            };
        });
    };

    // ─────────────────────────────────────────────────────────────
    // OPEN DELETE (simpler confirm)
    // payload: { section, platform, config }
    // ─────────────────────────────────────────────────────────────

    const handleOpenDeleteModal = useCallback((payload) => {
        if (!payload) return;
        const { section: sec, platform, config } = payload;
        const id = config?.id ?? config?.dashboard_id ?? config?.dashboardId;
        if (!platform || !config || !id) return;

        const name =
            sec === "dashboards"
                ? config.name || config.dashboard_name || ""
                : config.name || config.dataset_name || config.table_name || "";

        const assetType =
            config.asset_type || config.assetType || config.type || null;

        setIsDeleteModalOpen(true);
        setDeleteLoading(false);
        setDeleteMeta({
            section: sec,
            platform,
            id,
            name,
            assetType,
        });

    }, []);



    const handleCloseDeleteModal = () => {
        if (deleteLoading) return;
        setIsDeleteModalOpen(false);
        setDeleteLoading(false);
        setDeleteMeta(null);
    };

    // ─────────────────────────────────────────────────────────────
    // OPEN Share (simpler confirm)
    // payload: { section, platform, config }
    // ─────────────────────────────────────────────────────────────

    const handleOpenShareModal = useCallback((payload) => {
        if (!payload) return;
        const { section: sec, platform, config } = payload;
        if (!platform || !config || !config.id) return;

        const name =
            sec === "dashboards"
                ? config.name || config.dashboard_name || config.title || ""
                : config.name || config.dataset_name || config.table_name || "";

        setShareMeta({
            section: sec,
            platform,
            id: config.id,
            name,
            config,
        });
        setIsShareModalOpen(true);
    }, []);

    const handleCloseShareModal = () => {
        setIsShareModalOpen(false);
        setShareMeta(null);
    };



    // ─────────────────────────────────────────────────────────────
    // Dynamic fields for Add/Edit modal
    // (simple, same shape per section but still platform-aware)
    // ─────────────────────────────────────────────────────────────


    const renderPlatformSpecificFields = () => {
        if (!selectedPlatform) return null;

        if (section === "datasets") {
            return renderDatasetFields();
        }


    };

    const renderSnowflakeConfigFields = () => {
        const sf = datasetPlatformState.snowflake;

        const accountOptions = sf.accounts.map((a) => ({
            value: a.account_id,
            label: `${a.account_id} (${a.username})`,
            raw: a,
        }));

        const selectedAccountOption =
            sf.selectedAccount &&
            accountOptions.find((o) => o.value === sf.selectedAccount.account_id);

        const warehouseOptions = sf.warehouses.map((w) => ({
            value: w,
            label: w,
        }));
        const databaseOptions = sf.databases.map((d) => ({
            value: d,
            label: d,
        }));
        const schemaOptions = sf.schemas.map((s) => ({
            value: s,
            label: s,
        }));

        const tableOptions = sf.tables.map((t) => ({
            value: t.name,
            label: `${t.name} [${t.type === "VIEW" ? "View" : "Table"}]`,
        }));

        const selectedTableOptions = tableOptions.filter((opt) =>
            sf.selectedTables.includes(opt.value)
        );

        const allTableNames = sf.tables.map((t) => t.name);
        const allSelected =
            allTableNames.length > 0 &&
            sf.selectedTables.length === allTableNames.length;

        return (
            <div className="space-y-4 mt-4">
                {/* Account */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Snowflake account
                    </label>
                    <Select
                        options={accountOptions}
                        value={selectedAccountOption || null}
                        onChange={(opt) => {
                            const row = opt?.raw || null;
                            updateDatasetPlatformState("snowflake", (prev) => ({
                                ...prev,
                                selectedAccount: row,
                                warehouses: [],
                                warehousesError: null,
                                selectedWarehouse: null,
                                databases: [],
                                databasesError: null,
                                selectedDatabase: null,
                                schemas: [],
                                schemasError: null,
                                selectedSchema: null,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (row) {
                                fetchSnowflakeWarehouses(row);
                            }
                        }}
                        isLoading={sf.accountsLoading}
                        isClearable
                        placeholder="Select account"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {sf.accountsError && (
                        <p className="mt-1 text-xs text-red-600">{sf.accountsError}</p>
                    )}
                </div>

                {/* Warehouse */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Warehouse
                    </label>
                    <Select
                        options={warehouseOptions}
                        value={
                            sf.selectedWarehouse
                                ? {
                                    value: sf.selectedWarehouse,
                                    label: sf.selectedWarehouse,
                                }
                                : null
                        }
                        onChange={(opt) => {
                            const warehouse = opt?.value || null;
                            updateDatasetPlatformState("snowflake", (prev) => ({
                                ...prev,
                                selectedWarehouse: warehouse,
                                databases: [],
                                databasesError: null,
                                selectedDatabase: null,
                                schemas: [],
                                schemasError: null,
                                selectedSchema: null,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (warehouse && sf.selectedAccount) {
                                fetchSnowflakeDatabases({
                                    warehouse,
                                    account_id: sf.selectedAccount.account_id,
                                    username: sf.selectedAccount.username,
                                });
                            }
                        }}
                        isLoading={sf.warehousesLoading}
                        isDisabled={!sf.selectedAccount}
                        isClearable
                        placeholder="Select warehouse"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {sf.warehousesError && (
                        <p className="mt-1 text-xs text-red-600">{sf.warehousesError}</p>
                    )}
                </div>

                {/* Database */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Database
                    </label>
                    <Select
                        options={databaseOptions}
                        value={
                            sf.selectedDatabase
                                ? {
                                    value: sf.selectedDatabase,
                                    label: sf.selectedDatabase,
                                }
                                : null
                        }
                        onChange={(opt) => {
                            const database = opt?.value || null;
                            updateDatasetPlatformState("snowflake", (prev) => ({
                                ...prev,
                                selectedDatabase: database,
                                schemas: [],
                                schemasError: null,
                                selectedSchema: null,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (database && sf.selectedAccount && sf.selectedWarehouse) {
                                fetchSnowflakeSchemas({
                                    warehouse: sf.selectedWarehouse,
                                    database,
                                    account_id: sf.selectedAccount.account_id,
                                    username: sf.selectedAccount.username,
                                });
                            }
                        }}
                        isLoading={sf.databasesLoading}
                        isDisabled={!sf.selectedWarehouse}
                        isClearable
                        placeholder="Select database"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {sf.databasesError && (
                        <p className="mt-1 text-xs text-red-600">{sf.databasesError}</p>
                    )}
                </div>

                {/* Schema */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Schema
                    </label>
                    <Select
                        options={schemaOptions}
                        value={
                            sf.selectedSchema
                                ? { value: sf.selectedSchema, label: sf.selectedSchema }
                                : null
                        }
                        onChange={(opt) => {
                            const schema = opt?.value || null;
                            updateDatasetPlatformState("snowflake", (prev) => ({
                                ...prev,
                                selectedSchema: schema,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (
                                schema &&
                                sf.selectedAccount &&
                                sf.selectedWarehouse &&
                                sf.selectedDatabase
                            ) {
                                fetchSnowflakeTables({
                                    warehouse: sf.selectedWarehouse,
                                    database: sf.selectedDatabase,
                                    schema,
                                    account_id: sf.selectedAccount.account_id,
                                    username: sf.selectedAccount.username,
                                });
                            }
                        }}
                        isLoading={sf.schemasLoading}
                        isDisabled={!sf.selectedDatabase}
                        isClearable
                        placeholder="Select schema"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {sf.schemasError && (
                        <p className="mt-1 text-xs text-red-600">{sf.schemasError}</p>
                    )}
                </div>

                {/* Tables multi-select + Select All + rename UI */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-gray-700">
                            Table(s)
                        </label>
                        <label className="flex items-center gap-1 text-xs text-gray-600">
                            <input
                                type="checkbox"
                                className="rounded border-gray-300"
                                checked={allSelected}
                                onChange={() => handleSelectAllTables("snowflake")}
                                disabled={sf.tables.length === 0}
                            />
                            Select All
                        </label>
                    </div>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        options={tableOptions}
                        value={selectedTableOptions}
                        isDisabled={sf.tablesLoading || sf.tables.length === 0}
                        isLoading={sf.tablesLoading}
                        onChange={(opts) =>
                            handleTableSelectionChange(
                                "snowflake",
                                (opts || []).map((o) => o.value)
                            )
                        }
                        placeholder={
                            sf.tablesLoading ? "Loading tables..." : "Select table(s)"
                        }
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />

                    {sf.tablesError && (
                        <p className="mt-1 text-xs text-red-600">{sf.tablesError}</p>
                    )}

                    {sf.selectedTables.length > 0 && (
                        <div className="mt-5">
                            <p className="mb-3 text-sm font-medium text-gray-700">
                                Name table(s)
                            </p>

                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Original Table Name
                                            </th>
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Renamed Table Name
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {sf.selectedTables.map((name) => (
                                            <tr
                                                key={name}
                                                className="hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="px-4 py-3">
                                                    <span className="text-xs 2xl:text-[10px] font-medium text-gray-900 truncate block">
                                                        {name}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="text"
                                                        className="w-full px-3 py-1.5 text-xs 2xl:text-[10px] border border-gray-300 rounded outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                                        value={sf.tableNameOverrides[name] ?? name}
                                                        onChange={(e) =>
                                                            handleTableAliasChange(
                                                                "snowflake",
                                                                name,
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {sf.error && (
                    <p className="text-xs text-red-600 mt-1">{sf.error}</p>
                )}
            </div>
        );
    };


    const renderMysqlConfigFields = () => {
        const ms = datasetPlatformState.mysql;

        const hostOptions = ms.hosts.map((h) => ({
            value: h.id,
            label: `${h.host} (${h.username})`,
            raw: h,
        }));

        const selectedHostOption =
            ms.selectedHost && hostOptions.find((o) => o.value === ms.selectedHost.id);

        const dbOptions = ms.databases.map((d) => ({
            value: d,
            label: d,
        }));

        const tableOptions = ms.tables.map((t) => ({
            value: t.name,
            label: `${t.name} [Table]`,
        }));

        const selectedTableOptions = tableOptions.filter((opt) =>
            ms.selectedTables.includes(opt.value)
        );

        const allTableNames = ms.tables.map((t) => t.name);
        const allSelected =
            allTableNames.length > 0 &&
            ms.selectedTables.length === allTableNames.length;

        return (
            <div className="space-y-4 mt-4">
                {/* Host */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        MySQL Host
                    </label>
                    <Select
                        options={hostOptions}
                        value={selectedHostOption || null}
                        onChange={(opt) => {
                            const row = opt?.raw || null;
                            updateDatasetPlatformState("mysql", (prev) => ({
                                ...prev,
                                selectedHost: row,
                                databases: [],
                                databasesError: null,
                                selectedDatabase: null,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (row) {
                                fetchMysqlDatabases({ id: row.id, host: row.host });
                            }
                        }}
                        isLoading={ms.hostsLoading}
                        isClearable
                        placeholder="Select host"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {ms.hostsError && (
                        <p className="mt-1 text-xs text-red-600">{ms.hostsError}</p>
                    )}
                </div>

                {/* Database */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Database
                    </label>
                    <Select
                        options={dbOptions}
                        value={
                            ms.selectedDatabase
                                ? {
                                    value: ms.selectedDatabase,
                                    label: ms.selectedDatabase,
                                }
                                : null
                        }
                        onChange={(opt) => {
                            const database = opt?.value || null;
                            updateDatasetPlatformState("mysql", (prev) => ({
                                ...prev,
                                selectedDatabase: database,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (database && ms.selectedHost) {
                                fetchMysqlTables({
                                    id: ms.selectedHost.id,
                                    host: ms.selectedHost.host,
                                    database,
                                });
                            }
                        }}
                        isDisabled={!ms.selectedHost}
                        isLoading={ms.databasesLoading}
                        isClearable
                        placeholder="Select database"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {ms.databasesError && (
                        <p className="mt-1 text-xs text-red-600">
                            {ms.databasesError}
                        </p>
                    )}
                </div>

                {/* Tables multi-select + Select All + rename UI */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-gray-700">
                            Table(s)
                        </label>
                        <label className="flex items-center gap-1 text-xs text-gray-600">
                            <input
                                type="checkbox"
                                className="rounded border-gray-300"
                                checked={allSelected}
                                onChange={() => handleSelectAllTables("mysql")}
                                disabled={ms.tables.length === 0}
                            />
                            Select All
                        </label>
                    </div>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        options={tableOptions}
                        value={selectedTableOptions}
                        isDisabled={ms.tablesLoading || ms.tables.length === 0}
                        isLoading={ms.tablesLoading}
                        onChange={(opts) =>
                            handleTableSelectionChange(
                                "mysql",
                                (opts || []).map((o) => o.value)
                            )
                        }
                        placeholder={
                            ms.tablesLoading ? "Loading tables..." : "Select table(s)"
                        }
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />

                    {ms.tablesError && (
                        <p className="mt-1 text-xs text-red-600">{ms.tablesError}</p>
                    )}

                    {ms.selectedTables.length > 0 && (
                        <div className="mt-5">
                            <p className="mb-3 text-sm font-medium text-gray-700">
                                Name table(s)
                            </p>

                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Original Table Name
                                            </th>
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Renamed Table Name
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {ms.selectedTables.map((name) => (
                                            <tr
                                                key={name}
                                                className="hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="px-4 py-3">
                                                    <span className="text-xs 2xl:text-[10px] font-medium text-gray-900 truncate block">
                                                        {name}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="text"
                                                        className="w-full px-3 py-1.5 text-xs 2xl:text-[10px] border border-gray-300 rounded outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                                        value={ms.tableNameOverrides[name] ?? name}
                                                        onChange={(e) =>
                                                            handleTableAliasChange(
                                                                "mysql",
                                                                name,
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {ms.error && (
                    <p className="text-xs text-red-600 mt-1">{ms.error}</p>
                )}
            </div>
        );
    };


    const renderMssqlConfigFields = () => {
        const ms = datasetPlatformState.mssql;

        const serverOptions = ms.servers.map((s) => ({
            value: s.id,
            label: `${s.server_name} (${s.username})`,
            raw: s,
        }));

        const selectedServerOption =
            ms.selectedServer && serverOptions.find((o) => o.value === ms.selectedServer.id);

        const dbOptions = ms.databases.map((d) => ({
            value: d,
            label: d,
        }));

        const schemaOptions = ms.schemas.map((s) => ({
            value: s,
            label: s,
        }));

        const tableOptions = ms.tables.map((t) => ({
            value: t.name,
            label: `${t.name} [Table]`,
        }));

        const selectedTableOptions = tableOptions.filter((opt) =>
            ms.selectedTables.includes(opt.value)
        );

        const allTableNames = ms.tables.map((t) => t.name);
        const allSelected =
            allTableNames.length > 0 &&
            ms.selectedTables.length === allTableNames.length;

        return (
            <div className="space-y-4 mt-4">
                {/* Server */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        MSSQL Server
                    </label>
                    <Select
                        options={serverOptions}
                        value={selectedServerOption || null}
                        onChange={(opt) => {
                            const row = opt?.raw || null;
                            updateDatasetPlatformState("mssql", (prev) => ({
                                ...prev,
                                selectedServer: row,
                                databases: [],
                                databasesError: null,
                                selectedDatabase: null,
                                schemas: [],
                                schemasError: null,
                                selectedSchema: null,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (row) {
                                fetchMssqlDatabases({
                                    server_name: row.server_name,
                                    username: row.username,
                                });
                            }
                        }}
                        isLoading={ms.serversLoading}
                        isClearable
                        placeholder="Select server"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {ms.serversError && (
                        <p className="mt-1 text-xs text-red-600">
                            {ms.serversError}
                        </p>
                    )}
                </div>

                {/* Database */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Database
                    </label>
                    <Select
                        options={dbOptions}
                        value={
                            ms.selectedDatabase
                                ? {
                                    value: ms.selectedDatabase,
                                    label: ms.selectedDatabase,
                                }
                                : null
                        }
                        onChange={(opt) => {
                            const database = opt?.value || null;
                            updateDatasetPlatformState("mssql", (prev) => ({
                                ...prev,
                                selectedDatabase: database,
                                schemas: [],
                                schemasError: null,
                                selectedSchema: null,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (database && ms.selectedServer) {
                                fetchMssqlSchemas({
                                    server_name: ms.selectedServer.server_name,
                                    username: ms.selectedServer.username,
                                    database,
                                });
                            }
                        }}
                        isDisabled={!ms.selectedServer}
                        isLoading={ms.databasesLoading}
                        isClearable
                        placeholder="Select database"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {ms.databasesError && (
                        <p className="mt-1 text-xs text-red-600">
                            {ms.databasesError}
                        </p>
                    )}
                </div>

                {/* Schema */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Schema
                    </label>
                    <Select
                        options={schemaOptions}
                        value={
                            ms.selectedSchema
                                ? { value: ms.selectedSchema, label: ms.selectedSchema }
                                : null
                        }
                        onChange={(opt) => {
                            const schema = opt?.value || null;
                            updateDatasetPlatformState("mssql", (prev) => ({
                                ...prev,
                                selectedSchema: schema,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (schema && ms.selectedServer && ms.selectedDatabase) {
                                fetchMssqlTables({
                                    server_name: ms.selectedServer.server_name,
                                    username: ms.selectedServer.username,
                                    database: ms.selectedDatabase,
                                    schema,
                                });
                            }
                        }}
                        isDisabled={!ms.selectedDatabase}
                        isLoading={ms.schemasLoading}
                        isClearable
                        placeholder="Select schema"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {ms.schemasError && (
                        <p className="mt-1 text-xs text-red-600">{ms.schemasError}</p>
                    )}
                </div>

                {/* Tables multi-select + Select All + rename UI */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-gray-700">
                            Table(s)
                        </label>
                        <label className="flex items-center gap-1 text-xs text-gray-600">
                            <input
                                type="checkbox"
                                className="rounded border-gray-300"
                                checked={allSelected}
                                onChange={() => handleSelectAllTables("mssql")}
                                disabled={ms.tables.length === 0}
                            />
                            Select All
                        </label>
                    </div>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        options={tableOptions}
                        value={selectedTableOptions}
                        isDisabled={ms.tablesLoading || ms.tables.length === 0}
                        isLoading={ms.tablesLoading}
                        onChange={(opts) =>
                            handleTableSelectionChange(
                                "mssql",
                                (opts || []).map((o) => o.value)
                            )
                        }
                        placeholder={
                            ms.tablesLoading ? "Loading tables..." : "Select table(s)"
                        }
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />

                    {ms.tablesError && (
                        <p className="mt-1 text-xs text-red-600">{ms.tablesError}</p>
                    )}

                    {ms.selectedTables.length > 0 && (
                        <div className="mt-5">
                            <p className="mb-3 text-sm font-medium text-gray-700">
                                Name table(s)
                            </p>

                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Original Table Name
                                            </th>
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Renamed Table Name
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {ms.selectedTables.map((name) => (
                                            <tr
                                                key={name}
                                                className="hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="px-4 py-3">
                                                    <span className="text-xs 2xl:text-[10px] font-medium text-gray-900 truncate block">
                                                        {name}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="text"
                                                        className="w-full px-3 py-1.5 text-xs 2xl:text-[10px] border border-gray-300 rounded outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                                        value={ms.tableNameOverrides[name] ?? name}
                                                        onChange={(e) =>
                                                            handleTableAliasChange(
                                                                "mssql",
                                                                name,
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {ms.error && (
                    <p className="text-xs text-red-600 mt-1">{ms.error}</p>
                )}
            </div>
        );
    };



    const renderLakehouseConfigFields = () => {
        const lh = datasetPlatformState.lakehouse;

        const configOptions = lh.configs.map((c) => ({
            value: c.id,
            label: `${c.sql_server} (${c.sql_database})`,
            raw: c,
        }));

        const selectedConfigOption =
            lh.selectedConfig &&
            configOptions.find((o) => o.value === lh.selectedConfig.id);

        const schemaOptions = lh.schemas.map((s) => ({
            value: s,
            label: s,
        }));

        const tableOptions = lh.tables.map((t) => ({
            value: t.name,
            label: `${t.name} [${t.type === "VIEW" ? "View" : "Table"}]`,
        }));

        const selectedTableOptions = tableOptions.filter((opt) =>
            lh.selectedTables.includes(opt.value)
        );

        const allTableNames = lh.tables.map((t) => t.name);
        const allSelected =
            allTableNames.length > 0 &&
            lh.selectedTables.length === allTableNames.length;

        return (
            <div className="space-y-4 mt-4">
                {/* Config (org) */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Lakehouse connection
                    </label>
                    <Select
                        options={configOptions}
                        value={selectedConfigOption || null}
                        onChange={(opt) => {
                            const row = opt?.raw || null;
                            updateDatasetPlatformState("lakehouse", (prev) => ({
                                ...prev,
                                selectedConfig: row,
                                schemas: [],
                                schemasError: null,
                                selectedSchema: null,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (row) {
                                fetchLakehouseSchemas({ org_id: row.org_id });
                            }
                        }}
                        isLoading={lh.configsLoading}
                        isClearable
                        placeholder="Select connection"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {lh.configsError && (
                        <p className="mt-1 text-xs text-red-600">
                            {lh.configsError}
                        </p>
                    )}
                </div>

                {/* Schema */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Schema
                    </label>
                    <Select
                        options={schemaOptions}
                        value={
                            lh.selectedSchema
                                ? { value: lh.selectedSchema, label: lh.selectedSchema }
                                : null
                        }
                        onChange={(opt) => {
                            const schema = opt?.value || null;
                            updateDatasetPlatformState("lakehouse", (prev) => ({
                                ...prev,
                                selectedSchema: schema,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (schema && lh.selectedConfig) {
                                fetchLakehouseTables({
                                    org_id: lh.selectedConfig.org_id,
                                    schema,
                                });
                            }
                        }}
                        isDisabled={!lh.selectedConfig}
                        isLoading={lh.schemasLoading}
                        isClearable
                        placeholder="Select schema"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {lh.schemasError && (
                        <p className="mt-1 text-xs text-red-600">
                            {lh.schemasError}
                        </p>
                    )}
                </div>

                {/* Tables multi-select + Select All + rename UI */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-gray-700">
                            Table(s)
                        </label>
                        <label className="flex items-center gap-1 text-xs text-gray-600">
                            <input
                                type="checkbox"
                                className="rounded border-gray-300"
                                checked={allSelected}
                                onChange={() => handleSelectAllTables("lakehouse")}
                                disabled={lh.tables.length === 0}
                            />
                            Select All
                        </label>
                    </div>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        options={tableOptions}
                        value={selectedTableOptions}
                        isDisabled={lh.tablesLoading || lh.tables.length === 0}
                        isLoading={lh.tablesLoading}
                        onChange={(opts) =>
                            handleTableSelectionChange(
                                "lakehouse",
                                (opts || []).map((o) => o.value)
                            )
                        }
                        placeholder={
                            lh.tablesLoading ? "Loading tables..." : "Select table(s)"
                        }
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />

                    {lh.tablesError && (
                        <p className="mt-1 text-xs text-red-600">
                            {lh.tablesError}
                        </p>
                    )}

                    {lh.selectedTables.length > 0 && (
                        <div className="mt-5">
                            <p className="mb-3 text-sm font-medium text-gray-700">
                                Name table(s)
                            </p>

                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Original Table Name
                                            </th>
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Renamed Table Name
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {lh.selectedTables.map((name) => (
                                            <tr
                                                key={name}
                                                className="hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="px-4 py-3">
                                                    <span className="text-xs 2xl:text-[10px] font-medium text-gray-900 truncate block">
                                                        {name}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="text"
                                                        className="w-full px-3 py-1.5 text-xs 2xl:text-[10px] border border-gray-300 rounded outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                                        value={lh.tableNameOverrides[name] ?? name}
                                                        onChange={(e) =>
                                                            handleTableAliasChange(
                                                                "lakehouse",
                                                                name,
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {lh.error && (
                    <p className="text-xs text-red-600 mt-1">{lh.error}</p>
                )}
            </div>
        );
    };



    const renderClickhouseConfigFields = () => {
        const ch = datasetPlatformState.clickhouse;

        const hostOptions = ch.hosts.map((h) => ({
            value: h.id,
            label: `${h.host} (${h.username})`,
            raw: h,
        }));

        const selectedHostOption =
            ch.selectedHost && hostOptions.find((o) => o.value === ch.selectedHost.id);

        const schemaOptions = ch.schemas.map((s) => ({
            value: s,
            label: s,
        }));

        const tableOptions = ch.tables.map((t) => ({
            value: t.name,
            label: `${t.name} [Table]`,
        }));

        const selectedTableOptions = tableOptions.filter((opt) =>
            ch.selectedTables.includes(opt.value)
        );

        const allTableNames = ch.tables.map((t) => t.name);
        const allSelected =
            allTableNames.length > 0 &&
            ch.selectedTables.length === allTableNames.length;

        return (
            <div className="space-y-4 mt-4">
                {/* Host */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        ClickHouse Host
                    </label>
                    <Select
                        options={hostOptions}
                        value={selectedHostOption || null}
                        onChange={(opt) => {
                            const row = opt?.raw || null;
                            updateDatasetPlatformState("clickhouse", (prev) => ({
                                ...prev,
                                selectedHost: row,
                                schemas: [],
                                schemasError: null,
                                selectedSchema: null,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (row) {
                                fetchClickhouseSchemas({
                                    host: row.host,
                                    username: row.username,
                                });
                            }
                        }}
                        isLoading={ch.hostsLoading}
                        isClearable
                        placeholder="Select host"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {ch.hostsError && (
                        <p className="mt-1 text-xs text-red-600">{ch.hostsError}</p>
                    )}
                </div>

                {/* Schema */}
                <div>
                    <label className="block mb-1 text-sm font-medium text-gray-700">
                        Schema / Database
                    </label>
                    <Select
                        options={schemaOptions}
                        value={
                            ch.selectedSchema
                                ? { value: ch.selectedSchema, label: ch.selectedSchema }
                                : null
                        }
                        onChange={(opt) => {
                            const schema = opt?.value || null;
                            updateDatasetPlatformState("clickhouse", (prev) => ({
                                ...prev,
                                selectedSchema: schema,
                                tables: [],
                                tablesError: null,
                                selectedTables: [],
                                tableNameOverrides: {},
                            }));
                            if (schema && ch.selectedHost) {
                                fetchClickhouseTables({
                                    host: ch.selectedHost.host,
                                    username: ch.selectedHost.username,
                                    schema,
                                });
                            }
                        }}
                        isDisabled={!ch.selectedHost}
                        isLoading={ch.schemasLoading}
                        isClearable
                        placeholder="Select schema"
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {ch.schemasError && (
                        <p className="mt-1 text-xs text-red-600">
                            {ch.schemasError}
                        </p>
                    )}
                </div>

                {/* Tables multi-select + Select All + rename UI */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-gray-700">
                            Table(s)
                        </label>
                        <label className="flex items-center gap-1 text-xs text-gray-600">
                            <input
                                type="checkbox"
                                className="rounded border-gray-300"
                                checked={allSelected}
                                onChange={() => handleSelectAllTables("clickhouse")}
                                disabled={ch.tables.length === 0}
                            />
                            Select All
                        </label>
                    </div>
                    <Select
                        isMulti
                        closeMenuOnSelect={false}
                        options={tableOptions}
                        value={selectedTableOptions}
                        isDisabled={ch.tablesLoading || ch.tables.length === 0}
                        isLoading={ch.tablesLoading}
                        onChange={(opts) =>
                            handleTableSelectionChange(
                                "clickhouse",
                                (opts || []).map((o) => o.value)
                            )
                        }
                        placeholder={
                            ch.tablesLoading ? "Loading tables..." : "Select table(s)"
                        }
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                    {ch.tablesError && (
                        <p className="mt-1 text-xs text-red-600">{ch.tablesError}</p>
                    )}

                    {ch.selectedTables.length > 0 && (
                        <div className="mt-5">
                            <p className="mb-3 text-sm font-medium text-gray-700">
                                Name table(s)
                            </p>

                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200">
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Original Table Name
                                            </th>
                                            <th className="px-4 py-2.5 text-left text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                                                Renamed Table Name
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {ch.selectedTables.map((name) => (
                                            <tr
                                                key={name}
                                                className="hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="px-4 py-3">
                                                    <span className="text-xs 2xl:text-[10px] font-medium text-gray-900 truncate block">
                                                        {name}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="text"
                                                        className="w-full px-3 py-1.5 text-xs 2xl:text-[10px] border border-gray-300 rounded outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                                        value={ch.tableNameOverrides[name] ?? name}
                                                        onChange={(e) =>
                                                            handleTableAliasChange(
                                                                "clickhouse",
                                                                name,
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {ch.error && (
                    <p className="text-xs text-red-600 mt-1">{ch.error}</p>
                )}
            </div>
        );
    };



    const renderExcelConfigFields = () => {
        const ex = datasetPlatformState.excel;

        const handleFilesAdded = (fileList) => {
            const incoming = Array.from(fileList || []);
            if (!incoming.length) return;

            updateDatasetPlatformState("excel", (prev) => {
                const existingNames = new Set(prev.files.map((f) => f.name));
                const merged = [
                    ...prev.files,
                    ...incoming.filter((f) => !existingNames.has(f.name)),
                ];
                return {
                    ...prev,
                    files: merged,
                    error: null,
                };
            });
        };

        const handleRemoveFile = (name) => {
            updateDatasetPlatformState("excel", (prev) => ({
                ...prev,
                files: prev.files.filter((f) => f.name !== name),
            }));
        };

        const handleDrop = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.dataTransfer?.files?.length) {
                handleFilesAdded(e.dataTransfer.files);
            }
        };

        const handleDragOver = (e) => {
            e.preventDefault();
            e.stopPropagation();
        };

        const handleBrowseClick = () => {
            if (excelFileInputRef.current) {
                excelFileInputRef.current.value = null;
                excelFileInputRef.current.click();
            }
        };

        return (
            <div className="space-y-4 mt-4">
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    className="
          border-2 border-dashed border-gray-300 rounded-lg
          px-4 py-6
          bg-gray-50
          hover:border-blue-400 hover:bg-blue-50/40
          transition-colors
          flex flex-col items-center justify-center text-center
        "
                >
                    <p className="text-sm font-medium text-gray-800 mb-1">
                        Drag and drop Excel file(s) here
                    </p>
                    <p className="text-xs text-gray-500 mb-3">
                        or click below to browse from your device
                    </p>
                    <button
                        type="button"
                        onClick={handleBrowseClick}
                        className="
            inline-flex items-center px-3 py-1.5 text-xs 2xl:text-sm
            rounded-md border border-gray-300 bg-white
            hover:bg-gray-100
            transition-colors
          "
                    >
                        Choose files
                    </button>
                    <input
                        ref={excelFileInputRef}
                        type="file"
                        multiple
                        accept=".xls,.xlsx,.csv"
                        className="hidden"
                        onChange={(e) => {
                            if (e.target.files?.length) {
                                handleFilesAdded(e.target.files);
                            }
                        }}
                    />
                </div>

                {/* Selected files list */}
                {ex.files.length > 0 && (
                    <div>
                        <p className="text-xs font-medium text-gray-700 mb-2">
                            Files to upload ({ex.files.length})
                        </p>
                        <div className="max-h-40 overflow-y-auto space-y-1">
                            {ex.files.map((file) => (
                                <div
                                    key={file.name}
                                    className="flex items-center justify-between px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs 2xl:text-sm"
                                >
                                    <span className="truncate mr-2 text-gray-800">
                                        {file.name}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveFile(file.name)}
                                        className="ml-2 text-gray-400 hover:text-red-500"
                                    >
                                        <RxCross2 className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Errors / status */}
                {formError.excelFiles && (
                    <p className="text-xs text-red-600">{formError.excelFiles}</p>
                )}
                {ex.error && (
                    <p className="text-xs text-red-600">{ex.error}</p>
                )}
            </div>
        );
    };



    const renderDatasetFields = () => {
        if (!selectedPlatform) return null;

        const platform = selectedPlatform.value;

        return (
            <>
                {platform === "snowflake" && renderSnowflakeConfigFields()}
                {platform === "mysql" && renderMysqlConfigFields()}
                {platform === "mssql" && renderMssqlConfigFields()}
                {platform === "lakehouse" && renderLakehouseConfigFields()}
                {platform === "clickhouse" && renderClickhouseConfigFields()}
                {platform === "excel" && renderExcelConfigFields()}
            </>
        );
    };



    const isExcelPlatform = selectedPlatform?.value === "excel";


    // ─────────────────────────────────────────────────────────────
    // Submit (create / update)
    // ─────────────────────────────────────────────────────────────

    // Nicely worded message when some tables are skipped as duplicates
    const buildAssetsToastMessage = (addedCount, skippedCount) => {
        const addedLabel = `${addedCount} asset${addedCount === 1 ? "" : "s"} added`;

        if (skippedCount > 0) {
            return `${addedLabel}, ${skippedCount} already exist`;
        }

        return addedLabel;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const err = {};
        const effectiveSection = section;

        if (!selectedPlatform) {
            err.platform = "Platform is mandatory";
        }

        if (Object.keys(err).length > 0) {
            setFormError(err);
            return;
        }

        setFormError({});
        const platformValue = selectedPlatform?.value;

        // ─────────────────────────────────────────────
        // DATASET WIZARD VALIDATION
        // ─────────────────────────────────────────────

        if (
            effectiveSection === "datasets" &&
            platformValue === "snowflake"
        ) {
            const sf = datasetPlatformState.snowflake;
            if (
                !sf.selectedAccount ||
                !sf.selectedWarehouse ||
                !sf.selectedDatabase ||
                !sf.selectedSchema ||
                !sf.selectedTables.length
            ) {
                updateDatasetPlatformState("snowflake", (prev) => ({
                    ...prev,
                    error:
                        "Please select an account, warehouse, database, schema, and at least one table.",
                }));
                return;
            }
        }

        if (
            effectiveSection === "datasets" &&
            platformValue === "mysql"
        ) {
            const ms = datasetPlatformState.mysql;
            if (
                !ms.selectedHost ||
                !ms.selectedDatabase ||
                !ms.selectedTables.length
            ) {
                updateDatasetPlatformState("mysql", (prev) => ({
                    ...prev,
                    error:
                        "Please select a host, database, and at least one table.",
                }));
                return;
            }
        }

        if (
            effectiveSection === "datasets" &&
            platformValue === "mssql"
        ) {
            const ms = datasetPlatformState.mssql;
            if (
                !ms.selectedServer ||
                !ms.selectedDatabase ||
                !ms.selectedSchema ||
                !ms.selectedTables.length
            ) {
                updateDatasetPlatformState("mssql", (prev) => ({
                    ...prev,
                    error:
                        "Please select a server, database, schema, and at least one table.",
                }));
                return;
            }
        }

        if (
            effectiveSection === "datasets" &&
            platformValue === "lakehouse"
        ) {
            const lh = datasetPlatformState.lakehouse;
            if (
                !lh.selectedConfig ||
                !lh.selectedSchema ||
                !lh.selectedTables.length
            ) {
                updateDatasetPlatformState("lakehouse", (prev) => ({
                    ...prev,
                    error:
                        "Please select a Lakehouse connection, schema, and at least one table.",
                }));
                return;
            }
        }

        if (
            effectiveSection === "datasets" &&
            platformValue === "clickhouse"
        ) {
            const ch = datasetPlatformState.clickhouse;
            if (
                !ch.selectedHost ||
                !ch.selectedSchema ||
                !ch.selectedTables.length
            ) {
                updateDatasetPlatformState("clickhouse", (prev) => ({
                    ...prev,
                    error:
                        "Please select a ClickHouse host, schema, and at least one table.",
                }));
                return;
            }
        }

        // ─────────────────────────────────────────────
        // Excel – special case (file upload)
        // ─────────────────────────────────────────────

        if (effectiveSection === "datasets" && platformValue === "excel") {
            try {
                const files = datasetPlatformState.excel.files || [];
                if (!files.length) {
                    updateDatasetPlatformState("excel", (prev) => ({
                        ...prev,
                        error: "Please add at least one Excel file.",
                    }));
                    return;
                }

                const formDataUpload = new FormData();
                files.forEach((file) => {
                    formDataUpload.append("excelFiles", file);
                });
                formDataUpload.append("platform", "Excel");

                setIsSubmitting(true);
                updateDatasetPlatformState("excel", (prev) => ({
                    ...prev,
                    uploading: true,
                    error: null,
                }));

                const res = await axios.post(
                    `${baseURL}/uploadExcelFile`,
                    formDataUpload,
                    {
                        headers: { "Content-Type": "multipart/form-data" },
                    }
                );

                updateDatasetPlatformState("excel", (prev) => ({
                    ...prev,
                    uploading: false,
                    uploadResult: res.data,
                    files: [],
                }));

                enqueueSnackbar(
                    res.data?.message || "Excel file(s) uploaded successfully",
                    {
                        variant: "success",
                    }
                );

                handleCloseModal();
                triggerRefresh();
            } catch (error) {
                console.error("[Assets] Excel upload error:", error);
                updateDatasetPlatformState("excel", (prev) => ({
                    ...prev,
                    uploading: false,
                    error:
                        error?.response?.data?.error ||
                        error?.response?.data?.message ||
                        error.message ||
                        "Failed to upload Excel file(s)",
                }));
                enqueueSnackbar(
                    error?.response?.data?.error ||
                    error?.response?.data?.message ||
                    "Failed to upload Excel file(s)",
                    { variant: "error" }
                );
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        // ─────────────────────────────────────────────
        // Snowflake (create only)
        // ─────────────────────────────────────────────
        if (effectiveSection === "datasets" && platformValue === "snowflake") {
            const sf = datasetPlatformState.snowflake;

            let tableNames = sf.selectedTables || [];

            const currentAccountId = sf.selectedAccount?.account_id;
            const currentWarehouse = sf.selectedWarehouse;
            const currentDatabase = sf.selectedDatabase;
            const currentSchema = sf.selectedSchema;

            let duplicateTables = [];

            // Duplicate check
            try {
                const resAssets = await axios.get(`${baseURL}/getUserAssets`);
                const snowflakeAssets = resAssets.data?.snowflakeAssets || [];

                const makeKey = (accountId, warehouse, db, schema, table) =>
                    [
                        accountId || "",
                        warehouse || "",
                        db || "",
                        schema || "",
                        (table || "").toLowerCase(),
                    ].join("|");

                const existingKeys = new Set();

                snowflakeAssets.forEach((a) => {
                    const accId = a.account_id || a.accountId;
                    const wh = a.warehouse_name || a.warehouseName;
                    const db = a.database_name || a.databaseName;
                    const sch = a.schema_name || a.schemaName;

                    if (a.table_name) {
                        existingKeys.add(
                            makeKey(accId, wh, db, sch, a.table_name)
                        );
                    }
                    if (Array.isArray(a.tableNames)) {
                        a.tableNames.forEach((t) =>
                            existingKeys.add(makeKey(accId, wh, db, sch, t))
                        );
                    }
                });

                const newTableNames = [];
                duplicateTables = [];

                (tableNames || []).forEach((name) => {
                    const k = makeKey(
                        currentAccountId,
                        currentWarehouse,
                        currentDatabase,
                        currentSchema,
                        name
                    );
                    if (existingKeys.has(k)) {
                        duplicateTables.push(name);
                    } else {
                        newTableNames.push(name);
                    }
                });

                if (newTableNames.length === 0) {
                    enqueueSnackbar(
                        buildAssetsToastMessage(0, duplicateTables.length),
                        { variant: "info" }
                    );
                    return;
                }

                tableNames = newTableNames; // only send new ones
            } catch (err) {
                console.error("[Assets] Snowflake duplicate-check error:", err);
                // If duplicate check fails, we still proceed with original tableNames
            }

            const assetNames = tableNames.map(
                (name) => sf.tableNameOverrides[name]?.trim() || name
            );

            const basePayload = {
                accountId: currentAccountId,
                warehouseName: currentWarehouse,
                databaseName: currentDatabase,
                schemaName: currentSchema,
                tableNames,
                assetNames,
                platform: "Snowflake",
            };

            try {
                setIsSubmitting(true);

                const res = await axios.post(
                    `${baseURL}/saveSnowflakeTableAssetCredentials`,
                    basePayload
                );

                const addedCount = tableNames.length;
                const skippedCount = duplicateTables.length;
                const msg = buildAssetsToastMessage(addedCount, skippedCount);

                enqueueSnackbar(
                    skippedCount ? msg : (res.data?.message || msg),
                    {
                        variant: skippedCount ? "info" : "success",
                    }
                );

                handleCloseModal();
                triggerRefresh();
            } catch (error) {
                console.error("[Assets] Snowflake save error:", error);
                enqueueSnackbar(
                    error?.response?.data?.error ||
                    error?.response?.data?.message ||
                    "Failed to save Snowflake asset(s)",
                    { variant: "error" }
                );
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        // ─────────────────────────────────────────────
        // MySQL (create only)
        // ─────────────────────────────────────────────
        if (effectiveSection === "datasets" && platformValue === "mysql") {
            const ms = datasetPlatformState.mysql;

            let tableNames = ms.selectedTables || [];

            const currentHost = ms.selectedHost?.host;
            const currentDatabase = ms.selectedDatabase;

            let duplicateTables = [];

            // Duplicate check
            try {
                const resAssets = await axios.get(`${baseURL}/getUserAssets`);
                const mysqlAssets = resAssets.data?.mysqlAssets || [];

                const makeKey = (host, db, table) =>
                    [
                        host || "",
                        db || "",
                        (table || "").toLowerCase(),
                    ].join("|");

                const existingKeys = new Set();

                mysqlAssets.forEach((a) => {
                    const host = a.host;
                    const db = a.database_name || a.mysqlDatabaseName;

                    if (a.table_name) {
                        existingKeys.add(makeKey(host, db, a.table_name));
                    }
                    if (Array.isArray(a.tableNames)) {
                        a.tableNames.forEach((t) =>
                            existingKeys.add(makeKey(host, db, t))
                        );
                    }
                });

                const newTableNames = [];
                duplicateTables = [];

                (tableNames || []).forEach((name) => {
                    const k = makeKey(currentHost, currentDatabase, name);
                    if (existingKeys.has(k)) {
                        duplicateTables.push(name);
                    } else {
                        newTableNames.push(name);
                    }
                });

                if (newTableNames.length === 0) {
                    enqueueSnackbar(
                        buildAssetsToastMessage(0, duplicateTables.length),
                        { variant: "info" }
                    );
                    return;
                }

                tableNames = newTableNames;
            } catch (err) {
                console.error("[Assets] MySQL duplicate-check error:", err);
            }

            const assetNames = tableNames.map(
                (name) => ms.tableNameOverrides[name]?.trim() || name
            );

            const basePayload = {
                platform: "MySQL",
                host: currentHost,
                mysqlDatabaseName: currentDatabase,
                tableNames,
                assetNames,
            };

            try {
                setIsSubmitting(true);

                const res = await axios.post(
                    `${baseURL}/saveMysqlTableAsset`,
                    basePayload
                );

                const addedCount = tableNames.length;
                const skippedCount = duplicateTables.length;
                const msg = buildAssetsToastMessage(addedCount, skippedCount);

                enqueueSnackbar(
                    skippedCount ? msg : (res.data?.message || msg),
                    {
                        variant: skippedCount ? "info" : "success",
                    }
                );

                handleCloseModal();
                triggerRefresh();
            } catch (error) {
                console.error("[Assets] MySQL save error:", error);
                enqueueSnackbar(
                    error?.response?.data?.error ||
                    error?.response?.data?.message ||
                    "Failed to save MySQL asset(s)",
                    { variant: "error" }
                );
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        // ─────────────────────────────────────────────
        // MSSQL (create only)
        // ─────────────────────────────────────────────
        if (effectiveSection === "datasets" && platformValue === "mssql") {
            const ms = datasetPlatformState.mssql;

            let tableNames = ms.selectedTables || [];

            const currentServer = ms.selectedServer?.server_name;
            const currentDatabase = ms.selectedDatabase;
            const currentSchema = ms.selectedSchema;

            let duplicateTables = [];

            // Duplicate check
            try {
                const resAssets = await axios.get(`${baseURL}/getUserAssets`);
                const mssqlAssets = resAssets.data?.mssqlAssets || [];

                const makeKey = (server, db, schema, table) =>
                    [
                        server || "",
                        db || "",
                        schema || "",
                        (table || "").toLowerCase(),
                    ].join("|");

                const existingKeys = new Set();

                mssqlAssets.forEach((a) => {
                    const server = a.server_name || a.serverName;
                    const db = a.database_name || a.databaseName;
                    const schema = a.schema_name || a.schemaName;

                    if (a.table_name) {
                        existingKeys.add(
                            makeKey(server, db, schema, a.table_name)
                        );
                    }
                    if (Array.isArray(a.tableNames)) {
                        a.tableNames.forEach((t) =>
                            existingKeys.add(makeKey(server, db, schema, t))
                        );
                    }
                });

                const newTableNames = [];
                duplicateTables = [];

                (tableNames || []).forEach((name) => {
                    const k = makeKey(
                        currentServer,
                        currentDatabase,
                        currentSchema,
                        name
                    );
                    if (existingKeys.has(k)) {
                        duplicateTables.push(name);
                    } else {
                        newTableNames.push(name);
                    }
                });

                if (newTableNames.length === 0) {
                    enqueueSnackbar(
                        buildAssetsToastMessage(0, duplicateTables.length),
                        { variant: "info" }
                    );
                    return;
                }

                tableNames = newTableNames;
            } catch (err) {
                console.error("[Assets] MSSQL duplicate-check error:", err);
            }

            const assetNames = tableNames.map(
                (name) => ms.tableNameOverrides[name]?.trim() || name
            );

            const basePayload = {
                platform: "MSSQL",
                serverName: currentServer,
                databaseName: currentDatabase,
                schemaName: currentSchema,
                tableNames,
                assetNames,
            };

            try {
                setIsSubmitting(true);

                const res = await axios.post(
                    `${baseURL}/saveMssqlTableAssetCredentials`,
                    basePayload
                );

                const addedCount = tableNames.length;
                const skippedCount = duplicateTables.length;
                const msg = buildAssetsToastMessage(addedCount, skippedCount);

                enqueueSnackbar(
                    skippedCount ? msg : (res.data?.message || msg),
                    {
                        variant: skippedCount ? "info" : "success",
                    }
                );

                handleCloseModal();
                triggerRefresh();
            } catch (error) {
                console.error("[Assets] MSSQL save error:", error);
                enqueueSnackbar(
                    error?.response?.data?.error ||
                    error?.response?.data?.message ||
                    "Failed to save MSSQL asset(s)",
                    { variant: "error" }
                );
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        // ─────────────────────────────────────────────
        // Lakehouse (create only)
        // ─────────────────────────────────────────────
        if (effectiveSection === "datasets" && platformValue === "lakehouse") {
            const lh = datasetPlatformState.lakehouse;

            let tableNames = lh.selectedTables || [];

            const currentConfigId = lh.selectedConfig?.id;
            const currentSchema = lh.selectedSchema;

            let duplicateTables = [];

            // Duplicate check
            try {
                const resAssets = await axios.get(`${baseURL}/getUserAssets`);
                const lakehouseAssets = resAssets.data?.lakehouseAssets || [];

                const makeKey = (configId, schema, table) =>
                    [
                        String(configId || ""),
                        schema || "",
                        (table || "").toLowerCase(),
                    ].join("|");

                const existingKeys = new Set();

                lakehouseAssets.forEach((a) => {
                    const cfgId = a.lakehouse_config_id;
                    const schema = a.schema_name || a.schemaName;

                    if (a.table_name) {
                        existingKeys.add(makeKey(cfgId, schema, a.table_name));
                    }
                    if (Array.isArray(a.tableNames)) {
                        a.tableNames.forEach((t) =>
                            existingKeys.add(makeKey(cfgId, schema, t))
                        );
                    }
                });

                const newTableNames = [];
                duplicateTables = [];

                (tableNames || []).forEach((name) => {
                    const k = makeKey(currentConfigId, currentSchema, name);
                    if (existingKeys.has(k)) {
                        duplicateTables.push(name);
                    } else {
                        newTableNames.push(name);
                    }
                });

                if (newTableNames.length === 0) {
                    enqueueSnackbar(
                        buildAssetsToastMessage(0, duplicateTables.length),
                        { variant: "info" }
                    );
                    return;
                }

                tableNames = newTableNames;
            } catch (err) {
                console.error("[Assets] Lakehouse duplicate-check error:", err);
            }

            const assetNames = tableNames.map(
                (name) => lh.tableNameOverrides[name]?.trim() || name
            );

            const basePayload = {
                platform: "Lakehouse",
                lakehouseConfigId: currentConfigId,
                schemaName: currentSchema,
                tableNames,
                assetNames,
            };

            try {
                setIsSubmitting(true);

                const res = await axios.post(
                    `${baseURL}/saveLakehouseTableAssetCredentials`,
                    basePayload
                );

                const addedCount = tableNames.length;
                const skippedCount = duplicateTables.length;
                const msg = buildAssetsToastMessage(addedCount, skippedCount);

                enqueueSnackbar(
                    skippedCount ? msg : (res.data?.message || msg),
                    {
                        variant: skippedCount ? "info" : "success",
                    }
                );

                handleCloseModal();
                triggerRefresh();
            } catch (error) {
                console.error("[Assets] Lakehouse save error:", error);
                enqueueSnackbar(
                    error?.response?.data?.error ||
                    error?.response?.data?.message ||
                    "Failed to save Lakehouse asset(s)",
                    { variant: "error" }
                );
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        // ─────────────────────────────────────────────
        // Clickhouse (create only)
        // ─────────────────────────────────────────────
        if (effectiveSection === "datasets" && platformValue === "clickhouse") {
            const ch = datasetPlatformState.clickhouse;

            let tableNames = ch.selectedTables || [];

            const currentConfigId = ch.selectedHost?.id;
            const currentSchema = ch.selectedSchema;

            let duplicateTables = [];

            // Duplicate check
            try {
                const resAssets = await axios.get(`${baseURL}/getUserAssets`);
                const clickhouseAssets =
                    resAssets.data?.clickhouseAssets || [];

                const makeKey = (configId, schema, table) =>
                    [
                        String(configId || ""),
                        schema || "",
                        (table || "").toLowerCase(),
                    ].join("|");

                const existingKeys = new Set();

                clickhouseAssets.forEach((a) => {
                    const cfgId = a.clickhouse_config_id;
                    const schema = a.schema_name || a.schemaName;

                    if (a.table_name) {
                        existingKeys.add(makeKey(cfgId, schema, a.table_name));
                    }
                    if (Array.isArray(a.tableNames)) {
                        a.tableNames.forEach((t) =>
                            existingKeys.add(makeKey(cfgId, schema, t))
                        );
                    }
                });

                const newTableNames = [];
                duplicateTables = [];

                (tableNames || []).forEach((name) => {
                    const k = makeKey(currentConfigId, currentSchema, name);
                    if (existingKeys.has(k)) {
                        duplicateTables.push(name);
                    } else {
                        newTableNames.push(name);
                    }
                });

                if (newTableNames.length === 0) {
                    enqueueSnackbar(
                        buildAssetsToastMessage(0, duplicateTables.length),
                        { variant: "info" }
                    );
                    return;
                }

                tableNames = newTableNames;
            } catch (err) {
                console.error("[Assets] Clickhouse duplicate-check error:", err);
            }

            const assetNames = tableNames.map(
                (name) => ch.tableNameOverrides[name]?.trim() || name
            );

            const basePayload = {
                platform: "Clickhouse",
                clickhouseConfigId: currentConfigId,
                schemaName: currentSchema,
                tableNames,
                assetNames,
            };

            try {
                setIsSubmitting(true);

                const res = await axios.post(
                    `${baseURL}/saveClickhouseTableAssetCredentials`,
                    basePayload
                );

                const addedCount = tableNames.length;
                const skippedCount = duplicateTables.length;
                const msg = buildAssetsToastMessage(addedCount, skippedCount);

                enqueueSnackbar(
                    skippedCount ? msg : (res.data?.message || msg),
                    {
                        variant: skippedCount ? "info" : "success",
                    }
                );

                handleCloseModal();
                triggerRefresh();
            } catch (error) {
                console.error("[Assets] Clickhouse save error:", error);
                enqueueSnackbar(
                    error?.response?.data?.error ||
                    error?.response?.data?.message ||
                    "Failed to save Clickhouse asset(s)",
                    { variant: "error" }
                );
            } finally {
                setIsSubmitting(false);
            }
            return;
        }

        // ─────────────────────────────────────────────
        // Fallback: Dashboards + any not-yet-wired dataset types
        // ─────────────────────────────────────────────

        setIsSubmitting(true);

        try {
            const { value } = selectedPlatform;

            let url = "";
            let payload = {};

            if (effectiveSection === "dashboards") {
                url = `${baseURL}/assets/dashboards`;

                payload = {
                    name: formData.name.trim(),
                    externalId: formData.externalId.trim(),
                    description: formData.description?.trim() || "",
                    platform: value,
                };
            } else {
                url = `${baseURL}/assets/datasets`;

                payload = {
                    name: formData.name?.trim() || "",
                    source: formData.source?.trim() || "",
                    description: formData.description?.trim() || "",
                    platform: value,
                };
            }

            await axios.post(url, payload);

            enqueueSnackbar("Asset created successfully", {
                variant: "success",
            });

            handleCloseModal();
            triggerRefresh();
        } catch (error) {
            console.error("[Assets] save error:", error);
            if (error?.response?.data) {
                enqueueSnackbar(
                    typeof error.response.data === "string"
                        ? error.response.data
                        : error.response.data.error || "Failed to save asset",
                    { variant: "error" }
                );
            } else {
                enqueueSnackbar("Failed to save asset", { variant: "error" });
            }
        } finally {
            setIsSubmitting(false);
        }
    };



    // ─────────────────────────────────────────────────────────────
    // Delete handler
    // ─────────────────────────────────────────────────────────────

    const handleConfirmDelete = async () => {
        if (!deleteMeta) return;

        setDeleteLoading(true);
        try {
            if (deleteMeta.section === "dashboards") {
                // ✅ real dashboard delete endpoint (works for DOMO / PowerBI / Tableau)
                const url = `${baseURL}/deleteDashboard/${deleteMeta.id}`;
                await axios.delete(url);
            } else {
                // datasets – platform-specific
                const platform = deleteMeta.platform;

                if (platform === "snowflake") {
                    await axios.post(
                        `${baseURL}/deleteSnowflakeTableAssetCredentials`,
                        { assetId: deleteMeta.id }
                    );
                } else if (platform === "mysql") {
                    await axios.post(`${baseURL}/deleteMysqlTableAsset`, {
                        assetId: deleteMeta.id,
                    });
                } else if (platform === "mssql") {
                    await axios.post(
                        `${baseURL}/deleteMssqlTableAssetCredentials`,
                        { assetId: deleteMeta.id }
                    );
                } else if (platform === "lakehouse") {
                    await axios.post(
                        `${baseURL}/deleteLakehouseTableAssetCredentials`,
                        { assetId: deleteMeta.id }
                    );
                } else if (platform === "clickhouse") {
                    await axios.post(
                        `${baseURL}/deleteClickhouseTableAssetCredentials`,
                        { assetId: deleteMeta.id }
                    );
                } else {
                    // fallback to generic dataset delete
                    const url = `${baseURL}/assets/datasets/${deleteMeta.id}`;
                    await axios.delete(url);
                }
            }

            enqueueSnackbar("Asset deleted successfully", {
                variant: "success",
            });
            handleCloseDeleteModal();
            triggerRefresh();
        } catch (error) {
            console.error("[Assets] delete error:", error);
            enqueueSnackbar(
                error?.response?.data?.error ||
                error?.response?.data ||
                "Failed to delete asset",
                { variant: "error" }
            );
            setDeleteLoading(false);
        }
    };



    // ─────────────────────────────────────────────────────────────
    // Body renderer
    // ─────────────────────────────────────────────────────────────

    const renderBody = useCallback(() => {
        const commonProps = {
            refreshToken,
            onOpenDelete: handleOpenDeleteModal,
            onOpenShare: handleOpenShareModal,
            onOpenEdit: handleOpenEditDashboard,       // ✅ add this
            onOpenEditCombined: handleOpenEditCombined,
            page,
            pageSize,
            onTotalChange: setTotalItems,
            featureObject,
        };

        if (section === "datasets") return <Datasets {...commonProps} />;
        return <Dashboards {...commonProps} />;
    }, [
        section,
        refreshToken,
        handleOpenDeleteModal,
        handleOpenShareModal,
        page,
        pageSize,
        featureObject,
    ]);




    return (
        <div
            className="h-full flex flex-col bg-white"

        >
            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="sticky top-0 z-20 bg-white border-b border-gray-200">
                    <div className="px-4 py-3">
                        <div className="flex flex-col space-y-3 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-3">
                                    <div className="flex-shrink-0">
                                        <div
                                            className="w-10 h-10 rounded-md flex items-center justify-center shadow-lg"
                                            style={{ backgroundColor: "var(--brand-button-primary-bg)" }}
                                        >
                                            <TbApps className="w-5 h-5 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <h1 className="text-lg 2xl:text-xl font-semibold text-gray-900 tracking-normal">
                                            Assets
                                        </h1>
                                        <p className="mt-1 text-xs 2xl:text-sm text-gray-500">
                                            {section === "datasets" ? "Datasets" : "Dashboards"}
                                        </p>
                                        {!currentSectionHasPlatforms && (
                                            <p className="mt-1 text-[11px] text-red-500">
                                                No enabled platforms available for this section. Please
                                                contact your administrator.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex-shrink-0 flex items-center space-x-2">
                                {/* Combine datasets – datasets only */}
                                {section === "datasets" && (
                                    <button
                                        type="button"
                                        onClick={handleOpenCombine}
                                        disabled={!currentSectionHasPlatforms}
                                        className="
        group inline-flex items-center px-4 py-2
        rounded-md 
         bg-white
        hover:bg-[var(--brand-button-bg-hover-one)]
      text-[var(--brand-button-primary-bg)]
         border border-[var(--brand-button-primary-bg)]
        
        transition-all duration-200
        disabled:cursor-not-allowed disabled:opacity-60
      "
                                    >
                                        <TbGitFork className="w-4 h-4 mr-2" />
                                        <span className="text-sm 2xl:text-sm">Combine datasets</span>
                                    </button>
                                )}

                                {/* Add button */}
                                <button
                                    type="button"
                                    onClick={handleOpenModal}
                                    disabled={!currentSectionHasPlatforms}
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
                                    <TbPlus className="w-4 h-4 mr-2" />
                                    <span className="text-sm 2xl:text-sm">Add</span>
                                </button>
                            </div>



                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-4 py-4 bg-slate-50">
                    {renderBody()}
                </div>

                {/* Pagination */}
                <div className="sticky bottom-0 z-20 bg-white border-t border-gray-200">
                    <Pagination
                        page={page}
                        pageSize={pageSize}
                        totalItems={totalItems}
                        onPageChange={setPage}
                    />
                </div>
            </div>

            {/* Add */}
            {section === "datasets" && isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div
                        className="
              bg-white rounded-lg shadow-xl
              w-full max-w-lg 2xl:max-w-xl
              max-h-[500px] 2xl:max-h-[700px]
              flex flex-col
              overflow-hidden
            "
                    >
                        <div className="px-6 py-4 border-b flex items-center justify-between flex-shrink-0">
                            <h2 className="text-base 2xl:text-lg font-medium">
                                Add New Asset
                            </h2>
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                            >
                                <RxCross2 className="w-5 h-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="flex-1 flex flex-col min-h-0"
                            noValidate
                        >
                            <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto">
                                <div className="space-y-1">
                                    <label
                                        className="block mb-2 text-sm font-medium text-gray-700"
                                        htmlFor="platform-select"
                                    >
                                        Select Platform
                                    </label>
                                    <div className="mt-1.5">
                                        <Select
                                            inputId="platform-select"
                                            options={platformOptionsForSelect}
                                            value={selectedPlatform}
                                            onChange={handlePlatformChange}
                                            placeholder="Select a platform"
                                            isSearchable={false}
                                            components={{
                                                Option: PlatformOption,
                                                SingleValue: PlatformSingleValue,
                                            }}
                                            styles={selectStyles}
                                            menuPortalTarget={document.body}
                                            isDisabled={false}
                                        />
                                    </div>
                                    {formError.platform && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {formError.platform}
                                        </p>
                                    )}
                                </div>

                                {renderPlatformSpecificFields()}
                            </div>

                            <div className="px-6 py-4 border-t flex justify-end gap-3 flex-shrink-0">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    disabled={isSubmitting}
                                    className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm 2xl:text-sm text-gray-800 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    disabled={isSubmitting || !selectedPlatform}
                                    className="
        bg-[var(--brand-button-primary-bg)]
        hover:bg-[var(--brand-button-bg-hover-two)]
        text-white px-4 py-2 rounded-md text-sm 2xl:text-sm
        font-medium
        disabled:opacity-60 disabled:cursor-not-allowed
    "
                                >
                                    {isSubmitting
                                        ? (isExcelPlatform ? "Uploading..." : "Saving...")
                                        : (isExcelPlatform ? "Upload" : "Save")
                                    }
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div
                        className="
              bg-white rounded-lg shadow-xl
              w-full max-w-md
              flex flex-col
              overflow-hidden
            "
                    >
                        <div className="px-6 py-4 border-b flex items-center justify-between">
                            <h2 className="text-base 2xl:text-lg font-semibold text-red-600">
                                Delete Asset
                            </h2>
                            <button
                                type="button"
                                onClick={handleCloseDeleteModal}
                                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                            >
                                <RxCross2 className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="px-6 py-4 space-y-4">
                            {/* Name */}
                            {deleteMeta?.name && (
                                <div>
                                    <p className="text-sm">
                                        <span className="font-medium text-gray-800">Name:</span>{" "}
                                        <span className="text-gray-700">{deleteMeta.name}</span>
                                    </p>
                                </div>
                            )}

                            {/* Warning Box */}
                            <div className="bg-red-50 border border-red-200 rounded-md p-4">
                                <div className="flex gap-3">
                                    <div>
                                        <p className=" text-xs 2xl:text-sm  text-red-700 leading-5">
                                            {deleteMeta?.section === "datasets" ? (
                                                deleteMeta?.assetType === "combined" ? (
                                                    <>
                                                        Deleting this{" "}
                                                        <span className="font-semibold">combined dataset</span>{" "}
                                                        will remove access for all individual users and groups it has
                                                        been shared with. The underlying single assets will remain
                                                        available.
                                                    </>
                                                ) : (
                                                    <>
                                                        Deleting this{" "}
                                                        <span className="font-semibold">dataset asset</span> will
                                                        remove access for all individual users and groups it has
                                                        been shared with, and it will be removed from any combined
                                                        assets it is part of.
                                                    </>
                                                )
                                            ) : (
                                                <>
                                                    Deleting this dashboard will remove access for all individual
                                                    users and groups it has been shared with.
                                                </>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>


                            {/* Cannot be undone */}
                            <p className="text-xs text-gray-600 ">
                                This action is permanent and cannot be undone.
                            </p>
                        </div>

                        <div className="px-6 py-4 border-t flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={handleCloseDeleteModal}
                                disabled={deleteLoading}
                                className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm 2xl:text-sm text-gray-800 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={deleteLoading}
                                className="
                      px-4 py-2 rounded-md text-sm 2xl:text-sm font-semibold
                      text-white
                      bg-red-600 hover:bg-red-700
                      disabled:opacity-60 disabled:cursor-not-allowed
                    "
                            >
                                {deleteLoading ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Share Modal */}
            {isShareModalOpen && shareMeta && (
                <ShareAssets
                    isOpen={isShareModalOpen}
                    onClose={handleCloseShareModal}
                    assetMeta={shareMeta}
                />
            )}

            {/* Combine Datasets Modal */}
            <CombineDatasets
                isOpen={isCombineModalOpen}
                onClose={handleCloseCombine}
                onCombined={triggerRefresh}
                mode={combineEditMeta?.mode || "create"}                 // ✅
                combinedAssetId={combineEditMeta?.combinedAssetId || ""} // ✅
                brandColors={{
                    brand_button_primary_bg: "var(--brand-button-primary-bg)",
                    brand_button_bg_hover_two: "var(--brand-button-bg-hover-two)",
                    brand_button_bg_hover_one: "var(--brand-button-bg-hover-one)",
                    brand_button_text_hover_one: "var(--brand-button-text-hover-one)",
                }}
            />

            <DashboardAddModal

                isOpen={isDashboardModalOpen}
                onClose={() => setIsDashboardModalOpen(false)}
                onSaved={triggerRefresh}
                availablePlatforms={availableDashboardPlatforms} // already feature-gated list
                mode={dashboardEditMeta?.mode || "create"}
                initialValue={dashboardEditMeta?.initialValue || null}
                brandColors={{
                    brand_button_primary_bg: "var(--brand-button-primary-bg)",
                    brand_button_bg_hover_two: "var(--brand-button-bg-hover-two)",
                    brand_button_bg_hover_one: "var(--brand-button-bg-hover-one)",
                    brand_button_text_hover_one: "var(--brand-button-text-hover-one)",
                }}
            />

        </div>
    );
};

export default Assets;
