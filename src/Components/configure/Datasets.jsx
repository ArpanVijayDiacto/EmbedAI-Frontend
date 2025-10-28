import React, { useEffect, useState, useMemo, useContext } from "react";

/* ───────────────  Import Images ─────────────── */
import SnowflakeIcon from "../../assets/snowflake.png";
import MySQLIcon from "../../assets/mysqllogo3.png";
import MssqlIcon from "../../assets/MsSql.png";
import ExcelIcon from "../../assets/excel.png";
import DatabaseIcon from "../../assets/database-icon.jpg";
import Lakehouse from "../../assets/lakehouse.png";

/* ───────────── Third-party hooks & utils ───── */
import { useDebounce } from "use-debounce";
import axios from "axios";
import jwt_decode from "jwt-decode";
import { useSnackbar } from "notistack";

import { Tooltip } from "@mui/material";

/* ───────────────  Routing & forms ──────────── */
import { useNavigate, useOutletContext } from "react-router-dom";
import Select from "react-select";

/* ─────────────── Project modules ───────────── */
import { useTheme } from "../../ThemeContext.jsx";
import { baseURL } from "../../constants";

/* ───────────────────  Icons  ────────────────── */

import { IoIosAdd } from "react-icons/io";

import {
  IconEye,
  IconSearch,
  IconSend,
  IconShare,
  IconTable,
  IconTrash,
  IconBlendMode,
  IconFileUpload,
  IconX,
  IconBinaryTree2,
  IconAlertTriangle,
} from "@tabler/icons-react";

import { AiOutlineMinusCircle, AiOutlinePlusCircle } from "react-icons/ai";
import { FeatureContext } from "../../context/FeatureContext.jsx";

