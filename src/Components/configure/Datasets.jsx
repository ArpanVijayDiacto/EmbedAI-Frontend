
import React, { useEffect, useState, useMemo } from 'react';

/* ───────────────  Import Images ─────────────── */
import SnowflakeIcon from '../../assets/snowflake.png';
import MySQLIcon from '../../assets/mysqllogo3.png';
import MssqlIcon from '../../assets/MsSql.png';


/* ───────────── Third-party hooks & utils ───── */
import { useDebounce } from 'use-debounce';
import axios from 'axios';
import jwt_decode from 'jwt-decode';
import { useSnackbar } from 'notistack';

/* ───────────────  Routing & forms ──────────── */
import { useNavigate, useOutletContext } from 'react-router-dom';
import Select from 'react-select';

/* ─────────────── Project modules ───────────── */
import { useTheme } from '../../ThemeContext.jsx';
import { baseURL } from '../../constants';

/* ───────────────────  Icons  ────────────────── */

import { IoIosAdd } from 'react-icons/io';




import {
  IconEdit,
  IconSearch,
  IconSend,
  IconShare,
  IconTable,
  IconTrash,

} from '@tabler/icons-react';
import { AiOutlineMinusCircle, AiOutlinePlusCircle } from 'react-icons/ai';

const Datasets = () => {

  /* ─────────────── Theme & outlet context ─────────────── */
  const { selectedColor } = useTheme();
  const [action, setAction, setReRenderSidebar] = useOutletContext();
  const { enqueueSnackbar } = useSnackbar();

  const navigate = useNavigate();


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
  const [selectedMysqlTables, setSelectedMysqlTables] = useState([])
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


  /* ─────────────── UI controls ─────────────── */
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText] = useDebounce(searchText, 300);
  const [tableDescription, setTableDescription] = useState('');
  const [activeTab, setActiveTab] = useState('datasets');
  const [primaryActiveTab, setPrimaryActiveTab] = useState('Datasets');

  /* ─────────────── Modal controls ─────────────── */
  const [showModal, setShowModal] = useState(false);
  const [show, setShow] = useState(false);
  const [isDatasetEdit, setIsDatasetEdit] = useState(false);


  // Main array of all user assets
  const [databaseAssets, setDatabaseAssets] = useState([]);
  const [datasetEditId, setDatasetEditId] = useState('');

  /* ─────────────── DB-platform choice ─────────────── */
  const [selectedDbPlatform, setSelectedDbPlatform] = useState('');
  const [isDbPlatformLocked, setIsDbPlatformLocked] = useState(false);

  /* ----------------- Share Modal States ----------------*/
  const [userDetails, setUserDetails] = useState([]);  // already-shared users
  const [groupDetails, setGroupDetails] = useState([]);  // already-shared groups
  const [shareModalShow, setShareModalShow] = useState(false);

  const [userSearch, setUserSearch] = useState("");
  const [userList, setUserList] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState(null)

  const [selectedTableForDescription, setSelectedTableForDescription] = useState(null);
  const [tableDescriptions, setTableDescriptions] = useState({});

  /* ───── Upload-mode & optional dataset name ───── */
  const [uploadMode, setUploadMode] = useState('single');   // 'single' | 'combine'
  const [datasetName, setDatasetName] = useState('');


  /* ─────────────── Table assets ─────────────── */
  const [tableAssets, setTableAssets] = useState([]);
  const [isLoadingTables, setIsLoadingTables] = useState(false);

  /* ─────────────── Constants ─────────────── */
  const tablePlatforms = [
    { value: 'Snowflake', label: 'Snowflake' },
    { value: 'MySQL', label: 'MySQL' },
    { value: 'MSSQL', label: 'MSSQL' },
  ];


  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  // Fetch user assets from the backend
  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  useEffect(() => {
    fetchUserAssets();
  }, []);


  /* ──────────────────────────────────────────────────────────────── *
   *  Helpers
   * ──────────────────────────────────────────────────────────────── */

  /** 1️⃣  Coerce anything into a JS array (stringified JSON, null, etc.) */
  const toArray = (v) =>
    Array.isArray(v) ? v :
      typeof v === 'string' ? JSON.parse(v || '[]') :
        v == null ? [] :
          [v];               // wrap single primitive (e.g. 44 → [44])

  /** 2️⃣  Normalise raw rows from /getUserAssets into UI-friendly objects */
  const normalise = (rows) =>
    rows.map((a) => {
      const isCombined = a.combined_asset_id !== null;

      /* --- parse / wrap ---------------------------------------------------- */
      const uuidArr = isCombined ? toArray(a.asset_uuid) : [a.asset_uuid];
      const dbIdArr = isCombined ? toArray(a.member_db_ids) : [a.id];

      /* --- deterministic React key (must be string & unique) -------------- */
      const reactKey = isCombined
        ? `combo_${a.combined_asset_id}`        // “combo_1”, “combo_3”, …
        : a.asset_uuid;                         // single-table UUID

      return {
        /* identifiers */
        id: reactKey,              // used ONLY for React’s `key`
        assetUuids: uuidArr,       // ↳ full list of UUIDs (combined or single)
        dbId: dbIdArr,             // ↳ list (combined) or single number
        combinedAssetId: a.combined_asset_id,
        isCombined,

        /* shared metadata */
        platform: a.platform,
        name: a.table_name,
        createdAt: a.created_at,

        /* platform-specific extras */
        username: a.username,
        account: a.account_id,
        host: a.host,
        warehouse: a.warehouse_name,
        database: a.database_name,
        schema: a.schema_name,
        tableDescription: a.table_description,

        /* icon */
        // icon: a.platform === 'Snowflake' ? SnowflakeIcon : MySQLIcon,
        icon: a.platform === 'Snowflake'
          ? SnowflakeIcon
          : a.platform === 'MySQL'
            ? MySQLIcon
            : MssqlIcon,
      };
    });

  /* ──────────────────────────────────────────────────────────────── *
   *  Fetch user assets
   * ──────────────────────────────────────────────────────────────── */
  const fetchUserAssets = async () => {
    try {
      const { data } = await axios.get(`${baseURL}/getUserAssets`);
      // const { snowflakeAssets = [], mysqlAssets = [] } = data;
      const { snowflakeAssets = [], mysqlAssets = [], mssqlAssets = [] } = data;

      /* 1. merge raw rows */
      // const raw = [...snowflakeAssets, ...mysqlAssets];
      const raw = [...snowflakeAssets, ...mysqlAssets, ...mssqlAssets];

      /* 2. normalise once */
      let assets = [];
      try { assets = normalise(raw); }
      catch (parseErr) {
        console.error('Failed to normalise asset rows', parseErr);
        enqueueSnackbar('Malformed data received from server', { variant: 'error' });
      }

      /* 3. store in state */
      setDatabaseAssets(assets);
    } catch (err) {
      console.error('Error fetching user assets:', err);
      enqueueSnackbar('Failed to fetch user assets', { variant: 'error' });
    }
  };



  function handleTablesChange(setter, opts) {
    /* make sure we always have an array */
    // const list = Array.isArray(opts) ? opts            // multi-select → array
    //   : opts ? [opts]                         // single object → wrap
    //     : [];                                   // null / undefined → []
    // setter(list);

    const list = Array.isArray(opts) ? opts : opts ? [opts] : [];

    /* NEW: limit to 3 when uploadMode === 'combine' */
    if (uploadMode === 'combine' && list.length > 3) {
      enqueueSnackbar('Only 3 tables are allowed to combine', { variant: 'warning' });
      return;                 // do NOT update state
    }

    setter(list);

    /* sync description map */
    const next = { ...tableDescriptions };
    list.forEach(o => { if (!(o.value in next)) next[o.value] = ''; });
    Object.keys(next).forEach(k => {               // prune removed tables
      if (!list.some(o => o.value === k)) delete next[k];
    });
    setTableDescriptions(next);

    /* reset active badge if it vanished */
    if (!list.some(o => o.value === selectedTableForDescription?.value)) {
      setSelectedTableForDescription(null);
    }
  }

  const handleDescChange = (e) => {
    if (!selectedTableForDescription) return;
    setTableDescriptions(prev => ({
      ...prev,
      [selectedTableForDescription.value]: e.target.value
    }));
  };


  /* ─────────────── Derived data ─────────────── */
  const currentAssets = useMemo(() => {
    if (!databaseAssets.length) return [];

    // what the user typed (after the 300 ms debounce)
    const q = debouncedSearchText.trim().toLowerCase();
    if (!q) return databaseAssets;               // empty box → show everything

    // 🔍 keep an asset only if its name matches the query
    return databaseAssets.filter(asset =>
      (asset.name || '').toLowerCase().includes(q)
    );
  }, [databaseAssets, debouncedSearchText]);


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
      console.error('Error fetching Snowflake accounts', err);
      setSnowflakeAccounts([]);
    }
  };

  const fetchWarehouses = async (acc) => {
    if (!acc && !selectedAccount) return;
    setIsWarehousesLoading(true);
    try {
      const { accountId, username } = acc || resolveAccount();
      if (!accountId || !username) throw new Error('Missing accountId/username');

      const { data } = await axios.get(
        `${baseURL}/api/snowflake/warehouses`,
        { params: { accountId, username } }
      );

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
      console.error('Error fetching warehouses:', error.response?.data || error);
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

      const { data } = await axios.get(
        `${baseURL}/api/snowflake/databases`,
        { params: { warehouse, accountId, username } }
      );
      const options = (data.databases || []).map((db) => ({
        label: db.name,
        value: db.name,
      }));
      setSnowflakeDatabases(options);
    } catch (error) {
      console.error('Error fetching databases:', error.response?.data || error);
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

      const { data } = await axios.get(
        `${baseURL}/api/snowflake/schemas`,
        { params: { warehouse, database, accountId, username } }
      );
      setSnowflakeSchemas(
        (data.schemas || []).map((s) => ({ label: s.name, value: s.name }))
      );
    } catch (error) {
      console.error('Error fetching schemas:', error);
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

      const { data } = await axios.get(
        `${baseURL}/api/snowflake/tables`,
        { params: { warehouse, database, schema, accountId, username } }
      );
      setSnowflakeTables(
        (data.tables || []).map((t) => ({ label: t.name, value: t.name }))
      );
    } catch (error) {
      console.error('Error fetching tables:', error);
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
      return opts;                    // ←── NEW: hand the list back to the caller
    } catch (err) {
      console.error('Error fetching MySQL hosts', err);
      setMysqlHosts([]);
      return [];                      // ←── keep the return contract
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
      console.error('Error fetching MySQL databases', err);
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
      console.error('Missing required parameters for MySQL tables fetch:', {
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
        (data.tables || []).map((t) => ({ label: t.tableName, value: t.tableName }))
      );
    } catch (err) {
      console.error('Error fetching MySQL tables', err);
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
      const opts = (data.servers || []).map(s => ({
        label: `${s.server_name} (${s.username})`,
        value: s.server_name,
        id: s.id,
        username: s.username,
      }));
      setMssqlServers(opts);
      return opts;
    } catch (err) {
      console.error('Error fetching MsSQL servers', err);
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
        (data.databases || []).map(db => ({ label: db.name, value: db.name }))
      );
    } catch (err) {
      console.error('Error fetching MsSQL databases', err);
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
        (data.schemas || []).map(s => ({ label: s.name, value: s.name }))
      );
    } catch (err) {
      console.error('Error fetching MsSQL schemas', err);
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
        (data.tables || []).map(t => ({ label: t.TABLE_NAME, value: t.TABLE_NAME }))
      );
    } catch (err) {
      console.error('Error fetching MsSQL tables', err);
      setMssqlTables([]);
    } finally {
      setIsMssqlTableLoading(false);
    }
  };





  /* ──────────────────────────────  SEARCH BAR  ──────────────────────────── */
  const handleSearchChange = (e) => setSearchText(e.target.value);


  /* ──────────────────────────────  SAVE / UPDATE BUILD  ──────────────────────────── */


  function toTableArray(arr, descMap) {
    return (arr || []).map(t => ({
      tableName: t.value,                // ← string
      tableDescription: descMap[t.value] // may be ''
    }));
  }


  function buildDbPayload() {
    /* base shared by both platforms */
    const base = {
      uploadMode,                              // 'single' | 'combine'
    };
    if (datasetName.trim()) base.datasetName = datasetName.trim();

    if (selectedDbPlatform === 'Snowflake') {
      return {
        ...base,
        platform: 'Snowflake',
        accountId: acctId,
        warehouseName: selectedWarehouse?.value,
        databaseName: selectedDatabase?.value,
        schemaName: selectedSchema?.value,
        tables: toTableArray(selectedTables, tableDescriptions)
      };
    }
    if (selectedDbPlatform === 'MySQL') {
      return {
        ...base,
        platform: 'MySQL',
        host: selectedMysqlHost?.value?.host,
        mysqlConfigId: selectedMysqlHost?.value?.id,
        mysqlDatabaseName: selectedMysqlDatabase?.value,
        tables: toTableArray(selectedMysqlTables, tableDescriptions)
      };
    }
    /* ─── MSSQL ─── */
    if (selectedDbPlatform === 'MSSQL') {
      return {
        ...base,
        platform: 'MSSQL',
        serverName: selectedMssqlServer?.value,
        databaseName: selectedMssqlDatabase?.value,
        schemaName: selectedMssqlSchema?.value,
        tables: toTableArray(selectedMssqlTables, tableDescriptions)
      };
    }
    return base;
  }

  const handleEdit = (asset) => {
    if (asset.platform === 'Snowflake') {
      updateSnowflakeCredentials(asset);   // pre-populate & open modal
    } else if (asset.platform === 'MySQL') {
      updateMysqlCredentials(asset);
    }
    else if (asset.platform === 'MSSQL') {
      updateMssqlCredentials(asset);
    }
  };

  /* ──────────────────────────────  Snowflake Save / Update / Delete ────────────────────────────── */


  function saveSnowflakeCredentials() {
    axios
      .post(`${baseURL}/saveSnowflakeTableAssetCredentials`, {
        ...buildDbPayload(),
      })
      .then((response) => {
        handleCloseModal();
        enqueueSnackbar("Configuration Saved Successfully", { variant: 'success' });
        handleDashboardModalClose();
        fetchUserAssets();
      })
      .catch((error) => {
        console.error("Error saving Snowflake credentials:", error);

        // Handle specific dataset already exists error
        if (error.response && error.response.status === 400) {
          const errorMessage = error.response.data?.message;

          if (errorMessage && errorMessage.includes("Dataset already exists")) {
            enqueueSnackbar("Dataset already exists! Please choose a different table or check existing datasets.", { variant: 'warning' });
          } else {
            enqueueSnackbar(errorMessage || 'Failed to save configuration', { variant: 'error' });
          }
        } else if (error.response) {
          // Other server errors
          const errorMessage = error.response.data?.message || 'Failed to save configuration';
          enqueueSnackbar(errorMessage, { variant: 'error' });
        } else if (error.request) {
          // Network error
          enqueueSnackbar("Network error. Please check your connection.", { variant: 'error' });
        } else {
          // Other errors
          enqueueSnackbar("An unexpected error occurred. Please try again.", { variant: 'error' });
        }
      });
  }

  const updateSnowflakeCredentials = async (dashboard = null) => {
    /* ---------- 1. EDIT MODE (pre-populate) ---------- */
    if (dashboard) {
      const { data } = await axios.get(
        `${baseURL}/getUserDatasetInfoById/${dashboard.dbId}?platform=Snowflake`
      );
      const datasets = data.dataset || [];
      const firstDs = datasets[0] || {};

      setIsDatasetEdit(true);
      setDatasetEditId(dashboard.dbId);

      /* Pre-fill selectors from first dataset */
      setSelectedAccount(
        firstDs.accountId
          ? { label: firstDs.accountId, value: { accountId: firstDs.accountId, username: firstDs.sf_username } }
          : null
      );
      setSelectedWarehouse(
        firstDs.warehouse_name ? { label: firstDs.warehouse_name, value: firstDs.warehouse_name } : null
      );
      setSelectedDatabase(
        firstDs.database_name ? { label: firstDs.database_name, value: firstDs.database_name } : null
      );
      setSelectedSchema(
        firstDs.schema_name ? { label: firstDs.schema_name, value: firstDs.schema_name } : null
      );

      /* ⬇ Handle ALL tables from all datasets */
      const allTables = datasets
        .filter(ds => ds.table_name)
        .map(ds => ({ label: ds.table_name, value: ds.table_name }));

      setSelectedTables(allTables);

      /* Set upload mode based on number of datasets and combined_asset_id */
      const uploadMode = datasets.length > 1 || firstDs.combined_asset_id ? 'combine' : 'single';
      setUploadMode(uploadMode);
      setDatasetName(firstDs.dataset_name || '');

      /* ➊ Handle ALL table descriptions */
      const descriptions = {};
      datasets.forEach(ds => {
        if (ds.table_name) {
          descriptions[ds.table_name] = ds.table_description || '';
        }
      });
      setTableDescriptions(descriptions);

      // Set the first table as selected for description editing
      if (allTables.length > 0) {
        setSelectedTableForDescription(allTables[0]);
      } else {
        setSelectedTableForDescription(null);
      }

      setSelectedDbPlatform('Snowflake');
      setIsDbPlatformLocked(true);
      handleShow();
      return;
    }

    /* ---------- 2. SAVE UPDATE ---------- */

    // Prepare data based on upload mode
    const updateData = {
      id: datasetEditId,
      platform: 'Snowflake',
      warehouseName: selectedWarehouse?.value,
      databaseName: selectedDatabase?.value,
      schemaName: selectedSchema?.value,
      uploadMode: uploadMode,
      datasetName: datasetName
    };

    if (uploadMode === 'single') {
      // Single asset update
      updateData.tableName = selectedTables[0]?.value;
      updateData.tableDescription = tableDescription;
    } else if (uploadMode === 'combine') {
      // Multiple assets update
      updateData.tableNames = selectedTables.map(table => table.value);
      updateData.tableDescriptions = tableDescriptions;
    }

    axios
      .put(`${baseURL}/updateSnowflakeTableAssetCredentials`, updateData)
      .then(() => {
        handleCloseModal();
        enqueueSnackbar('Configuration Updated Successfully', { variant: 'success' });
        handleDashboardModalClose();
        fetchUserAssets();
      })
      .catch(console.error);
  };


  const saveMysqlCredentials = () => {
    axios.post(`${baseURL}/saveMysqlTableAsset`, {
      ...buildDbPayload(),
    })
      .then((response) => {
        handleCloseModal();
        enqueueSnackbar("MySQL Configuration Saved Successfully", { variant: 'success' });
        handleDashboardModalClose();
        fetchUserAssets(); // refresh list
      })
      .catch((error) => {
        console.log('error:', error);

        // Handle specific dataset already exists error
        if (error.response && error.response.status === 400) {
          const errorMessage = error.response.data?.message;

          if (errorMessage && errorMessage.includes("Dataset already exists")) {
            enqueueSnackbar("Dataset already exists! Please choose a different table or check existing datasets.", { variant: 'warning' });
          } else {
            enqueueSnackbar(errorMessage || 'Failed to save MySQL configuration', { variant: 'error' });
          }
        } else if (error.response) {
          // Other server errors
          const errorMessage = error.response.data?.message || error.response.data?.error || 'Failed to save MySQL configuration';
          enqueueSnackbar(errorMessage, { variant: 'error' });
        } else if (error.request) {
          // Network error
          enqueueSnackbar("Network error. Please check your connection.", { variant: 'error' });
        } else {
          // Other errors
          enqueueSnackbar("An unexpected error occurred. Please try again.", { variant: 'error' });
        }
      });
  };

  const updateMysqlCredentials = async (dashboard = null) => {
    /* ---------- 1. EDIT MODE (pre-populate) ---------- */
    if (dashboard) {
      const { data } = await axios.get(
        `${baseURL}/getUserDatasetInfoById/${dashboard.dbId}?platform=MySQL`
      );
      const ds = data.dataset[0] || {};

      setIsDatasetEdit(true);
      setDatasetEditId(dashboard.dbId);

      /* make sure host list exists */
      let hosts = mysqlHosts;
      if (!hosts.length) hosts = await fetchMysqlHosts();

      const hostOpt = hosts.find(h => h.value.id === ds.mysql_config_id) || null;
      setSelectedMysqlHost(hostOpt);

      if (hostOpt) {
        await fetchMysqlDatabases(hostOpt.value);
        if (ds.mysql_database) {
          const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
          setSelectedMysqlDatabase(dbOpt);
          await fetchMysqlTables(hostOpt.value, ds.mysql_database);
        }
        /* MULTI-SELECT array */
        setSelectedMysqlTables(
          ds.mysql_table ? [{ label: ds.mysql_table, value: ds.mysql_table }] : []
        );
        // setTableDescription(ds.table_description || '');
        /* ➋ feed the table-description system */
        if (ds.mysql_table) {
          setTableDescriptions({ [ds.mysql_table]: ds.table_description || '' });
          setSelectedTableForDescription({ label: ds.mysql_table, value: ds.mysql_table });
        } else {
          setTableDescriptions({});
          setSelectedTableForDescription(null);
        }

        setUploadMode(ds.upload_mode || 'single');
        setDatasetName(ds.dataset_name || '');
      }

      /* clear Snowflake UI */
      setSelectedAccount(null);
      setSelectedWarehouse(null);
      setSelectedDatabase(null);
      setSelectedSchema(null);
      setSelectedTables([]);
      setSnowflakeWarehouses([]);
      setSnowflakeDatabases([]);
      setSnowflakeSchemas([]);
      setSnowflakeTables([]);

      setSelectedDbPlatform('MySQL');
      setIsDbPlatformLocked(true);
      handleShow();
      return;
    }

    /* ---------- 2. SAVE UPDATE ---------- */
    // Prepare the tableDescriptions as an object with table names as keys
    const tableDescriptions = selectedMysqlTables.reduce((acc, table) => {
      acc[table.value] = tableDescription || '';  // Add the table description
      return acc;
    }, {});

    axios
      .put(`${baseURL}/updateMysqlTableAsset`, {
        id: datasetEditId,
        platform: 'MySQL',
        mysqlDatabaseName: selectedMysqlDatabase?.value,
        mysqlTableName: selectedMysqlTables[0]?.value,   // first (only) table
        tableDescriptions,  // Send all table descriptions
        uploadMode: 'combine',  // If updating multiple tables
        datasetName: datasetName || ''
      })
      .then(() => {
        handleCloseModal();
        enqueueSnackbar('MySQL Configuration Updated Successfully', { variant: 'success' });
        handleDashboardModalClose();
        fetchUserAssets();
      })
      .catch(console.error);
  };


  const deleteSnowflakeAsset = (id) => {
    axios.post(`${baseURL}/deleteSnowflakeTableAssetCredentials`, { id })
      .then(() => {
        enqueueSnackbar('Dataset deleted', { variant: 'success' });

        fetchUserAssets();
      })
      .catch(() => enqueueSnackbar('Failed to delete', { variant: 'error' }));
  };

  const deleteMysqlAsset = (id) => {
    axios.post(`${baseURL}/deleteMysqlTableAsset`, { id })
      .then(() => { enqueueSnackbar('Dataset deleted', { variant: 'success' }); fetchUserAssets(); })
      .catch(() => enqueueSnackbar('Failed to delete', { variant: 'error' }));
  };


  /* ───────────────────────── MSSQL  SAVE / UPDATE / DELETE ───────────────────── */

  function saveMssqlCredentials() {
    axios
      .post(`${baseURL}/saveMssqlTableAssetCredentials`, buildDbPayload())
      .then(() => {
        handleCloseModal();
        enqueueSnackbar('MSSQL Configuration Saved Successfully', { variant: 'success' });
        handleDashboardModalClose();
        fetchUserAssets();
      })
      .catch((error) => {
        console.error('Error saving MSSQL credentials:', error);
        const msg = error.response?.data?.message || 'Failed to save configuration';
        enqueueSnackbar(msg, {
          variant: msg.includes('Dataset already exists') ? 'warning' : 'error'
        });
      });
  }

  const updateMssqlCredentials = async (dashboard = null) => {
    /* ---------- EDIT MODE ---------- */
    if (dashboard) {
      const { data } = await axios.get(
        `${baseURL}/getUserDatasetInfoById/${dashboard.dbId}?platform=MSSQL`
      );
      const datasets = data.dataset || [];
      const first = datasets[0] || {};

      setIsDatasetEdit(true);
      setDatasetEditId(dashboard.dbId);

      /* 1. ensure the server option exists locally */
      const srvOpt = {
        label: `${first.host} (${first.username})`,
        value: first.host,           // serverName
        id: first.mssql_config_id,
        username: first.username
      };
      if (!mssqlServers.some(s => s.id === srvOpt.id)) {
        setMssqlServers(prev => [srvOpt, ...prev]);
      }
      setSelectedMssqlServer(srvOpt);

      /* 2. prime DB / schema / tables without hitting network */
      const dbOpt = { label: first.database_name, value: first.database_name };
      const scOpt = { label: first.schema_name, value: first.schema_name };

      setMssqlDatabases([dbOpt]);
      setSelectedMssqlDatabase(dbOpt);

      setMssqlSchemas([scOpt]);
      setSelectedMssqlSchema(scOpt);

      const tblOpts = datasets.map(ds => ({ label: ds.table_name, value: ds.table_name }));
      setMssqlTables(tblOpts);
      setSelectedMssqlTables(tblOpts);

      /* 3. descriptions & UI misc */
      const descs = {};
      datasets.forEach(ds => { descs[ds.table_name] = ds.table_description || ''; });
      setTableDescriptions(descs);
      setSelectedTableForDescription(tblOpts[0] || null);

      setUploadMode(datasets.length > 1 || first.combined_asset_id ? 'combine' : 'single');
      setDatasetName(first.dataset_name || '');

      setSelectedDbPlatform('MSSQL');
      setIsDbPlatformLocked(true);
      handleShow();               // open modal immediately (no awaits)
      return;
    }


    /* ---------- UPDATE ---------- */
    const updateData = {
      id: datasetEditId,
      platform: 'MSSQL',
      databaseName: selectedMssqlDatabase?.value,
      schemaName: selectedMssqlSchema?.value,
      uploadMode,
      datasetName
    };

    if (uploadMode === 'single') {
      updateData.tableNames = [selectedMssqlTables[0]?.value];
      updateData.tableDescriptions = tableDescriptions;
    } else {
      updateData.tableNames = selectedMssqlTables.map(t => t.value);
      updateData.tableDescriptions = tableDescriptions;
    }

    axios
      .put(`${baseURL}/updateMssqlTableAssetCredentials`, updateData)
      .then(() => {
        handleCloseModal();
        enqueueSnackbar('MSSQL Configuration Updated Successfully', { variant: 'success' });
        handleDashboardModalClose();
        fetchUserAssets();
      })
      .catch(console.error);
  };

  const deleteMssqlAsset = (id) => {
    axios
      .post(`${baseURL}/deleteMssqlTableAssetCredentials`, { id })
      .then(() => { enqueueSnackbar('Dataset deleted', { variant: 'success' }); fetchUserAssets(); })
      .catch(() => enqueueSnackbar('Failed to delete', { variant: 'error' }));
  };


  const handleDelete = (asset) => {
    if (!window.confirm('Delete this dataset?')) return;
    // asset.platform === 'Snowflake'
    //   ? deleteSnowflakeAsset(asset.dbId)
    //   : deleteMysqlAsset(asset.dbId);
    if (asset.platform === 'Snowflake') {
      deleteSnowflakeAsset(asset.dbId);
    } else if (asset.platform === 'MySQL') {
      deleteMysqlAsset(asset.dbId);
    } else if (asset.platform === 'MSSQL') {     // ← new branch
      deleteMssqlAsset(asset.dbId);
    }
  };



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
    setTableDescription('');

    setTableDescriptions({});
    setSelectedTableForDescription(null);

    setUploadMode('single');
    setDatasetName('');

  };



  // const handleCloseModal = () => setShowModal(false);

  const handleCloseModal = () => {
    setShow(false);          // close the dataset modal
    setShowModal(false);     // legacy / other modals
  };



  const handleShareAssetClick = (asset) => {

    const { dbId, platform } = asset;          // ← Snowflake/MySQL info
    console.log('Asset details:', { dbId, platform });

    axios.post(`${baseURL}/getUsersAssignedToDatasets`, {
      assetId: dbId,        // Send as 'assetId' (what backend expects)
      platform: platform   // Send platform
    })


      .then((res) => {
        // open Share modal, populate user & group lists …
        setUserDetails(res.data.userDetails);

        /* groups: ensure we have a unified "filter_id" flag */
        const normGroups = (res.data.groups || []).map(g => ({
          ...g,
          /* shared? ⇒ truthy; not shared ⇒ null */
          filter_id: g.asset_id || null      // current API
        }));
        setGroupDetails(normGroups);
        setSelectedAsset(asset);
        setShareModalShow(true);
      })
      .catch(console.error);
  };

  const handleShareAsset = (selectedUsers, asset) => {
    const { dbId, platform } = asset;          // ← Snowflake/MySQL info
    console.log('Asset details:', { dbId, platform });

    axios
      .post(`${baseURL}/shareAsset`, {
        assetId: dbId,
        platform: platform,
        users: [{ id: selectedUsers.id }],
      })
      .then(() => {

        fetchUserAssets();
        handleShareAssetClick(asset);
      });
  };

  const handleGroupShare = (selectedGroup, asset) => {
    if (!selectedGroup) return;
    const { dbId, platform } = asset;          // ← Snowflake/MySQL info
    console.log('Asset details:', { dbId, platform });

    axios
      .post(`${baseURL}/shareAssetToGroups`, {
        assetId: dbId,
        platform: platform,
        groupId: selectedGroup.id,
      })
      .then(() => {

        //   fetchUserAssets();
        //   handleShareAssetClick(asset);

        /* optimistic UI flip so the group moves instantly */
        setGroupDetails(prev =>
          prev.map(g =>
            g.id === selectedGroup.id ? { ...g, filter_id: Date.now() } : g
          )
        );

        fetchUserAssets();          // still refresh lists from server
        handleShareAssetClick(asset);

      });
  };


  const handleUnshareUserFromAsset = (userId, asset) => {
    if (!userId) return;

    const { dbId: assetId } = asset;        // <— db primary key of the asset

    axios
      .delete(`${baseURL}/unshareAsset/${assetId}/${userId}`)
      .then(() => {
        /* ↓ optional: instant UI feedback */
        setUserDetails(prev =>
          prev.filter(u => u.id !== userId)           // remove from list
        );

        fetchUserAssets();                            // refresh grids
        handleShareAssetClick(asset);                 // reload share modal data
      })
      .catch(console.error);
  };



  const handleUnshareGroupFromAsset = (groupObject, asset) => {
    if (!groupObject) return;

    const { dbId: assetId } = asset;
    const { id: groupId } = groupObject;

    axios
      .delete(`${baseURL}/unshareAssetFromGroup/${assetId}/${groupId}`)
      .then(() => {
        /* optimistic UI: flip the flag so it re-appears in “shareable” list */
        setGroupDetails(prev =>
          prev.map(g =>
            g.id === groupId ? { ...g, filter_id: null } : g
          )
        );

        fetchUserAssets();
        handleShareAssetClick(asset);
      })
      .catch(console.error);
  };




  const handleShareCancel = () => {

    setSelectedAsset(null)
    setShareModalShow(false);

  };


  // ~~~~~~~~~~~~~~~~~~~~~
  //    OTHER HANDLERS
  // ~~~~~~~~~~~~~~~~~~~~~
  // const handleToggleInteract = (asset) => {
  //   // Log the asset details as before
  //   console.log("Selected platform numeric ID:", asset.dbId);
  //   console.log("Asset details:", asset);

  //   // Navigate to /interact and pass the asset details in state
  //   navigate("/dashboard/interact", { state: { asset } });
  // };

  const handleToggleInteract = (asset) => {
    // asset.id is now ALWAYS a UUID-like string
    console.log("Selected asset UUID:", asset.id);     // <- more precise log
    console.log("Numeric row id:", asset.dbId);        // single or combined PK

    navigate("/dashboard/interact", { state: { asset } });
  };


  const removeExtensionAndTruncate = (filename) => {
    if (!filename) return '';
    const lastDotIndex = filename.lastIndexOf('.');
    let baseName = lastDotIndex > 0 ? filename.slice(0, lastDotIndex) : filename;
    const maxLength = 50;
    if (baseName.length > maxLength) {
      return baseName.slice(0, maxLength) + '...';
    }
    return baseName;
  };

  const truncateString = (str) => {
    if (!str) return '';
    const maxLength = 20;
    if (str.length > maxLength) {
      return str.slice(0, maxLength) + '...';
    }
    return str;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };


  return (
    <>
      {/* ----------------  primaryActiveTab === 'Datasets' START ----------------*/}

      {primaryActiveTab === 'Datasets' && (

        <div className="mt-3 flex justify-between items-center border-b border-gray-200">
          {/* Search Bar */}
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
              <button className={`px-3 py-2 text-gray-800 hover:text-${selectedColor}-600 border-l`}>
                <IconSend className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Tabs */}

          <div className="flex items-center space-x-4 mb-3">

            <button
              type="button"
              className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white shadow-sm`}
              onClick={() => {
                handleDashboardModalClose();
                setIsDatasetEdit(false);          // add-mode
                setIsDbPlatformLocked(false);     // unlock the platform picker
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

      {primaryActiveTab === 'Datasets' && activeTab === 'datasets' && (

        <div className="flex-1 overflow-y-auto py-4">
          {/* Assets Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
            {currentAssets.map((asset) => (
              <div
                key={asset.id}
                className="bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
              >
                {/* Header */}
                <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
                      <img src={asset.icon} alt={asset.platform} className="w-6 h-6 object-contain" />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm text-gray-800">
                        {asset.platform}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {/* Might rename if you have something else */}
                        Database
                      </p>
                    </div>
                  </div>
                </div>

                {/* Main content */}
                <div className="p-4 flex-grow bg-white">
                  <div className="mb-4 w-11/12">
                    <h4
                      className={`font-bold bg-transparent text-${selectedColor}-500  mb-1 break-words whitespace-normal`}
                    >
                      {removeExtensionAndTruncate(asset.name)}
                    </h4>
                    <div className="h-px w-16 bg-gray-200 mb-3"></div>
                  </div>

                  {asset.platform === 'Excel' ? (
                    <p className="text-sm text-gray-700 mb-2">
                      Date: <span className="text-gray-500 font-normal">{formatDate(asset.createdAt)}</span>
                    </p>
                  ) : (
                    <>
                      {asset.database && (
                        <p className="text-sm font-semibold text-gray-700 mb-2">
                          Database:{' '}
                          <span className="text-gray-500 font-normal">
                            {/* {truncateString(asset.database)} */}
                            {asset.database}
                          </span>
                        </p>
                      )}
                      {asset.platform === 'Snowflake' && asset.schema && (
                        <span className="text-sm font-semibold text-gray-700 mb-1">
                          Schema:{' '}
                          <span className="text-gray-500 font-normal">
                            {asset.schema}
                          </span>
                        </span>
                      )}
                      <p className="text-sm font-semibold text-gray-700 mb-2">
                        Date:{' '}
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

                      {/* Edit: only for Snowflake / MySQL */}
                      {asset.platform !== 'Excel' && (
                        <button
                          className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                          title="Edit"
                          onClick={() => handleEdit(asset)}
                        >
                          <IconEdit size={17} />
                        </button>
                      )}

                      <button
                        className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                        title="Delete"
                        onClick={() => handleDelete(asset)}
                      >
                        <IconTrash rash size={17} />
                      </button>
                    </div>


                    <div className={`p-[2px] rounded-full bg-${selectedColor}-600`}>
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

          {/* If no assets in the array */}
          {currentAssets.length === 0 && (
            <div className="flex flex-col items-center justify-center p-10 bg-gray-50 rounded-lg mt-4 border border-dashed border-gray-300">
              <div className="text-gray-400 mb-4">
                <IconTable size={48} />
              </div>
              <h3 className="text-gray-600 font-medium mb-2">No assets found</h3>
            </div>
          )}
        </div>
      )}

      {/* ----------------  primaryActiveTab === 'Datasets' END ----------------*/}



      {/* ----------------  Add Datasets Modal START --------------------------- */}

      {
        show && (
          <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300 z-50">
            <div className="bg-white rounded shadow-xl w-full max-w-xl h-[600px] flex flex-col transition-transform transform duration-300">

              {/* Fixed Header */}
              <div className="px-6 py-4 flex justify-between items-center border-b flex-shrink-0">
                <h3 className="text-lg font-semibold text-gray-800">
                  {isDatasetEdit ? 'Edit Dataset Info' : 'Save Dataset Info'}
                </h3>
                <button
                  className="text-gray-400 hover:text-gray-500"
                  onClick={() => {
                    setShow(false);
                    handleDashboardModalClose();
                  }}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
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
                              Select Platform <span className="text-red-500">*</span>
                            </label>
                            <Select
                              id="dbPlatformSelect"
                              options={tablePlatforms}
                              value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                              // onChange={opt => setSelectedDbPlatform(opt?.value || '')}
                              onChange={opt => {
                                setSelectedDbPlatform(opt?.value || '');
                                setUploadMode('single');   // reset to default
                                setDatasetName('');
                              }}
                              placeholder="Choose a database platform…"
                              className="react-select-container w-full"
                              classNamePrefix="react-select"
                              isDisabled={isDatasetEdit}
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
                                    Snowflake Account <span className="text-red-500">*</span>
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
                                      if (option) fetchWarehouses(option.value);   // pre-load warehouses
                                    }}
                                    placeholder="Select an account…"
                                    className="snowflake-select w-full"
                                    isClearable
                                    isSearchable
                                    onMenuOpen={fetchAccounts}
                                    noOptionsMessage={() => "No accounts configured"}
                                  />
                                </div>

                                {/* Warehouse – disabled until account chosen */}
                                <div>
                                  <label htmlFor="snowflakeWarehouse" className="text-gray-700 font-medium block mb-2">
                                    Warehouse <span className="text-red-500">*</span>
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
                                      selectedAccount ? "Select a warehouse…" : "First select an account"
                                    }
                                    className="snowflake-select w-full"
                                    isDisabled={!selectedAccount}
                                    isClearable
                                    isSearchable
                                    onMenuOpen={() => selectedAccount && fetchWarehouses(selectedAccount.value)}
                                    isLoading={isWarehousesLoading}
                                    loadingMessage={() => "Loading warehouses…"}
                                    noOptionsMessage={() => "No warehouses available"}
                                  />
                                </div>

                                {/* Database */}
                                <div>
                                  <label htmlFor="snowflakeDatabase" className="text-gray-700 font-medium block mb-2">
                                    Database <span className="text-red-500">*</span>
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
                                        fetchSchemas(selectedWarehouse.value, option.value);
                                      } else {
                                        setSnowflakeSchemas([]);
                                        setSnowflakeTables([]);
                                      }
                                    }}
                                    placeholder={
                                      selectedWarehouse ? "Select a database…" : "First select a warehouse"
                                    }
                                    className="snowflake-select w-full"
                                    isDisabled={!selectedWarehouse}
                                    isClearable
                                    isSearchable
                                    onMenuOpen={() =>
                                      selectedWarehouse && fetchDatabases(selectedWarehouse.value)
                                    }
                                    isLoading={isDatabasesLoading}
                                    loadingMessage={() => "Loading databases…"}
                                    noOptionsMessage={() => "No databases available"}
                                  />
                                </div>

                                {/* Schema */}
                                <div>
                                  <label htmlFor="snowflakeSchema" className="text-gray-700 font-medium block mb-2">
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
                                        fetchTables(selectedWarehouse.value, selectedDatabase.value, option.value);
                                      } else {
                                        setSnowflakeTables([]);
                                      }
                                    }}
                                    placeholder={
                                      selectedDatabase ? "Select a schema…" : "First select a database"
                                    }
                                    className="snowflake-select w-full"
                                    isDisabled={!selectedDatabase}
                                    isClearable
                                    isSearchable
                                    onMenuOpen={() =>
                                      selectedDatabase && fetchSchemas(selectedWarehouse.value, selectedDatabase.value)
                                    }
                                    isLoading={isSchemasLoading}
                                    loadingMessage={() => "Loading schemas…"}
                                    noOptionsMessage={() => "No schemas available"}
                                  />
                                </div>


                                {/* ───────── Upload mode ───────── */}
                                {/* <div className="flex items-center space-x-6">
                                  <label className="inline-flex items-center">
                                    <input
                                      type="radio"
                                      className="h-4 w-4 text-blue-600 border-gray-300"
                                      name="sfUploadMode"
                                      value="single"
                                      checked={uploadMode === 'single'}
                                      onChange={() => setUploadMode('single')}
                                    />
                                    <span className="ml-2 text-sm text-gray-700">Just upload tables</span>
                                  </label>

                                  <label className="inline-flex items-center">
                                    <input
                                      type="radio"
                                      className="h-4 w-4 text-blue-600 border-gray-300"
                                      name="sfUploadMode"
                                      value="combine"
                                      checked={uploadMode === 'combine'}
                                      onChange={() => setUploadMode('combine')}
                                    />
                                    <span className="ml-2 text-sm text-gray-700">
                                      Upload &amp; combine tables
                                    </span>
                                  </label>
                                </div> */}

                                {selectedSchema && (
                                  <div className="flex items-center space-x-6">
                                    <label className="inline-flex items-center">
                                      <input
                                        type="radio"
                                        className="h-4 w-4 text-blue-600 border-gray-300"
                                        name="sfUploadMode"
                                        value="single"
                                        checked={uploadMode === 'single'}
                                        onChange={() => setUploadMode('single')}
                                      />
                                      <span className="ml-2 text-sm text-gray-700">Just upload tables</span>
                                    </label>

                                    <label className="inline-flex items-center">
                                      <input
                                        type="radio"
                                        className="h-4 w-4 text-blue-600 border-gray-300"
                                        name="sfUploadMode"
                                        value="combine"
                                        checked={uploadMode === 'combine'}
                                        onChange={() => setUploadMode('combine')}
                                      />
                                      <span className="ml-2 text-sm text-gray-700">
                                        Upload&nbsp;&amp;&nbsp;combine tables
                                      </span>
                                    </label>
                                  </div>
                                )}

                                {uploadMode === 'combine' && (
                                  <div className="mt-4">
                                    <label className="text-gray-700 font-medium block mb-2">
                                      Dataset Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      className="block w-full px-4 py-2 border border-gray-300 rounded-md
                 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                      placeholder="e.g. Finance Roll-up"
                                      value={datasetName}
                                      onChange={(e) => setDatasetName(e.target.value)}
                                      required                                   // ← makes the field compulsory
                                    />
                                  </div>
                                )}


                                {/* Table */}
                                <div>
                                  <label htmlFor="snowflakeTable" className="text-gray-700 font-medium block mb-2">
                                    Table <span className="text-red-500">*</span>
                                  </label>
                                  <Select
                                    id="snowflakeTable"
                                    options={snowflakeTables}
                                    value={selectedTables}
                                    /* 🔄 multi-select handler */
                                    onChange={opts => handleTablesChange(setSelectedTables, opts)}
                                    isMulti
                                    closeMenuOnSelect={false}
                                    placeholder={selectedSchema ? "Select a table…" : "First select a schema"}
                                    className="snowflake-select w-full"
                                    isDisabled={!selectedSchema}
                                    isClearable
                                    isSearchable
                                    onMenuOpen={() =>
                                      selectedSchema &&
                                      fetchTables(selectedWarehouse.value, selectedDatabase.value, selectedSchema.value)
                                    }
                                    isLoading={isTablesLoading}
                                    loadingMessage={() => "Loading tables…"}
                                    noOptionsMessage={() => "No tables available"}
                                  />
                                </div>

                                {/* Table Description */}
                                <div>
                                  <label className="text-gray-700 font-medium block mb-2">Table Description</label>

                                  {/* clickable badges */}
                                  {selectedTables?.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-4">
                                      {selectedTables.map(t => (
                                        <div
                                          key={t.value}
                                          onClick={() => setSelectedTableForDescription(t)}
                                          className={`
            inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm
            cursor-pointer transition-all duration-200 ease-in-out transform
            hover:scale-105 active:scale-95
            ${selectedTableForDescription?.value === t.value
                                              ? 'bg-blue-100 border-blue-300 text-blue-800 shadow-md ring-2 ring-blue-200'
                                              : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'}
          `}
                                        >
                                          {t.label}
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  <textarea
                                    id="snowflakeTableDesc"
                                    rows="9"
                                    className={`block w-full px-4 py-3 text-gray-700 border border-gray-200 rounded-lg
      focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none transition-all
      ${!selectedTables?.length ? 'cursor-not-allowed opacity-60 bg-gray-100' : 'bg-white'}`}
                                    placeholder={
                                      selectedTableForDescription
                                        ? `Enter description for ${selectedTableForDescription.label} table…`
                                        : selectedTables?.length
                                          ? "Select a table badge above to write its description…"
                                          : "Enter description…"
                                    }
                                    /* ↩️   show the correct string */
                                    value={
                                      selectedTableForDescription
                                        ? tableDescriptions[selectedTableForDescription.value] || ''
                                        : ''
                                    }
                                    onChange={handleDescChange}
                                    disabled={!selectedTables?.length}
                                  />
                                </div>

                                {/* Dataset name (optional) */}
                                {/* <div className="mt-4">
                                  <label className="text-gray-700 font-medium block mb-2">
                                    Dataset Name <span className="text-gray-400 text-xs">(optional)</span>
                                  </label>
                                  <input
                                    type="text"
                                    className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g. Finance Roll-up"
                                    value={datasetName}
                                    onChange={e => setDatasetName(e.target.value)}
                                  />
                                </div> */}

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
                                    MySQL Host <span className="text-red-500">*</span>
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
                                    Database <span className="text-red-500">*</span>
                                  </label>
                                  <Select
                                    id="mysqlDatabaseSelect"
                                    options={mysqlDatabases}
                                    value={selectedMysqlDatabase}
                                    onChange={(opt) => {
                                      setSelectedMysqlDatabase(opt);
                                      setSelectedMysqlTables(null);
                                      setMysqlTables([]);
                                      if (opt) fetchMysqlTables(selectedMysqlHost?.value, opt.value);
                                    }}
                                    isDisabled={!selectedMysqlHost}
                                    isClearable
                                    isSearchable
                                    isLoading={isMysqlDbLoading}
                                    placeholder={selectedMysqlHost ? "Select a database…" : "First select a host"}
                                    noOptionsMessage={() => "No databases"}
                                  />
                                </div>



                                {/* ───────── Upload mode (only after database picked) ───────── */}
                                {selectedMysqlDatabase && (
                                  <div className="flex items-center space-x-6">
                                    <label className="inline-flex items-center">
                                      <input
                                        type="radio"
                                        className="h-4 w-4 text-blue-600 border-gray-300"
                                        name="myUploadMode"
                                        value="single"
                                        checked={uploadMode === 'single'}
                                        onChange={() => setUploadMode('single')}
                                      />
                                      <span className="ml-2 text-sm text-gray-700">Just upload tables</span>
                                    </label>

                                    <label className="inline-flex items-center">
                                      <input
                                        type="radio"
                                        className="h-4 w-4 text-blue-600 border-gray-300"
                                        name="myUploadMode"
                                        value="combine"
                                        checked={uploadMode === 'combine'}
                                        onChange={() => setUploadMode('combine')}
                                      />
                                      <span className="ml-2 text-sm text-gray-700">
                                        Upload&nbsp;&amp;&nbsp;combine tables
                                      </span>
                                    </label>
                                  </div>
                                )}

                                {uploadMode === 'combine' && (
                                  <div className="mt-4">
                                    <label className="text-gray-700 font-medium block mb-2">
                                      Dataset Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      className="block w-full px-4 py-2 border border-gray-300 rounded-md
                 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                      placeholder="e.g. Finance Roll-up"
                                      value={datasetName}
                                      onChange={(e) => setDatasetName(e.target.value)}
                                      required                                   // ← makes the field compulsory
                                    />
                                  </div>
                                )}



                                {/* Table */}
                                <div>
                                  <label className="text-gray-700 font-medium block mb-2">
                                    Table <span className="text-red-500">*</span>
                                  </label>
                                  <Select
                                    id="mysqlTableSelect"
                                    options={mysqlTables}
                                    value={selectedMysqlTables}
                                    /* 🔄 multi-select handler */
                                    onChange={opts => handleTablesChange(setSelectedMysqlTables, opts)}
                                    isMulti
                                    closeMenuOnSelect={false}
                                    isDisabled={!selectedMysqlDatabase}
                                    isClearable
                                    isSearchable
                                    isLoading={isMysqlTblLoading}
                                    placeholder={selectedMysqlDatabase ? "Select a table…" : "First select a database"}
                                    noOptionsMessage={() => "No tables"}
                                  />
                                </div>

                                {/* Table Description */}
                                <div>
                                  <label className="text-gray-700 font-medium block mb-2">Table Description</label>

                                  {selectedMysqlTables?.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-4">
                                      {selectedMysqlTables.map(t => (
                                        <div
                                          key={t.value}
                                          onClick={() => setSelectedTableForDescription(t)}
                                          className={`
            inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm
            cursor-pointer transition-all duration-200 ease-in-out transform
            hover:scale-105 active:scale-95
            ${selectedTableForDescription?.value === t.value
                                              ? 'bg-blue-100 border-blue-300 text-blue-800 shadow-md ring-2 ring-blue-200'
                                              : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'}
          `}
                                        >
                                          {t.label}
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  <textarea
                                    id="mysqlTableDesc"
                                    rows="9"
                                    className={`block w-full px-4 py-3 border border-gray-300 rounded-md
      focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical min-h-[100px] transition-all
      ${!selectedMysqlTables?.length ? 'cursor-not-allowed opacity-60 bg-gray-100' : 'bg-white'}`}
                                    placeholder={
                                      selectedTableForDescription
                                        ? `Enter description for ${selectedTableForDescription.label} table…`
                                        : "Select a table badge above to write its description…"
                                    }
                                    /* ↩️   show the correct string */
                                    value={
                                      selectedTableForDescription
                                        ? tableDescriptions[selectedTableForDescription.value] || ''
                                        : ''
                                    }
                                    onChange={handleDescChange}
                                    disabled={!selectedMysqlTables?.length}
                                  />
                                </div>

                                {/* Dataset name (optional) */}
                                {/* <div className="mt-4">
                                  <label className="text-gray-700 font-medium block mb-2">
                                    Dataset Name <span className="text-gray-400 text-xs">(optional)</span>
                                  </label>
                                  <input
                                    type="text"
                                    className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g. Finance Roll-up"
                                    value={datasetName}
                                    onChange={e => setDatasetName(e.target.value)}
                                  />
                                </div> */}



                              </div>
                            </>
                          )}

                          {selectedDbPlatform === 'MSSQL' && (
                            <div className="space-y-4 mt-6">
                              {/* ───────── Server ───────── */}
                              <div>
                                <label className="text-gray-700 font-medium block mb-2">
                                  MsSQL Server <span className="text-red-500">*</span>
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
                                    setUploadMode('single');
                                    setDatasetName('');
                                    setSelectedTableForDescription(null);

                                    if (opt) fetchMssqlDatabases(opt);
                                  }}
                                  onMenuOpen={fetchMssqlServers}
                                  isLoading={isMssqlServersLoading}
                                  isClearable
                                  isSearchable
                                  placeholder="Select a server…"
                                  noOptionsMessage={() => 'No MSSQL servers configured'}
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
                                    setUploadMode('single');
                                    setDatasetName('');
                                    setSelectedTableForDescription(null);

                                    if (opt) fetchMssqlSchemas(selectedMssqlServer, opt.value);
                                  }}
                                  isDisabled={!selectedMssqlServer}
                                  isLoading={isMssqlDbLoading}
                                  isClearable
                                  isSearchable
                                  placeholder={
                                    selectedMssqlServer ? 'Select a database…' : 'First select a server'
                                  }
                                  noOptionsMessage={() => 'No databases available'}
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
                                    selectedMssqlDatabase ? 'Select a schema…' : 'First select a database'
                                  }
                                  noOptionsMessage={() => 'No schemas available'}
                                  className="mssql-select w-full"
                                />
                              </div>

                              {/* ───────── Upload‑mode radio (appears after DB picked) ───────── */}
                              {selectedMssqlDatabase && (
                                <div className="flex items-center space-x-6">
                                  <label className="inline-flex items-center">
                                    <input
                                      type="radio"
                                      className="h-4 w-4 text-blue-600 border-gray-300"
                                      name="mssqlUploadMode"
                                      value="single"
                                      checked={uploadMode === 'single'}
                                      onChange={() => setUploadMode('single')}
                                    />
                                    <span className="ml-2 text-sm text-gray-700">Just upload tables</span>
                                  </label>

                                  <label className="inline-flex items-center">
                                    <input
                                      type="radio"
                                      className="h-4 w-4 text-blue-600 border-gray-300"
                                      name="mssqlUploadMode"
                                      value="combine"
                                      checked={uploadMode === 'combine'}
                                      onChange={() => setUploadMode('combine')}
                                    />
                                    <span className="ml-2 text-sm text-gray-700">
                                      Upload&nbsp;&amp;&nbsp;combine tables
                                    </span>
                                  </label>
                                </div>
                              )}

                              {/* ───────── Dataset name (only when combine) ───────── */}
                              {uploadMode === 'combine' && selectedMssqlDatabase && (
                                <div className="mt-4">
                                  <label className="text-gray-700 font-medium block mb-2">
                                    Dataset Name <span className="text-red-500">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    className="block w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="e.g. Finance Roll‑up"
                                    value={datasetName}
                                    onChange={(e) => setDatasetName(e.target.value)}
                                    required
                                  />
                                </div>
                              )}

                              {/* ───────── Table list ───────── */}
                              <div>
                                <label className="text-gray-700 font-medium block mb-2">
                                  Table <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="mssqlTable"
                                  options={mssqlTables}
                                  value={selectedMssqlTables}
                                  onChange={(opts) => handleTablesChange(setSelectedMssqlTables, opts)}
                                  isMulti
                                  closeMenuOnSelect={false}
                                  isDisabled={!selectedMssqlSchema}
                                  isLoading={isMssqlTableLoading}
                                  isClearable
                                  isSearchable
                                  placeholder={
                                    selectedMssqlSchema ? 'Select a table…' : 'First select a schema'
                                  }
                                  noOptionsMessage={() => 'No tables available'}
                                  className="mssql-select w-full"
                                />
                              </div>

                              {/* ───────── Per‑table description ───────── */}
                              <div>
                                <label className="text-gray-700 font-medium block mb-2">
                                  Table Description
                                </label>

                                {selectedMssqlTables?.length > 0 && (
                                  <div className="flex flex-wrap gap-2 mb-4">
                                    {selectedMssqlTables.map((t) => (
                                      <div
                                        key={t.value}
                                        onClick={() => setSelectedTableForDescription(t)}
                                        className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm cursor-pointer transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 ${selectedTableForDescription?.value === t.value
                                          ? 'bg-blue-100 border-blue-300 text-blue-800 shadow-md ring-2 ring-blue-200'
                                          : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'
                                          }`}
                                      >
                                        {t.label}
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <textarea
                                  id="mssqlTableDesc"
                                  rows="9"
                                  className={`block w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical min-h-[100px] transition-all ${!selectedMssqlTables?.length
                                    ? 'cursor-not-allowed opacity-60 bg-gray-100'
                                    : 'bg-white'
                                    }`}
                                  placeholder={
                                    selectedTableForDescription
                                      ? `Enter description for ${selectedTableForDescription.label} table…`
                                      : 'Select a table badge above to write its description…'
                                  }
                                  value={
                                    selectedTableForDescription
                                      ? tableDescriptions[selectedTableForDescription.value] || ''
                                      : ''
                                  }
                                  onChange={handleDescChange}
                                  disabled={!selectedMssqlTables?.length}
                                />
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
                  // onClick={() => {
                  //   if (selectedDbPlatform === "Snowflake") {
                  //     isDatasetEdit ? updateSnowflakeCredentials() : saveSnowflakeCredentials();
                  //   } else if (selectedDbPlatform === "MySQL") {
                  //     isDatasetEdit ? updateMysqlCredentials() : saveMysqlCredentials();
                  //   }
                  // }}
                  onClick={() => {
                    if (selectedDbPlatform === 'Snowflake') {
                      isDatasetEdit ? updateSnowflakeCredentials()
                        : saveSnowflakeCredentials();
                    } else if (selectedDbPlatform === 'MySQL') {
                      isDatasetEdit ? updateMysqlCredentials()
                        : saveMysqlCredentials();
                    } else if (selectedDbPlatform === 'MSSQL') {        // ← NEW branch
                      isDatasetEdit ? updateMssqlCredentials()
                        : saveMssqlCredentials();
                    }
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* ----------------  Add Datasets Modal END --------------------------- */}


      {/* ----------------- Share Modal Start ------------------------------------ */}

      {
        shareModalShow && (
          <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
            <div className="bg-white rounded shadow-xl w-2/3 2xl:w-5/12 max-h-[80vh] transition-transform transform duration-300 flex flex-col">

              {/* Header */}
              <div className="px-6 py-4 flex justify-between items-center border-b sticky top-0 bg-white z-10">
                {/* <h2 className="text-lg font-semibold text-gray-800">
                  Share {selectedAsset?.name ?? ''}
                </h2> */}

                <h2 className="text-lg font-semibold text-gray-800">
                  Share Asset - {selectedAsset?.name ?? ''}
                  <span className="text-sm font-normal text-gray-500 ml-2">
                    ({selectedAsset?.platform ?? ''})
                  </span>
                </h2>
                <button
                  className="text-gray-400 hover:text-gray-500"
                  onClick={() => handleShareCancel()}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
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
                            x.first_name.toLowerCase().includes(userSearch.toLowerCase())
                        )
                        .map((user, index) => (
                          <li
                            key={index}
                            className="flex justify-between items-start p-2 border rounded"
                          >
                            <div className='mx-2'>
                              <p className="text-sm font-semibold mb-1">
                                {user.first_name + ' ' + user.last_name}
                              </p>
                              <p className="text-xs text-gray-600">{user.work_email}</p>
                            </div>
                            <button
                              type="button"
                              className="text-red-500 hover:text-red-700 my-2 mx-2"
                              onClick={() => handleUnshareUserFromAsset(user.id, selectedAsset)}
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
                            x.name.toLowerCase().includes(userSearch.toLowerCase())
                        )
                        .map((group, index) => (
                          <li
                            key={index}
                            className="flex justify-between items-start p-2 border rounded"
                          >
                            <div className='mx-2'>
                              <p className="text-sm font-semibold mb-1">{group.name}</p>
                              <p className="text-xs text-gray-600">Group</p>
                            </div>
                            <button
                              type="button"
                              className="text-red-500 hover:text-red-700 my-2 mx-2"
                              onClick={() => handleUnshareGroupFromAsset(group, selectedAsset)}
                            >
                              <AiOutlineMinusCircle size={20} />
                            </button>
                          </li>
                        ))}
                      {!userDetails.filter(
                        (x) =>
                          x.filter_id != null &&
                          x.first_name.toLowerCase().includes(userSearch.toLowerCase())
                      ).length &&
                        !groupDetails.filter(
                          (g) =>
                            // g.dashboard_info_id != null &&
                            g.filter_id == null &&
                            g.name.toLowerCase().includes(userSearch.toLowerCase())
                        ).length && (
                          <li className="p-2 border rounded text-gray-600">No users found</li>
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
                            x.first_name.toLowerCase().includes(userSearch.toLowerCase())
                        )
                        .map((user, index) => (
                          <li
                            key={index}
                            className="flex justify-between items-start p-2 border rounded"
                          >
                            <div className='mx-2'>
                              <p className="text-sm font-semibold mb-1">
                                {user.first_name + ' ' + user.last_name}
                              </p>
                              <p className="text-xs text-gray-600">{user.work_email}</p>
                            </div>
                            <button
                              type="button"
                              className="text-blue-500 hover:text-blue-700 my-2 mx-2"
                              onClick={() => handleShareAsset(user, selectedAsset)}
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
                            g.name.toLowerCase().includes(userSearch.toLowerCase())
                        )
                        .map((group, index) => (
                          <li
                            key={index}
                            className="flex justify-between items-start p-2 border rounded"
                          >
                            <div className='mx-2'>
                              <p className="text-sm font-semibold mb-1">{group.name}</p>
                              <p className="text-xs text-gray-600">Group</p>
                            </div>
                            <button
                              type="button"
                              className="text-blue-500 hover:text-blue-700 my-2 mx-2"
                              onClick={() => handleGroupShare(group, selectedAsset)}
                            >
                              <AiOutlinePlusCircle size={20} />
                            </button>
                          </li>
                        ))}
                      {!userDetails.filter(
                        (x) =>
                          x.filter_id == null &&
                          x.first_name.toLowerCase().includes(userSearch.toLowerCase())
                      ).length &&
                        !groupDetails.filter(
                          (g) =>
                            // g.dashboard_info_id == null &&
                            g.filter_id == null &&
                            g.name.toLowerCase().includes(userSearch.toLowerCase())
                        ).length && (
                          <li className="p-2 border rounded text-gray-600">No users found</li>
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
        )
      }


      {/* ----------------- Share Modal END ------------------------------------ */}

    </>
  )
}

export default Datasets