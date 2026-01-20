


// DashboardAddModal.jsx
import React, { useMemo, useState, useEffect, useCallback, useRef } from "react";
import Select, { components } from "react-select";
import axios from "axios";
import { useSnackbar } from "notistack";
import * as XLSX from "xlsx";


import {
    RxCross2,
    TbInfoCircle,
    TbApps,
    TbPlugConnected,
    TbFilter,
    TbSparkles,
    TbChevronLeft,
    TbChevronRight,
} from "../../icons/Icons.jsx";

import { baseURL } from "../../constants";

import DomoLogo from "../../assets/domo.png";
import PowerBiLogo from "../../assets/powerbi.png";
import TableauLogo from "../../assets/tableau.png";

import SnowflakeLogo from "../../assets/snowflake.png";
import MySQLLogo from "../../assets/mysqllogo3.png";
import MsSQLLogo from "../../assets/MsSql.png";
import LakehouseLogo from "../../assets/lakehouse.png";
import ClickhouseLogo from "../../assets/clickhouse_logo.png";
import ExcelLogo from "../../assets/excel.png";

const DASHBOARD_PLATFORMS = [
    { value: "domo", label: "Domo", icon: DomoLogo },
    { value: "powerbi", label: "Power BI", icon: PowerBiLogo },
    { value: "tableau", label: "Tableau", icon: TableauLogo },
];

const PLATFORM_VALUE_TO_FLAG = {
    domo: 0,
    powerbi: 1,
    tableau: 2,
};

const PLATFORM_FLAG_TO_VALUE = {
    0: "domo",
    1: "powerbi",
    2: "tableau",
};

const TRUSTED_ATTRIBUTE_OPTIONS = [
    { value: "email", label: "Email" },
    { value: "job_title", label: "Job Title" },
    { value: "department", label: "Department" },
    { value: "location", label: "Location" },
];

