import React, {
  useCallback,
  useMemo,
  useState,
  useEffect,
  useContext,
} from "react";
import Select, { components } from "react-select";
import axios from "axios";
import { useSnackbar } from "notistack";



import {
  TbSettingsCode,
  TbPlus,
  TbChevronRight,
  TbChevronLeft,
  TbInfoCircle,
  TbEye,
  TbEyeOff,
  TbChevronsLeft, // ⬅️ add this
  TbChevronsRight,
  RxCross2,
} from "../../icons/Icons.jsx";

import BiPlatforms from "./BiPlatforms.jsx";
import Databases from "./Databases.jsx";

import PowerBi from "../../assets/powerbi.png";
import tableau from "../../assets/tableau.png";
import Domo from "../../assets/domo.png";
import Snowflake from "../../assets/snowflake.png";
import MySQL from "../../assets/mysqllogo3.png";
import MsSQL from "../../assets/MsSql.png";
import Lakehouse from "../../assets/lakehouse.png";
import Clickhouse from "../../assets/clickhouse_logo.png";

import { baseURL } from "../../constants";
import Pagination from "../../utils/Pagination.jsx";
import { FeatureContext } from "../../context/FeatureContext.jsx";

// ─────────────────────────────────────────────────────────────
// Platform metadata
// ─────────────────────────────────────────────────────────────

const BI_PLATFORMS = [
  { value: "domo", label: "Domo", icon: Domo },
  { value: "powerbi", label: "Power BI", icon: PowerBi },
  { value: "tableau", label: "Tableau", icon: tableau },
];

const DB_PLATFORMS = [
  { value: "snowflake", label: "Snowflake", icon: Snowflake },
  { value: "mysql", label: "MySQL", icon: MySQL },
  { value: "mssql", label: "MS SQL", icon: MsSQL },
  { value: "lakehouse", label: "Lakehouse", icon: Lakehouse },
  { value: "clickhouse", label: "Clickhouse", icon: Clickhouse },
];

// Optional mapping in case your feature keys differ
const BI_PLATFORM_FEATURE_KEYS = {
  domo: "domo",
  powerbi: "powerbi",
  tableau: "tableau",
};