const Datasets = () => {
  /* ─────────────── Theme & outlet context ─────────────── */
  const { selectedColor } = useTheme();
  const [action, setAction, setReRenderSidebar] = useOutletContext();
  const { enqueueSnackbar } = useSnackbar();

  const navigate = useNavigate();
  const [showMyAssetsOnly, setShowMyAssetsOnly] = useState(false);

  const [isAssetsLoading, setIsAssetsLoading] = useState(false);

  /* ─────────────── Snowflake connection ─────────────── */
  const [snowflakeAccounts, setSnowflakeAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [snowflakeWarehouses, setSnowflakeWarehouses] = useState([]);
  const [snowflakeDatabases, setSnowflakeDatabases] = useState([]);
  const [snowflakeSchemas, setSnowflakeSchemas] = useState([]);
  const [snowflakeTables, setSnowflakeTables] = useState([]);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [selectedDatabase, setSelectedDatabase] = useState(null);
  const [selectedSchema, setSelectedSchema] = useState(null);
  // const [selectedTable, setSelectedTable] = useState(null);
  const [selectedTables, setSelectedTables] = useState([]);

  /* Snowflake loading flags */
  const [isWarehousesLoading, setIsWarehousesLoading] = useState(false);
  const [isDatabasesLoading, setIsDatabasesLoading] = useState(false);
  const [isSchemasLoading, setIsSchemasLoading] = useState(false);
  const [isTablesLoading, setIsTablesLoading] = useState(false);
  const [enableFiltering, setEnableFiltering] = useState(false);

  /* ─────────────── MySQL connection ─────────────── */
  const [mysqlHosts, setMysqlHosts] = useState([]);
  const [selectedMysqlHost, setSelectedMysqlHost] = useState(null);
  const [mysqlDatabases, setMysqlDatabases] = useState([]);
  const [selectedMysqlDatabase, setSelectedMysqlDatabase] = useState(null);
  const [mysqlTables, setMysqlTables] = useState([]);
  // const [selectedMysqlTable, setSelectedMysqlTable] = useState(null);
  const [selectedMysqlTables, setSelectedMysqlTables] = useState([]);
  /* MySQL loading flags */
  const [isMysqlHostsLoading, setIsMysqlHostsLoading] = useState(false);
  const [isMysqlDbLoading, setIsMysqlDbLoading] = useState(false);
  const [isMysqlTblLoading, setIsMysqlTblLoading] = useState(false);

  /* ─────────────── MsSQL connection ─────────────── */
  const [mssqlServers, setMssqlServers] = useState([]);
  const [selectedMssqlServer, setSelectedMssqlServer] = useState(null);

  const [mssqlDatabases, setMssqlDatabases] = useState([]);
  const [selectedMssqlDatabase, setSelectedMssqlDatabase] = useState(null);

  const [mssqlSchemas, setMssqlSchemas] = useState([]);
  const [selectedMssqlSchema, setSelectedMssqlSchema] = useState(null);

  const [mssqlTables, setMssqlTables] = useState([]);
  //const [selectedMssqlTable, setSelectedMssqlTable] = useState(null);
  const [selectedMssqlTables, setSelectedMssqlTables] = useState([]);

  // Loading flags
  const [isMssqlServersLoading, setIsMssqlServersLoading] = useState(false);
  const [isMssqlDbLoading, setIsMssqlDbLoading] = useState(false);
  const [isMssqlSchemaLoading, setIsMssqlSchemaLoading] = useState(false);
  const [isMssqlTableLoading, setIsMssqlTableLoading] = useState(false);

  const [snowflakeNameMap, setSnowflakeNameMap] = useState({});
  const [mysqlNameMap, setMysqlNameMap] = useState({});
  const [mssqlNameMap, setMssqlNameMap] = useState({});

  /* ─────────────── Lakehouse connection ─────────────── */
  const [lakehouseConfigs, setLakehouseConfigs] = useState([]);
  const [selectedLakehouseConfig, setSelectedLakehouseConfig] = useState(null);
  const [lakehouseSchemas, setLakehouseSchemas] = useState([]);
  const [selectedLakehouseSchema, setSelectedLakehouseSchema] = useState(null);
  const [lakehouseTables, setLakehouseTables] = useState([]);
  const [selectedLakehouseTables, setSelectedLakehouseTables] = useState([]);
  const [lakehouseNameMap, setLakehouseNameMap] = useState({});

  /* Lakehouse loading flags */
  const [isLakehouseConfigsLoading, setIsLakehouseConfigsLoading] =
    useState(false);
  const [isLakehouseSchemasLoading, setIsLakehouseSchemasLoading] =
    useState(false);
  const [isLakehouseTablesLoading, setIsLakehouseTablesLoading] =
    useState(false);

  /* ─────────────── UI controls ─────────────── */
  const [searchText, setSearchText] = useState("");
  const [debouncedSearchText] = useDebounce(searchText, 300);
  const [tableDescription, setTableDescription] = useState("");
  const [activeTab, setActiveTab] = useState("datasets");
  const [primaryActiveTab, setPrimaryActiveTab] = useState("Datasets");

  /* ─────────────── Modal controls ─────────────── */
  const [showModal, setShowModal] = useState(false);
  const [show, setShow] = useState(false);
  // const [isDatasetEdit, setIsDatasetEdit] = useState(false);

  // Main array of all user assets
  const [databaseAssets, setDatabaseAssets] = useState([]);
  // const [datasetEditId, setDatasetEditId] = useState('');

  /* ─────────────── DB-platform choice ─────────────── */
  const [selectedDbPlatform, setSelectedDbPlatform] = useState("");
  // const [isDbPlatformLocked, setIsDbPlatformLocked] = useState(false);

  /* ----------------- Share Modal States ----------------*/
  const [userDetails, setUserDetails] = useState([]); // already-shared users
  const [groupDetails, setGroupDetails] = useState([]); // already-shared groups
  const [shareModalShow, setShareModalShow] = useState(false);

  const [userSearch, setUserSearch] = useState("");
  const [userList, setUserList] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState(null);

  const [selectedTableForDescription, setSelectedTableForDescription] =
    useState(null);
  const [tableDescriptions, setTableDescriptions] = useState({});

  /* ───── Upload-mode & optional dataset name ───── */
  const [uploadMode, setUploadMode] = useState("single"); // 'single' | 'combine'
  const [datasetName, setDatasetName] = useState("");

  /* ─────────────── Table assets ─────────────── */
  const [tableAssets, setTableAssets] = useState([]);
  const [isLoadingTables, setIsLoadingTables] = useState(false);

  /* ─────────────── Combine modal state ─────────────── */
  const [showCombineModal, setShowCombineModal] = useState(false);
  // const [combineSourceAsset, setCombineSourceAsset] = useState(null);
  // const [combineCandidates, setCombineCandidates] = useState([]);

  // Global combine flow (no source asset preselected)
  const [combineCandidates, setCombineCandidates] = useState([]);

  const [combineSearch, setCombineSearch] = useState("");
  const [selectedCombineIds, setSelectedCombineIds] = useState(new Set());
  // Name for the new combined dataset
  const [combineDatasetName, setCombineDatasetName] = useState("");

  // Single dropdown target (DB for Snowflake/MySQL, DB+Schema for MSSQL)
  const [selectedCombineGroup, setSelectedCombineGroup] = useState(null);

  const MAX_COMBINE = 3;

  const [isCombining, setIsCombining] = useState(false);

  /* ───────────── Excel upload (multi) ────────────── */
  const [excelFiles, setExcelFiles] = useState([]); // array<File>
  const [isUploading, setIsUploading] = useState(false);
  const maxFileSizeMB = 50; // client-side size cap

  /* Delete modal state */
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const featureObject = useContext(FeatureContext);

  const datasetsObject = featureObject["AI Chat"];

  /* Platform filter (with icons) */
  const platformFilterOptions = useMemo(() => {
    console.log("usememo called");
    const withIcon = (value, text, iconSrc) => ({
      value,
      label: (
        <span className="inline-flex items-center gap-2">
          <img src={iconSrc} alt={text} className="w-4 h-4 object-contain" />
          <span>{text}</span>
        </span>
      ),
      _text: text, // for optional sorting/debug
    });
    const keyToIconMapping = {
      Snowflake: SnowflakeIcon,
      MySQL: MySQLIcon,
      MSSQL: MssqlIcon,
      Excel: ExcelIcon,
      Lakehouse: Lakehouse,
      ALL: DatabaseIcon,
    };

    const defaultValues = Object.entries(datasetsObject)
      .filter(([_, value]) => value)
      .map(([key]) => {
        return withIcon(key, key, keyToIconMapping[key]);
      });

    const returnValue = [
      withIcon("ALL", "All platforms", DatabaseIcon),
      ...defaultValues,
    ];
    console.log("returnValue", returnValue);
    return returnValue;
    // return [
    //   withIcon('ALL', 'All platforms', DatabaseIcon),
    //   withIcon('Snowflake', 'Snowflake', SnowflakeIcon),
    //   withIcon('MySQL', 'MySQL', MySQLIcon),
    //   withIcon('MSSQL', 'MSSQL', MssqlIcon),
    //   withIcon('Excel', 'Excel', ExcelIcon),
    // ];
  }, []);

  const [platformFilter, setPlatformFilter] = useState(
    platformFilterOptions[0]
  );

  // robustly pull user ids from JWT (so backend tx can pass)
  const getUserDetails = () => {
    console.log("userDetails called");
    try {
      const token = localStorage.getItem("auth");
      console.log("token", token);
      if (!token) return {};
      const d = jwt_decode(token);
      console.log("d", d);
      return {
        adminId: d.adminId ?? d.id ?? d.userId ?? d.user_id,
        organisationId:
          d.organisationId ?? d.orgId ?? d.organisation_id ?? d.org_id,
      };
    } catch {
      return {};
    }
  };

  const getAuthDetails = () => {
    try {
      const token = localStorage.getItem("auth");
      if (!token) return {};
      const d = jwt_decode(token);
      return {
        userId: d.adminId ?? d.id ?? d.userId ?? d.user_id,
        organisationId:
          d.organisationId ?? d.orgId ?? d.organisation_id ?? d.org_id,
      };
    } catch {
      return {};
    }
  };

  const ASSET_EVENTS = {
    ADD: "Add Dataset",
    DELETE: "Delete Dataset",
    SHARE_USER: "Share Dataset - User",
    SHARE_GROUP: "Share Dataset - Group",
    INTERACT: "Interact Dataset",
    UNSHARE_USER: "Unshare Dataset - User",
    UNSHARE_GROUP: "Unshare Dataset - Group",
  };

  const logAssetEvent = async (eventType, assetId = null) => {
    try {
      const { userId, organisationId } = getAuthDetails();
      if (!userId || !organisationId) {
        // don’t hard-fail UX; just warn so you can diagnose
        console.warn("logAssetEvent: missing user/org in JWT");
      }
      await axios.post(`${baseURL}/logAssetEvent`, {
        eventType, // exact labels you requested
        assetId, // db/asset id when we have it
        userId,
        organisationId,
      });
    } catch (e) {
      console.warn("logAssetEvent failed", e?.response?.data || e.message);
    }
  };

  /* ─────────────── Constants ─────────────── */
  const tablePlatforms = Object.entries(datasetsObject)
    .filter(([_, value]) => value)
    .map(([key, value]) => {
      return { value: key, label: key };
    });

  // [
  //   { value: 'Snowflake', label: 'Snowflake' },
  //   { value: 'MySQL', label: 'MySQL' },
  //   { value: 'MSSQL', label: 'MSSQL' },
  //   { value: 'Excel', label: 'Excel' },
  // ];

  /* exact match on backend values + tolerant aliases */
  const platformIcon = (p) => {
    switch (p) {
      case "Snowflake":
        return SnowflakeIcon;
      case "MySQL":
        return MySQLIcon;
      case "MSSQL":
        return MssqlIcon;
      case "Excel":
        return ExcelIcon;
      case "Lakehouse":
        return Lakehouse;

      /* tolerate older values if any slipped through */
      case "Mysql":
        return MySQLIcon;
      case "Mssql":
        return MssqlIcon;

      default:
        return DatabaseIcon;
    }
  };

  /* ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
     Fetch user assets from the backend
     ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ */
  useEffect(() => {
    fetchUserAssets();
  }, []);

  /* ──────────────────────────────────────────────────────────────── *
   *  Helpers
   * ──────────────────────────────────────────────────────────────── */

  /** Coerce anything into an array */
  const toArray = (v) =>
    Array.isArray(v)
      ? v
      : typeof v === "string"
      ? JSON.parse(v || "[]")
      : v == null
      ? []
      : [v];

  /** Normalise rows from /getUserAssets (centralized schema) */
  const normalise = (rows) =>
    rows.map((a) => {
      const isCombined = a.combined_asset_id != null;
      const dbId = isCombined ? a.combined_asset_id : a.id; // backend PK we’ll use for View/Delete/Share
      const memberIds = isCombined ? toArray(a.member_asset_ids) : [a.id];
      const reactKey = isCombined ? `combo_${dbId}` : String(dbId);

      const platform = a.database_type;
      const Icon = platformIcon(platform);

      return {
        id: reactKey, // React key
        dbId, // <— IMPORTANT
        adminId: a.admin_id, // for filtering "my assets"
        // assetUuids: [a.id],
        assetId: a.asset_uuid ?? a.id, // ✅ canonical assetId for /view/:assetId etc.
        assetUuids: [a.asset_uuid ?? a.id],
        memberAssetIds: memberIds,
        combinedAssetId: isCombined ? dbId : null,
        isCombined,

        platform,
        assetType: a.asset_type, // 'single' | 'combined'
        name: a.name ?? a.table_name,
        tableName: a.table_name ?? null,
        createdAt: a.created_at,

        // platform-specific fields (may be null)
        snowflake_config_id: a.snowflake_config_id ?? null,
        warehouse: a.warehouse_name ?? null,
        database: a.database_name ?? null,
        schema: a.schema_name ?? null,
        tableDescription: a.table_description ?? null,
        account: a.account_id ?? null,
        username: a.username ?? null,
        host: a.host ?? a.server_name ?? null,
        s3_key: a.s3_key ?? null,

        icon: Icon,
      };
    });

  /* ──────────────────────────────────────────────────────────────── *
   *  Fetch user assets
   * ──────────────────────────────────────────────────────────────── */
  // const fetchUserAssets = async () => {
  //   try {
  //     const { data } = await axios.get(`${baseURL}/getUserAssets`);
  //     const {
  //       snowflakeAssets = [],
  //       mysqlAssets = [],
  //       mssqlAssets = [],
  //       excelAssets = [],
  //       lakehouseAssets = [],
  //     } = data || {};

  //     const raw = [
  //       ...snowflakeAssets,
  //       ...mysqlAssets,
  //       ...mssqlAssets,
  //       ...excelAssets,
  //       ...lakehouseAssets,
  //     ];

  //     let assets = [];
  //     try {
  //       assets = normalise(raw);
  //     } catch (parseErr) {
  //       console.error("Failed to normalise asset rows", parseErr);
  //       enqueueSnackbar("Malformed data received from server", {
  //         variant: "error",
  //       });
  //     }

  //     setDatabaseAssets(assets);
  //   } catch (err) {
  //     console.error("Error fetching user assets:", err);
  //     enqueueSnackbar("Failed to fetch user assets", { variant: "error" });
  //   }
  // };

  // ⬇️ REPLACE your current fetchUserAssets with this version
  const fetchUserAssets = async () => {
    setIsAssetsLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/getUserAssets`);
      const {
        snowflakeAssets = [],
        mysqlAssets = [],
        mssqlAssets = [],
        excelAssets = [],
        lakehouseAssets = [],
      } = data || {};

      const raw = [
        ...snowflakeAssets,
        ...mysqlAssets,
        ...mssqlAssets,
        ...excelAssets,
        ...lakehouseAssets,
      ];

      let assets = [];
      try {
        assets = normalise(raw);
      } catch (parseErr) {
        console.error("Failed to normalise asset rows", parseErr);
        enqueueSnackbar("Malformed data received from server", {
          variant: "error",
        });
      }

      setDatabaseAssets(assets);
    } catch (err) {
      console.error("Error fetching user assets:", err);
      enqueueSnackbar("Failed to fetch user assets", { variant: "error" });
    } finally {
      setIsAssetsLoading(false);
    }
  };

  const getCreatedAssetId = (data) => {
    console.log("getCreatedAssetId input:", data);

    if (!data) {
      console.log("No data provided");
      return null;
    }

    // Check each possible location and log what we find
    const checks = [
      { name: "data.assetId", value: data.assetId },
      { name: "data.id", value: data.id },
      { name: "data.newAssetId", value: data.newAssetId },
      { name: "data.dbId", value: data.dbId },
      {
        name: "data.assetIds[0]",
        value: Array.isArray(data.assetIds) ? data.assetIds[0] : null,
      },
      {
        name: "data.insertedIds[0]",
        value: Array.isArray(data.insertedIds) ? data.insertedIds[0] : null,
      },
      {
        name: "data.ids[0]",
        value: Array.isArray(data.ids) ? data.ids[0] : null,
      },
      {
        name: "data.createdAssets[0]?.id",
        value: Array.isArray(data.createdAssets)
          ? data.createdAssets[0]?.id ?? data.createdAssets[0]
          : null,
      },
      // Add this new check for your API structure
      {
        name: "data.inserted[0]?.assetId",
        value:
          Array.isArray(data.inserted) && data.inserted[0]
            ? data.inserted[0].assetId
            : null,
      },
    ];

    for (const check of checks) {
      console.log(`Checking ${check.name}:`, check.value);
      if (check.value) {
        console.log(`Found ID in ${check.name}:`, check.value);
        return check.value;
      }
    }

    console.log("No ID found in any expected location");
    return null;
  };

  const handleDescChange = (e) => {
    if (!selectedTableForDescription) return;
    setTableDescriptions((prev) => ({
      ...prev,
      [selectedTableForDescription.value]: e.target.value,
    }));
  };

  /* ─────────────── Derived data ─────────────── */

  const currentAssets = useMemo(() => {
    if (!databaseAssets.length) return [];

    const q = debouncedSearchText.trim().toLowerCase();
    let list = databaseAssets;

    // platform filter
    if (platformFilter?.value && platformFilter.value !== "ALL") {
      list = list.filter((a) => a.platform === platformFilter.value);
    }

    // search filter
    if (q) {
      list = list.filter((asset) =>
        (asset.name || "").toLowerCase().includes(q)
      );
    }

    if (showMyAssetsOnly) {
      const loggedInAdminId = getUserDetails().adminId;
      list = list.filter((asset) => {
        // console.log(asset ,asset.adminId , loggedInAdminId , asset.adminId === loggedInAdminId )
        return asset.adminId === loggedInAdminId;
      });
    }
    return list;
  }, [databaseAssets, debouncedSearchText, platformFilter, showMyAssetsOnly]);

  /* ──────────────────────────────  SNOWFLAKE CHAIN  ───────────────────────── */
  const acctId = selectedAccount?.value?.accountId || null;

  const resolveAccount = () => {
    if (!selectedAccount) return { accountId: null, username: null };
    const { accountId, username } = selectedAccount.value;
    if (username) return { accountId, username };
    const found = snowflakeAccounts.find(
      (o) => o.value.accountId === accountId
    );
    return { accountId, username: found?.value.username || null };
  };

  const fetchAccounts = async () => {
    try {
      const { data } = await axios.get(`${baseURL}/api/snowflake/accounts`);
      const opts = (data.accounts || []).map((a) => ({
        label: a.account_id,
        value: { accountId: a.account_id, username: a.username },
      }));
      setSnowflakeAccounts(opts);

      if (selectedAccount) {
        const full = opts.find(
          (o) => o.value.accountId === selectedAccount.value.accountId
        );
        if (full) setSelectedAccount(full);
      }
    } catch (err) {
      console.error("Error fetching Snowflake accounts", err);
      setSnowflakeAccounts([]);
    }
  };

  const fetchWarehouses = async (acc) => {
    if (!acc && !selectedAccount) return;
    setIsWarehousesLoading(true);
    try {
      const { accountId, username } = acc || resolveAccount();
      if (!accountId || !username)
        throw new Error("Missing accountId/username");

      const { data } = await axios.get(`${baseURL}/api/snowflake/warehouses`, {
        params: { accountId, username },
      });

      const options = (data.warehouses || []).map((wh) => ({
        label: wh.name,
        value: wh.name,
      }));

      setSnowflakeWarehouses(options);

      if (options.length) {
        const first = options[0];
        setSelectedWarehouse(first);
        fetchDatabases(first.value);
      } else {
        setSnowflakeDatabases([]);
        setSnowflakeSchemas([]);
        setSnowflakeTables([]);
        setSelectedDatabase(null);
        setSelectedSchema(null);
        setSelectedTables(null);
      }
    } catch (error) {
      console.error(
        "Error fetching warehouses:",
        error.response?.data || error
      );
      setSnowflakeWarehouses([]);
    } finally {
      setIsWarehousesLoading(false);
    }
  };

  const fetchDatabases = async (warehouse) => {
    if (!warehouse || !selectedAccount) return;
    setIsDatabasesLoading(true);
    try {
      const { accountId, username } = resolveAccount();
      if (!accountId || !username) return;

      const { data } = await axios.get(`${baseURL}/api/snowflake/databases`, {
        params: { warehouse, accountId, username },
      });
      const options = (data.databases || []).map((db) => ({
        label: db.name,
        value: db.name,
      }));
      setSnowflakeDatabases(options);
    } catch (error) {
      console.error("Error fetching databases:", error.response?.data || error);
      setSnowflakeDatabases([]);
    } finally {
      setIsDatabasesLoading(false);
    }
  };

  const fetchSchemas = async (warehouse, database) => {
    if (!database || !selectedAccount || !selectedWarehouse) return;
    setIsSchemasLoading(true);
    try {
      const { accountId, username } = resolveAccount();
      if (!accountId || !username) return;

      const { data } = await axios.get(`${baseURL}/api/snowflake/schemas`, {
        params: { warehouse, database, accountId, username },
      });
      setSnowflakeSchemas(
        (data.schemas || []).map((s) => ({ label: s.name, value: s.name }))
      );
    } catch (error) {
      console.error("Error fetching schemas:", error);
      setSnowflakeSchemas([]);
    } finally {
      setIsSchemasLoading(false);
    }
  };

  const fetchTables = async (warehouse, database, schema) => {
    if (!database || !schema || !selectedAccount) return;
    setIsTablesLoading(true);
    try {
      const { accountId, username } = resolveAccount();
      if (!accountId || !username) return;

      const { data } = await axios.get(`${baseURL}/api/snowflake/tables`, {
        params: { warehouse, database, schema, accountId, username },
      });
      let combinedArr = [
        ...(data.tables || []).map((t) => ({
          label: `${t.name} [Table]`,
          value: t.name,
        })),
        ...(data.views || []).map((t) => ({
          label: `${t.name} [View]`,
          value: t.name,
        })),
      ];

      setSnowflakeTables(combinedArr);
    } catch (error) {
      console.error("Error fetching tables:", error);
      setSnowflakeTables([]);
    } finally {
      setIsTablesLoading(false);
    }
  };

  // ──────────────────────────────  MYSQL CHAIN  ─────────────────────────────
  const fetchMysqlHosts = async () => {
    setIsMysqlHostsLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/mysql/hosts`);

      /* map once … reuse everywhere */
      const opts = (data.hosts || []).map((h) => ({
        label: `${h.host} (${h.username})`,
        value: { id: h.id, host: h.host },
      }));

      setMysqlHosts(opts);
      return opts; // ←── NEW: hand the list back to the caller
    } catch (err) {
      console.error("Error fetching MySQL hosts", err);
      setMysqlHosts([]);
      return []; // ←── keep the return contract
    } finally {
      setIsMysqlHostsLoading(false);
    }
  };

  const fetchMysqlDatabases = async (mysqlConfig) => {
    if (!mysqlConfig) return;
    setIsMysqlDbLoading(true);
    try {
      const { id, host } = mysqlConfig;
      const { data } = await axios.get(`${baseURL}/api/mysql/databases`, {
        params: { mysqlConfigId: id, host },
      });
      setMysqlDatabases(
        (data.databases || []).map((db) => ({ label: db, value: db }))
      );
    } catch (err) {
      console.error("Error fetching MySQL databases", err);
      setMysqlDatabases([]);
    } finally {
      setIsMysqlDbLoading(false);
    }
  };

  const fetchMysqlTables = async (mysqlConfig, database) => {
    const cfg = mysqlConfig?.id
      ? mysqlConfig
      : mysqlConfig?.value?.id
      ? mysqlConfig.value
      : null;

    if (!cfg || !database) {
      console.error("Missing required parameters for MySQL tables fetch:", {
        mysqlConfig,
        database,
      });
      return;
    }

    setIsMysqlTblLoading(true);
    try {
      const params = {
        mysqlConfigId: cfg.id,
        host: cfg.host,
        database,
      };

      const { data } = await axios.get(`${baseURL}/api/mysql/tables`, {
        params,
      });

      setMysqlTables(
        (data.tables || []).map((t) => ({
          label: t.tableName,
          value: t.tableName,
        }))
      );
    } catch (err) {
      console.error("Error fetching MySQL tables", err);
      setMysqlTables([]);
    } finally {
      setIsMysqlTblLoading(false);
    }
  };

  // ──────────────────────────────  MsSQL CHAIN  ─────────────────────────────

  const fetchMssqlServers = async () => {
    setIsMssqlServersLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/mssql/servers`);
      const opts = (data.servers || []).map((s) => ({
        label: `${s.server_name} (${s.username})`,
        value: s.server_name,
        id: s.id,
        username: s.username,
      }));
      setMssqlServers(opts);
      return opts;
    } catch (err) {
      console.error("Error fetching MsSQL servers", err);
      setMssqlServers([]);
      return [];
    } finally {
      setIsMssqlServersLoading(false);
    }
  };

  const fetchMssqlDatabases = async (serverOpt) => {
    if (!serverOpt) return;
    setIsMssqlDbLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/mssql/databases`, {
        params: {
          serverName: serverOpt.value,
          username: serverOpt.username,
        },
      });
      setMssqlDatabases(
        (data.databases || []).map((db) => ({ label: db.name, value: db.name }))
      );
    } catch (err) {
      console.error("Error fetching MsSQL databases", err);
      setMssqlDatabases([]);
    } finally {
      setIsMssqlDbLoading(false);
    }
  };

  const fetchMssqlSchemas = async (serverOpt, databaseName) => {
    if (!serverOpt || !databaseName) return;
    setIsMssqlSchemaLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/mssql/schemas`, {
        params: {
          serverName: serverOpt.value,
          username: serverOpt.username,
          database: databaseName,
        },
      });
      setMssqlSchemas(
        (data.schemas || []).map((s) => ({ label: s.name, value: s.name }))
      );
    } catch (err) {
      console.error("Error fetching MsSQL schemas", err);
      setMssqlSchemas([]);
    } finally {
      setIsMssqlSchemaLoading(false);
    }
  };

  const fetchMssqlTables = async (serverOpt, databaseName, schemaName) => {
    if (!serverOpt || !databaseName || !schemaName) return;
    setIsMssqlTableLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/mssql/tables`, {
        params: {
          serverName: serverOpt.value,
          username: serverOpt.username,
          database: databaseName,
          schema: schemaName,
        },
      });
      setMssqlTables(
        (data.tables || []).map((t) => ({
          label: t.TABLE_NAME,
          value: t.TABLE_NAME,
        }))
      );
    } catch (err) {
      console.error("Error fetching MsSQL tables", err);
      setMssqlTables([]);
    } finally {
      setIsMssqlTableLoading(false);
    }
  };

  /* ──────────────────────────────  LAKEHOUSE CHAIN  ───────────────────────── */
  const fetchLakehouseConfigs = async () => {
    setIsLakehouseConfigsLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/lakehouse/configs`);
      const opts = (data.configs || []).map((c) => ({
        label: `${c.sql_server} • ${c.sql_database}`,
        value: {
          id: c.id,
          orgId: c.org_id,
          sqlDatabase: c.sql_database,
          server: c.sql_server,
        },
      }));
      setLakehouseConfigs(opts);
    } catch (err) {
      console.error("Error fetching Lakehouse configs", err);
      setLakehouseConfigs([]);
    } finally {
      setIsLakehouseConfigsLoading(false);
    }
  };

  const fetchLakehouseSchemas = async (orgId) => {
    if (!orgId) return;
    setIsLakehouseSchemasLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/lakehouse/schemas`, {
        params: { orgId },
      });
      setLakehouseSchemas(
        (data.schemas || []).map((s) => ({
          label: s.schema_name || s.SCHEMA_NAME || s.name,
          value: s.schema_name || s.SCHEMA_NAME || s.name,
        }))
      );
    } catch (err) {
      console.error("Error fetching Lakehouse schemas", err);
      setLakehouseSchemas([]);
    } finally {
      setIsLakehouseSchemasLoading(false);
    }
  };

  const fetchLakehouseTables = async (orgId, schema) => {
    if (!orgId || !schema) return;
    setIsLakehouseTablesLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/lakehouse/tables`, {
        params: { orgId, schema },
      });
      setLakehouseTables(
        (data.tables || []).map((t) => ({
          label: t.table_name || t.TABLE_NAME || t.name,
          value: t.table_name || t.TABLE_NAME || t.name,
        }))
      );
    } catch (err) {
      console.error("Error fetching Lakehouse tables", err);
      setLakehouseTables([]);
    } finally {
      setIsLakehouseTablesLoading(false);
    }
  };

  /* ──────────────────────────────  SEARCH BAR  ──────────────────────────── */
  const handleSearchChange = (e) => setSearchText(e.target.value);

  /* ──────────────────────────────  SAVE / UPDATE BUILD  ──────────────────────────── */

  function pickTableNames(selected) {
    if (!selected) return [];
    const arr = Array.isArray(selected) ? selected : [selected];
    return arr
      .map((item) => {
        if (typeof item === "string") return item;
        if (typeof item?.value === "string") return item.value;
        if (typeof item?.tableName === "string") return item.tableName;
        if (typeof item?.label === "string") return item.label;
        return String(item || "");
      })
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function getItemTableName(item) {
    if (!item) return "";
    if (typeof item === "string") return item;
    return item.value ?? item.tableName ?? item.label ?? "";
  }

  function pickTableNames(selected) {
    if (!selected) return [];
    const arr = Array.isArray(selected) ? selected : [selected];
    return arr
      .map(getItemTableName)
      .map((s) => String(s).trim())
      .filter(Boolean);
  }

  /**
   * Keeps selected tables in sync AND maintains a {tableName: customName} map.
   * - Newly selected tables default to their own name as the display name.
   * - Deselected tables are removed from the map.
   */
  function handleTablesChange(setSelected, nextOptions, nameMap, setNameMap) {
    const next = Array.isArray(nextOptions)
      ? nextOptions
      : nextOptions
      ? [nextOptions]
      : [];
    setSelected(next);

    const names = next.map(getItemTableName).filter(Boolean);
    setNameMap((prev) => {
      const updated = { ...prev };
      // add defaults
      names.forEach((n) => {
        if (!updated[n]) updated[n] = n;
      });
      // purge removed
      Object.keys(updated).forEach((k) => {
        if (!names.includes(k)) delete updated[k];
      });
      return updated;
    });
  }

  function namesWithDisplay(selected, nameMap) {
    const tableNames = pickTableNames(selected);
    const assetNames = tableNames.map((n) => (nameMap[n] || n).trim());
    return { tableNames, assetNames };
  }

  function buildDbPayload() {
    if (selectedDbPlatform === "Snowflake") {
      const { tableNames, assetNames } = namesWithDisplay(
        selectedTables,
        snowflakeNameMap
      );
      return {
        platform: "Snowflake",
        accountId: acctId,
        warehouseName: selectedWarehouse?.value,
        databaseName: selectedDatabase?.value,
        schemaName: selectedSchema?.value,
        tableNames,
        assetNames, // ← aligned display names for assets.name
      };
    }
    if (selectedDbPlatform === "MySQL") {
      const { tableNames, assetNames } = namesWithDisplay(
        selectedMysqlTables,
        mysqlNameMap
      );
      return {
        platform: "MySQL",
        host: selectedMysqlHost?.value?.host,
        mysqlConfigId: selectedMysqlHost?.value?.id,
        mysqlDatabaseName: selectedMysqlDatabase?.value,
        tableNames,
        assetNames,
      };
    }
    if (selectedDbPlatform === "MSSQL") {
      const { tableNames, assetNames } = namesWithDisplay(
        selectedMssqlTables,
        mssqlNameMap
      );
      return {
        platform: "MSSQL",
        serverName: selectedMssqlServer?.value,
        databaseName: selectedMssqlDatabase?.value,
        schemaName: selectedMssqlSchema?.value,
        tableNames,
        assetNames,
      };
    }
    if (selectedDbPlatform === "Lakehouse") {
      const { tableNames, assetNames } = namesWithDisplay(
        selectedLakehouseTables,
        lakehouseNameMap
      );
      return {
        platform: "Lakehouse",
        lakehouseConfigId: selectedLakehouseConfig?.value?.id, // optional; backend will 409 if ambiguous
        schemaName: selectedLakehouseSchema?.value,
        tableNames,
        assetNames,
      };
    }
    return {};
  }

  /* ──────────────────────────────  Snowflake Save / Update / Delete ────────────────────────────── */

  // function saveSnowflakeCredentials() {
  async function saveSnowflakeCredentials() {
    const payload = buildDbPayload();
    const singleSelection =
      Array.isArray(selectedTables) && selectedTables.length === 1;

    // axios
    //   .post(`${baseURL}/saveSnowflakeTableAssetCredentials`, payload)
    //   .then(({ data }) => {
    //     // close + refresh (same for single/multi)
    //     handleCloseModal();
    //     handleDashboardModalClose();
    //     fetchUserAssets();

    try {
      const { data } = await axios.post(
        `${baseURL}/saveSnowflakeTableAssetCredentials`,
        payload
      );
      handleCloseModal();
      handleDashboardModalClose();
      fetchUserAssets();

      // feedback unchanged
      const { insertedCount = 0, skippedCount = 0 } = data || {};
      if (insertedCount && skippedCount) {
        enqueueSnackbar(
          `Saved ${insertedCount} tables; ${skippedCount} already existed.`,
          { variant: "info" }
        );
      } else if (insertedCount) {
        enqueueSnackbar(`Saved ${insertedCount} table(s) successfully.`, {
          variant: "success",
        });
      } else {
        enqueueSnackbar(`All selected tables already exist.`, {
          variant: "warning",
        });
      }

      // only navigate when saving exactly one table AND we got a new id back
      if (singleSelection) {
        const newId = getCreatedAssetId(data);
        if (newId) navigate(`view/${newId}`);
      }
      // })
      // .catch((error) => {
    } catch (error) {
      if (error.response && error.response.status === 409) {
        enqueueSnackbar(`Dataset already exists.`, { variant: "warning" });
      } else {
        console.error("Error saving credentials:", error);
        enqueueSnackbar(`Failed to save credentials. Please try again.`, {
          variant: "error",
        });
      }
      // });
    }
  }

  // const saveMysqlCredentials = () => {
  const saveMysqlCredentials = async () => {
    const singleSelection =
      Array.isArray(selectedMysqlTables) && selectedMysqlTables.length === 1;

    // axios
    //   .post(`${baseURL}/saveMysqlTableAsset`, buildDbPayload())
    //   .then(({ data }) => {
    try {
      const { data } = await axios.post(
        `${baseURL}/saveMysqlTableAsset`,
        buildDbPayload()
      );
      handleCloseModal();
      handleDashboardModalClose();
      fetchUserAssets();
      enqueueSnackbar("MySQL Configuration Saved Successfully", {
        variant: "success",
      });
      const newId = singleSelection ? getCreatedAssetId(data) : null;
      await logAssetEvent(ASSET_EVENTS.ADD, newId);

      if (singleSelection) {
        const newId = getCreatedAssetId(data);
        if (newId) navigate(`view/${newId}`);
      }
      // })
      // .catch((error) => {
    } catch (error) {
      const status = error.response?.status;
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to save MySQL configuration";

      if (
        (status === 400 || status === 409) &&
        errorMessage.includes("Dataset already exists")
      ) {
        enqueueSnackbar(
          "Dataset already exists! Please choose a different table or check existing datasets.",
          { variant: "warning" }
        );
        return;
      }

      if (error.response) {
        enqueueSnackbar(errorMessage, { variant: "error" });
      } else if (error.request) {
        enqueueSnackbar("Network error. Please check your connection.", {
          variant: "error",
        });
      } else {
        enqueueSnackbar("An unexpected error occurred. Please try again.", {
          variant: "error",
        });
      }
      // });
    }
  };

  // const deleteSnowflakeAsset = (assetId) => {
  //   axios
  //     .post(`${baseURL}/deleteSnowflakeTableAssetCredentials`, { assetId })
  //     .then(() => {
  //       enqueueSnackbar("Dataset deleted", { variant: "success" });

  //       fetchUserAssets();
  //     })
  //     .catch(() => enqueueSnackbar("Failed to delete", { variant: "error" }));
  // };

  // const deleteMysqlAsset = (assetId) => {
  //   axios
  //     .post(`${baseURL}/deleteMysqlTableAsset`, { assetId })
  //     .then(() => {
  //       enqueueSnackbar("Dataset deleted", { variant: "success" });
  //       fetchUserAssets();
  //     })
  //     .catch(() => enqueueSnackbar("Failed to delete", { variant: "error" }));
  // };

  const deleteSnowflakeAsset = async (assetId) => {
    try {
      await axios.post(`${baseURL}/deleteSnowflakeTableAssetCredentials`, {
        assetId,
      });
      enqueueSnackbar("Dataset deleted", { variant: "success" });
      fetchUserAssets();

      await logAssetEvent(ASSET_EVENTS.DELETE, assetId);
    } catch {
      enqueueSnackbar("Failed to delete", { variant: "error" });
    }
  };

  const deleteMysqlAsset = async (assetId) => {
    try {
      await axios.post(`${baseURL}/deleteMysqlTableAsset`, { assetId });
      enqueueSnackbar("Dataset deleted", { variant: "success" });
      fetchUserAssets();
      await logAssetEvent(ASSET_EVENTS.DELETE, assetId);
    } catch {
      enqueueSnackbar("Failed to delete", { variant: "error" });
    }
  };

  /* ───────────────────────── MSSQL  SAVE / UPDATE / DELETE ───────────────────── */

  // function saveMssqlCredentials() {
  async function saveMssqlCredentials() {
    const singleSelection =
      Array.isArray(selectedMssqlTables) && selectedMssqlTables.length === 1;

    // axios
    //   .post(`${baseURL}/saveMssqlTableAssetCredentials`, buildDbPayload())
    //   .then(({ data }) => {
    try {
      const { data } = await axios.post(
        `${baseURL}/saveMssqlTableAssetCredentials`,
        buildDbPayload()
      );
      handleCloseModal();
      handleDashboardModalClose();
      fetchUserAssets();
      enqueueSnackbar("MSSQL Configuration Saved Successfully", {
        variant: "success",
      });

      const newId = singleSelection ? getCreatedAssetId(data) : null;
      await logAssetEvent(ASSET_EVENTS.ADD, newId);

      if (singleSelection) {
        const newId = getCreatedAssetId(data);
        if (newId) navigate(`view/${newId}`);
      }
      // })
      // .catch((error) => {
    } catch (error) {
      console.error("Error saving MSSQL credentials:", error);
      if (error.response && error.response.status === 409) {
        enqueueSnackbar("Dataset already exists", { variant: "warning" });
      } else {
        const msg =
          error.response?.data?.message || "Failed to save configuration";
        enqueueSnackbar(msg, { variant: "error" });
      }
      // });
    }
  }

  // const deleteMssqlAsset = (assetId) => {
  //   axios
  //     .post(`${baseURL}/deleteMssqlTableAssetCredentials`, { assetId })
  //     .then(() => {
  //       enqueueSnackbar("Dataset deleted", { variant: "success" });
  //       fetchUserAssets();
  //     })
  //     .catch(() => enqueueSnackbar("Failed to delete", { variant: "error" }));
  // };

  const deleteMssqlAsset = async (assetId) => {
    try {
      axios
        .post(`${baseURL}/deleteMssqlTableAssetCredentials`, { assetId })
        .then(() => {
          enqueueSnackbar("Dataset deleted", { variant: "success" });
          fetchUserAssets();
        });
      await logAssetEvent(ASSET_EVENTS.DELETE, assetId);
    } catch (error) {
      console.error("Error logging delete event for MSSQL asset:", error);
    }
  };

  // function saveLakehouseCredentials() {
  async function saveLakehouseCredentials() {
    const singleSelection =
      Array.isArray(selectedLakehouseTables) &&
      selectedLakehouseTables.length === 1;

    axios;
    // .post(`${baseURL}/saveLakehouseTableAssetCredentials`, buildDbPayload())
    // .then(({ data }) => {
    try {
      const { data } = await axios.post(
        `${baseURL}/saveLakehouseTableAssetCredentials`,
        buildDbPayload()
      );
      handleCloseModal();
      handleDashboardModalClose();
      fetchUserAssets();

      const { insertedCount = 0, skippedCount = 0 } = data || {};
      if (insertedCount && skippedCount) {
        enqueueSnackbar(
          `Saved ${insertedCount} tables; ${skippedCount} already existed.`,
          { variant: "info" }
        );
      } else if (insertedCount) {
        enqueueSnackbar(`Saved ${insertedCount} table(s) successfully.`, {
          variant: "success",
        });
      } else {
        enqueueSnackbar(`All selected tables already exist.`, {
          variant: "warning",
        });
      }

      const newId = singleSelection ? getCreatedAssetId(data) : null;
      await logAssetEvent(ASSET_EVENTS.ADD, newId);

      if (singleSelection) {
        const newId = getCreatedAssetId(data);
        if (newId) navigate(`view/${newId}`);
      }
      // })
      // .catch((error) => {
    } catch (error) {
      if (error.response?.status === 409) {
        const candidates = error.response?.data?.candidateConfigIds;
        if (Array.isArray(candidates) && candidates.length) {
          enqueueSnackbar("Multiple Lakehouse configs. Please choose one.", {
            variant: "warning",
          });
        } else {
          enqueueSnackbar("Dataset already exists.", { variant: "warning" });
        }
      } else {
        console.error("Error saving Lakehouse credentials:", error);
        enqueueSnackbar("Failed to save credentials. Please try again.", {
          variant: "error",
        });
      }
      // });
    }
  }

  const deleteLakehouseAsset = async (assetId) => {
    try {
      axios
        .post(`${baseURL}/deleteLakehouseTableAssetCredentials`, { assetId })
        .then(() => {
          enqueueSnackbar("Dataset deleted", { variant: "success" });
          fetchUserAssets();
        });
      await logAssetEvent(ASSET_EVENTS.DELETE, assetId);
    } catch (error) {
      console.error("Error logging delete event for Lakehouse asset:", error);
    }
  };

  // const deleteLakehouseAsset = (assetId) => {
  //   axios
  //     .post(`${baseURL}/deleteLakehouseTableAssetCredentials`, { assetId })
  //     .then(() => {
  //       enqueueSnackbar("Dataset deleted", { variant: "success" });
  //       fetchUserAssets();
  //     })
  //     .catch(() => enqueueSnackbar("Failed to delete", { variant: "error" }));
  // };

  const handleDelete = (asset) => {
    setDeleteTarget(asset);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const assetId = deleteTarget.dbId; // assets.id or combined id
      switch (deleteTarget.platform) {
        case "Snowflake":
          await deleteSnowflakeAsset(assetId);
          break;
        case "MySQL":
          await deleteMysqlAsset(assetId);
          break;
        case "MSSQL":
          await deleteMssqlAsset(assetId);
          break;
        case "Excel":
          await deleteExcelAsset(assetId);
          break;
        case "Lakehouse":
          await deleteLakehouseAsset(assetId);
          break;
        default:
          enqueueSnackbar("Unknown platform", { variant: "error" });
      }
      setShowDeleteModal(false);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  /* ───────────────────────── Excel SAVE / DELETE ───────────────────── */
  // function saveExcelDataset() {
  async function saveExcelDataset() {
    if (excelFiles.length === 0) {
      enqueueSnackbar("Choose at least one file", { variant: "warning" });
      return;
    }
    const tooBig = excelFiles.find((f) => f.size > maxFileSizeMB * 1024 * 1024);
    if (tooBig) {
      enqueueSnackbar(`${tooBig.name} is larger than ${maxFileSizeMB} MB`, {
        variant: "error",
      });
      return;
    }
    setIsUploading(true);
    const fd = new FormData();
    excelFiles.forEach((f) => fd.append("excelFiles", f));
    fd.append("platform", "Excel");
    // axios
    //   .post(`${baseURL}/uploadExcelFile`, fd)
    //   .then((res) => {
    //     const dups = res.data?.duplicates || [];
    try {
      const res = await axios.post(`${baseURL}/uploadExcelFile`, fd);
      const dups = res.data?.duplicates || [];
      if (dups.length) {
        enqueueSnackbar(`Skipped ${dups.length} duplicate file(s)`, {
          variant: "warning",
        });
      } else {
        enqueueSnackbar("Excel dataset(s) saved", { variant: "success" });
      }
      handleCloseModal();
      handleDashboardModalClose();
      fetchUserAssets();
      setExcelFiles([]);
      await logAssetEvent(ASSET_EVENTS.ADD, null); // bulk create → no single id
      // })
      // .catch((error) => {
    } catch (error) {
      const status = error.response?.status;
      const dups = error.response?.data?.duplicates || [];
      if (status === 400 && dups.length) {
        enqueueSnackbar(`File(s) already exist: ${dups.join(", ")}`, {
          variant: "warning",
        });
      } else {
        const msg =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to upload Excel file(s)";
        enqueueSnackbar(msg, { variant: "error" });
      }
      // })
      // .finally(() => setIsUploading(false));
    } finally {
      setIsUploading(false);
    }
  }

  async function deleteExcelAsset(id) {
    try {
      await axios.post(`${baseURL}/deleteExcelDataset`, { id });
      enqueueSnackbar("Dataset deleted", { variant: "success" });
      fetchUserAssets();
      await logAssetEvent(ASSET_EVENTS.DELETE, id);
    } catch {
      enqueueSnackbar("Failed to delete", { variant: "error" });
    }
  }
  // function deleteExcelAsset(id) {
  //   axios
  //     .post(`${baseURL}/deleteExcelDataset`, { id })
  //     .then(() => {
  //       enqueueSnackbar("Dataset deleted", { variant: "success" });
  //       fetchUserAssets();
  //     })
  //     .catch(() => enqueueSnackbar("Failed to delete", { variant: "error" }));
  // }

  /* ──────────────────────────────  MODAL CONTROL  ─────────────────────────── */
  const handleShow = () => setShow(true);

  const handleDashboardModalClose = () => {
    setSelectedWarehouse(null);
    setSelectedDatabase(null);
    setSelectedSchema(null);
    setSelectedTables(null);

    setSelectedMysqlHost(null);
    setSelectedMysqlDatabase(null);
    setSelectedMysqlTables(null);
    setMysqlDatabases([]);
    setMysqlTables([]);
    setTableDescription("");

    setTableDescriptions({});
    setSelectedTableForDescription(null);

    setSelectedLakehouseConfig(null);
    setSelectedLakehouseSchema(null);
    setSelectedLakehouseTables([]);
    setLakehouseConfigs([]);
    setLakehouseSchemas([]);
    setLakehouseTables([]);
    setLakehouseNameMap({});

    setUploadMode("single");
    setDatasetName("");

    setExcelFiles([]);
  };

  // const handleCloseModal = () => setShowModal(false);

  const handleCloseModal = () => {
    setShow(false); // close the dataset modal
    setShowModal(false); // legacy / other modals
  };

  const closeCombineModal = () => {
    setShowCombineModal(false);
    setSelectedCombineGroup(null);
    setCombineCandidates([]);
    setCombineSearch("");
    setCombineDatasetName("");
    setSelectedCombineIds(new Set());
  };

  const isSingleAsset = (a) =>
    a.assetType ? a.assetType === "single" : !a.isCombined;

  /** Open modal & compute eligible rows:
   * same platform; same database (and same schema for MSSQL); only single; exclude itself
   */
  const openCombineModal = (asset) => {
    if (!asset) return;
    if (asset.platform === "Excel") {
      enqueueSnackbar("Combining Excel uploads is not supported.", {
        variant: "warning",
      });
      return;
    }
    const candidates = (databaseAssets || []).filter((a) => {
      if (!isSingleAsset(a)) return false;
      if (a.id === asset.id) return false;
      if (a.platform !== asset.platform) return false;
      // if (asset.platform === 'MSSQL') {
      //   return a.database === asset.database && a.schema === asset.schema;
      // }
      if (asset.platform === "MSSQL") {
        return a.database === asset.database && a.schema === asset.schema;
      } else if (asset.platform === "Lakehouse") {
        // No database column; constrain by schema to stay consistent
        return a.schema === asset.schema;
      }
      return a.database === asset.database;
    });
    setCombineSourceAsset(asset);
    setCombineCandidates(candidates);
    setSelectedCombineIds(new Set());
    setCombineSearch("");
    setCombineDatasetName("");
    setShowCombineModal(true);
  };

  const combineDbOptions = useMemo(() => {
    const map = new Map();
    let list = databaseAssets || [];

    list.forEach((a) => {
      if (a.platform === "Excel") return; // Excel not supported
      if (!isSingleAsset(a)) return; // only single assets can be combined
      // const key = a.platform === 'MSSQL'
      //   ? `${a.platform}|${a.database}|${a.schema}`
      //   : `${a.platform}|${a.database}`;
      const key =
        a.platform === "MSSQL"
          ? `${a.platform}|${a.database}|${a.schema}`
          : a.platform === "Lakehouse"
          ? `${a.platform}|(no-db)|${a.schema || ""}`
          : `${a.platform}|${a.database}`;
      if (!map.has(key)) {
        // const text = a.platform === 'MSSQL'
        //   ? `${a.platform}: ${a.database}.${a.schema}`
        //   : `${a.platform}: ${a.database}`;
        const text =
          a.platform === "MSSQL"
            ? `${a.platform}: ${a.database}.${a.schema}`
            : a.platform === "Lakehouse"
            ? `${a.platform}: schema ${a.schema || "(unknown)"}`
            : `${a.platform}: ${a.database}`;
        const iconSrc = platformIcon(a.platform);
        map.set(key, {
          text, // keep plain text for sorting/search if needed
          // value: { platform: a.platform, database: a.database, schema: a.platform === 'MSSQL' ? a.schema : null },
          value: {
            platform: a.platform,
            database: a.platform === "Lakehouse" ? null : a.database,
            schema:
              a.platform === "MSSQL" || a.platform === "Lakehouse"
                ? a.schema
                : null,
          },
          label: (
            <span className="inline-flex items-center gap-2">
              <img
                src={iconSrc}
                alt={a.platform}
                className="w-4 h-4 object-contain"
              />
              <span>{text}</span>
            </span>
          ),
        });
      }
    });
    return Array.from(map.values()).sort((x, y) =>
      x.text.localeCompare(y.text)
    );
  }, [databaseAssets]);

  const selectedCombineOption = useMemo(() => {
    if (!selectedCombineGroup) return null;
    return (
      combineDbOptions.find((o) => {
        const v = o.value;
        return (
          v.platform === selectedCombineGroup.platform &&
          v.database === selectedCombineGroup.database &&
          (v.schema || null) === (selectedCombineGroup.schema || null)
        );
      }) || null
    );
  }, [selectedCombineGroup, combineDbOptions]);

  useEffect(() => {
    if (!selectedCombineGroup) {
      setCombineCandidates([]);
      setSelectedCombineIds(new Set());
      return;
    }
    const { platform, database, schema } = selectedCombineGroup;
    const cands = (databaseAssets || []).filter((a) => {
      if (!isSingleAsset(a)) return false;
      if (a.platform !== platform) return false;
      // if ((a.database || '') !== (database || '')) return false;
      // if (platform === 'MSSQL') return (a.schema || '') === (schema || '');
      // return true;
      if (platform === "MSSQL") {
        return (
          (a.database || "") === (database || "") &&
          (a.schema || "") === (schema || "")
        );
      }
      if (platform === "Lakehouse") {
        return (a.schema || "") === (schema || "");
      }
      return (a.database || "") === (database || "");
    });
    setCombineCandidates(cands);
    setSelectedCombineIds(new Set());
    setCombineSearch("");
  }, [selectedCombineGroup, databaseAssets]);

  const filteredCombineCandidates = useMemo(() => {
    const q = combineSearch.trim().toLowerCase();
    if (!q) return combineCandidates;
    return combineCandidates.filter((c) => {
      const name = (c.name || c.tableName || "").toLowerCase();
      const db = (c.database || "").toLowerCase();
      return name.includes(q) || db.includes(q);
    });
  }, [combineCandidates, combineSearch]);

  // const toggleCombineRow = (rowId, shouldSelect) => {
  const toggleCombineRow = (rowAssetId, shouldSelect) => {
    setSelectedCombineIds((prev) => {
      const next = new Set(prev);
      if (shouldSelect) {
        if (next.size >= MAX_COMBINE) {
          enqueueSnackbar(`Only ${MAX_COMBINE} tables can be combined.`, {
            variant: "warning",
          });
          return next;
        }
        next.add(rowAssetId);
      } else {
        // next.delete(rowId);
        next.delete(rowAssetId);
      }
      return next;
    });
  };

  const handleCreateCombined = async () => {
    if (!selectedCombineGroup) {
      enqueueSnackbar("Please select a database (or schema).", {
        variant: "warning",
      });
      return;
    }
    const ids = Array.from(selectedCombineIds); // assetIds
    if (ids.length < 2) {
      enqueueSnackbar("Select at least two tables to combine.", {
        variant: "warning",
      });
      return;
    }
    const trimmedName = combineDatasetName.trim();
    if (!trimmedName) {
      enqueueSnackbar("Please enter a Dataset Name.", { variant: "warning" });
      return;
    }
    if (ids.length > MAX_COMBINE) {
      enqueueSnackbar(`Only ${MAX_COMBINE} tables can be combined.`, {
        variant: "warning",
      });
      return;
    }
    const payload = {
      platform: selectedCombineGroup.platform,
      assetIds: ids,
      name: trimmedName,
    };
    try {
      setIsCombining(true);
      await axios.post(`${baseURL}/createCombinedAsset`, payload);
      enqueueSnackbar("Combined asset created.", { variant: "success" });
      closeCombineModal();
      fetchUserAssets();
    } catch (err) {
      const status = err.response?.status;
      const msg =
        err.response?.data?.message || "Failed to create combined asset";
      enqueueSnackbar(msg, { variant: status === 400 ? "warning" : "error" });
    } finally {
      setIsCombining(false);
    }
  };

  const handleShareAssetClick = (asset) => {
    const { dbId, platform } = asset; // ← Snowflake/MySQL info
    console.log("Asset details:", { dbId, platform });

    axios
      .post(`${baseURL}/getUsersAssignedToDatasets`, {
        assetId: dbId, // Send as 'assetId' (what backend expects)
        platform: platform, // Send platform
      })

      .then((res) => {
        // open Share modal, populate user & group lists …
        setUserDetails(res.data.userDetails);

        /* groups: ensure we have a unified "filter_id" flag */
        const normGroups = (res.data.groups || []).map((g) => ({
          ...g,
          /* shared? ⇒ truthy; not shared ⇒ null */
          filter_id: g.asset_id || null, // current API
        }));
        setGroupDetails(normGroups);
        setSelectedAsset(asset);
        setShareModalShow(true);
      })
      .catch(console.error);
  };

  // const handleShareAsset = (selectedUsers, asset) => {
  const handleShareAsset = async (selectedUsers, asset) => {
    const { dbId, platform } = asset; // ← Snowflake/MySQL info
    console.log("Asset details:", { dbId, platform });

    // axios
    //   .post(`${baseURL}/shareAsset`, {
    //     assetId: dbId,
    //     platform: platform,
    //     users: [{ id: selectedUsers.id }],
    //   })
    //   .then(() => {
    //     fetchUserAssets();
    //     handleShareAssetClick(asset);
    //   });
    try {
      await axios.post(`${baseURL}/shareAsset`, {
        assetId: dbId,
        platform,
        users: [{ id: selectedUsers.id }],
      });
      await logAssetEvent(ASSET_EVENTS.SHARE_USER, dbId);
      fetchUserAssets();
      handleShareAssetClick(asset);
    } catch (e) {
      enqueueSnackbar("Failed to share with user", { variant: "error" });
    }
  };

  // const handleGroupShare = (selectedGroup, asset) => {
  const handleGroupShare = async (selectedGroup, asset) => {
    if (!selectedGroup) return;
    const { dbId, platform } = asset; // ← Snowflake/MySQL info
    console.log("Asset details:", { dbId, platform });

    // axios
    //   .post(`${baseURL}/shareAssetToGroups`, {
    //     assetId: dbId,
    //     platform: platform,
    //     groupId: selectedGroup.id,
    //   })
    //   .then(() => {
    try {
      await axios.post(`${baseURL}/shareAssetToGroups`, {
        assetId: dbId,
        platform,
        groupId: selectedGroup.id,
      });
      await logAssetEvent(ASSET_EVENTS.SHARE_GROUP, dbId);
      /* optimistic UI flip so the group moves instantly */
      setGroupDetails((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id ? { ...g, filter_id: Date.now() } : g
        )
      );

      fetchUserAssets(); // still refresh lists from server
      handleShareAssetClick(asset);
      // });
    } catch (e) {
      enqueueSnackbar("Failed to share with group", { variant: "error" });
    }
  };

  // const handleUnshareUserFromAsset = (userId, asset) => {
  //   if (!userId) return;

  //   const { dbId: assetId } = asset; // <— db primary key of the asset

  //   axios
  //     .delete(`${baseURL}/unshareAsset/${assetId}/${userId}`)
  //     .then(() => {
  //       /* ↓ optional: instant UI feedback */
  //       setUserDetails(
  //         (prev) => prev.filter((u) => u.id !== userId) // remove from list
  //       );

  //       fetchUserAssets(); // refresh grids
  //       handleShareAssetClick(asset); // reload share modal data
  //     })
  //     .catch(console.error);
  // };

  // const handleUnshareGroupFromAsset = (groupObject, asset) => {
  //   if (!groupObject) return;

  //   const { dbId: assetId } = asset;
  //   const { id: groupId } = groupObject;

  //   axios
  //     .delete(`${baseURL}/unshareAssetFromGroup/${assetId}/${groupId}`)
  //     .then(() => {
  //       /* optimistic UI: flip the flag so it re-appears in “shareable” list */
  //       setGroupDetails((prev) =>
  //         prev.map((g) => (g.id === groupId ? { ...g, filter_id: null } : g))
  //       );

  //       fetchUserAssets();
  //       handleShareAssetClick(asset);
  //     })
  //     .catch(console.error);
  // };

  const handleUnshareUserFromAsset = async (userId, asset) => {
    if (!userId) return;
    const { dbId: assetId } = asset; // db primary key of the asset
    try {
      await axios.delete(`${baseURL}/unshareAsset/${assetId}/${userId}`);
      // log the unshare action
      await logAssetEvent(ASSET_EVENTS.UNSHARE_USER, assetId);
      // instant UI feedback
      setUserDetails((prev) => prev.filter((u) => u.id !== userId));
      fetchUserAssets(); // refresh grids
      handleShareAssetClick(asset); // reload share modal data
    } catch (e) {
      console.error(e);
      enqueueSnackbar("Failed to unshare from user", { variant: "error" });
    }
  };

  const handleUnshareGroupFromAsset = async (groupObject, asset) => {
    if (!groupObject) return;
    const { dbId: assetId } = asset;
    const { id: groupId } = groupObject;
    try {
      await axios.delete(
        `${baseURL}/unshareAssetFromGroup/${assetId}/${groupId}`
      );
      // log the unshare action
      await logAssetEvent(ASSET_EVENTS.UNSHARE_GROUP, assetId);
      // optimistic UI: flip the flag so it re-appears in “shareable” list
      setGroupDetails((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, filter_id: null } : g))
      );
      fetchUserAssets();
      handleShareAssetClick(asset);
    } catch (e) {
      console.error(e);
      enqueueSnackbar("Failed to unshare from group", { variant: "error" });
    }
  };

  const handleShareCancel = () => {
    setSelectedAsset(null);
    setShareModalShow(false);
  };

  // ~~~~~~~~~~~~~~~~~~~~~
  //    OTHER HANDLERS
  // ~~~~~~~~~~~~~~~~~~~~~

  // const handleToggleInteract = (asset) => {
  const handleToggleInteract = async (asset) => {
    // asset.id is now ALWAYS a UUID-like string
    console.log("Selected asset UUID:", asset.id); // <- more precise log
    console.log("Numeric row id:", asset.dbId); // single or combined PK

    // navigate("/dashboard/interact", { state: { asset } });
    try {
      await logAssetEvent(ASSET_EVENTS.INTERACT, asset.dbId);
    } finally {
      // don’t block navigation on logging failures
      navigate("/dashboard/interact", { state: { asset } });
    }
  };

  const removeExtensionAndTruncate = (filename) => {
    if (!filename) return "";
    const lastDotIndex = filename.lastIndexOf(".");
    let baseName =
      lastDotIndex > 0 ? filename.slice(0, lastDotIndex) : filename;
    const maxLength = 50;
    if (baseName.length > maxLength) {
      return baseName.slice(0, maxLength) + "...";
    }
    return baseName;
  };

  const truncateString = (str) => {
    if (!str) return "";
    const maxLength = 20;
    if (str.length > maxLength) {
      return str.slice(0, maxLength) + "...";
    }
    return str;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  /* ─────────────── Pagination (15 per page) ─────────────── */
  const PAGE_SIZE = 15;
  const [page, setPage] = useState(1);

  const total = currentAssets.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  /* Clamp page when results or filters change */
  useEffect(() => {
    setPage(1);
  }, [debouncedSearchText]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages]); // also runs when currentAssets changes

  /* Slice the currentAssets for the current page */
  const pagedAssets = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return currentAssets.slice(start, start + PAGE_SIZE);
  }, [currentAssets, page]);

  const showingFrom = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const showingTo = Math.min(total, page * PAGE_SIZE);

  const goToPage = (p) => setPage(Math.min(Math.max(1, p), totalPages));
  const goPrev = () => goToPage(page - 1);
  const goNext = () => goToPage(page + 1);

  /* Compact page list like: 1 … 4 5 6 … 10 */
  const pageButtons = useMemo(() => {
    const out = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) out.push(i);
      return out;
    }
    out.push(1);
    if (page > 3) out.push("…");
    const start = Math.max(2, page - 1);
    const stop = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= stop; i++) out.push(i);
    if (page < totalPages - 2) out.push("…");
    out.push(totalPages);
    return out;
  }, [page, totalPages]);

  return (
    <>
      {/* ----------------  primaryActiveTab === 'Datasets' START ----------------*/}

      {/* HEADER */}
      {primaryActiveTab === "Datasets" && (
        <div className="mt-3 flex justify-between items-center border-b border-gray-200">
          <div className="flex items-center space-x-1 rounded-md text-sm transition border border-gray-200 bg-white shadow-sm mb-3">
            <div className="flex items-center space-x-1 pl-3 pr-2 py-2 text-gray-700">
              <IconSearch size={16} />
              <input
                type="text"
                value={searchText}
                onChange={handleSearchChange}
                placeholder="Search datasets..."
                className="text-sm focus:outline-none bg-transparent border-0 w-40"
              />
            </div>
            {searchText.length > 0 && (
              <button
                className={`px-3 py-2 text-gray-800 hover:text-${selectedColor}-600 border-l`}
              >
                <IconSend className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center space-x-3 mb-3">
            {/* Platform filter */}
            <div className="flex items-center gap-3">
              {/* Toggle switch */}
              <div
                className="relative flex items-center cursor-pointer group"
                onClick={() => setShowMyAssetsOnly(!showMyAssetsOnly)}
              >
                {console.log("toggle state ", showMyAssetsOnly)}
                <div
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                    showMyAssetsOnly ? `bg-${selectedColor}-500` : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                      showMyAssetsOnly ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </div>

                {/* Tooltip */}
                <span className="absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black text-white text-xs px-2 py-1 opacity-0 group-hover:opacity-100 transition">
                  Show my assets only
                </span>
              </div>
            </div>
            <div className="w-56">
              <Select
                options={platformFilterOptions}
                value={platformFilter}
                onChange={(opt) => setPlatformFilter(opt)}
                className="react-select-container"
                classNamePrefix="react-select"
                placeholder="Filter by platform…"
                isClearable={false}
              />
            </div>

            {/* Combine assets (secondary) */}
            <button
              type="button"
              className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-800 shadow-sm"
              onClick={() => {
                // open global combine modal (no preselected source)
                closeCombineModal(); // reset any previous
                setShowCombineModal(true);
              }}
            >
              {/* <IconBinaryTree2 className="w-4 h-4" /> */}
              <IconBinaryTree2 className="w-5 h-5 rotate-90" />
              <span className="text-sm">Combine assets</span>
            </button>
            {/* Add assets (primary) */}
            <button
              type="button"
              className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white shadow-sm`}
              onClick={() => {
                handleDashboardModalClose();
                handleShow();
              }}
            >
              <IoIosAdd className="w-5 h-5" />
              <span className="text-sm">Add Datasets</span>
            </button>
          </div>
        </div>
      )}

      {/* Grid View - only visible when activeTab === 'dashboard' */}
      {primaryActiveTab === "Datasets" && activeTab === "datasets" && (
        <>
          <div className="flex-1 overflow-y-auto py-4">
            {isAssetsLoading ? (
              // Loader when loading
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden"
                  >
                    <div className="bg-gray-50 p-3 border-b">
                      <div className="h-6 w-24 bg-gray-200 animate-pulse rounded" />
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="h-5 w-3/4 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-1/2 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-2/3 bg-gray-200 animate-pulse rounded" />
                      <div className="h-4 w-1/3 bg-gray-200 animate-pulse rounded" />
                    </div>
                    <div className="bg-gray-50 px-3 py-2.5 border-t">
                      <div className="h-8 w-20 bg-gray-200 animate-pulse rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : pagedAssets.length === 0 && currentAssets.length === 0 ? (
              // No assets found when not loading and no data
              <div className="flex flex-col items-center justify-center p-10 bg-gray-50 rounded-lg mt-4 border border-dashed border-gray-300">
                <div className="text-gray-400 mb-4">
                  <IconTable size={48} />
                </div>
                <h3 className="text-gray-600 font-medium mb-2">
                  No assets found
                </h3>
              </div>
            ) : (
              // Assets Grid
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
                {pagedAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className={`relative bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group
              border ${
                asset.isCombined
                  ? "border-amber-300 ring-1 ring-amber-200"
                  : "border-gray-100"
              }`}
                  >
                    {/* Header */}
                    <div
                      className={`${
                        asset.isCombined ? "bg-amber-50" : "bg-gray-50"
                      } p-3 border-b flex items-center justify-between`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
                          <img
                            src={asset.icon}
                            alt={asset.platform}
                            className="w-6 h-6 object-contain"
                          />
                        </div>
                        <div>
                          <h3 className="font-medium text-sm text-gray-800">
                            {asset.platform}
                          </h3>
                          <p className="text-xs text-gray-500">Database</p>
                        </div>
                      </div>

                      {/* Right side: show combined badge only */}
                      {asset.isCombined && (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-700 border border-amber-200"
                          title="This dataset is a combined asset"
                        >
                          Combined • {asset.memberAssetIds?.length ?? 0} Tables
                        </span>
                      )}
                    </div>

                    {/* Main content */}
                    <div className="p-4 flex-grow bg-white">
                      <div className="mb-4 w-11/12">
                        <h4
                          className={`font-bold bg-transparent text-${selectedColor}-500 mb-1 break-words whitespace-normal`}
                        >
                          {removeExtensionAndTruncate(asset.name)}
                        </h4>
                        <div className="h-px w-16 bg-gray-200 mb-3"></div>
                      </div>

                      {asset.platform === "Excel" ? (
                        <p className="text-sm text-gray-700 mb-2">
                          Date:{" "}
                          <span className="text-gray-500 font-normal">
                            {formatDate(asset.createdAt)}
                          </span>
                        </p>
                      ) : (
                        <>
                          {asset.database && (
                            <p className="text-sm font-semibold text-gray-700 mb-2">
                              Database:{" "}
                              <span className="text-gray-500 font-normal">
                                {asset.database}
                              </span>
                            </p>
                          )}
                          {(asset.platform === "Snowflake" ||
                            asset.platform === "Lakehouse") &&
                            asset.schema && (
                              <span className="text-sm font-semibold text-gray-700 mb-1">
                                Schema:{" "}
                                <span className="text-gray-500 font-normal">
                                  {asset.schema}
                                </span>
                              </span>
                            )}
                          <p className="text-sm font-semibold text-gray-700 mb-2">
                            Date:{" "}
                            <span className="text-gray-500 font-normal">
                              {formatDate(asset.createdAt)}
                            </span>
                          </p>
                        </>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="bg-gray-50 px-3 py-2.5 border-t mt-auto">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                          <button
                            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                            title="Share"
                            onClick={() => handleShareAssetClick(asset)}
                          >
                            <IconShare size={17} />
                          </button>

                          <button
                            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                            title="Delete"
                            onClick={() => handleDelete(asset)}
                          >
                            <IconTrash size={17} />
                          </button>
                          {/* View */}
                          <button
                            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                            title="View"
                            // onClick={() => navigate(`view/${asset.dbId}`)}
                            onClick={() =>
                              navigate(`view/${asset.assetId ?? asset.id}`)
                            }
                          >
                            <IconEye size={17} />
                          </button>
                        </div>

                        <div
                          className={`p-[2px] rounded-full bg-${selectedColor}-600`}
                        >
                          <button
                            className={`bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-md transition-all duration-200 font-medium rounded-full`}
                            onClick={() => handleToggleInteract(asset)}
                          >
                            <span>Interact</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PAGINATION - Only show if there are results */}
          {total > 0 && (
            <div className="mt-8 border-t border-gray-200 bg-white px-4 py-3">
              <div className="flex items-center justify-between">
                {/* Mobile pagination */}
                <div className="flex flex-1 justify-between sm:hidden">
                  <button
                    onClick={goPrev}
                    disabled={page === 1}
                    className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={goNext}
                    disabled={page === totalPages}
                    className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>

                {/* Desktop pagination */}
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Showing <span className="font-medium">{showingFrom}</span>{" "}
                      to <span className="font-medium">{showingTo}</span> of{" "}
                      <span className="font-medium">{total}</span> results
                    </p>
                  </div>
                  <div>
                    <nav
                      aria-label="Pagination"
                      className="isolate inline-flex -space-x-px rounded-md shadow-sm"
                    >
                      <button
                        onClick={goPrev}
                        disabled={page === 1}
                        className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-gray-300 ring-inset hover:bg-gray-50 focus:z-20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="sr-only">Previous</span>
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15.75 19.5L8.25 12l7.5-7.5"
                          />
                        </svg>
                      </button>

                      {pageButtons.map((btn, idx) =>
                        btn === "…" ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 ring-1 ring-gray-300 ring-inset"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={btn}
                            onClick={() => goToPage(btn)}
                            className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold focus:z-20 ${
                              btn === page
                                ? "z-10 bg-indigo-600 text-white"
                                : "text-gray-900 ring-1 ring-gray-300 ring-inset hover:bg-gray-50"
                            }`}
                          >
                            {btn}
                          </button>
                        )
                      )}

                      <button
                        onClick={goNext}
                        disabled={page === totalPages}
                        className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-gray-300 ring-inset hover:bg-gray-50 focus:z-20 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="sr-only">Next</span>
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8.25 4.5l7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ----------------  primaryActiveTab === 'Datasets' END ----------------*/}

      {/* ----------------  Add Datasets Modal START --------------------------- */}

      {show && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300 z-50">
          <div className="bg-white rounded shadow-xl w-full max-w-2xl h-[600px] flex flex-col transition-transform transform duration-300">
            {/* Fixed Header */}
            <div className="px-6 py-4 flex justify-between items-center border-b flex-shrink-0">
              {/* <h3 className="text-lg font-semibold text-gray-800">
                  {isDatasetEdit ? 'Edit Dataset Info' : 'Save Dataset Info'}
                </h3> */}

              <h3 className="text-lg font-semibold text-gray-800">
                Save Dataset Info
              </h3>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={() => {
                  setShow(false);
                  handleDashboardModalClose();
                }}
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="px-3 py-3 flex-1 overflow-y-auto">
              <form className="space-y-6">
                <div className="space-y-8">
                  {/* ──────────── Snowflake Connection Section ──────────── */}
                  <div className="bg-white">
                    {/* ───────────── Platform picker ───────────── */}
                    <div className="py-3 px-3">
                      {/* ───────────── Data source & platform pickers ───────────── */}
                      <div>
                        {/* Platform selector – ONLY when Datasets picked */}
                        <div>
                          <label className="text-gray-700 font-medium block mb-2">
                            Select Platform{" "}
                            <span className="text-red-500">*</span>
                          </label>
                          <Select
                            id="dbPlatformSelect"
                            options={tablePlatforms}
                            value={
                              tablePlatforms.find(
                                (p) => p.value === selectedDbPlatform
                              ) || null
                            }
                            // onChange={opt => setSelectedDbPlatform(opt?.value || '')}
                            onChange={(opt) => {
                              setSelectedDbPlatform(opt?.value || "");
                              setUploadMode("single"); // reset to default
                              setDatasetName("");
                            }}
                            placeholder="Choose a database platform…"
                            className="react-select-container w-full"
                            classNamePrefix="react-select"
                            // isDisabled={isDatasetEdit}
                            isDisabled={false}
                          />
                        </div>
                      </div>

                      <>
                        {selectedDbPlatform === "Snowflake" && (
                          <div>
                            {/* Snowflake Warehouse → Table grid goes here */}
                            {/* === Single column grid for Account / Warehouse / Database / Schema === */}
                            <div className="space-y-4 mt-6">
                              {/* Snowflake Account */}
                              <div>
                                <label className="text-gray-700 font-medium block mb-2">
                                  Snowflake Account{" "}
                                  <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="snowflakeAccount"
                                  options={snowflakeAccounts}
                                  value={selectedAccount}
                                  onChange={(option) => {
                                    setSelectedAccount(option || null);
                                    // clear & reset cascade
                                    setSelectedWarehouse(null);
                                    setSelectedDatabase(null);
                                    setSelectedSchema(null);
                                    setSelectedTables(null);
                                    setSnowflakeWarehouses([]);
                                    setSnowflakeDatabases([]);
                                    setSnowflakeSchemas([]);
                                    setSnowflakeTables([]);
                                    if (option) fetchWarehouses(option.value); // pre-load warehouses
                                  }}
                                  placeholder="Select an account…"
                                  className="snowflake-select w-full"
                                  isClearable
                                  isSearchable
                                  onMenuOpen={fetchAccounts}
                                  noOptionsMessage={() =>
                                    "No accounts configured"
                                  }
                                />
                              </div>

                              {/* Warehouse – disabled until account chosen */}
                              <div>
                                <label
                                  htmlFor="snowflakeWarehouse"
                                  className="text-gray-700 font-medium block mb-2"
                                >
                                  Warehouse{" "}
                                  <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="snowflakeWarehouse"
                                  options={snowflakeWarehouses}
                                  value={selectedWarehouse}
                                  onChange={(option) => {
                                    setSelectedWarehouse(option);
                                    setSelectedDatabase(null);
                                    setSelectedSchema(null);
                                    setSelectedTables(null);
                                    if (option) {
                                      fetchDatabases(option.value);
                                    } else {
                                      setSnowflakeDatabases([]);
                                      setSnowflakeSchemas([]);
                                      setSnowflakeTables([]);
                                    }
                                  }}
                                  placeholder={
                                    selectedAccount
                                      ? "Select a warehouse…"
                                      : "First select an account"
                                  }
                                  className="snowflake-select w-full"
                                  isDisabled={!selectedAccount}
                                  isClearable
                                  isSearchable
                                  onMenuOpen={() =>
                                    selectedAccount &&
                                    fetchWarehouses(selectedAccount.value)
                                  }
                                  isLoading={isWarehousesLoading}
                                  loadingMessage={() => "Loading warehouses…"}
                                  noOptionsMessage={() =>
                                    "No warehouses available"
                                  }
                                />
                              </div>

                              {/* Database */}
                              <div>
                                <label
                                  htmlFor="snowflakeDatabase"
                                  className="text-gray-700 font-medium block mb-2"
                                >
                                  Database{" "}
                                  <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="snowflakeDatabase"
                                  options={snowflakeDatabases}
                                  value={selectedDatabase}
                                  onChange={(option) => {
                                    setSelectedDatabase(option);
                                    setSelectedSchema(null);
                                    setSelectedTables(null);
                                    if (option) {
                                      fetchSchemas(
                                        selectedWarehouse.value,
                                        option.value
                                      );
                                    } else {
                                      setSnowflakeSchemas([]);
                                      setSnowflakeTables([]);
                                    }
                                  }}
                                  placeholder={
                                    selectedWarehouse
                                      ? "Select a database…"
                                      : "First select a warehouse"
                                  }
                                  className="snowflake-select w-full"
                                  isDisabled={!selectedWarehouse}
                                  isClearable
                                  isSearchable
                                  onMenuOpen={() =>
                                    selectedWarehouse &&
                                    fetchDatabases(selectedWarehouse.value)
                                  }
                                  isLoading={isDatabasesLoading}
                                  loadingMessage={() => "Loading databases…"}
                                  noOptionsMessage={() =>
                                    "No databases available"
                                  }
                                />
                              </div>

                              {/* Schema */}
                              <div>
                                <label
                                  htmlFor="snowflakeSchema"
                                  className="text-gray-700 font-medium block mb-2"
                                >
                                  Schema <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="snowflakeSchema"
                                  options={snowflakeSchemas}
                                  value={selectedSchema}
                                  onChange={(option) => {
                                    setSelectedSchema(option);
                                    setSelectedTables(null);
                                    if (option) {
                                      fetchTables(
                                        selectedWarehouse.value,
                                        selectedDatabase.value,
                                        option.value
                                      );
                                    } else {
                                      setSnowflakeTables([]);
                                    }
                                  }}
                                  placeholder={
                                    selectedDatabase
                                      ? "Select a schema…"
                                      : "First select a database"
                                  }
                                  className="snowflake-select w-full"
                                  isDisabled={!selectedDatabase}
                                  isClearable
                                  isSearchable
                                  onMenuOpen={() =>
                                    selectedDatabase &&
                                    fetchSchemas(
                                      selectedWarehouse.value,
                                      selectedDatabase.value
                                    )
                                  }
                                  isLoading={isSchemasLoading}
                                  loadingMessage={() => "Loading schemas…"}
                                  noOptionsMessage={() =>
                                    "No schemas available"
                                  }
                                />
                              </div>

                              {/* ───────── Upload mode ───────── */}

                              {/* Table */}
                              <div className="mb-2">
                                <label className="text-gray-700 font-medium block mb-2">
                                  Table <span className="text-red-500">*</span>
                                </label>

                                <div className="flex items-center">
                                  <div className="flex-1">
                                    <Select
                                      id="snowflakeTable"
                                      options={snowflakeTables}
                                      value={selectedTables}
                                      onChange={(opts) =>
                                        handleTablesChange(
                                          setSelectedTables,
                                          opts,
                                          snowflakeNameMap,
                                          setSnowflakeNameMap
                                        )
                                      }
                                      isMulti
                                      closeMenuOnSelect={false}
                                      placeholder={
                                        selectedSchema
                                          ? "Select a table…"
                                          : "First select a schema"
                                      }
                                      className="snowflake-select w-full"
                                      isDisabled={!selectedSchema}
                                      isClearable
                                      isSearchable
                                      onMenuOpen={() =>
                                        selectedSchema &&
                                        fetchTables(
                                          selectedWarehouse.value,
                                          selectedDatabase.value,
                                          selectedSchema.value
                                        )
                                      }
                                      isLoading={isTablesLoading}
                                      loadingMessage={() => "Loading tables…"}
                                      noOptionsMessage={() =>
                                        "No tables available"
                                      }
                                    />
                                  </div>

                                  <div className="flex items-center ml-4">
                                    <input
                                      type="checkbox"
                                      id="selectAllTables"
                                      checked={
                                        Array.isArray(selectedTables) &&
                                        Array.isArray(snowflakeTables) &&
                                        selectedTables.length ===
                                          snowflakeTables.length &&
                                        snowflakeTables.length > 0
                                      }
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          handleTablesChange(
                                            setSelectedTables,
                                            snowflakeTables || [],
                                            snowflakeNameMap,
                                            setSnowflakeNameMap
                                          );
                                        } else {
                                          handleTablesChange(
                                            setSelectedTables,
                                            [],
                                            snowflakeNameMap,
                                            setSnowflakeNameMap
                                          );
                                        }
                                      }}
                                      disabled={
                                        !selectedSchema ||
                                        !(
                                          snowflakeTables &&
                                          snowflakeTables.length > 0
                                        )
                                      }
                                      className="accent-indigo-600 cursor-pointer"
                                    />
                                    <label
                                      htmlFor="selectAllTables"
                                      className="ml-1 text-sm text-gray-700"
                                    >
                                      Select All
                                    </label>
                                  </div>
                                </div>

                                {/* Name dataset(s) — only when some tables are selected */}
                                {Array.isArray(selectedTables) &&
                                  selectedTables.length > 0 && (
                                    <div className="mt-4">
                                      <label className="text-gray-700 font-medium block mb-2">
                                        Name table(s)
                                      </label>
                                      <div className="space-y-2">
                                        {pickTableNames(selectedTables).map(
                                          (tn) => (
                                            <div
                                              key={tn}
                                              className="flex items-center gap-3"
                                            >
                                              <span className="text-xs px-2 py-2 bg-gray-100 rounded border border-gray-200 leading-normal">
                                                {tn}
                                              </span>
                                              <input
                                                type="text"
                                                className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs leading-normal"
                                                placeholder={`Name for ${tn}`}
                                                value={
                                                  snowflakeNameMap[tn] ?? tn
                                                }
                                                onChange={(e) =>
                                                  setSnowflakeNameMap(
                                                    (prev) => ({
                                                      ...prev,
                                                      [tn]: e.target.value,
                                                    })
                                                  )
                                                }
                                              />
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )}
                              </div>
                            </div>
                          </div>
                        )}

                        {selectedDbPlatform === "MySQL" && (
                          <>
                            {/* Host / DB / Table cascade */}
                            <div className="space-y-4 mt-6">
                              {/* MySQL host */}
                              <div>
                                <label className="text-gray-700 font-medium block mb-2">
                                  MySQL Host{" "}
                                  <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="mysqlHostSelect"
                                  options={mysqlHosts}
                                  value={selectedMysqlHost}
                                  onChange={(opt) => {
                                    setSelectedMysqlHost(opt || null);
                                    setSelectedMysqlDatabase(null);
                                    setSelectedMysqlTables(null);
                                    setMysqlDatabases([]);
                                    setMysqlTables([]);
                                    if (opt) fetchMysqlDatabases(opt.value);
                                  }}
                                  isClearable
                                  isSearchable
                                  isLoading={isMysqlHostsLoading}
                                  onMenuOpen={fetchMysqlHosts}
                                  placeholder="Select a host…"
                                  noOptionsMessage={() => "No hosts configured"}
                                />
                              </div>

                              {/* Database */}
                              <div>
                                <label className="text-gray-700 font-medium block mb-2">
                                  Database{" "}
                                  <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="mysqlDatabaseSelect"
                                  options={mysqlDatabases}
                                  value={selectedMysqlDatabase}
                                  onChange={(opt) => {
                                    setSelectedMysqlDatabase(opt);
                                    setSelectedMysqlTables(null);
                                    setMysqlTables([]);
                                    if (opt)
                                      fetchMysqlTables(
                                        selectedMysqlHost?.value,
                                        opt.value
                                      );
                                  }}
                                  isDisabled={!selectedMysqlHost}
                                  isClearable
                                  isSearchable
                                  isLoading={isMysqlDbLoading}
                                  placeholder={
                                    selectedMysqlHost
                                      ? "Select a database…"
                                      : "First select a host"
                                  }
                                  noOptionsMessage={() => "No databases"}
                                />
                              </div>

                              {/* ───────── Upload mode (only after database picked) ───────── */}

                              {/* Table */}
                              <div className="mb-2">
                                <label className="text-gray-700 font-medium block mb-2">
                                  Table <span className="text-red-500">*</span>
                                </label>
                                <div className="flex items-center">
                                  <div className="flex-1">
                                    <Select
                                      id="mysqlTableSelect"
                                      options={mysqlTables}
                                      value={selectedMysqlTables}
                                      onChange={(opts) =>
                                        handleTablesChange(
                                          setSelectedMysqlTables,
                                          opts,
                                          mysqlNameMap,
                                          setMysqlNameMap
                                        )
                                      }
                                      isMulti
                                      closeMenuOnSelect={false}
                                      isDisabled={!selectedMysqlDatabase}
                                      isClearable
                                      isSearchable
                                      isLoading={isMysqlTblLoading}
                                      placeholder={
                                        selectedMysqlDatabase
                                          ? "Select a table…"
                                          : "First select a database"
                                      }
                                      noOptionsMessage={() => "No tables"}
                                    />
                                  </div>
                                  <div className="flex items-center ml-4">
                                    <input
                                      type="checkbox"
                                      id="selectAllMysqlTables"
                                      checked={
                                        Array.isArray(selectedMysqlTables) &&
                                        Array.isArray(mysqlTables) &&
                                        selectedMysqlTables.length ===
                                          mysqlTables.length &&
                                        mysqlTables.length > 0
                                      }
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          handleTablesChange(
                                            setSelectedMysqlTables,
                                            mysqlTables || [],
                                            mysqlNameMap,
                                            setMysqlNameMap
                                          );
                                        } else {
                                          handleTablesChange(
                                            setSelectedMysqlTables,
                                            [],
                                            mysqlNameMap,
                                            setMysqlNameMap
                                          );
                                        }
                                      }}
                                      disabled={
                                        !selectedMysqlDatabase ||
                                        !(mysqlTables && mysqlTables.length > 0)
                                      }
                                      className="accent-indigo-600 cursor-pointer"
                                    />

                                    <label
                                      htmlFor="selectAllMysqlTables"
                                      className="ml-1 text-sm text-gray-700"
                                    >
                                      Select All
                                    </label>
                                  </div>
                                </div>
                                {Array.isArray(selectedMysqlTables) &&
                                  selectedMysqlTables.length > 0 && (
                                    <div className="mt-4">
                                      <label className="text-gray-700 font-medium block mb-2">
                                        Name table(s)
                                      </label>
                                      <div className="space-y-2">
                                        {pickTableNames(
                                          selectedMysqlTables
                                        ).map((tn) => (
                                          <div
                                            key={tn}
                                            className="flex items-center gap-3"
                                          >
                                            <span className="text-xs px-2 py-2 bg-gray-100 rounded border border-gray-200 leading-normal">
                                              {tn}
                                            </span>
                                            <input
                                              type="text"
                                              className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs leading-normal"
                                              placeholder={`Name for ${tn}`}
                                              value={mysqlNameMap[tn] ?? tn}
                                              onChange={(e) =>
                                                setMysqlNameMap((prev) => ({
                                                  ...prev,
                                                  [tn]: e.target.value,
                                                }))
                                              }
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                              </div>
                            </div>
                          </>
                        )}

                        {selectedDbPlatform === "MSSQL" && (
                          <div className="space-y-4 mt-6">
                            {/* ───────── Server ───────── */}
                            <div>
                              <label className="text-gray-700 font-medium block mb-2">
                                MsSQL Server{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Select
                                id="mssqlServer"
                                options={mssqlServers}
                                value={selectedMssqlServer}
                                onChange={(opt) => {
                                  setSelectedMssqlServer(opt || null);

                                  // reset downstream tiers + UX extras
                                  setSelectedMssqlDatabase(null);
                                  setSelectedMssqlSchema(null);
                                  setSelectedMssqlTables([]);
                                  setMssqlDatabases([]);
                                  setMssqlSchemas([]);
                                  setMssqlTables([]);
                                  setUploadMode("single");
                                  setDatasetName("");
                                  setSelectedTableForDescription(null);

                                  if (opt) fetchMssqlDatabases(opt);
                                }}
                                onMenuOpen={fetchMssqlServers}
                                isLoading={isMssqlServersLoading}
                                isClearable
                                isSearchable
                                placeholder="Select a server…"
                                noOptionsMessage={() =>
                                  "No MSSQL servers configured"
                                }
                                className="mssql-select w-full"
                              />
                            </div>

                            {/* ───────── Database ───────── */}
                            <div>
                              <label className="text-gray-700 font-medium block mb-2">
                                Database <span className="text-red-500">*</span>
                              </label>
                              <Select
                                id="mssqlDatabase"
                                options={mssqlDatabases}
                                value={selectedMssqlDatabase}
                                onChange={(opt) => {
                                  setSelectedMssqlDatabase(opt || null);

                                  setSelectedMssqlSchema(null);
                                  setSelectedMssqlTables([]);
                                  setMssqlSchemas([]);
                                  setMssqlTables([]);
                                  setUploadMode("single");
                                  setDatasetName("");
                                  setSelectedTableForDescription(null);

                                  if (opt)
                                    fetchMssqlSchemas(
                                      selectedMssqlServer,
                                      opt.value
                                    );
                                }}
                                isDisabled={!selectedMssqlServer}
                                isLoading={isMssqlDbLoading}
                                isClearable
                                isSearchable
                                placeholder={
                                  selectedMssqlServer
                                    ? "Select a database…"
                                    : "First select a server"
                                }
                                noOptionsMessage={() =>
                                  "No databases available"
                                }
                                className="mssql-select w-full"
                              />
                            </div>

                            {/* ───────── Schema ───────── */}
                            <div>
                              <label className="text-gray-700 font-medium block mb-2">
                                Schema <span className="text-red-500">*</span>
                              </label>
                              <Select
                                id="mssqlSchema"
                                options={mssqlSchemas}
                                value={selectedMssqlSchema}
                                onChange={(opt) => {
                                  setSelectedMssqlSchema(opt || null);
                                  setSelectedMssqlTables([]);
                                  setMssqlTables([]);
                                  setSelectedTableForDescription(null);

                                  if (opt)
                                    fetchMssqlTables(
                                      selectedMssqlServer,
                                      selectedMssqlDatabase?.value,
                                      opt.value
                                    );
                                }}
                                isDisabled={!selectedMssqlDatabase}
                                isLoading={isMssqlSchemaLoading}
                                isClearable
                                isSearchable
                                placeholder={
                                  selectedMssqlDatabase
                                    ? "Select a schema…"
                                    : "First select a database"
                                }
                                noOptionsMessage={() => "No schemas available"}
                                className="mssql-select w-full"
                              />
                            </div>

                            {/* ───────── Table list ───────── */}
                            <div className="mb-2">
                              <label className="text-gray-700 font-medium block mb-2">
                                Table <span className="text-red-500">*</span>
                              </label>
                              <div className="flex items-center">
                                <div className="flex-1">
                                  <Select
                                    id="mssqlTable"
                                    options={mssqlTables}
                                    value={selectedMssqlTables}
                                    onChange={(opts) =>
                                      handleTablesChange(
                                        setSelectedMssqlTables,
                                        opts,
                                        mssqlNameMap,
                                        setMssqlNameMap
                                      )
                                    }
                                    isMulti
                                    closeMenuOnSelect={false}
                                    isDisabled={!selectedMssqlSchema}
                                    isLoading={isMssqlTableLoading}
                                    isClearable
                                    isSearchable
                                    placeholder={
                                      selectedMssqlSchema
                                        ? "Select a table…"
                                        : "First select a schema"
                                    }
                                    noOptionsMessage={() =>
                                      "No tables available"
                                    }
                                    className="mssql-select w-full"
                                  />
                                </div>
                                <div className="flex items-center ml-4">
                                  <input
                                    type="checkbox"
                                    id="selectAllMssqlTables"
                                    checked={
                                      selectedMssqlTables.length ===
                                        mssqlTables.length &&
                                      mssqlTables.length > 0
                                    }
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        handleTablesChange(
                                          setSelectedMssqlTables,
                                          mssqlTables,
                                          mssqlNameMap,
                                          setMssqlNameMap
                                        );
                                      } else {
                                        handleTablesChange(
                                          setSelectedMssqlTables,
                                          [],
                                          mssqlNameMap,
                                          setMssqlNameMap
                                        );
                                      }
                                    }}
                                    disabled={
                                      !selectedMssqlSchema ||
                                      mssqlTables.length === 0
                                    }
                                    className="accent-indigo-600 cursor-pointer"
                                  />
                                  <label
                                    htmlFor="selectAllMssqlTables"
                                    className="ml-1 text-sm text-gray-700"
                                  >
                                    Select All
                                  </label>
                                </div>
                              </div>
                              {Array.isArray(selectedMssqlTables) &&
                                selectedMssqlTables.length > 0 && (
                                  <div className="mt-4">
                                    <label className="text-gray-700 font-medium block mb-2">
                                      Name table(s)
                                    </label>
                                    <div className="space-y-2">
                                      {pickTableNames(selectedMssqlTables).map(
                                        (tn) => (
                                          <div
                                            key={tn}
                                            className="flex items-center gap-3"
                                          >
                                            <span className="text-xs px-2 py-2 bg-gray-100 rounded border border-gray-200 leading-normal">
                                              {tn}
                                            </span>
                                            <input
                                              type="text"
                                              className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs leading-normal"
                                              placeholder={`Name for ${tn}`}
                                              value={mssqlNameMap[tn] ?? tn}
                                              onChange={(e) =>
                                                setMssqlNameMap((prev) => ({
                                                  ...prev,
                                                  [tn]: e.target.value,
                                                }))
                                              }
                                            />
                                          </div>
                                        )
                                      )}
                                    </div>
                                  </div>
                                )}
                            </div>
                          </div>
                        )}

                        {selectedDbPlatform === "Excel" && (
                          <div className="mt-6">
                            <label className="text-sm font-bold text-gray-700 tracking-wide mb-2 block">
                              Upload Excel File(s)
                            </label>
                            <div className="flex items-center justify-center w-full">
                              <label className="flex flex-col rounded-lg border-4 border-dashed w-full h-40 p-6 group text-center cursor-pointer">
                                <div className="h-full w-full text-center flex flex-col items-center justify-center">
                                  <div className="flex max-h-20 mx-auto">
                                    <IconFileUpload
                                      stroke={1}
                                      className="has-mask h-20 w-20 object-center text-gray-500"
                                    />
                                  </div>
                                  <p className="pointer-none text-gray-500">
                                    <span className="text-blue-600 hover:underline">
                                      Select file(s)
                                    </span>{" "}
                                    from your computer
                                  </p>
                                </div>
                                <input
                                  type="file"
                                  accept=".xlsx,.xls,.csv"
                                  multiple
                                  className="hidden"
                                  onChange={(e) => {
                                    const newFiles = Array.from(
                                      e.target.files || []
                                    );
                                    setExcelFiles((prev) => [
                                      ...prev,
                                      ...newFiles,
                                    ]); // additive
                                    e.target.value = null; // reset chooser
                                  }}
                                />
                              </label>
                            </div>
                            {excelFiles.length > 0 && (
                              <div className="mt-3 space-y-2">
                                <p className="text-sm font-bold text-gray-700">
                                  Selected Files:
                                </p>
                                {excelFiles.map((f, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between bg-gray-100 p-2 rounded"
                                  >
                                    <span className="text-sm text-gray-600">
                                      {f.name}
                                    </span>
                                    <button
                                      onClick={() =>
                                        setExcelFiles((prev) =>
                                          prev.filter((_, i) => i !== idx)
                                        )
                                      }
                                      className="text-gray-500 hover:text-gray-700"
                                    >
                                      <IconX size={16} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {selectedDbPlatform === "Lakehouse" && (
                          <div className="space-y-4 mt-6">
                            {/* Config */}
                            <div>
                              <label className="text-gray-700 font-medium block mb-2">
                                Lakehouse Config{" "}
                                <span className="text-red-500">*</span>
                              </label>
                              <Select
                                id="lakehouseConfig"
                                options={lakehouseConfigs}
                                value={selectedLakehouseConfig}
                                onChange={(opt) => {
                                  setSelectedLakehouseConfig(opt || null);
                                  setSelectedLakehouseSchema(null);
                                  setSelectedLakehouseTables([]);
                                  setLakehouseSchemas([]);
                                  setLakehouseTables([]);
                                  if (opt?.value?.orgId)
                                    fetchLakehouseSchemas(opt.value.orgId);
                                }}
                                onMenuOpen={fetchLakehouseConfigs}
                                isLoading={isLakehouseConfigsLoading}
                                isClearable
                                isSearchable
                                placeholder="Select a Lakehouse connection…"
                                noOptionsMessage={() => "No Lakehouse configs"}
                                className="w-full"
                              />
                            </div>

                            {/* Schema */}
                            <div>
                              <label className="text-gray-700 font-medium block mb-2">
                                Schema <span className="text-red-500">*</span>
                              </label>
                              <Select
                                id="lakehouseSchema"
                                options={lakehouseSchemas}
                                value={selectedLakehouseSchema}
                                onChange={(opt) => {
                                  setSelectedLakehouseSchema(opt || null);
                                  setSelectedLakehouseTables([]);
                                  setLakehouseTables([]);
                                  if (
                                    opt &&
                                    selectedLakehouseConfig?.value?.orgId
                                  ) {
                                    fetchLakehouseTables(
                                      selectedLakehouseConfig.value.orgId,
                                      opt.value
                                    );
                                  }
                                }}
                                isDisabled={!selectedLakehouseConfig}
                                isLoading={isLakehouseSchemasLoading}
                                isClearable
                                isSearchable
                                placeholder={
                                  selectedLakehouseConfig
                                    ? "Select a schema…"
                                    : "First select a config"
                                }
                                noOptionsMessage={() => "No schemas available"}
                                className="w-full"
                              />
                            </div>

                            {/* Tables */}
                            <div className="mb-2">
                              <label className="text-gray-700 font-medium block mb-2">
                                Table <span className="text-red-500">*</span>
                              </label>

                              <div className="flex items-center">
                                <div className="flex-1">
                                  <Select
                                    id="lakehouseTables"
                                    options={lakehouseTables}
                                    value={selectedLakehouseTables}
                                    onChange={(opts) =>
                                      handleTablesChange(
                                        setSelectedLakehouseTables,
                                        opts,
                                        lakehouseNameMap,
                                        setLakehouseNameMap
                                      )
                                    }
                                    isMulti
                                    closeMenuOnSelect={false}
                                    isDisabled={!selectedLakehouseSchema}
                                    isLoading={isLakehouseTablesLoading}
                                    isClearable
                                    isSearchable
                                    placeholder={
                                      selectedLakehouseSchema
                                        ? "Select table(s)…"
                                        : "First select a schema"
                                    }
                                    noOptionsMessage={() => "No tables"}
                                    className="w-full"
                                  />
                                </div>

                                {/* Select All */}
                                <div className="flex items-center ml-4">
                                  <input
                                    type="checkbox"
                                    id="selectAllLakehouseTables"
                                    className="accent-indigo-600 cursor-pointer"
                                    disabled={
                                      !selectedLakehouseSchema ||
                                      !(
                                        lakehouseTables &&
                                        lakehouseTables.length > 0
                                      )
                                    }
                                    checked={
                                      Array.isArray(selectedLakehouseTables) &&
                                      Array.isArray(lakehouseTables) &&
                                      selectedLakehouseTables.length ===
                                        lakehouseTables.length &&
                                      lakehouseTables.length > 0
                                    }
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        handleTablesChange(
                                          setSelectedLakehouseTables,
                                          lakehouseTables || [],
                                          lakehouseNameMap,
                                          setLakehouseNameMap
                                        );
                                      } else {
                                        handleTablesChange(
                                          setSelectedLakehouseTables,
                                          [],
                                          lakehouseNameMap,
                                          setLakehouseNameMap
                                        );
                                      }
                                    }}
                                  />
                                  <label
                                    htmlFor="selectAllLakehouseTables"
                                    className="ml-1 text-sm text-gray-700"
                                  >
                                    Select All
                                  </label>
                                </div>
                              </div>

                              {/* Inline naming for each selected table */}
                              {Array.isArray(selectedLakehouseTables) &&
                                selectedLakehouseTables.length > 0 && (
                                  <div className="mt-4">
                                    <label className="text-gray-700 font-medium block mb-2">
                                      Name table(s)
                                    </label>
                                    <div className="space-y-2">
                                      {pickTableNames(
                                        selectedLakehouseTables
                                      ).map((tn) => (
                                        <div
                                          key={tn}
                                          className="flex items-center gap-3"
                                        >
                                          <span className="text-xs px-2 py-2 bg-gray-100 rounded border border-gray-200 leading-normal">
                                            {tn}
                                          </span>
                                          <input
                                            type="text"
                                            className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs leading-normal"
                                            placeholder={`Name for ${tn}`}
                                            value={lakehouseNameMap[tn] ?? tn}
                                            onChange={(e) =>
                                              setLakehouseNameMap((prev) => ({
                                                ...prev,
                                                [tn]: e.target.value,
                                              }))
                                            }
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                            </div>
                          </div>
                        )}
                      </>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Fixed Footer */}
            <div className="flex justify-end px-6 py-4 border-t gap-4 flex-shrink-0">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={() => {
                  setShow(false);
                  handleDashboardModalClose();
                }}
              >
                Cancel
              </button>
              <button
                className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                onClick={() => {
                  if (selectedDbPlatform === "Snowflake") {
                    saveSnowflakeCredentials();
                  } else if (selectedDbPlatform === "MySQL") {
                    saveMysqlCredentials();
                  } else if (selectedDbPlatform === "MSSQL") {
                    saveMssqlCredentials();
                  } else if (selectedDbPlatform === "Excel") {
                    saveExcelDataset();
                  } else if (selectedDbPlatform === "Lakehouse") {
                    saveLakehouseCredentials();
                  }
                }}
                disabled={selectedDbPlatform === "Excel" ? isUploading : false}
              >
                {/* Save */}
                {selectedDbPlatform === "Excel" && isUploading
                  ? "Uploading…"
                  : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------ DELETE MODAL  START ---------------------------- */}

      {/* ---------------- Delete Confirm Modal ---------------- */}
      {showDeleteModal && deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50">
          <div className="bg-white w-full max-w-md rounded-xl shadow-xl overflow-hidden">
            {/* Header */}
            <div className="px-5 py-4 border-b flex items-center gap-2">
              {/* <IconAlertTriangle className="text-red-500" size={18} /> */}
              <h3 className="text-base font-semibold text-gray-800">
                Delete dataset
              </h3>
            </div>

            {/* Body */}
            <div className="px-5 py-4 space-y-3 text-sm text-gray-700">
              <p>You’re about to delete:</p>

              <div className="rounded-md border border-gray-200 bg-gray-50 p-3">
                <div className="flex items-center gap-2">
                  <img
                    src={deleteTarget.icon}
                    alt={deleteTarget.platform}
                    className="w-4 h-4 object-contain"
                  />
                  <span className="font-medium">{deleteTarget.name}</span>
                </div>
                <div className="mt-1 text-xs text-gray-500">
                  <span className="inline-block mr-3">
                    Platform: <b>{deleteTarget.platform}</b>
                  </span>
                  <span className="inline-block">
                    Type:{" "}
                    <b>{deleteTarget.isCombined ? "combined" : "single"}</b>
                  </span>
                </div>
              </div>

              {deleteTarget.isCombined ? (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
                  This will remove the <b>combined</b> dataset only. Member
                  tables remain intact.{" "}
                  <b>
                    All shares with users and groups for this combined dataset
                    will also be removed.
                  </b>
                </p>
              ) : (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">
                  This will delete the <b>single</b> dataset. If it belongs to
                  any combined set, it will be unlinked there.{" "}
                  <b>
                    All shares with users and groups for this dataset will also
                    be removed.
                  </b>
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t flex items-center justify-end gap-3">
              <button
                className="px-4 py-2 text-sm font-medium rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteTarget(null);
                }}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm font-semibold rounded-md text-white bg-red-600 hover:bg-red-700 disabled:opacity-60"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------ DELETE MODAL  END ---------------------------- */}
      {/* ----------------  Combine Datasets Modal START --------------------------- */}

      {showCombineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
          <div className="bg-white rounded shadow-xl w-full max-w-3xl h-[600px] 2xl:h-[650px] flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 flex justify-between items-center border-b flex-shrink-0">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Combine assets
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Pick a database, then select up to 3 tables.
                </p>
              </div>
              <button
                className="text-gray-400 hover:text-gray-600"
                onClick={closeCombineModal}
                aria-label="Close"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="p-4 flex-1 overflow-auto">
              {/* Single dropdown for DB / DBSchema */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Select database{" "}
                  {selectedCombineGroup?.platform === "MSSQL" ? "(schema)" : ""}
                </label>

                <Select
                  options={combineDbOptions}
                  value={selectedCombineOption}
                  onChange={(opt) =>
                    setSelectedCombineGroup(opt ? opt.value : null)
                  }
                  isClearable
                  placeholder="Choose a database…"
                  className="w-full"
                />
              </div>
              {/* Only show search and table when a database is selected */}
              {selectedCombineGroup && (
                <>
                  {/* Search */}
                  <div className="mb-3">
                    <div className="flex items-center gap-2 border rounded-md px-3 py-2 bg-white">
                      <IconSearch size={16} className="text-gray-500" />
                      <input
                        value={combineSearch}
                        onChange={(e) => setCombineSearch(e.target.value)}
                        placeholder="Search tables…"
                        className="flex-1 text-sm focus:outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  {/* Dataset name (only after 2 tables selected) */}
                  {selectedCombineIds.size >= 2 && (
                    <div className="my-4">
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        Dataset Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Enter a name for the combined dataset"
                        value={combineDatasetName}
                        onChange={(e) => setCombineDatasetName(e.target.value)}
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        This name will be saved with the combined dataset.
                      </p>
                    </div>
                  )}

                  {/* Table */}
                  <div className="border rounded-md overflow-hidden">
                    <table className="min-w-full">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="px-4 py-2 w-10"></th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Table Name
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Database
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredCombineCandidates.map((row) => {
                          const rowAssetId = row.assetId ?? row.id;
                          const checked = selectedCombineIds.has(rowAssetId);
                          const disableUnchecked =
                            !checked && selectedCombineIds.size >= MAX_COMBINE;
                          return (
                            <tr key={row.id} className="hover:bg-gray-50">
                              <td className="px-4 py-2 align-middle">
                                <input
                                  type="checkbox"
                                  className="accent-indigo-600 cursor-pointer"
                                  checked={checked}
                                  disabled={disableUnchecked}
                                  onChange={(e) =>
                                    toggleCombineRow(
                                      rowAssetId,
                                      e.target.checked
                                    )
                                  }
                                />
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-800">
                                {row.name || row.tableName || "-"}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-700">
                                {/* {row.platform === 'MSSQL' ? `${row.database}.${row.schema}` : (row.database || '-')} */}
                                {row.platform === "MSSQL"
                                  ? `${row.database}.${row.schema}`
                                  : row.platform === "Lakehouse"
                                  ? row.schema || "-"
                                  : row.database || "-"}
                              </td>
                            </tr>
                          );
                        })}
                        {filteredCombineCandidates.length === 0 && (
                          <tr>
                            <td
                              colSpan={3}
                              className="px-4 py-10 text-center text-sm text-gray-500"
                            >
                              No tables found for the selected database.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t flex justify-between items-center flex-shrink-0">
              <div className="text-sm text-gray-600">
                Selected:{" "}
                <span className="font-medium">{selectedCombineIds.size}</span> /{" "}
                {MAX_COMBINE}
              </div>
              <div className="flex gap-3">
                <button
                  className="px-6 py-2 bg-white text-gray-800 border border-gray-400 rounded hover:bg-gray-100"
                  onClick={closeCombineModal}
                >
                  Close
                </button>
                <button
                  className={`px-6 py-2 rounded text-white ${
                    selectedCombineIds.size >= 2 && combineDatasetName.trim()
                      ? `bg-${selectedColor}-500 hover:bg-${selectedColor}-600`
                      : "bg-gray-300 cursor-not-allowed"
                  }`}
                  disabled={
                    selectedCombineIds.size < 2 ||
                    !combineDatasetName.trim() ||
                    isCombining
                  }
                  onClick={handleCreateCombined}
                >
                  {isCombining ? "Combining…" : "Combine"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ----------------  Combine Datasets Modal END ----------------------------- */}

      {/* ----------------  Combine Datasets Modal END ----------------------------- */}

      {/* ----------------  Add Datasets Modal END --------------------------- */}

      {/* ----------------- Share Modal Start ------------------------------------ */}

      {shareModalShow && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
          <div className="bg-white rounded shadow-xl w-2/3 2xl:w-5/12 max-h-[80vh] transition-transform transform duration-300 flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 flex justify-between items-center border-b sticky top-0 bg-white z-10">
              {/* <h2 className="text-lg font-semibold text-gray-800">
                  Share {selectedAsset?.name ?? ''}
                </h2> */}

              <h2 className="text-lg font-semibold text-gray-800">
                Share Asset - {selectedAsset?.name ?? ""}
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({selectedAsset?.platform ?? ""})
                </span>
              </h2>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={() => handleShareCancel()}
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>

            {/* Search Input */}
            <div className="px-6 py-4 border-b sticky top-[48px] bg-white z-10">
              <input
                type="text"
                name="searchUsers"
                onChange={(e) => setUserSearch(e.target.value)}
                value={userSearch}
                className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                placeholder="Filter By Name..."
                id="searchUsers"
              />
            </div>

            {/* Scrollable Content */}
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-144px)]">
              <form className="space-y-4">
                <div>
                  <div className="text-gray-700  mb-2">Shared with</div>
                  <ul className="space-y-2">
                    {userDetails
                      .filter(
                        (x) =>
                          x.filter_id != null &&
                          x.first_name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      )
                      .map((user, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-start p-2 border rounded"
                        >
                          <div className="mx-2">
                            <p className="text-sm font-semibold mb-1">
                              {user.first_name + " " + user.last_name}
                            </p>
                            <p className="text-xs text-gray-600">
                              {user.work_email}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="text-red-500 hover:text-red-700 my-2 mx-2"
                            onClick={() =>
                              handleUnshareUserFromAsset(user.id, selectedAsset)
                            }
                          >
                            <AiOutlineMinusCircle size={20} />
                          </button>
                        </li>
                      ))}
                    {groupDetails
                      .filter(
                        (x) =>
                          // x.dashboard_info_id != null &&
                          x.filter_id != null &&
                          x.name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      )
                      .map((group, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-start p-2 border rounded"
                        >
                          <div className="mx-2">
                            <p className="text-sm font-semibold mb-1">
                              {group.name}
                            </p>
                            <p className="text-xs text-gray-600">Group</p>
                          </div>
                          <button
                            type="button"
                            className="text-red-500 hover:text-red-700 my-2 mx-2"
                            onClick={() =>
                              handleUnshareGroupFromAsset(group, selectedAsset)
                            }
                          >
                            <AiOutlineMinusCircle size={20} />
                          </button>
                        </li>
                      ))}
                    {!userDetails.filter(
                      (x) =>
                        x.filter_id != null &&
                        x.first_name
                          .toLowerCase()
                          .includes(userSearch.toLowerCase())
                    ).length &&
                      !groupDetails.filter(
                        (g) =>
                          // g.dashboard_info_id != null &&
                          g.filter_id == null &&
                          g.name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      ).length && (
                        <li className="p-2 border rounded text-gray-600">
                          No users found
                        </li>
                      )}
                  </ul>
                </div>

                <div>
                  <div className="text-gray-700  mb-2">
                    Share with Additional People/Groups
                  </div>
                  <ul className="space-y-2">
                    {userDetails
                      .filter(
                        (x) =>
                          x.filter_id == null &&
                          x.first_name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      )
                      .map((user, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-start p-2 border rounded"
                        >
                          <div className="mx-2">
                            <p className="text-sm font-semibold mb-1">
                              {user.first_name + " " + user.last_name}
                            </p>
                            <p className="text-xs text-gray-600">
                              {user.work_email}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="text-blue-500 hover:text-blue-700 my-2 mx-2"
                            onClick={() =>
                              handleShareAsset(user, selectedAsset)
                            }
                          >
                            <AiOutlinePlusCircle size={20} />
                          </button>
                        </li>
                      ))}
                    {groupDetails
                      .filter(
                        (g) =>
                          // g.dashboard_info_id == null &&
                          g.filter_id == null &&
                          g.name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      )
                      .map((group, index) => (
                        <li
                          key={index}
                          className="flex justify-between items-start p-2 border rounded"
                        >
                          <div className="mx-2">
                            <p className="text-sm font-semibold mb-1">
                              {group.name}
                            </p>
                            <p className="text-xs text-gray-600">Group</p>
                          </div>
                          <button
                            type="button"
                            className="text-blue-500 hover:text-blue-700 my-2 mx-2"
                            onClick={() =>
                              handleGroupShare(group, selectedAsset)
                            }
                          >
                            <AiOutlinePlusCircle size={20} />
                          </button>
                        </li>
                      ))}
                    {!userDetails.filter(
                      (x) =>
                        x.filter_id == null &&
                        x.first_name
                          .toLowerCase()
                          .includes(userSearch.toLowerCase())
                    ).length &&
                      !groupDetails.filter(
                        (g) =>
                          // g.dashboard_info_id == null &&
                          g.filter_id == null &&
                          g.name
                            .toLowerCase()
                            .includes(userSearch.toLowerCase())
                      ).length && (
                        <li className="p-2 border rounded text-gray-600">
                          No users found
                        </li>
                      )}
                  </ul>
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="flex justify-end border-t border-gray-200 p-4 sticky bottom-0 bg-white z-10">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={() => handleShareCancel()}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- Share Modal END ------------------------------------ */}
    </>
  );
};

export default Datasets;