// ─────────────────────────────────────────────────────────────
// React-Select components
// ─────────────────────────────────────────────────────────────
const PlatformOption = (props) => {
    const { data } = props;
    return (
        <components.Option {...props}>
            <div className="flex items-center gap-2">
                {data.icon && (
                    <img src={data.icon} alt={data.label} className="w-5 h-5 object-contain" />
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
                    <img src={data.icon} alt={data.label} className="w-4 h-4 object-contain" />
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
        "&:hover": { borderColor: state.isFocused ? "#4f46e5" : "#9ca3af" },
        fontSize: "0.875rem",
    }),
    valueContainer: (base) => ({ ...base, padding: "0 0.5rem" }),
    singleValue: (base) => ({ ...base, margin: 0 }),
    input: (base) => ({ ...base, margin: 0 }),
    placeholder: (base) => ({ ...base, margin: 0 }),
    menu: (base) => ({ ...base, zIndex: 80 }),
    menuPortal: (base) => ({ ...base, zIndex: 80 }),
};

// Datasource logos + canonical labels
const DATASOURCE_META = {
    snowflake: { label: "Snowflake", icon: SnowflakeLogo },
    mysql: { label: "MySQL", icon: MySQLLogo },
    mssql: { label: "MSSQL", icon: MsSQLLogo },
    lakehouse: { label: "Lakehouse", icon: LakehouseLogo },
    clickhouse: { label: "Clickhouse", icon: ClickhouseLogo },
    excel: { label: "Excel", icon: ExcelLogo },
};

const normalizeDatasourceKey = (val) => {
    if (!val) return "";
    const s = String(val).trim().toLowerCase();
    if (s === "ms sql" || s === "ms-sql" || s === "sqlserver" || s === "sql server") return "mssql";
    return s;
};

// Backend expects: "Snowflake", "MySQL", "MSSQL", "Excel", "Lakehouse", "Clickhouse"
const normalizeDatasource = (raw) => {
    const s = String(raw || "").trim();
    const lower = s.toLowerCase();
    const map = {
        snowflake: "Snowflake",
        mysql: "MySQL",
        mssql: "MSSQL",
        excel: "Excel",
        lakehouse: "Lakehouse",
        clickhouse: "Clickhouse",
    };
    return map[lower] || s;
};

const DatasourceOption = (props) => {
    const { data } = props;
    return (
        <components.Option {...props}>
            <div className="flex items-center gap-2">
                {data.icon ? <img src={data.icon} alt={data.label} className="w-5 h-5 object-contain" /> : null}
                <span className="text-sm">{data.label}</span>
            </div>
        </components.Option>
    );
};

const DatasourceSingleValue = (props) => {
    const { data } = props;
    return (
        <components.SingleValue {...props}>
            <div className="flex items-center gap-2">
                {data.icon ? <img src={data.icon} alt={data.label} className="w-4 h-4 object-contain" /> : null}
                <span className="text-sm 2xl:text-base">{data.label}</span>
            </div>
        </components.SingleValue>
    );
};

const parseFilterInfo = (filter_info) => {
    try {
        const arr = typeof filter_info === "string" ? JSON.parse(filter_info) : filter_info;
        const first = Array.isArray(arr) ? arr[0] : null;
        return {
            column: first?.column || "",
            value: (first?.values?.[0] ?? "") || "",
        };
    } catch {
        return { column: "", value: "" };
    }
};

// ─────────────────────────────────────────────────────────────
// Inputs
// ─────────────────────────────────────────────────────────────
const TextInput = ({ id, name, label, required, value, onChange, placeholder, error }) => (
    <div className="mb-5">
        <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-700">
            {label} {required && <span className="text-red-600">*</span>}
        </label>
        <input
            id={id}
            name={name}
            type="text"
            autoComplete="off"
            value={value || ""}
            onChange={onChange}
            placeholder={placeholder}
            className="block w-full px-4 py-2 text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
        />
        {error && (
            <div className="flex items-center mt-1 text-xs text-red-600">
                <TbInfoCircle className="mr-2" size={18} />
                <p>{error}</p>
            </div>
        )}
    </div>
);

const SelectField = ({ label, required, error, children }) => (
    <div className="mb-5">
        <label className="block mb-2 text-sm font-medium text-gray-700">
            {label} {required && <span className="text-red-600">*</span>}
        </label>
        {children}
        {error && (
            <div className="flex items-center mt-1 text-xs text-red-600">
                <TbInfoCircle className="mr-2" size={18} />
                <p>{error}</p>
            </div>
        )}
    </div>
);

// ─────────────────────────────────────────────────────────────
// Stepper
// ─────────────────────────────────────────────────────────────
const Stepper = ({ steps, activeIndex }) => {
    return (
        <div className="w-full">
            <div className="flex items-start">
                {steps.map((s, idx) => {
                    const isActive = idx === activeIndex;
                    const isCompleted = idx < activeIndex;

                    const circleClass =
                        isActive || isCompleted
                            ? "bg-[var(--brand-button-primary-bg)] text-white"
                            : "bg-gray-100 text-gray-400";

                    const labelClass =
                        isActive || isCompleted
                            ? "text-[var(--brand-button-primary-bg)]"
                            : "text-gray-400";

                    return (
                        <React.Fragment key={s.key}>
                            <div className="flex flex-col items-center">
                                <div
                                    className={[
                                        "w-10 h-10 rounded-full flex items-center justify-center",
                                        "transition-all duration-200",
                                        circleClass,
                                    ].join(" ")}
                                >
                                    {s.Icon ? <s.Icon className="w-5 h-5" /> : null}
                                </div>

                                <p
                                    className={[
                                        "mt-2 text-xs 2xl:text-sm font-medium transition-colors",
                                        "text-center w-[88px]",
                                        labelClass,
                                    ].join(" ")}
                                >
                                    {s.label}
                                </p>
                            </div>

                            {idx !== steps.length - 1 && (
                                <div className="flex-1 px-3 pt-5">
                                    <div
                                        className={[
                                            "h-[2px] w-full rounded",
                                            isCompleted ? "bg-[var(--brand-button-primary-bg)]" : "bg-gray-200",
                                        ].join(" ")}
                                    />
                                </div>
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
};

// ─────────────────────────────────────────────────────────────
// Modal
// ─────────────────────────────────────────────────────────────
const DashboardAddModal = ({
    isOpen,
    onClose,
    onSaved,
    availablePlatforms,
    mode = "create",
    initialValue = null,
  
}) => {
    const { enqueueSnackbar } = useSnackbar();

    // ============================================================================
    // CONSTANTS
    // ============================================================================
    const rolesMapping = [
        {
            Roles: "",
            Email: "",
        },
    ];



    const platformOptions = useMemo(() => {
        const opts =
            Array.isArray(availablePlatforms) && availablePlatforms.length
                ? availablePlatforms
                : DASHBOARD_PLATFORMS;

        return opts.map((p) => {
            const fallback = DASHBOARD_PLATFORMS.find((x) => x.value === p.value);
            return { ...p, icon: p.icon || fallback?.icon };
        });
    }, [availablePlatforms]);

    const [selectedPlatform, setSelectedPlatform] = useState(null);
    const [formData, setFormData] = useState({});
    const [formError, setFormError] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeStep, setActiveStep] = useState(0);

    const platformValue = selectedPlatform?.value;
    const isDomo = platformValue === "domo";
    const isTableau = platformValue === "tableau";
    const isPowerbi = platformValue === "powerbi";

    const steps = useMemo(
        () => [
            { key: "platform", label: "Platform", Icon: TbApps },
            { key: "connect", label: "Connect", Icon: TbPlugConnected },
            { key: "filtering", label: platformValue === "powerbi" ? "Type" : "Filtering", Icon: TbFilter },
            { key: "ai", label: "AI", Icon: TbSparkles },
        ],
        [platformValue]
    );

    // Accounts (DOMO + TABLEAU + POWERBI)
    const [accountOptions, setAccountOptions] = useState([]);
    const [accountsLoading, setAccountsLoading] = useState(false);

    // Users (exclude) — DOMO only
    const [userOptions, setUserOptions] = useState([]);
    const [usersLoading, setUsersLoading] = useState(false);

    // AI Datasources + Assets
    const [datasourceOptions, setDatasourceOptions] = useState([]);
    const [datasourcesLoading, setDatasourcesLoading] = useState(false);
    const [assetOptions, setAssetOptions] = useState([]);
    const [assetsLoading, setAssetsLoading] = useState(false);

    // PowerBI: Excel upload state (Dynamic Role)
    const excelFileInputRef = useRef(null);
    const [ex, setEx] = useState({ files: [], error: "" });

    const clearExcel = useCallback(() => {
        setEx({ files: [], error: "" });
    }, []);

    const handleBrowseClick = () => {
        excelFileInputRef.current?.click();
    };

    const handleFilesAdded = (fileList) => {
        const arr = Array.from(fileList || []);
        const allowed = arr.filter((f) => /\.(xlsx|xls|csv)$/i.test(f.name));

        let error = "";
        if (!allowed.length) error = "Please select an Excel file (.xls, .xlsx, .csv)";
        if (allowed.length > 1) error = "Only one file can be uploaded.";

        setEx({ files: allowed.slice(0, 1), error });

        setFormError((prev) => {
            const next = { ...prev };
            delete next.excelFiles;
            return next;
        });
    };

    const handleRemoveFile = (name) => {
        setEx((prev) => ({
            ...prev,
            files: prev.files.filter((f) => f.name !== name),
        }));
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const files = e.dataTransfer?.files;
        if (files?.length) handleFilesAdded(files);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };



    // ─────────────────────────────────────────────
    // Create Reset + Edit Full Prefill
    // ─────────────────────────────────────────────
    useEffect(() => {
        if (!isOpen) return;

        const isEdit = mode === "edit";
        const dashboardId = initialValue?.id ?? initialValue?.dashboard_id;

        // Create reset
        if (!isEdit) {
            setSelectedPlatform(null);
            setFormData({});
            setFormError({});
            setActiveStep(0);
            setAccountOptions([]);
            setUserOptions([]);
            setDatasourceOptions([]);
            setAssetOptions([]);
            clearExcel();
            return;
        }

        if (!dashboardId) return;

        let cancelled = false;

        const loadFullPrefill = async () => {
            try {
                const res = await axios.get(`${baseURL}/getDatasetInfoById/${dashboardId}`);
                const payload = res.data || {};
                const dashRow = payload.dashboard?.[0] || {};

                const platform = PLATFORM_FLAG_TO_VALUE[dashRow.dashboard_platform_flag] || "domo";
                const platformOpt = platformOptions.find((p) => p.value === platform) || null;

                const { column, value } = parseFilterInfo(dashRow.filter_info);

                const exclude = Array.isArray(payload.exclude_users) ? payload.exclude_users : [];

                const datasource = payload.selectedDbPlatform ? normalizeDatasource(payload.selectedDbPlatform) : "";
                const assetId = payload.selectedAsset?.value != null ? String(payload.selectedAsset.value) : "";

                if (cancelled) return;

                setSelectedPlatform(platformOpt);
                clearExcel();

                setFormData({
                    dashboardId: dashRow.id ?? dashboardId,

                    // shared
                    configId: String(payload.account_id ?? dashRow.config_id ?? ""),
                    accountName: payload.account_name || "",

                    // DOMO
                    dashboardName: dashRow.dashboard_name || "",
                    dashboardEmbedId: dashRow.dashboard_embed_id || "",

                    // TABLEAU
                    dashboardEmbedLink: dashRow.dashboard_embed_id || "",

                    // POWERBI
                    reportId: dashRow.dashboard_embed_id || "",
                    workspaceId: dashRow.workspace_id || "",
                    dashboardRole: dashRow.single_role || "",
                    powerbiRoleType: Number(dashRow.trusted_attribute) === 1 ? "dynamic" : "single",

                    // Filtering (DOMO/Tableau)
                    trustedAttributeColumnName: column,
                    trustedAttributeValue: value,
                    excludeUsers: platform === "domo" ? exclude : [],

                    // AI
                    datasource,
                    assetId,
                });

                setFormError({});
                setActiveStep(platformOpt ? 1 : 0);
                setAssetOptions([]);
            } catch (e) {
                console.error("[DashboardAddModal] edit prefill error:", e);
            }
        };

        loadFullPrefill();

        return () => {
            cancelled = true;
        };
    }, [isOpen, mode, initialValue, platformOptions, clearExcel]);

    const handleClose = () => {
        if (isSubmitting) return;
        onClose?.();
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target || {};
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (name) {
            setFormError((prev) => {
                if (!prev[name]) return prev;
                const next = { ...prev };
                delete next[name];
                return next;
            });
        }
    };

    const handlePlatformChange = (opt) => {
        const next = opt || null;
        setSelectedPlatform(next);

        setFormError({});
        if (!next) {
            setActiveStep(0);
            if (mode !== "edit") setFormData({});
            return;
        }

        setActiveStep(1);

        if (mode !== "edit") {
            setFormData((prev) => {
                const base = {};
                if (next.value === "powerbi") {
                    base.powerbiRoleType = "single";
                    base.dashboardRole = "";
                }
                return base;
            });
            setAccountOptions([]);
            setUserOptions([]);
            setDatasourceOptions([]);
            setAssetOptions([]);
            clearExcel();
        }
    };

    // ─────────────────────────────────────────────
    // Fetch accounts (DOMO + TABLEAU + POWERBI)
    // ─────────────────────────────────────────────
    useEffect(() => {
        if (!isOpen) return;
        if (activeStep !== 1) return;
        if (platformValue !== "domo" && platformValue !== "tableau" && platformValue !== "powerbi") return;

        const flag = PLATFORM_VALUE_TO_FLAG[platformValue];
        if (flag === undefined) return;

        let cancelled = false;

        const loadAccounts = async () => {
            setAccountsLoading(true);
            try {
                const res = await axios.get(`${baseURL}/getAccountNamesByDashboardPlatform`, {
                    params: { platform: flag },
                });

                const rows = res.data?.clientDetails || [];

                const opts = rows
                    .map((r) => {
                        const rawVal = r.config_id ?? r.configId ?? r.id ?? r.client_id ?? r.clientId ?? null;
                        const valueNum = rawVal != null ? Number(rawVal) : NaN;
                        if (!Number.isFinite(valueNum)) return null;

                        const label =
                            r.account_name ??
                            r.accountName ??
                            r.client_name ??
                            r.clientName ??
                            r.name ??
                            r.company_name ??
                            r.org_name ??
                            `Account ${valueNum}`;

                        return { value: String(valueNum), label, raw: r };
                    })
                    .filter(Boolean);

                if (!cancelled) setAccountOptions(opts);
            } catch (e) {
                console.error("[DashboardAddModal] account fetch error:", e);
                if (!cancelled) setAccountOptions([]);
            } finally {
                if (!cancelled) setAccountsLoading(false);
            }
        };

        loadAccounts();
        return () => {
            cancelled = true;
        };
    }, [isOpen, activeStep, platformValue]);

    // ─────────────────────────────────────────────
    // Fetch users for exclude (Filtering Step) — DOMO ONLY
    // ─────────────────────────────────────────────
    useEffect(() => {
        if (!isOpen) return;
        if (activeStep !== 2) return;
        if (platformValue !== "domo") return;

        let cancelled = false;

        const loadUsers = async () => {
            setUsersLoading(true);
            try {
                const res = await axios.get(`${baseURL}/getAllUsersByOrgId`);
                const rows = res.data?.users || [];

                const opts = rows
                    .map((u) => {
                        const value = Number(u.id);
                        if (!Number.isFinite(value)) return null;
                        const label =
                            [u.first_name, u.last_name].filter(Boolean).join(" ").trim() || `User ${value}`;
                        return { value, label, raw: u };
                    })
                    .filter(Boolean);

                if (!cancelled) setUserOptions(opts);
            } catch (e) {
                console.error("[DashboardAddModal] users fetch error:", e);
                if (!cancelled) setUserOptions([]);
            } finally {
                if (!cancelled) setUsersLoading(false);
            }
        };

        loadUsers();
        return () => {
            cancelled = true;
        };
    }, [isOpen, activeStep, platformValue]);

    // Resolve exclude labels after users load (edit mode) — DOMO ONLY
    useEffect(() => {
        if (platformValue !== "domo") return;
        if (!userOptions.length) return;

        const exUsers = Array.isArray(formData.excludeUsers) ? formData.excludeUsers : [];
        if (!exUsers.length) return;

        const resolved = exUsers.map((u) => {
            const id = Number(u.value);
            const found = userOptions.find((o) => Number(o.value) === id);
            return found || u;
        });

        const before = exUsers.map((x) => `${x.value}:${x.label}`).join("|");
        const after = resolved.map((x) => `${x.value}:${x.label}`).join("|");
        if (before === after) return;

        setFormData((prev) => ({ ...prev, excludeUsers: resolved }));
    }, [userOptions, formData.excludeUsers, platformValue]);

    // ─────────────────────────────────────────────
    // Fetch datasources (AI step)
    // ─────────────────────────────────────────────
    useEffect(() => {
        if (!isOpen) return;
        if (activeStep !== 3) return;

        let cancelled = false;

        const loadDatasources = async () => {
            setDatasourcesLoading(true);
            try {
                const res = await axios.post(`${baseURL}/getUserPlatforms`, {});
                const rows = Array.isArray(res.data) ? res.data : [];

                const opts = rows
                    .map((r) => {
                        const raw = r.platform ?? r.database_type ?? r.name;
                        if (!raw) return null;

                        const key = normalizeDatasourceKey(raw);
                        const meta = DATASOURCE_META[key];

                        const value = meta?.label || normalizeDatasource(raw);
                        const label = meta?.label || normalizeDatasource(raw);

                        return { value, label, icon: meta?.icon || null };
                    })
                    .filter(Boolean);

                if (!cancelled) setDatasourceOptions(opts);
            } catch (e) {
                console.error("[DashboardAddModal] datasources fetch error:", e);
                if (!cancelled) setDatasourceOptions([]);
            } finally {
                if (!cancelled) setDatasourcesLoading(false);
            }
        };

        loadDatasources();
        return () => {
            cancelled = true;
        };
    }, [isOpen, activeStep]);

    // ─────────────────────────────────────────────
    // Fetch assets by datasource
    // ─────────────────────────────────────────────
    const loadAssetsByDatasource = useCallback(async (datasource) => {
        if (!datasource) return;

        setAssetsLoading(true);
        try {
            const ds = normalizeDatasource(datasource);

            const res = await axios.post(`${baseURL}/getAssetsByDatasource`, {
                platform: ds,
            });

            const rows = Array.isArray(res.data) ? res.data : [];

            const opts = rows
                .map((a) => {
                    const rawId = a.id ?? a.asset_id ?? a.assetId ?? null;
                    if (rawId == null) return null;

                    return {
                        value: String(rawId),
                        label: a.name || a.asset_name || a.assetName || `Asset ${rawId}`,
                        raw: a,
                    };
                })
                .filter(Boolean);

            setAssetOptions(opts);
        } catch (e) {
            console.error("[DashboardAddModal] assets fetch error:", e);
            setAssetOptions([]);
        } finally {
            setAssetsLoading(false);
        }
    }, []);

    const handleDatasourceChange = async (opt) => {
        const next = opt?.value || "";

        setFormData((prev) => ({
            ...prev,
            datasource: next,
            assetId: "",
        }));

        setFormError((prev) => {
            const nextErr = { ...prev };
            delete nextErr.datasource;
            delete nextErr.assetId;
            return nextErr;
        });

        setAssetOptions([]);

        if (next) {
            await loadAssetsByDatasource(next);
        }
    };

    const handleAssetChange = (opt) => {
        const next = opt?.value || "";
        setFormData((prev) => ({ ...prev, assetId: next }));
        setFormError((prev) => {
            const nextErr = { ...prev };
            delete nextErr.assetId;
            return nextErr;
        });
    };

    // Export roles mapping template (PowerBI - Dynamic Role)

    const handleExcelDownloadTemplate = (e) => {
        e.preventDefault();
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rolesMapping);
        XLSX.utils.book_append_sheet(wb, ws, "Bulk Import Template");
        XLSX.writeFile(wb, "Roles_Mapping.xlsx");
    };

    //  Download Existing PowerBI Roles

    const downloadPowerbiRoles = async (dashId, filename = "roles.xlsx") => {
        console.log("Downloading roles mapping for dashboard ID:", dashId);

        if (!dashId) {
            enqueueSnackbar("Missing dashboard id. Please re-open the edit modal.", { variant: "error" });
            return;
        }

        try {
            const res = await axios.get(`${baseURL}/exportPowerbiRoles/${dashId}`, {
                responseType: "blob",
            });

            const blob = new Blob([res.data], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });

            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (e) {
            console.error("Download roles mapping failed:", e);

            let msg = "Failed to download roles mapping for this dashboard.";

            // when responseType=blob, error payload is also a Blob
            const data = e?.response?.data;
            if (data instanceof Blob) {
                try {
                    const text = await data.text();
                    const parsed = JSON.parse(text);
                    msg = parsed?.message || parsed?.error || msg;
                } catch {
                    // ignore parse errors
                }
            } else {
                msg = e?.response?.data?.message || msg;
            }

            enqueueSnackbar(msg, { variant: "error" });
        }
    };

    // Edit: when AI step opens and datasource already exists, fetch assets automatically
    useEffect(() => {
        if (!isOpen) return;
        if (activeStep !== 3) return;

        const ds = (formData.datasource || "").trim();
        if (!ds) return;
        if (assetOptions.length) return;

        loadAssetsByDatasource(ds);
    }, [isOpen, activeStep, formData.datasource, assetOptions.length, loadAssetsByDatasource]);

    // ─────────────────────────────────────────────
    // Connect step: account select (DOMO/TABLEAU/POWERBI)
    // ─────────────────────────────────────────────
    const renderAccountSelect = () => {
        const selectedAccount =
            accountOptions.find((o) => String(o.value) === String(formData.configId)) || null;

        return (
            <SelectField label="Account Name" required error={formError.configId}>
                <Select
                    options={accountOptions}
                    value={selectedAccount}
                    onChange={(opt) => {
                        setFormData((prev) => ({
                            ...prev,
                            configId: opt?.value || "",
                            accountName: opt?.label || "",
                        }));
                        setFormError((prev) => {
                            const next = { ...prev };
                            delete next.configId;
                            return next;
                        });
                    }}
                    placeholder={accountsLoading ? "Loading accounts..." : "Select an account"}
                    isSearchable={false}
                    isClearable={false}
                    styles={selectStyles}
                    menuPortalTarget={document.body}
                    isLoading={accountsLoading}
                />
            </SelectField>
        );
    };

    const renderDomoConnectFields = () => (
        <>
            {renderAccountSelect()}

            <TextInput
                id="dashboardName"
                name="dashboardName"
                label="Dashboard Name"
                required
                value={formData.dashboardName}
                onChange={handleInputChange}
                placeholder="Enter dashboard display name"
                error={formError.dashboardName}
            />

            <TextInput
                id="dashboardEmbedId"
                name="dashboardEmbedId"
                label="Embed ID"
                required
                value={formData.dashboardEmbedId}
                onChange={handleInputChange}
                placeholder="Enter DOMO embed ID"
                error={formError.dashboardEmbedId}
            />
        </>
    );

    // TABLEAU (DOMO-like)
    const renderTableauConnectFields = () => (
        <>
            {renderAccountSelect()}

            <TextInput
                id="dashboardName"
                name="dashboardName"
                label="Dashboard Name"
                required
                value={formData.dashboardName}
                onChange={handleInputChange}
                placeholder="Enter dashboard display name"
                error={formError.dashboardName}
            />

            <TextInput
                id="dashboardEmbedLink"
                name="dashboardEmbedLink"
                label="Tableau Embed Link / Content URL"
                required
                value={formData.dashboardEmbedLink}
                onChange={handleInputChange}
                placeholder="Enter Tableau embed link / content URL"
                error={formError.dashboardEmbedLink}
            />
        </>
    );

    // POWERBI (new connect fields)
    const renderPowerBiConnectFields = () => (
        <>
            {renderAccountSelect()}

            <TextInput
                id="dashboardName"
                name="dashboardName"
                label="Dashboard Name"
                required
                value={formData.dashboardName}
                onChange={handleInputChange}
                placeholder="Enter dashboard display name"
                error={formError.dashboardName}
            />

            <TextInput
                id="reportId"
                name="reportId"
                label="Report Id"
                required
                value={formData.reportId}
                onChange={handleInputChange}
                placeholder="Enter Power BI report ID"
                error={formError.reportId}
            />

            <TextInput
                id="workspaceId"
                name="workspaceId"
                label="Workspace Id"
                required
                value={formData.workspaceId}
                onChange={handleInputChange}
                placeholder="Enter Power BI workspace (group) ID"
                error={formError.workspaceId}
            />
        </>
    );

    const renderConnectInputs = () => {
        if (!platformValue) return null;
        if (platformValue === "domo") return renderDomoConnectFields();
        if (platformValue === "powerbi") return renderPowerBiConnectFields();
        if (platformValue === "tableau") return renderTableauConnectFields();
        return null;
    };

    // ─────────────────────────────────────────────
    // Filtering step (DOMO/Tableau)
    // Tableau must NOT show Exclude Users
    // ─────────────────────────────────────────────
    const renderFilteringStep = () => {
        const trustedSelected =
            TRUSTED_ATTRIBUTE_OPTIONS.find((o) => o.value === formData.trustedAttributeValue) || null;

        const excludeSelected = Array.isArray(formData.excludeUsers) ? formData.excludeUsers : [];

        return (
            <div className="mt-2 border border-gray-200 rounded-lg bg-slate-50 p-4">
                <p className="text-xs 2xl:text-sm font-medium text-gray-700 mb-3">
                    Trusted Attribute Filtering
                </p>

                <TextInput
                    id="trustedAttributeColumnName"
                    name="trustedAttributeColumnName"
                    label="Filter By Column"
                    value={formData.trustedAttributeColumnName}
                    onChange={handleInputChange}
                    placeholder="e.g. user_email"
                    error={formError.trustedAttributeColumnName}
                />

                <SelectField label="Trusted Attribute" error={formError.trustedAttributeValue}>
                    <Select
                        options={TRUSTED_ATTRIBUTE_OPTIONS}
                        value={trustedSelected}
                        onChange={(opt) => {
                            setFormData((prev) => ({
                                ...prev,
                                trustedAttributeValue: opt?.value || "",
                            }));
                            setFormError((prev) => {
                                const next = { ...prev };
                                delete next.trustedAttributeValue;
                                return next;
                            });
                        }}
                        placeholder="Select an attribute"
                        isSearchable={false}
                        isClearable
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                    />
                </SelectField>

                {/* DOMO ONLY */}
                {isDomo ? (
                    <SelectField label="Exclude Users" error={formError.excludeUsers}>
                        <Select
                            options={userOptions}
                            value={excludeSelected}
                            onChange={(opts) => {
                                const arr = Array.isArray(opts) ? opts : [];
                                setFormData((prev) => ({ ...prev, excludeUsers: arr }));
                                setFormError((prev) => {
                                    const next = { ...prev };
                                    delete next.excludeUsers;
                                    return next;
                                });
                            }}
                            placeholder={usersLoading ? "Loading users..." : "Select users to exclude"}
                            isSearchable={false}
                            isMulti
                            closeMenuOnSelect={false}
                            styles={selectStyles}
                            menuPortalTarget={document.body}
                            isLoading={usersLoading}
                        />
                    </SelectField>
                ) : null}
            </div>
        );
    };

    // ─────────────────────────────────────────────
    // POWERBI Type step (Single/Dynamic Role)
    // ─────────────────────────────────────────────
    const renderPowerbiTypeStep = () => {
        const roleType = formData.powerbiRoleType || "";

        // return (
        //     <div className="mt-2 border border-gray-200 rounded-lg bg-slate-50 p-4">
        //         <p className="text-xs 2xl:text-sm font-medium text-gray-700 mb-3">
        //             Select Role Type
        //         </p>

        //         <div className="flex items-center gap-6">
        //             <label className={`flex items-center gap-2 text-sm text-gray-700 ${mode === "edit" ? "opacity-70 cursor-not-allowed" : ""}`}>

        //                 <input
        //                     type="radio"
        //                     name="powerbiRoleType"
        //                     value="single"
        //                     checked={roleType === "single"}
        //                     disabled={mode === "edit"}

        //                     onChange={() => {
        //                         if (mode === "edit") return;
        //                         setFormData((prev) => ({ ...prev, powerbiRoleType: "single" }));
        //                         clearExcel();
        //                         setFormError((prev) => {
        //                             const next = { ...prev };
        //                             delete next.powerbiRoleType;
        //                             delete next.dashboardRole;
        //                             delete next.excelFiles;
        //                             return next;
        //                         });
        //                     }}
        //                 />

        //                 Single Role
        //             </label>

        //             <label className={`flex items-center gap-2 text-sm text-gray-700 ${mode === "edit" ? "opacity-70 cursor-not-allowed" : ""}`}>

        //                 <input
        //                     type="radio"
        //                     name="powerbiRoleType"
        //                     value="dynamic"
        //                     checked={roleType === "dynamic"}
        //                     disabled={mode === "edit"}

        //                     onChange={() => {
        //                         if (mode === "edit") return;
        //                         setFormData((prev) => ({ ...prev, powerbiRoleType: "dynamic", dashboardRole: "" }));
        //                         setFormError((prev) => {
        //                             const next = { ...prev };
        //                             delete next.powerbiRoleType;
        //                             delete next.dashboardRole;
        //                             delete next.excelFiles;
        //                             return next;
        //                         });
        //                     }}
        //                 />

        //                 Dynamic Role
        //             </label>
        //         </div>

        //         {formError.powerbiRoleType ? (
        //             <p className="mt-2 text-xs text-red-600">{formError.powerbiRoleType}</p>
        //         ) : null}

        //         {roleType === "single" ? (
        //             <div className="mt-4">
        //                 <TextInput
        //                     id="dashboardRole"
        //                     name="dashboardRole"
        //                     label="Input Role"
        //                     required
        //                     value={formData.dashboardRole}
        //                     onChange={handleInputChange}
        //                     placeholder="Enter role (e.g. ViewerRole)"
        //                     error={formError.dashboardRole}
        //                 />
        //             </div>
        //         ) : null}

        //         {roleType === "dynamic" ? (
        //             <div className="mt-4">
        //                 <div className="flex items-start justify-between gap-3 mb-3">
        //                     <p className="text-xs text-gray-600 leading-5">
        //                         <span className="font-medium text-gray-700">Note:</span> Please download the template and do not remove
        //                         the first entry in the Excel sheet. Removing it may result in incorrect data import.
        //                     </p>

        //                     <button
        //                         type="button"
        //                         onClick={(e) => handleExcelDownloadTemplate(e)}
        //                         className="
        //           inline-flex items-center px-3 py-1.5 text-xs 2xl:text-sm
        //           rounded-md border border-gray-300 bg-white
        //           hover:bg-gray-100 transition-colors
        //           whitespace-nowrap
        //         "
        //                     >
        //                         Download Template
        //                     </button>
        //                 </div>

        //                 {/* EXACT SAME UPLOADER UI */}
        //                 <div className="space-y-4 mt-4">
        //                     <div
        //                         onDrop={handleDrop}
        //                         onDragOver={handleDragOver}
        //                         className="
        //           border-2 border-dashed border-gray-300 rounded-lg
        //           px-4 py-6
        //           bg-gray-50
        //           hover:border-blue-400 hover:bg-blue-50/40
        //           transition-colors
        //           flex flex-col items-center justify-center text-center
        //         "
        //                     >
        //                         <p className="text-sm font-medium text-gray-800 mb-1">
        //                             Drag and drop Excel file(s) here
        //                         </p>
        //                         <p className="text-xs text-gray-500 mb-3">
        //                             or click below to browse from your device
        //                         </p>
        //                         <button
        //                             type="button"
        //                             onClick={handleBrowseClick}
        //                             className="
        //             inline-flex items-center px-3 py-1.5 text-xs 2xl:text-sm
        //             rounded-md border border-gray-300 bg-white
        //             hover:bg-gray-100
        //             transition-colors
        //           "
        //                         >
        //                             Choose files
        //                         </button>
        //                         <input
        //                             ref={excelFileInputRef}
        //                             type="file"
        //                             multiple
        //                             accept=".xls,.xlsx,.csv"
        //                             className="hidden"
        //                             onChange={(e) => {
        //                                 if (e.target.files?.length) {
        //                                     handleFilesAdded(e.target.files);
        //                                 }
        //                             }}
        //                         />
        //                     </div>

        //                     {/* Selected files list */}
        //                     {ex.files.length > 0 && (
        //                         <div>
        //                             <p className="text-xs font-medium text-gray-700 mb-2">
        //                                 Files to upload ({ex.files.length})
        //                             </p>
        //                             <div className="max-h-40 overflow-y-auto space-y-1">
        //                                 {ex.files.map((file) => (
        //                                     <div
        //                                         key={file.name}
        //                                         className="flex items-center justify-between px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs 2xl:text-sm"
        //                                     >
        //                                         <span className="truncate mr-2 text-gray-800">
        //                                             {file.name}
        //                                         </span>
        //                                         <button
        //                                             type="button"
        //                                             onClick={() => handleRemoveFile(file.name)}
        //                                             className="ml-2 text-gray-400 hover:text-red-500"
        //                                         >
        //                                             <RxCross2 className="w-3 h-3" />
        //                                         </button>
        //                                     </div>
        //                                 ))}
        //                             </div>
        //                         </div>
        //                     )}

        //                     {/* Errors / status */}
        //                     {formError.excelFiles && (
        //                         <p className="text-xs text-red-600">{formError.excelFiles}</p>
        //                     )}
        //                     {ex.error && (
        //                         <p className="text-xs text-red-600">{ex.error}</p>
        //                     )}
        //                 </div>
        //             </div>
        //         ) : null}
        //     </div>
        // );

        return (
            <div className="mt-2 border border-gray-200 rounded-lg bg-slate-50 p-4">
                <p className="text-xs 2xl:text-sm font-medium text-gray-700 mb-3">
                    Select Role Type
                </p>

                <div className="flex items-center gap-6">
                    <label className={`flex items-center gap-2 text-sm text-gray-700 ${mode === "edit" ? "opacity-70 cursor-not-allowed" : ""}`}>
                        <input
                            type="radio"
                            name="powerbiRoleType"
                            value="single"
                            checked={roleType === "single"}
                            disabled={mode === "edit"}
                            onChange={() => {
                                if (mode === "edit") return;
                                setFormData((prev) => ({ ...prev, powerbiRoleType: "single" }));
                                clearExcel();
                                setFormError((prev) => {
                                    const next = { ...prev };
                                    delete next.powerbiRoleType;
                                    delete next.dashboardRole;
                                    delete next.excelFiles;
                                    return next;
                                });
                            }}
                        />
                        Single Role
                    </label>

                    <label className={`flex items-center gap-2 text-sm text-gray-700 ${mode === "edit" ? "opacity-70 cursor-not-allowed" : ""}`}>
                        <input
                            type="radio"
                            name="powerbiRoleType"
                            value="dynamic"
                            checked={roleType === "dynamic"}
                            disabled={mode === "edit"}
                            onChange={() => {
                                if (mode === "edit") return;
                                setFormData((prev) => ({ ...prev, powerbiRoleType: "dynamic", dashboardRole: "" }));
                                setFormError((prev) => {
                                    const next = { ...prev };
                                    delete next.powerbiRoleType;
                                    delete next.dashboardRole;
                                    delete next.excelFiles;
                                    return next;
                                });
                            }}
                        />
                        Dynamic Role
                    </label>
                </div>

                {formError.powerbiRoleType ? (
                    <p className="mt-2 text-xs text-red-600">{formError.powerbiRoleType}</p>
                ) : null}

                {roleType === "single" ? (
                    <div className="mt-4">
                        <TextInput
                            id="dashboardRole"
                            name="dashboardRole"
                            label="Input Role"
                            required
                            value={formData.dashboardRole}
                            onChange={handleInputChange}
                            placeholder="Enter role (e.g. ViewerRole)"
                            error={formError.dashboardRole}
                        />
                    </div>
                ) : null}

                {roleType === "dynamic" ? (
                    <div className="mt-4">
                        {/* ===== EDIT MODE: Show existing mapping info ===== */}
                        {mode === "edit" && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                                <p className="text-sm text-gray-700 mb-2">
                                    Roles Mapping Already Saved. Upload again to re-map the roles.
                                </p>
                                <p className="text-sm text-gray-600">
                                    To see the mapped data,{" "}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const dashId =
                                                formData.dashboardId || initialValue?.id || initialValue?.dashboard_id;

                                            const safeName = (formData.dashboardName || "powerbi_roles")
                                                .replace(/[\\/:*?"<>|]/g, "_")
                                                .trim();

                                            downloadPowerbiRoles(dashId, `${safeName}.xlsx`);
                                        }}

                                        className="text-blue-600 hover:text-blue-700 underline font-medium"
                                    >
                                        click here
                                    </button>
                                </p>
                            </div>
                        )}

                        {/* ===== DOWNLOAD TEMPLATE ===== */}
                        <div className="flex items-start justify-between gap-3 mb-3">
                            <p className="text-xs text-gray-600 leading-5">
                                <span className="font-medium text-gray-700">Note:</span> Please download the template and do not remove
                                the first entry in the Excel sheet. Removing it may result in incorrect data import.
                            </p>

                            <button
                                type="button"
                                onClick={(e) => handleExcelDownloadTemplate(e)}
                                className="
                            inline-flex items-center px-3 py-1.5 text-xs 2xl:text-sm
                            rounded-md border border-gray-300 bg-white
                            hover:bg-gray-100 transition-colors
                            whitespace-nowrap
                        "
                            >
                                Download Template
                            </button>
                        </div>

                        {/* ===== FILE UPLOADER ===== */}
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

                            {/* ===== SELECTED FILES LIST ===== */}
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

                            {/* ===== ERRORS / STATUS ===== */}
                            {formError.excelFiles && (
                                <p className="text-xs text-red-600">{formError.excelFiles}</p>
                            )}
                            {ex.error && (
                                <p className="text-xs text-red-600">{ex.error}</p>
                            )}
                        </div>
                    </div>
                ) : null}
            </div>
        );

    };

    // ─────────────────────────────────────────────
    // AI step
    // ─────────────────────────────────────────────
    const renderAIStep = () => {
        const datasourceSelected = datasourceOptions.find((o) => o.value === formData.datasource) || null;
        const assetSelected = assetOptions.find((o) => String(o.value) === String(formData.assetId)) || null;
        const isAssetsDisabled = !formData.datasource;

        return (
            <div className="mt-2 border border-gray-200 rounded-lg bg-slate-50 p-4">
                <p className="text-xs 2xl:text-sm font-medium text-gray-700 mb-3">
                    AI Configuration
                </p>

                <SelectField label="Select Datasource" error={formError.datasource}>
                    <Select
                        options={datasourceOptions}
                        value={datasourceSelected}
                        onChange={handleDatasourceChange}
                        placeholder={datasourcesLoading ? "Loading datasources..." : "Select a datasource"}
                        isSearchable={false}
                        isClearable
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                        isLoading={datasourcesLoading}
                        components={{ Option: DatasourceOption, SingleValue: DatasourceSingleValue }}
                    />
                </SelectField>

                <SelectField label="Select from configured assets" error={formError.assetId}>
                    <Select
                        options={assetOptions}
                        value={assetSelected}
                        onChange={handleAssetChange}
                        placeholder={
                            isAssetsDisabled ? "Select Datasource first" : assetsLoading ? "Loading assets..." : "Select an asset"
                        }
                        isSearchable={false}
                        isClearable
                        styles={selectStyles}
                        menuPortalTarget={document.body}
                        isDisabled={isAssetsDisabled}
                        isLoading={assetsLoading}
                        noOptionsMessage={() => {
                            if (isAssetsDisabled) return "Select Datasource first";
                            return assetsLoading ? "Loading..." : "No assets found";
                        }}
                    />
                </SelectField>

                {formData.datasource && !formData.assetId ? (
                    <p className="text-xs text-gray-600 -mt-2">
                        Select an asset to enable AI mapping for this dashboard.
                    </p>
                ) : null}
            </div>
        );
    };

    // ─────────────────────────────────────────────
    // Validation
    // ─────────────────────────────────────────────
    const validateConnectStep = useCallback(() => {
        const err = {};
        if (!platformValue) {
            err.platform = "Platform is mandatory";
            return err;
        }

        if (platformValue === "domo") {
            if (!String(formData.configId || "").trim()) err.configId = "Account Name is mandatory";
            if (!formData.dashboardName?.trim()) err.dashboardName = "Dashboard Name is mandatory";
            if (!formData.dashboardEmbedId?.trim()) err.dashboardEmbedId = "Embed ID is mandatory";
        }

        if (platformValue === "tableau") {
            if (!String(formData.configId || "").trim()) err.configId = "Account Name is mandatory";
            if (!formData.dashboardName?.trim()) err.dashboardName = "Dashboard Name is mandatory";
            if (!formData.dashboardEmbedLink?.trim()) err.dashboardEmbedLink = "Tableau Embed Link is mandatory";
        }

        if (platformValue === "powerbi") {
            if (!String(formData.configId || "").trim()) err.configId = "Account Name is mandatory";
            if (!formData.dashboardName?.trim()) err.dashboardName = "Dashboard Name is mandatory";
            if (!formData.reportId?.trim()) err.reportId = "Report Id is mandatory";
            if (!formData.workspaceId?.trim()) err.workspaceId = "Workspace Id is mandatory";
        }

        return err;
    }, [platformValue, formData]);

    const validateFilteringStep = useCallback(() => {
        const err = {};
        const col = (formData.trustedAttributeColumnName || "").trim();
        const val = (formData.trustedAttributeValue || "").trim();
        const exUsers = Array.isArray(formData.excludeUsers) ? formData.excludeUsers : [];

        const enabling = isDomo ? Boolean(col || val || exUsers.length) : Boolean(col || val);

        if (enabling) {
            if (!col) err.trustedAttributeColumnName = "Filter By Column is required";
            if (!val) err.trustedAttributeValue = "Trusted Attribute is required";

            if (isDomo && exUsers.length && (!col || !val)) {
                err.excludeUsers = "Exclude Users requires Trusted Attributes enabled";
            }
        }

        return err;
    }, [formData, isDomo]);

    const validatePowerbiTypeStep = useCallback(() => {
        const err = {};
        const roleType = (formData.powerbiRoleType || "").trim();

        if (!roleType) err.powerbiRoleType = "Please select Single Role or Dynamic Role";

        if (roleType === "single") {
            if (!String(formData.dashboardRole || "").trim()) {
                err.dashboardRole = "Role is mandatory for Single Role";
            }
        }

        if (roleType === "dynamic") {
            if (mode === "create" && ex.files.length === 0) {
                err.excelFiles = "Excel file is required for Dynamic Role";
            }
            if (ex.files.length > 1) {
                err.excelFiles = "Only one file can be uploaded.";
            }
            if (ex.error) {
                err.excelFiles = ex.error;
            }
        }

        return err;
    }, [formData, mode, ex.files.length, ex.error]);

    const validateAIStep = useCallback(() => {
        const err = {};
        const ds = (formData.datasource || "").trim();
        const assetId = (formData.assetId || "").trim();
        if (ds && !assetId) err.assetId = "Select an asset to enable AI (required)";
        return err;
    }, [formData]);

    // ─────────────────────────────────────────────
    // Prev/Next
    // ─────────────────────────────────────────────
    const canGoPrev = useMemo(() => {
        // In edit mode, don't allow going back from Connect (step 1) to Platform (step 0)
        if (mode === "edit" && activeStep <= 1) return false;
        return activeStep > 0;
    }, [mode, activeStep]);

    const canGoNext = useMemo(() => {
        if (activeStep === steps.length - 1) return false;
        if (activeStep === 0) return !!selectedPlatform;
        return true;
    }, [activeStep, steps.length, selectedPlatform]);

    const handlePrev = () => {
        if (!canGoPrev || isSubmitting) return;
        setActiveStep((s) => Math.max(0, s - 1));
    };

    const handleNext = () => {
        if (!canGoNext || isSubmitting) return;

        if (activeStep === 0 && !selectedPlatform) {
            setFormError({ platform: "Platform is mandatory" });
            return;
        }

        if (activeStep === 1) {
            const err = validateConnectStep();
            if (Object.keys(err).length) {
                setFormError(err);
                return;
            }
            setFormError({});
        }

        if (activeStep === 2) {
            const err = platformValue === "powerbi" ? validatePowerbiTypeStep() : validateFilteringStep();
            if (Object.keys(err).length) {
                setFormError((prev) => ({ ...prev, ...err }));
                return;
            }
            setFormError({});
        }

        setActiveStep((s) => Math.min(steps.length - 1, s + 1));
    };

    // ─────────────────────────────────────────────
    // Payload helpers
    // ─────────────────────────────────────────────


    const computeTrustedEnabled = useCallback(() => {
        const col = (formData.trustedAttributeColumnName || "").trim();
        const val = (formData.trustedAttributeValue || "").trim();
        const exUsers = Array.isArray(formData.excludeUsers) ? formData.excludeUsers : [];

        if (isDomo) return Boolean(col && val) || exUsers.length > 0;
        // Tableau: no exclude users
        return Boolean(col && val);
    }, [formData, isDomo]);

    const computeAiEnabled = () => (formData.assetId ? 1 : 0);

    // DOMO
    const buildDomoCreatePayload = () => {
        const col = (formData.trustedAttributeColumnName || "").trim();
        const val = (formData.trustedAttributeValue || "").trim();
        const exUsers = Array.isArray(formData.excludeUsers) ? formData.excludeUsers : [];

        const ai_is_enabled = computeAiEnabled();

        return {
            dashboardName: (formData.dashboardName || "").trim(),
            dashboardEmbedId: (formData.dashboardEmbedId || "").trim(),
            configId: Number(formData.configId),

            ...(col ? { trustedAttributeColumnName: col } : {}),
            ...(val ? { trustedAttributeValue: val } : {}),
            ...(exUsers.length ? { excludeUsers: exUsers.map((u) => ({ value: Number(u.value) })) } : {}),

            ai_is_enabled,
            ...(ai_is_enabled ? { databasePlatform: normalizeDatasource(formData.datasource) } : {}),
            ...(ai_is_enabled ? { assetId: String(formData.assetId) } : {}),
        };
    };

    const buildDomoEditPayload = () => {
        const col = (formData.trustedAttributeColumnName || "").trim();
        const val = (formData.trustedAttributeValue || "").trim();
        const exUsers = Array.isArray(formData.excludeUsers) ? formData.excludeUsers : [];

        const isTrustedChecked = computeTrustedEnabled();
        const ai_is_enabled = computeAiEnabled();

        return {
            dashboardName: (formData.dashboardName || "").trim(),
            dashboardEmbedId: (formData.dashboardEmbedId || "").trim(),

            isTrustedChecked,
            trustedAttributeColumnName: isTrustedChecked ? col : "",
            trustedAttributeValue: isTrustedChecked ? val : "",
            excludeUsers: isTrustedChecked ? exUsers.map((u) => ({ value: Number(u.value) })) : [],

            ai_is_enabled,
            ...(ai_is_enabled ? { databasePlatform: normalizeDatasource(formData.datasource) } : {}),
            ...(ai_is_enabled ? { assetId: String(formData.assetId) } : { assetId: null }),

            configId: formData.configId ? Number(formData.configId) : null,
        };
    };

    // TABLEAU
    const buildTableauCreatePayload = () => {
        const col = (formData.trustedAttributeColumnName || "").trim();
        const val = (formData.trustedAttributeValue || "").trim();

        const ai_is_enabled = computeAiEnabled();

        return {
            dashboardName: (formData.dashboardName || "").trim(),
            dashboardEmbedLink: (formData.dashboardEmbedLink || "").trim(),
            configId: Number(formData.configId),

            ...(col ? { trustedAttributeColumnName: col } : {}),
            ...(val ? { trustedAttributeValue: val } : {}),

            ai_is_enabled,
            ...(ai_is_enabled ? { databasePlatform: normalizeDatasource(formData.datasource) } : {}),
            ...(ai_is_enabled ? { assetId: String(formData.assetId) } : {}),
        };
    };

    const buildTableauEditPayload = () => {
        const col = (formData.trustedAttributeColumnName || "").trim();
        const val = (formData.trustedAttributeValue || "").trim();

        const isTrustedChecked = computeTrustedEnabled();
        const ai_is_enabled = computeAiEnabled();

        return {
            dashboardName: (formData.dashboardName || "").trim(),
            dashboardEmbedLink: (formData.dashboardEmbedLink || "").trim(),

            isTrustedChecked,
            trustedAttributeColumnName: isTrustedChecked ? col : "",
            trustedAttributeValue: isTrustedChecked ? val : "",
            excludeUsers: [],

            ai_is_enabled,
            ...(ai_is_enabled ? { databasePlatform: normalizeDatasource(formData.datasource) } : {}),
            ...(ai_is_enabled ? { assetId: String(formData.assetId) } : { assetId: null }),

            configId: formData.configId ? Number(formData.configId) : null,
        };
    };

    // POWERBI
    const buildPowerbiSinglePayload = () => {
        const ai_is_enabled = computeAiEnabled();

        return {
            dashboardName: (formData.dashboardName || "").trim(),
            reportId: (formData.reportId || "").trim(),
            workspaceId: (formData.workspaceId || "").trim(),
            dashboardRole: (formData.dashboardRole || "").trim(),
            configId: formData.configId ? Number(formData.configId) : null,

            ai_is_enabled,
            ...(ai_is_enabled ? { databasePlatform: normalizeDatasource(formData.datasource) } : {}),
            ...(ai_is_enabled ? { assetId: String(formData.assetId) } : {}),
        };
    };

    const buildPowerbiDynamicFormData = () => {
        const ai_is_enabled = computeAiEnabled();

        const jsonData = {
            dashboardName: (formData.dashboardName || "").trim(),
            reportId: (formData.reportId || "").trim(),
            workspaceId: (formData.workspaceId || "").trim(),
            configId: formData.configId ? Number(formData.configId) : null,

            ai_is_enabled,
            ...(ai_is_enabled ? { databasePlatform: normalizeDatasource(formData.datasource) } : {}),
            ...(ai_is_enabled ? { assetId: String(formData.assetId) } : {}),
        };

        const fd = new FormData();
        fd.append("jsonData", JSON.stringify(jsonData));
        fd.append("configId", String(formData.configId || ""));
        if (ex.files?.[0]) fd.append("excel", ex.files[0]);
        return fd;
    };

    // ─────────────────────────────────────────────
    // Submit
    // ─────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        // allow Save on Filtering/Type (step 2) or AI (step 3)
        if (activeStep < 2) return;

        const connectErr = validateConnectStep();
        if (Object.keys(connectErr).length) {
            setFormError(connectErr);
            setActiveStep(1);
            return;
        }

        if (platformValue === "powerbi") {
            const typeErr = validatePowerbiTypeStep();
            if (Object.keys(typeErr).length) {
                setFormError((prev) => ({ ...prev, ...typeErr }));
                setActiveStep(2);
                return;
            }
        } else {
            const filterErr = validateFilteringStep();
            if (Object.keys(filterErr).length) {
                setFormError((prev) => ({ ...prev, ...filterErr }));
                setActiveStep(2);
                return;
            }
        }

        // validate AI only if user is actually on AI step
        if (activeStep === 3) {
            const aiErr = validateAIStep();
            if (Object.keys(aiErr).length) {
                setFormError((prev) => ({ ...prev, ...aiErr }));
                return;
            }
        }

        setIsSubmitting(true);
        setFormError({});

        try {
            // DOMO
            if (platformValue === "domo") {
                if (mode === "edit") {
                    const dashboardId = formData.dashboardId || initialValue?.id || initialValue?.dashboard_id;
                    if (!dashboardId) {
                        enqueueSnackbar("Missing dashboard id for edit", { variant: "error" });
                        setIsSubmitting(false);
                        return;
                    }

                    const payload = buildDomoEditPayload();
                    await axios.put(`${baseURL}/editDomoDashboard/${dashboardId}`, payload);
                    enqueueSnackbar("Dashboard updated successfully", { variant: "success" });
                } else {
                    const payload = buildDomoCreatePayload();
                    await axios.post(`${baseURL}/saveDashboardForDomo`, payload);
                    enqueueSnackbar("Dashboard created successfully", { variant: "success" });
                }

                onSaved?.();
                handleClose();
                return;
            }

            // TABLEAU
            if (platformValue === "tableau") {
                if (mode === "edit") {
                    const dashboardId = formData.dashboardId || initialValue?.id || initialValue?.dashboard_id;
                    if (!dashboardId) {
                        enqueueSnackbar("Missing dashboard id for edit", { variant: "error" });
                        setIsSubmitting(false);
                        return;
                    }

                    const payload = buildTableauEditPayload();
                    await axios.put(`${baseURL}/editTableauDashboard/${dashboardId}`, payload);
                    enqueueSnackbar("Dashboard updated successfully", { variant: "success" });
                } else {
                    const payload = buildTableauCreatePayload();
                    await axios.post(`${baseURL}/saveDashboardForTableau`, payload);
                    enqueueSnackbar("Dashboard created successfully", { variant: "success" });
                }

                onSaved?.();
                handleClose();
                return;
            }

            // POWERBI
            if (platformValue === "powerbi") {
                const dashboardId = formData.dashboardId || initialValue?.id || initialValue?.dashboard_id;
                const roleType = formData.powerbiRoleType || "single";
                const hasFile = ex.files.length > 0;

                if (roleType === "single") {
                    const payload = buildPowerbiSinglePayload();

                    if (mode === "edit") {
                        if (!dashboardId) {
                            enqueueSnackbar("Missing dashboard id for edit", { variant: "error" });
                            setIsSubmitting(false);
                            return;
                        }

                        // include both keys for backward compatibility
                        const editPayload = {
                            ...payload,
                            powerbiDashboardName: payload.dashboardName,
                        };

                        await axios.put(`${baseURL}/editDashboardForPowerbi/${dashboardId}`, editPayload);
                        enqueueSnackbar("Dashboard updated successfully", { variant: "success" });
                    } else {
                        await axios.post(`${baseURL}/saveDashboardForPowerbi`, payload);
                        enqueueSnackbar("Dashboard created successfully", { variant: "success" });
                    }

                    onSaved?.();
                    handleClose();
                    return;
                }

                // dynamic role
                if (mode === "edit") {
                    if (!dashboardId) {
                        enqueueSnackbar("Missing dashboard id for edit", { variant: "error" });
                        setIsSubmitting(false);
                        return;
                    }

                    // If file chosen -> multipart update; else JSON update (keeps old role mapping)
                    if (hasFile) {
                        const fd = buildPowerbiDynamicFormData();
                        await axios.put(`${baseURL}/editDashboardForPowerbi/${dashboardId}`, fd, {
                            headers: { "Content-Type": "multipart/form-data" },
                        });
                    } else {
                        // no excel update, still allow updating basics + AI
                        const ai_is_enabled = computeAiEnabled();
                        const json = {
                            dashboardName: (formData.dashboardName || "").trim(),
                            reportId: (formData.reportId || "").trim(),
                            workspaceId: (formData.workspaceId || "").trim(),
                            configId: formData.configId ? Number(formData.configId) : null,
                            ai_is_enabled,
                            ...(ai_is_enabled ? { databasePlatform: normalizeDatasource(formData.datasource) } : {}),
                            ...(ai_is_enabled ? { assetId: String(formData.assetId) } : {}),
                        };
                        await axios.put(`${baseURL}/editDashboardForPowerbi/${dashboardId}`, json);
                    }

                    enqueueSnackbar("Dashboard updated successfully", { variant: "success" });
                    onSaved?.();
                    handleClose();
                    return;
                }

                // create dynamic role (multipart)
                const fd = buildPowerbiDynamicFormData();
                await axios.post(`${baseURL}/saveDashboardForPowerbi`, fd, {
                    headers: { "Content-Type": "multipart/form-data" },
                });

                enqueueSnackbar("Dashboard created successfully", { variant: "success" });
                onSaved?.();
                handleClose();
                return;
            }

            enqueueSnackbar("Unknown platform", { variant: "error" });
        } catch (err) {
            console.error("[DashboardAddModal] save error:", err);
            enqueueSnackbar(err?.response?.data?.message || "Failed to save dashboard", { variant: "error" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderStepBody = () => {
        if (activeStep === 0) return null;
        if (activeStep === 1) return renderConnectInputs();
        if (activeStep === 2) return isPowerbi ? renderPowerbiTypeStep() : renderFilteringStep();
        return renderAIStep();
    };

    if (!isOpen) return null;
    const isSavableStep = activeStep >= 2; // Filtering/Type or AI

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
         
        >
            <div
                className="
          bg-white rounded-lg shadow-xl
          w-full max-w-lg 2xl:max-w-xl
          max-h-[500px] 2xl:max-h-[700px]
          flex flex-col overflow-hidden
        "
            >
                <div className="px-6 py-4 border-b flex items-center justify-between flex-shrink-0">
                    <h2 className="text-base 2xl:text-lg font-medium">
                        {mode === "edit" ? "Edit Dashboard" : "Add New Dashboard"}
                    </h2>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                    >
                        <RxCross2 className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0" noValidate>
                    <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto">
                        <div className="pb-2">
                            <Stepper steps={steps} activeIndex={activeStep} />
                        </div>

                        {/* Platform select (always visible) */}
                        <div className="space-y-1">
                            <label
                                className="block mb-2 text-sm font-medium text-gray-700"
                                htmlFor="dashboard-platform-select"
                            >
                                Select Platform
                            </label>
                            <div className="mt-1.5">
                                <Select
                                    inputId="dashboard-platform-select"
                                    options={platformOptions}
                                    value={selectedPlatform}
                                    onChange={handlePlatformChange}
                                    placeholder="Select a platform"
                                    isSearchable={false}
                                    components={{ Option: PlatformOption, SingleValue: PlatformSingleValue }}
                                    styles={selectStyles}
                                    menuPortalTarget={document.body}
                                    isDisabled={mode === "edit"}
                                />
                            </div>
                            {formError.platform && <p className="mt-1 text-xs text-red-600">{formError.platform}</p>}
                        </div>

                        {renderStepBody()}
                    </div>

                    <div className="px-6 py-4 border-t flex items-center justify-between gap-3 flex-shrink-0">
                        {activeStep !== 0 && (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handlePrev}
                                    disabled={!canGoPrev || isSubmitting}
                                    className="
                    inline-flex items-center gap-2
                    px-3 py-2 rounded-md
                    border border-gray-200 bg-white
                    text-gray-700 text-sm
                    hover:bg-gray-50
                    disabled:opacity-60
                  "
                                >
                                    <TbChevronLeft className="w-4 h-4" />
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    onClick={handleNext}
                                    disabled={!canGoNext || isSubmitting}
                                    className="
                    inline-flex items-center gap-2
                    px-3 py-2 rounded-md
                    border border-[var(--brand-button-primary-bg)]
                    bg-white
                    text-[var(--brand-button-primary-bg)]
                    text-sm
                    hover:bg-[var(--brand-button-bg-hover-one)]
                    disabled:opacity-60
                  "
                                >
                                    Next
                                    <TbChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isSubmitting}
                                className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm text-gray-800 disabled:opacity-60"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={isSubmitting || !selectedPlatform || !isSavableStep}
                                className="
                  bg-[var(--brand-button-primary-bg)]
                  hover:bg-[var(--brand-button-bg-hover-two)]
                  text-white px-4 py-2 rounded-md text-sm
                  font-medium disabled:opacity-60
                "
                            >
                                {isSubmitting ? "Saving..." : mode === "edit" ? "Update" : "Save"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DashboardAddModal;