const DB_PLATFORM_FEATURE_KEYS = {
  snowflake: "snowflake",
  mysql: "mysql",
  mssql: "mssql",
  lakehouse: "lakehouse",
  clickhouse: "clickhouse",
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

// ─────────────────────────────────────────────────────────────
// Shared secure input (with eye toggle)
// ─────────────────────────────────────────────────────────────

const SecureInput = ({
  id,
  name,
  label,
  required,
  value,
  onChange,
  placeholder,
  error,
}) => {
  const [visible, setVisible] = useState(false); // default masked

  return (
    <div className="mb-5">
      <label
        htmlFor={id}
        className="block mb-2 text-sm font-medium text-gray-700"
      >
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete="off"
          value={value || ""}
          onChange={onChange}
          placeholder={placeholder}
          className="block w-full px-4 pr-10 py-2  text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 z-10"
        >
          {visible ? (
            <TbEyeOff className="w-4 h-4" />
          ) : (
            <TbEye className="w-4 h-4" />
          )}
        </button>
      </div>
      {error && (
        <div className="flex items-center mt-1 text-xs text-red-600">
          <TbInfoCircle className="mr-2" size={18} />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

const Configure = ({ section = "biPlatforms" }) => {
  const { enqueueSnackbar } = useSnackbar();



  const featureCtx = useContext(FeatureContext) || {};
  const featureObject =
    featureCtx && typeof featureCtx === "object"
      ? featureCtx.featureObject || featureCtx
      : {};

  /**
   * BI feature flags (from Embed.DOMO / Embed.PowerBi / Embed.Tableau)
   */
  const embedRaw = featureObject?.Embed || featureObject?.embed;
  let embedBiConfig = null;

  if (embedRaw === false) {
    // Category collapsed to false => all BI platforms disabled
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

  /**
   * DB feature flags (from "AI Chat" category)
   */
  const aiChatRaw =
    featureObject?.["AI Chat"] ||
    featureObject?.AIChat ||
    featureObject?.aiChat ||
    null;

  let aiChatDbConfig = null;

  if (aiChatRaw === false) {
    // Category collapsed to false => all DB platforms disabled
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

  /**
   * Final configs used by the rest of the component
   * - Prefer explicit biPlatforms/bi/BI if present
   * - Else use normalized Embed / AI Chat mappings
   * - Else fall back to whole object (legacy)
   */
  const biFeatureConfig =
    (featureObject &&
      (featureObject.biPlatforms || featureObject.bi || featureObject.BI)) ||
    embedBiConfig ||
    featureObject;

  const dbFeatureConfig =
    (featureObject &&
      (featureObject.databases || featureObject.db || featureObject.DB)) ||
    aiChatDbConfig ||
    featureObject;


  const availableBiPlatforms = useMemo(() => {
    if (!biFeatureConfig || typeof biFeatureConfig !== "object") {
      return BI_PLATFORMS;
    }

    return BI_PLATFORMS.filter((p) => {
      const key = BI_PLATFORM_FEATURE_KEYS[p.value] || p.value;
      const val = biFeatureConfig[key];
      // if flag not provided, treat as enabled
      if (val === undefined) return true;
      return !!val;
    });
  }, [biFeatureConfig]);

  const availableDbPlatforms = useMemo(() => {
    if (!dbFeatureConfig || typeof dbFeatureConfig !== "object") {
      return DB_PLATFORMS;
    }

    return DB_PLATFORMS.filter((p) => {
      const key = DB_PLATFORM_FEATURE_KEYS[p.value] || p.value;
      const val = dbFeatureConfig[key];
      if (val === undefined) return true;
      return !!val;
    });
  }, [dbFeatureConfig]);

  const hasAnyBiPlatforms = availableBiPlatforms.length > 0;
  const hasAnyDbPlatforms = availableDbPlatforms.length > 0;
  const currentSectionHasPlatforms =
    section === "databases" ? hasAnyDbPlatforms : hasAnyBiPlatforms;

  // Add / Edit modal state
  const [mode, setMode] = useState("create"); // "create" | "edit"
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState({});
  const [refreshToken, setRefreshToken] = useState(0);
  const [editingMeta, setEditingMeta] = useState(null); // { section, platform, configId }

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteRelations, setDeleteRelations] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteMeta, setDeleteMeta] = useState(null); // { section, platform, configId, flags, label }

  // pagination (10 tiles per page)
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    // reset page when switching between BI / Databases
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

  // Keep currently selected platform available in the dropdown even
  // if the feature is now disabled, so editing existing configs still works.
  const biPlatformOptionsForSelect = useMemo(() => {
    let options = availableBiPlatforms;
    if (
      mode === "edit" &&
      selectedPlatform &&
      !options.some((o) => o.value === selectedPlatform.value)
    ) {
      options = [...options, selectedPlatform];
    }
    return options;
  }, [availableBiPlatforms, mode, selectedPlatform]);

  const dbPlatformOptionsForSelect = useMemo(() => {
    let options = availableDbPlatforms;
    if (
      mode === "edit" &&
      selectedPlatform &&
      !options.some((o) => o.value === selectedPlatform.value)
    ) {
      options = [...options, selectedPlatform];
    }
    return options;
  }, [availableDbPlatforms, mode, selectedPlatform]);

  // ─────────────────────────────────────────────────────────────
  // Add / Edit modal open/close
  // ─────────────────────────────────────────────────────────────

  const handleOpenModal = () => {
    setMode("create");
    setIsModalOpen(true);
    setSelectedPlatform(null);
    setFormData({});
    setFormError({});
    setEditingMeta(null);
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setSelectedPlatform(null);
    setFormData({});
    setFormError({});
    setMode("create");
    setEditingMeta(null);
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
  };

  // ─────────────────────────────────────────────────────────────
  // OPEN EDIT MODE FROM CHILDREN
  // payload: { section, platform, config }
  // ─────────────────────────────────────────────────────────────

  const handleOpenEditModal = useCallback((payload) => {
    if (!payload) return;
    const { section: sec, platform, config } = payload;
    if (!platform || !config) return;

    const platformList = sec === "databases" ? DB_PLATFORMS : BI_PLATFORMS;
    const selected = platformList.find((p) => p.value === platform) || null;

    const nextForm = {};

    if (sec === "biPlatforms") {
      const accountName = config.account_name || config.accountName || "";
      nextForm.accountName = accountName;

      if (platform === "domo") {
        nextForm.adminClientId =
          config.admin_client_id || config.adminClientId || "";
        nextForm.adminClientSecret =
          config.admin_client_secret || config.adminClientSecret || "";
      } else if (platform === "powerbi") {
        nextForm.adminClientId =
          config.admin_client_id || config.adminClientId || "";
        nextForm.adminClientSecret =
          config.admin_client_secret || config.adminClientSecret || "";
        nextForm.adminTenantId =
          config.admin_tenant_id || config.adminTenantId || "";
      } else if (platform === "tableau") {
        nextForm.appClientId = config.app_client_id || config.appClientId || "";
        nextForm.appSecretId = config.app_secret_id || config.appSecretId || "";
        nextForm.appSecretValue =
          config.app_secret_value || config.appSecretValue || "";
        nextForm.adminUsername =
          config.admin_username || config.adminUsername || "";
      }
    } else {
      // databases
      if (platform === "snowflake") {
        nextForm.username = config.username || "";
        nextForm.password = config.password || "";
        nextForm.accountId = config.account_id || config.accountId || "";
      } else if (platform === "mysql") {
        nextForm.username = config.username || "";
        nextForm.password = config.password || "";
        nextForm.host = config.host || "";
      } else if (platform === "mssql") {
        nextForm.username = config.username || "";
        nextForm.password = config.password || "";
        nextForm.serverName = config.server_name || config.serverName || "";
      } else if (platform === "lakehouse") {
        nextForm.azure_client_id =
          config.azure_client_id || config.azureClientId || "";
        nextForm.azure_client_secret =
          config.azure_client_secret || config.azureClientSecret || "";
        nextForm.sql_server = config.sql_server || config.sqlServer || "";
        nextForm.sql_database = config.sql_database || config.sqlDatabase || "";
      } else if (platform === "clickhouse") {
        nextForm.username = config.username || "";
        nextForm.password = config.password || "";
        nextForm.host = config.host || "";
      }
    }

    setMode("edit");
    setIsModalOpen(true);
    setSelectedPlatform(selected);
    setFormData(nextForm);
    setFormError({});
    setEditingMeta({
      section: sec,
      platform,
      configId: config.id,
    });
  }, []);

  // ─────────────────────────────────────────────────────────────
  // OPEN DELETE MODAL FROM CHILDREN
  // payload: { section, platform, config }
  // ─────────────────────────────────────────────────────────────

  const handleOpenDeleteModal = useCallback(
    async (payload) => {
      if (!payload) return;
      const { section: sec, platform, config } = payload;
      if (!platform || !config || !config.id) return;

      const configId = config.id;
      setIsDeleteModalOpen(true);
      setDeleteLoading(true);
      setDeleteRelations(null);
      setDeleteError(null);
      setDeleteConfirmText("");

      // Map platform -> flags + URL
      let url = "";
      let meta = {
        section: sec,
        platform,
        configId,
        name:
          sec === "biPlatforms"
            ? config.account_name || config.accountName || ""
            : config.username ||
            config.azure_client_id ||
            config.host ||
            config.server_name ||
            "",
      };

      try {
        if (sec === "biPlatforms") {
          const platformFlagMap = {
            domo: 0,
            powerbi: 1,
            tableau: 2,
          };
          const flag = platformFlagMap[platform];

          meta.dashboardPlatformFlag = flag;

          if (platform === "domo") {
            url = `${baseURL}/clientInfo/${configId}/relations`;
          } else if (platform === "powerbi") {
            url = `${baseURL}/powerbi/clientInfo/${configId}/relations`;
          } else if (platform === "tableau") {
            url = `${baseURL}/tableau/clientInfo/${configId}/relations`;
          }
        } else {
          const dbFlagMap = {
            snowflake: "Snowflake",
            mysql: "MYSQL",
            mssql: "MSSQL",
            lakehouse: "Lakehouse",
            clickhouse: "Clickhouse",
          };
          const dbFlag = dbFlagMap[platform];
          meta.databasePlatformFlag = dbFlag;

          if (platform === "snowflake") {
            url = `${baseURL}/snowflake/config/${configId}/assetRelations`;
          } else if (platform === "mysql") {
            url = `${baseURL}/mysql/config/${configId}/assetRelations`;
          } else if (platform === "mssql") {
            url = `${baseURL}/mssql/config/${configId}/assetRelations`;
          } else if (platform === "lakehouse") {
            url = `${baseURL}/lakehouse/config/${configId}/assetRelations`;
          } else if (platform === "clickhouse") {
            url = `${baseURL}/clickhouse/config/${configId}/assetRelations`;
          }
        }

        setDeleteMeta(meta);

        if (!url) {
          throw new Error("Unsupported platform for delete");
        }

        const res = await axios.get(url);
        setDeleteRelations(res.data || null);
      } catch (err) {
        console.error("[Delete] relations fetch error:", err);
        setDeleteError(
          err?.response?.data?.error ||
          err?.response?.data ||
          "Failed to load connected items."
        );
      } finally {
        setDeleteLoading(false);
      }
    },
    [setDeleteMeta]
  );

  const handleCloseDeleteModal = () => {
    if (deleteLoading) return;
    setIsDeleteModalOpen(false);
    setDeleteLoading(false);
    setDeleteRelations(null);
    setDeleteError(null);
    setDeleteConfirmText("");
    setDeleteMeta(null);
  };

  // if there are linked dashboards / assets, require "DELETE ALL"
  const requiresDeleteAll = useMemo(() => {
    if (!deleteMeta || !deleteRelations) return true; // while loading

    if (deleteMeta.section === "biPlatforms") {
      const dashboards = deleteRelations.dashboards || [];
      return dashboards.length > 0;
    }

    const assets = deleteRelations.assets || [];
    const combined = deleteRelations.combinedAssets || [];
    return assets.length > 0 || combined.length > 0;
  }, [deleteMeta, deleteRelations]);

  const handleDeleteConfirmInputChange = (e) => {
    setDeleteConfirmText(e.target.value);
  };

  const canDeleteNow =
    !deleteLoading &&
    (!requiresDeleteAll ||
      deleteConfirmText.trim().toUpperCase() === "DELETE ALL");

  // ─────────────────────────────────────────────────────────────
  // Dynamic fields for Add/Edit modal (unchanged logic)
  // ─────────────────────────────────────────────────────────────

  const renderBiPlatformFields = () => {
    if (!selectedPlatform) return null;
    const { value } = selectedPlatform;

    const accountNameField = (
      <div className="mb-5">
        <label
          htmlFor="accountName"
          className="block mb-2 text-sm font-medium text-gray-700"
        >
          Account name <span className="text-red-600">*</span>
        </label>
        <input
          id="accountName"
          name="accountName"
          type="text"
          autoComplete="off"
          value={formData.accountName || ""}
          onChange={handleInputChange}
          className="block w-full px-4 py-2  text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
          placeholder="e.g. Marketing Domo Account"
        />
        {formError.accountName && (
          <div className="flex items-center mt-1 text-xs text-red-600">
            <TbInfoCircle className="mr-2" size={18} />
            <p>{formError.accountName}</p>
          </div>
        )}
      </div>
    );

    if (value === "domo") {
      return (
        <>
          {accountNameField}
          <SecureInput
            id="adminClientId"
            name="adminClientId"
            label="Admin Client ID"
            required
            value={formData.adminClientId}
            onChange={handleInputChange}
            placeholder="Enter Admin Client ID"
            error={formError.adminClientId}
          />
          <SecureInput
            id="adminClientSecret"
            name="adminClientSecret"
            label="Admin Client Secret"
            required
            value={formData.adminClientSecret}
            onChange={handleInputChange}
            placeholder="Enter Admin Client Secret"
            error={formError.adminClientSecret}
          />
        </>
      );
    }

    if (value === "powerbi") {
      return (
        <>
          {accountNameField}
          <SecureInput
            id="adminClientId"
            name="adminClientId"
            label="Admin Client ID"
            required
            value={formData.adminClientId}
            onChange={handleInputChange}
            placeholder="Enter Admin Client ID"
            error={formError.adminClientId}
          />
          <SecureInput
            id="adminClientSecret"
            name="adminClientSecret"
            label="Admin Client Secret"
            required
            value={formData.adminClientSecret}
            onChange={handleInputChange}
            placeholder="Enter Admin Client Secret"
            error={formError.adminClientSecret}
          />
          <SecureInput
            id="adminTenantId"
            name="adminTenantId"
            label="Admin Tenant ID"
            required
            value={formData.adminTenantId}
            onChange={handleInputChange}
            placeholder="Enter Admin Tenant ID"
            error={formError.adminTenantId}
          />
        </>
      );
    }

    if (value === "tableau") {
      return (
        <>
          {accountNameField}
          <SecureInput
            id="appClientId"
            name="appClientId"
            label="App Client ID"
            required
            value={formData.appClientId}
            onChange={handleInputChange}
            placeholder="Enter App Client ID"
            error={formError.appClientId}
          />
          <SecureInput
            id="appSecretId"
            name="appSecretId"
            label="App Secret ID"
            required
            value={formData.appSecretId}
            onChange={handleInputChange}
            placeholder="Enter App Secret ID"
            error={formError.appSecretId}
          />
          <SecureInput
            id="appSecretValue"
            name="appSecretValue"
            label="App Secret Value"
            required
            value={formData.appSecretValue}
            onChange={handleInputChange}
            placeholder="Enter App Secret Value"
            error={formError.appSecretValue}
          />
          <SecureInput
            id="adminUsername"
            name="adminUsername"
            label="Admin Username"
            required
            value={formData.adminUsername}
            onChange={handleInputChange}
            placeholder="Enter Admin Username"
            error={formError.adminUsername}
          />
        </>
      );
    }

    return null;
  };

  const renderDatabaseFields = () => {
    if (!selectedPlatform) return null;
    const { value } = selectedPlatform;

    if (value === "snowflake") {
      return (
        <>
          <SecureInput
            id="username"
            name="username"
            label="Username"
            required
            value={formData.username}
            onChange={handleInputChange}
            placeholder="Enter username"
            error={formError.username}
          />
          <SecureInput
            id="password"
            name="password"
            label="Password"
            required
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter password"
            error={formError.password}
          />
          <SecureInput
            id="accountId"
            name="accountId"
            label="Account ID"
            required
            value={formData.accountId}
            onChange={handleInputChange}
            placeholder="Enter Account ID"
            error={formError.accountId}
          />
        </>
      );
    }

    if (value === "mysql") {
      return (
        <>
          <SecureInput
            id="username"
            name="username"
            label="Username"
            required
            value={formData.username}
            onChange={handleInputChange}
            placeholder="Enter username"
            error={formError.username}
          />
          <SecureInput
            id="password"
            name="password"
            label="Password"
            required
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter password"
            error={formError.password}
          />
          <SecureInput
            id="host"
            name="host"
            label="Host"
            required
            value={formData.host}
            onChange={handleInputChange}
            placeholder="Enter host"
            error={formError.host}
          />
        </>
      );
    }

    if (value === "mssql") {
      return (
        <>
          <SecureInput
            id="username"
            name="username"
            label="Username"
            required
            value={formData.username}
            onChange={handleInputChange}
            placeholder="Enter username"
            error={formError.username}
          />
          <SecureInput
            id="password"
            name="password"
            label="Password"
            required
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter password"
            error={formError.password}
          />
          <SecureInput
            id="serverName"
            name="serverName"
            label="Server name"
            required
            value={formData.serverName}
            onChange={handleInputChange}
            placeholder="Enter server name"
            error={formError.serverName}
          />
        </>
      );
    }

    if (value === "lakehouse") {
      return (
        <>
          <SecureInput
            id="azure_client_id"
            name="azure_client_id"
            label="Azure Client ID"
            required
            value={formData.azure_client_id}
            onChange={handleInputChange}
            placeholder="Enter Azure Client ID"
            error={formError.azure_client_id}
          />
          <SecureInput
            id="azure_client_secret"
            name="azure_client_secret"
            label="Azure Client Secret"
            required
            value={formData.azure_client_secret}
            onChange={handleInputChange}
            placeholder="Enter Azure Client Secret"
            error={formError.azure_client_secret}
          />
          <SecureInput
            id="sql_server"
            name="sql_server"
            label="SQL Server"
            required
            value={formData.sql_server}
            onChange={handleInputChange}
            placeholder="Enter SQL server"
            error={formError.sql_server}
          />
          <SecureInput
            id="sql_database"
            name="sql_database"
            label="SQL Database"
            required
            value={formData.sql_database}
            onChange={handleInputChange}
            placeholder="Enter SQL database"
            error={formError.sql_database}
          />
        </>
      );
    }

    if (value === "clickhouse") {
      return (
        <>
          <SecureInput
            id="username"
            name="username"
            label="Username"
            required
            value={formData.username}
            onChange={handleInputChange}
            placeholder="Enter username"
            error={formError.username}
          />
          <SecureInput
            id="password"
            name="password"
            label="Password"
            required
            value={formData.password}
            onChange={handleInputChange}
            placeholder="Enter password"
            error={formError.password}
          />
          <SecureInput
            id="host"
            name="host"
            label="Host"
            required
            value={formData.host}
            onChange={handleInputChange}
            placeholder="Enter host"
            error={formError.host}
          />
        </>
      );
    }

    return null;
  };

  const renderPlatformSpecificFields = () => {
    if (!selectedPlatform) return null;
    if (
      (mode === "edit" && editingMeta?.section === "databases") ||
      (mode === "create" && section === "databases")
    ) {
      return renderDatabaseFields();
    }
    return renderBiPlatformFields();
  };

  // ─────────────────────────────────────────────────────────────
  // Add/Edit submit handler (create + update)
  // ─────────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = {};

    const effectiveSection =
      mode === "edit" && editingMeta?.section ? editingMeta.section : section;

    if (!selectedPlatform) {
      err.platform = "Platform is mandatory";
    } else {
      const { value } = selectedPlatform;

      if (effectiveSection === "biPlatforms") {
        if (!formData.accountName || !formData.accountName.trim()) {
          err.accountName = "Account name is mandatory";
        }

        if (value === "domo") {
          if (!formData.adminClientId?.trim())
            err.adminClientId = "Admin Client ID is mandatory";
          if (!formData.adminClientSecret?.trim())
            err.adminClientSecret = "Admin Client Secret is mandatory";
        } else if (value === "powerbi") {
          if (!formData.adminClientId?.trim())
            err.adminClientId = "Admin Client ID is mandatory";
          if (!formData.adminClientSecret?.trim())
            err.adminClientSecret = "Admin Client Secret is mandatory";
          if (!formData.adminTenantId?.trim())
            err.adminTenantId = "Admin Tenant ID is mandatory";
        } else if (value === "tableau") {
          if (!formData.appClientId?.trim())
            err.appClientId = "App Client ID is mandatory";
          if (!formData.appSecretId?.trim())
            err.appSecretId = "App Secret ID is mandatory";
          if (!formData.appSecretValue?.trim())
            err.appSecretValue = "App Secret Value is mandatory";
          if (!formData.adminUsername?.trim())
            err.adminUsername = "Admin Username is mandatory";
        }
      } else {
        // Databases
        if (value === "snowflake") {
          if (!formData.username?.trim())
            err.username = "Username is mandatory";
          if (!formData.password?.trim())
            err.password = "Password is mandatory";
          if (!formData.accountId?.trim())
            err.accountId = "Account ID is mandatory";
        } else if (value === "mysql") {
          if (!formData.username?.trim())
            err.username = "Username is mandatory";
          if (!formData.password?.trim())
            err.password = "Password is mandatory";
          if (!formData.host?.trim()) err.host = "Host is mandatory";
        } else if (value === "mssql") {
          if (!formData.username?.trim())
            err.username = "Username is mandatory";
          if (!formData.password?.trim())
            err.password = "Password is mandatory";
          if (!formData.serverName?.trim())
            err.serverName = "Server name is mandatory";
        } else if (value === "lakehouse") {
          if (!formData.azure_client_id?.trim())
            err.azure_client_id = "Azure Client ID is mandatory";
          if (!formData.azure_client_secret?.trim())
            err.azure_client_secret = "Azure Client Secret is mandatory";
          if (!formData.sql_server?.trim())
            err.sql_server = "SQL Server is mandatory";
          if (!formData.sql_database?.trim())
            err.sql_database = "SQL Database is mandatory";
        } else if (value === "clickhouse") {
          if (!formData.username?.trim())
            err.username = "Username is mandatory";
          if (!formData.password?.trim())
            err.password = "Password is mandatory";
          if (!formData.host?.trim()) err.host = "Host is mandatory";
        }
      }
    }

    if (Object.keys(err).length > 0) {
      setFormError(err);
      return;
    }

    setFormError({});
    setIsSubmitting(true);

    try {
      const { value } = selectedPlatform;
      let url = "";
      let payload = {};
      const method = mode === "edit" ? "put" : "post";

      const isBi = effectiveSection === "biPlatforms";

      if (isBi) {
        if (value === "domo") {
          url =
            mode === "edit"
              ? `${baseURL}/updateClientConfiguration`
              : `${baseURL}/saveClientConfiguration`;
          payload = {
            adminClientId: formData.adminClientId.trim(),
            adminClientSecret: formData.adminClientSecret.trim(),
            accountName: formData.accountName.trim(),
          };
        } else if (value === "powerbi") {
          url =
            mode === "edit"
              ? `${baseURL}/updatePowerbiClientConfiguration`
              : `${baseURL}/savePowerbiClientConfiguration`;
          payload = {
            adminClientId: formData.adminClientId.trim(),
            adminClientSecret: formData.adminClientSecret.trim(),
            adminTenantId: formData.adminTenantId.trim(),
            accountName: formData.accountName.trim(),
          };
        } else if (value === "tableau") {
          url =
            mode === "edit"
              ? `${baseURL}/updateTableauClientConfiguration`
              : `${baseURL}/saveTableauClientConfiguration`;
          payload = {
            appClientId: formData.appClientId.trim(),
            appSecretId: formData.appSecretId.trim(),
            appSecretValue: formData.appSecretValue.trim(),
            adminUsername: formData.adminUsername.trim(),
            accountName: formData.accountName.trim(),
          };
        }
      } else {
        // databases
        if (value === "snowflake") {
          url =
            mode === "edit"
              ? `${baseURL}/updateSnowflakeConfiguration`
              : `${baseURL}/saveSnowflakeConfiguration`;
          payload = {
            username: formData.username.trim(),
            password: formData.password.trim(),
            accountId: formData.accountId.trim(),
          };
        } else if (value === "mysql") {
          url =
            mode === "edit"
              ? `${baseURL}/updateMysqlConfiguration`
              : `${baseURL}/saveMysqlConfiguration`;
          payload = {
            username: formData.username.trim(),
            password: formData.password.trim(),
            host: formData.host.trim(),
          };
        } else if (value === "mssql") {
          url =
            mode === "edit"
              ? `${baseURL}/updateMssqlConfiguration`
              : `${baseURL}/saveMssqlConfiguration`;
          payload = {
            username: formData.username.trim(),
            password: formData.password.trim(),
            serverName: formData.serverName.trim(),
          };
        } else if (value === "lakehouse") {
          url =
            mode === "edit"
              ? `${baseURL}/updateLakehouseConfiguration`
              : `${baseURL}/saveLakehouseConfiguration`;
          payload = {
            azure_client_id: formData.azure_client_id.trim(),
            azure_client_secret: formData.azure_client_secret.trim(),
            sql_server: formData.sql_server.trim(),
            sql_database: formData.sql_database.trim(),
          };
        } else if (value === "clickhouse") {
          url =
            mode === "edit"
              ? `${baseURL}/updateClickhouseConfiguration`
              : `${baseURL}/saveClickhouseConfiguration`;
          payload = {
            username: formData.username.trim(),
            password: formData.password.trim(),
            host: formData.host.trim(),
          };
        }
      }

      if (!url) {
        enqueueSnackbar("Unsupported platform selected", { variant: "error" });
        setIsSubmitting(false);
        return;
      }

      if (mode === "edit") {
        if (!editingMeta?.configId) {
          enqueueSnackbar("Missing configuration ID for update", {
            variant: "error",
          });
          setIsSubmitting(false);
          return;
        }
        payload = {
          ...payload,
          configId: editingMeta.configId,
        };
      }

      await axios[method](url, payload);

      enqueueSnackbar(
        mode === "edit"
          ? "Configuration updated successfully"
          : "Configuration saved successfully",
        {
          variant: "success",
        }
      );

      handleCloseModal();
      triggerRefresh();
    } catch (error) {
      if (error?.response?.status === 409) {
        const msg =
          error.response.data?.error ||
          error.response.data ||
          "Duplicate configuration detected";
        enqueueSnackbar(String(msg), { variant: "error" });
      } else if (error?.response?.data) {
        enqueueSnackbar(
          typeof error.response.data === "string"
            ? error.response.data
            : error.response.data.error || "Failed to save configuration",
          { variant: "error" }
        );
      } else {
        enqueueSnackbar("Failed to save configuration", { variant: "error" });
      }
      setIsSubmitting(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Delete submit handler
  // ─────────────────────────────────────────────────────────────

  const handleConfirmDelete = async () => {
    if (!deleteMeta || !canDeleteNow) return;

    setDeleteLoading(true);
    try {
      if (deleteMeta.section === "biPlatforms") {
        await axios.delete(
          `${baseURL}/deleteBiPlatformCredentials/${deleteMeta.configId}`,
          {
            data: {
              dashboardPlatformFlag: deleteMeta.dashboardPlatformFlag,
            },
          }
        );
      } else {
        await axios.delete(
          `${baseURL}/deleteDatabaseCredentials/${deleteMeta.configId}`,
          {
            data: {
              databasePlatformFlag: deleteMeta.databasePlatformFlag,
            },
          }
        );
      }

      enqueueSnackbar("Configuration deleted successfully", {
        variant: "success",
      });
      handleCloseDeleteModal();
      triggerRefresh();
    } catch (error) {
      console.error("[Delete] error:", error);
      enqueueSnackbar(
        error?.response?.data?.error ||
        error?.response?.data ||
        "Failed to delete configuration",
        { variant: "error" }
      );
      setDeleteLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Body renderer for children
  // ─────────────────────────────────────────────────────────────

  const renderBody = useCallback(() => {
    const commonProps = {
      refreshToken,
      onOpenEdit: handleOpenEditModal,
      onOpenDelete: handleOpenDeleteModal,
      page,
      pageSize,
      onTotalChange: setTotalItems,
      featureObject, // pass down if children want to use it too
    };

    if (section === "databases") return <Databases {...commonProps} />;
    return <BiPlatforms {...commonProps} />;
  }, [
    section,
    refreshToken,
    handleOpenEditModal,
    handleOpenDeleteModal,
    page,
    pageSize,
    featureObject,
  ]);

  // ─────────────────────────────────────────────────────────────
  // Delete modal body renderer (dashboards / assets)
  // ─────────────────────────────────────────────────────────────

  const renderDeleteRelationsBody = () => {
    if (deleteLoading) {
      return (
        <div className="flex items-center justify-center py-6">
          <p className="text-sm text-gray-500">Loading connected items...</p>
        </div>
      );
    }

    if (deleteError) {
      return (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          {deleteError}
        </div>
      );
    }

    if (!deleteRelations) {
      return (
        <p className="text-sm text-gray-500">
          No additional information found for this configuration.
        </p>
      );
    }

    if (deleteMeta?.section === "biPlatforms") {
      const dashboards = deleteRelations.dashboards || [];
      return (
        <div className="space-y-3">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
              Dashboards
            </h3>
            {dashboards.length === 0 ? (
              <p className="text-sm text-gray-500">
                No dashboards linked. This configuration can be safely deleted.
              </p>
            ) : (
              <ul className="space-y-1 max-h-40 overflow-y-auto border border-gray-100 rounded-md p-2">
                {dashboards.map((d) => (
                  <li
                    key={d.id}
                    className="text-sm text-gray-800 flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                    <span className="truncate">{d.dashboard_name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      );
    }

    // Databases: merge single + combined into one table
    const assets = deleteRelations.assets || [];
    const combinedFromMapping = deleteRelations.combinedAssets || [];

    const combinedRaw = [
      ...assets.filter(
        (a) => (a.asset_type || "").toLowerCase() === "combined"
      ),
      ...combinedFromMapping,
    ];

    const rows = [];
    const seen = new Set();

    // singles
    assets
      .filter((a) => (a.asset_type || "").toLowerCase() !== "combined")
      .forEach((a, idx) => {
        const key =
          a.asset_id ||
          a.combined_asset_id ||
          `${a.asset_name || "asset"}-${idx}`;
        if (!seen.has(key)) {
          seen.add(key);
          rows.push({
            id: key,
            name: a.asset_name,
            type: "Single",
          });
        }
      });

    // combined
    combinedRaw.forEach((a, idx) => {
      const key =
        a.combined_asset_id ||
        a.asset_id ||
        `${a.asset_name || "combined"}-${idx}`;
      if (!seen.has(key)) {
        seen.add(key);
        rows.push({
          id: key,
          name: a.asset_name,
          type: "Combined",
        });
      }
    });

    if (rows.length === 0) {
      return (
        <p className="text-sm text-gray-500">
          No assets linked. This configuration can be safely deleted.
        </p>
      );
    }

    return (
      <div className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Assets
        </h3>
        <div className="max-h-56 overflow-y-auto border border-gray-100 rounded-md">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-gray-700">
                  Asset Name
                </th>
                <th className="px-3 py-2 text-left font-medium text-gray-700">
                  Asset Type
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2 text-gray-800">{r.name}</td>
                  <td className="px-3 py-2 text-gray-500">{r.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const totalPages = Math.max(1, Math.ceil((totalItems || 0) / pageSize));
  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, page * pageSize || 0);

  // (You kept all the custom pagination helpers, but you now actually
  // use the Pagination component, so I’m leaving them as-is)

  // ─────────────────────────────────────────────────────────────
  // JSX
  // ─────────────────────────────────────────────────────────────

  // which list of options to use in the Select right now
  const isDbSectionForModal =
    (mode === "edit" && editingMeta?.section === "databases") ||
    (mode === "create" && section === "databases");

  const platformOptionsForSelect = isDbSectionForModal
    ? dbPlatformOptionsForSelect
    : biPlatformOptionsForSelect;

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
                      <TbSettingsCode className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div>
                    <h1 className="text-lg 2xl:text-xl font-semibold text-gray-900 tracking-normal">
                      Configure
                    </h1>
                    <p className="mt-1 text-xs 2xl:text-sm text-gray-500">
                      {section === "databases" ? "Databases" : "BI Platforms"}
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

      {/* Add/Edit Modal */}
      {isModalOpen && (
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
                {mode === "edit" ? "Edit Credentials" : "Add New Credentials"}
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
                    {mode === "edit" ? "Platform " : "Select Platform"}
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
                      isDisabled={mode === "edit"}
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
                    ? mode === "edit"
                      ? "Updating..."
                      : "Saving..."
                    : mode === "edit"
                      ? "Update"
                      : "Save"}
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
              w-full max-w-lg 2xl:max-w-xl
              max-h-[500px] 2xl:max-h-[700px]
              flex flex-col
              overflow-hidden
            "
          >
            <div className="py-4 border-b flex flex-col gap-1 flex-shrink-0">
              <div className="flex items-center justify-between border-b pb-2 px-6">
                <h2 className="text-base 2xl:text-lg font-semibold text-red-600">
                  Delete Configuration
                </h2>
                <button
                  type="button"
                  onClick={handleCloseDeleteModal}
                  className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                >
                  <RxCross2 className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs 2xl:text-sm text-gray-600 px-6 py-2 ">
                Review connected items before deleting this configuration.
              </p>
              {deleteMeta?.name && (
                <p className="text-xs text-gray-500 px-6">
                  Configuration:{" "}
                  <span className="font-medium text-gray-800">
                    {deleteMeta.name}
                  </span>
                </p>
              )}
            </div>

            <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto">
              {renderDeleteRelationsBody()}

              {requiresDeleteAll && (
                <div className="border-t pt-4 mt-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-red-600 mb-2">
                    DELETE ALL AT ONCE
                  </p>
                  <p className="text-xs text-gray-600 mb-2">
                    Type{" "}
                    <span className="font-mono font-semibold">DELETE ALL</span>{" "}
                    to delete everything attached to this configuration.
                  </p>
                  <input
                    type="text"
                    value={deleteConfirmText}
                    onChange={handleDeleteConfirmInputChange}
                    placeholder="Type DELETE ALL to confirm"
                    className="mt-1 block w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400"
                  />
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t flex justify-end gap-3 flex-shrink-0">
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
                disabled={!canDeleteNow}
                onClick={handleConfirmDelete}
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
    </div>
  );
};

export default Configure;
