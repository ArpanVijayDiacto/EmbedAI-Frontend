import React, { useEffect, useState, useMemo } from 'react';

/* ───────────────  Import Images ─────────────── */
import SnowflakeIcon from '../../assets/snowflake.png';
import MySQLIcon from '../../assets/mysqllogo3.png';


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

const UsersDatasets = () => {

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
  const [selectedTable, setSelectedTable] = useState(null);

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
  const [selectedMysqlTable, setSelectedMysqlTable] = useState(null);

  /* MySQL loading flags */
  const [isMysqlHostsLoading, setIsMysqlHostsLoading] = useState(false);
  const [isMysqlDbLoading, setIsMysqlDbLoading] = useState(false);
  const [isMysqlTblLoading, setIsMysqlTblLoading] = useState(false);


  /* ─────────────── UI controls ─────────────── */
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText] = useDebounce(searchText, 300);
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


  /* ─────────────── Table assets ─────────────── */
  const [tableAssets, setTableAssets] = useState([]);
  const [isLoadingTables, setIsLoadingTables] = useState(false);

  /* ─────────────── Constants ─────────────── */
  const tablePlatforms = [
    { value: 'Snowflake', label: 'Snowflake' },
    { value: 'MySQL', label: 'MySQL' },
  ];


  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  // Fetch user assets from the backend
  // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  useEffect(() => {
    fetchUserAssets();
  }, []);

  const fetchUserAssets = async () => {
    try {
      // The backend returns something like:
      // { snowflakeAssets: [...], excelAssets: [...], mysqlAssets: [...] }
      const response = await axios.get(`${baseURL}/getAssetsById`);
      const { snowflakeAssets, mysqlAssets } = response.data;

      // For each type, map to a standard shape:
      // store the numeric ID on `dbId` and keep `asset_uuid` in `id`.
      const sfData = (snowflakeAssets || []).map(sf => ({
        id: sf.asset_uuid,    // the unique key for React
        dbId: sf.id,          // numeric DB primary key
        platform: 'Snowflake',
        username: sf.username,
        account: sf.account_id,
        name: sf.table_name,
        warehouse: sf.warehouse_name,
        database: sf.database_name,
        schema: sf.schema_name,
        createdAt: sf.created_at,
        icon: SnowflakeIcon
      }));

      const myData = (mysqlAssets || []).map(my => ({
        id: my.asset_uuid,
        dbId: my.id,
        platform: 'MySQL',
        username: my.username,
        host: my.host,
        name: my.table_name,
        database: my.database_name,
        createdAt: my.created_at,
        icon: MySQLIcon
      }));



      const combinedAssets = [...sfData, ...myData];
      setDatabaseAssets(combinedAssets);
    } catch (error) {
      console.error('Error fetching user assets:', error);
      enqueueSnackbar('Failed to fetch user assets', { variant: 'error' });
    }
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
        setSelectedTable(null);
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

  /* ──────────────────────────────  MYSQL CHAIN  ───────────────────────────── */

  // const fetchMysqlHosts = async () => {
  //   setIsMysqlHostsLoading(true);
  //   try {
  //     const { data } = await axios.get(`${baseURL}/api/mysql/hosts`);
  //     const opts = (data.hosts || []).map((h) => ({
  //       label: `${h.host} (${h.username})`,
  //       value: { id: h.id, host: h.host },
  //     }));
  //     setMysqlHosts(opts);
  //   } catch (err) {
  //     console.error('Error fetching MySQL hosts', err);
  //     setMysqlHosts([]);
  //   } finally {
  //     setIsMysqlHostsLoading(false);
  //   }
  // };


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


  /* ──────────────────────────────  SEARCH BAR  ──────────────────────────── */
  const handleSearchChange = (e) => setSearchText(e.target.value);


  /* ──────────────────────────────  SAVE / UPDATE BUILD  ──────────────────────────── */
  function buildDbPayload() {

    if (selectedDbPlatform === 'Snowflake') {
      return {
        platform: 'Snowflake',
        accountId: acctId,
        warehouseName: selectedWarehouse?.value,
        databaseName: selectedDatabase?.value,
        schemaName: selectedSchema?.value,
        tableName: selectedTable?.value,
      };
    }
    if (selectedDbPlatform === 'MySQL') {
      return {
        platform: 'MySQL',
        host: selectedMysqlHost?.value?.host,
        mysqlConfigId: selectedMysqlHost?.value?.id,
        mysqlDatabaseName: selectedMysqlDatabase?.value,
        mysqlTableName: selectedMysqlTable?.value,
      };
    }
    return {};
  }

  const handleEdit = (asset) => {
    if (asset.platform === 'Snowflake') {
      updateSnowflakeCredentials(asset);   // pre-populate & open modal
    } else if (asset.platform === 'MySQL') {
      updateMysqlCredentials(asset);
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
      .catch(console.error);
  }

  const updateSnowflakeCredentials = async (dashboard = null) => {
    // If dashboard is provided, this is an edit operation - pre-populate data
    if (dashboard) {
      /* pull the dataset metadata */
      const { data } = await axios.get(
        `${baseURL}/getUserDatasetInfoById/${dashboard.dbId}?platform=Snowflake`
      );
      const ds = data.dataset[0] || {};

      /* common state toggles */
      setIsDatasetEdit(true);
      setDatasetEditId(dashboard.dbId);


      /* Snowflake data pre-population */
      setSelectedAccount(
        ds.accountId
          ? {
            label: ds.accountId,
            value: { accountId: ds.accountId, username: ds.sf_username },
          }
          : null
      );
      setSelectedWarehouse(
        ds.warehouse_name
          ? { label: ds.warehouse_name, value: ds.warehouse_name }
          : null
      );
      setSelectedDatabase(
        ds.database_name ? { label: ds.database_name, value: ds.database_name } : null
      );
      setSelectedSchema(
        ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null
      );
      setSelectedTable(
        ds.table_name ? { label: ds.table_name, value: ds.table_name } : null
      );

      setSelectedDbPlatform('Snowflake');
      setIsDbPlatformLocked(true);

      /* show the modal */
      handleShow();
      return;
    }

    // Original update logic
    axios.put(`${baseURL}/updateSnowflakeTableAssetCredentials`, {
      id: datasetEditId,
      platform: 'Snowflake',
      warehouseName: selectedWarehouse?.value,
      databaseName: selectedDatabase?.value,
      schemaName: selectedSchema?.value,
      tableName: selectedTable?.value,
    })
      .then((response) => {
        handleCloseModal();
        enqueueSnackbar("Configuration Updated Successfully", { variant: 'success' });
        handleDashboardModalClose();
        fetchUserAssets(); // refresh list
      })
      .catch((error) => {
        console.log('error:', error);
      });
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
      });
  };

  // const updateMysqlCredentials = async (dashboard = null) => {
  //   // If dashboard is provided, this is an edit operation - pre-populate data
  //   if (dashboard) {
  //     /* pull the dataset metadata */
  //     const { data } = await axios.get(
  //       `${baseURL}/getUserDatasetInfoById/${dashboard.dbId}?platform=MySQL`
  //     );
  //     const ds = data.dataset[0] || {};

  //     /* common state toggles */
  //     setIsDatasetEdit(true);
  //     setDatasetEditId(dashboard.dbId);

  //     /* MySQL data pre-population */
  //     if (!mysqlHosts.length) await fetchMysqlHosts();          // ensure options loaded
  //     const hostOpt = mysqlHosts.find(
  //       (h) => h.value.id === ds.mysql_config_id                // match by config-id
  //     );
  //     setSelectedMysqlHost(hostOpt || null);

  //     // Fetch databases for the selected host
  //     if (hostOpt) {
  //       await fetchMysqlDatabases(hostOpt.value);
  //     }

  //     if (ds.mysql_database) {
  //       const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
  //       setSelectedMysqlDatabase(dbOpt);

  //       // Fetch tables for the selected database
  //       if (hostOpt) {
  //         fetchMysqlTables(hostOpt.value, ds.mysql_database);
  //       }
  //     }

  //     if (ds.mysql_table) {
  //       setSelectedMysqlTable({ label: ds.mysql_table, value: ds.mysql_table });
  //     }

  //     /* clear Snowflake UI */
  //     setSelectedAccount(null);
  //     setSelectedWarehouse(null);
  //     setSelectedDatabase(null);
  //     setSelectedSchema(null);
  //     setSelectedTable(null);
  //     setSnowflakeWarehouses([]);
  //     setSnowflakeDatabases([]);
  //     setSnowflakeSchemas([]);
  //     setSnowflakeTables([]);

  //     setSelectedDbPlatform('MySQL');
  //     setIsDbPlatformLocked(true);

  //     /* show the modal */
  //     handleShow();
  //     return;
  //   }

  //   // Original update logic
  //   axios.put(`${baseURL}/updateMysqlTableAsset`, {
  //     id: datasetEditId,
  //     platform: 'MySQL',
  //     databaseName: selectedMysqlDatabase?.value,
  //     tableName: selectedMysqlTable?.value,
  //   })
  //     .then((response) => {
  //       handleCloseModal();
  //       enqueueSnackbar("MySQL Configuration Updated Successfully", { variant: 'success' });
  //       handleDashboardModalClose();
  //       fetchUserAssets(); // refresh list
  //     })
  //     .catch((error) => {
  //       console.log('error:', error);
  //     });
  // };

  const updateMysqlCredentials = async (dashboard = null) => {

    /* ------------------  EDIT (pre-populate)  ------------------ */
    if (dashboard) {
      // pull the dataset metadata
      const { data } = await axios.get(
        `${baseURL}/getUserDatasetInfoById/${dashboard.dbId}?platform=MySQL`
      );
      const ds = data.dataset[0] || {};

      // modal state toggles
      setIsDatasetEdit(true);
      setDatasetEditId(dashboard.dbId);

      /* -------- ensure we have the hosts list before we search in it -------- */
      let hostsList = mysqlHosts;
      if (!hostsList.length) {
        hostsList = await fetchMysqlHosts();     // ←── get the fresh list
      }

      // locate the matching host option
      const hostOpt = hostsList.find(
        (h) => h.value.id === ds.mysql_config_id
      );
      setSelectedMysqlHost(hostOpt || null);

      /* Drill down: databases → tables */
      if (hostOpt) {
        await fetchMysqlDatabases(hostOpt.value);       // fill DB list

        if (ds.mysql_database) {
          const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
          setSelectedMysqlDatabase(dbOpt);
          await fetchMysqlTables(hostOpt.value, ds.mysql_database); // fill tables
        }

        if (ds.mysql_table) {
          setSelectedMysqlTable({ label: ds.mysql_table, value: ds.mysql_table });
        }
      }

      /* clear Snowflake state */
      setSelectedAccount(null);
      setSelectedWarehouse(null);
      setSelectedDatabase(null);
      setSelectedSchema(null);
      setSelectedTable(null);
      setSnowflakeWarehouses([]);
      setSnowflakeDatabases([]);
      setSnowflakeSchemas([]);
      setSnowflakeTables([]);

      setSelectedDbPlatform('MySQL');
      setIsDbPlatformLocked(true);

      handleShow();           // finally open the modal
      return;                 // ← all done with pre-populate
    }

    /* ------------------  ORIGINAL UPDATE CALL  ------------------ */
    axios.put(`${baseURL}/updateMysqlTableAsset`, {
      id: datasetEditId,
      platform: 'MySQL',
      databaseName: selectedMysqlDatabase?.value,
      tableName: selectedMysqlTable?.value,
    })
      .then(() => {
        handleCloseModal();
        enqueueSnackbar("MySQL Configuration Updated Successfully", { variant: 'success' });
        handleDashboardModalClose();
        fetchUserAssets();      // refresh the list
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

  const handleDelete = (asset) => {
    if (!window.confirm('Delete this dataset?')) return;
    asset.platform === 'Snowflake'
      ? deleteSnowflakeAsset(asset.dbId)
      : deleteMysqlAsset(asset.dbId);
  };



  /* ──────────────────────────────  MODAL CONTROL  ─────────────────────────── */
  const handleShow = () => setShow(true);

  const handleDashboardModalClose = () => {

    setSelectedWarehouse(null);
    setSelectedDatabase(null);
    setSelectedSchema(null);
    setSelectedTable(null);

    setSelectedMysqlHost(null);
    setSelectedMysqlDatabase(null);
    setSelectedMysqlTable(null);
    setMysqlDatabases([]);
    setMysqlTables([]);



  };



  const handleCloseModal = () => setShowModal(false);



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
  const handleToggleInteract = (asset) => {
    // Log the asset details as before
    console.log("Selected platform numeric ID:", asset.dbId);
    console.log("Asset details:", asset);

    // Navigate to /interact and pass the asset details in state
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
                            {truncateString(asset.database)}
                          </span>
                        </p>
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
                  <div className="flex justify-end items-center">
                    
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
                              onChange={opt => setSelectedDbPlatform(opt?.value || '')}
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
                                      setSelectedTable(null);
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
                                      setSelectedTable(null);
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
                                      setSelectedTable(null);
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
                                      setSelectedTable(null);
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

                                {/* Table */}
                                <div>
                                  <label htmlFor="snowflakeTable" className="text-gray-700 font-medium block mb-2">
                                    Table <span className="text-red-500">*</span>
                                  </label>
                                  <Select
                                    id="snowflakeTable"
                                    options={snowflakeTables}
                                    value={selectedTable}
                                    onChange={(option) => setSelectedTable(option)}
                                    placeholder={
                                      selectedSchema ? "Select a table…" : "First select a schema"
                                    }
                                    className="snowflake-select w-full"
                                    isDisabled={!selectedSchema}
                                    isClearable
                                    isSearchable
                                    onMenuOpen={() =>
                                      selectedSchema && fetchTables(selectedWarehouse.value, selectedDatabase.value, selectedSchema.value)
                                    }
                                    isLoading={isTablesLoading}
                                    loadingMessage={() => "Loading tables…"}
                                    noOptionsMessage={() => "No tables available"}
                                  />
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
                                    MySQL Host <span className="text-red-500">*</span>
                                  </label>
                                  <Select
                                    id="mysqlHostSelect"
                                    options={mysqlHosts}
                                    value={selectedMysqlHost}
                                    onChange={(opt) => {
                                      setSelectedMysqlHost(opt || null);
                                      setSelectedMysqlDatabase(null);
                                      setSelectedMysqlTable(null);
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
                                      setSelectedMysqlTable(null);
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

                                {/* Table */}
                                <div>
                                  <label className="text-gray-700 font-medium block mb-2">
                                    Table <span className="text-red-500">*</span>
                                  </label>
                                  <Select
                                    id="mysqlTableSelect"
                                    options={mysqlTables}
                                    value={selectedMysqlTable}
                                    onChange={(opt) => setSelectedMysqlTable(opt)}
                                    isDisabled={!selectedMysqlDatabase}
                                    isClearable
                                    isSearchable
                                    isLoading={isMysqlTblLoading}
                                    placeholder={selectedMysqlDatabase ? "Select a table…" : "First select a database"}
                                    noOptionsMessage={() => "No tables"}
                                  />
                                </div>
                              </div>
                            </>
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
                      isDatasetEdit ? updateSnowflakeCredentials() : saveSnowflakeCredentials();
                    } else if (selectedDbPlatform === "MySQL") {
                      isDatasetEdit ? updateMysqlCredentials() : saveMysqlCredentials();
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


      {/* Share Modal */}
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

export default UsersDatasets