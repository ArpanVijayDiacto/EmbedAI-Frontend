////////////////////////////////////////////////////////////
/////// ----------- LAST UPDATE: 22-05-2024 -------------- //////////


import React, { useEffect, useState } from 'react';

/* ───────────── Third-party hooks & utils ───── */
import { useDebounce } from 'use-debounce';
import axios from 'axios';
import jwt_decode from 'jwt-decode';
import * as XLSX from 'xlsx';

/* ───────────────  Routing & forms ──────────── */
import { useNavigate, useOutletContext } from 'react-router-dom';
import Select from 'react-select';

/* ────────────────   MUI / X-DataGrid ───────── */
import { DataGrid, GridActionsCellItem } from '@mui/x-data-grid';
import { styled } from '@mui/material/styles';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreVertIcon from '@mui/icons-material/MoreVert';

/* ───────────────────  Icons  ────────────────── */
import {
  IoGridOutline,
  IoSearchOutline,
  IoShareSocialOutline,
  IoTrashOutline,
  IoEyeOutline,
} from 'react-icons/io5';
import { IoIosAdd } from 'react-icons/io';
import { AiOutlineMinusCircle, AiOutlinePlusCircle } from 'react-icons/ai';
import { BiEditAlt } from 'react-icons/bi';
import { CiBoxList } from 'react-icons/ci';
import { FaRegCalendarAlt, FaUsers } from 'react-icons/fa';
import { FiBarChart2 } from 'react-icons/fi';
import { GoTrash } from 'react-icons/go';
import {
  HiInformationCircle,
  HiOutlineDocumentSearch,
  HiOutlineDocumentText,
} from 'react-icons/hi';
import {
  IconDatabase,
  IconFileText,
  IconLayoutDashboard,
} from '@tabler/icons-react';

/* ─────────────── Project modules ───────────── */
import { useTheme } from '../../ThemeContext.jsx';
import { baseURL } from '../../constants';

/* ───────────────── Assets ───────────────────── */
import domoLogo from '../../assets/domo.png';
import powerbiLogo from '../../assets/powerbi.png';
import tableauLogo from '../../assets/tableau.png';



const StyledDataGrid = styled(DataGrid)({
  '& .MuiDataGrid-columnHeader': {
    backgroundColor: `#f1f5f9`
    , // Optional: Change column headers background color
    borderBottom: '1px solid #dbeafe', // Added border bottom
  },
  '& .MuiDataGrid-footerContainer': {
    backgroundColor: `#f1f5f9`
    , // Tailwind CSS bg-grey-50 equivalent
  },
  '& .user-column-bold': {
    fontWeight: 'bold',
  },
});


const DashboardTab = () => {

  /* ─────────────── Theme & outlet context ─────────────── */
  const { selectedColor } = useTheme();
  const [action, setAction, setReRenderSidebar] = useOutletContext();
  /* ─────────────── User & group selection ─────────────── */
  const [excludeUsers, setExcludeUsers] = useState([]);
  const [excludeUsersOptions, setExcludeUsersOptions] = useState([]);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [userList, setUserList] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [userDetails, setUserDetails] = useState([]);
  const [groupDetails, setGroupDetails] = useState([]);

  /* ─────────────── Dashboard lists & editing ─────────────── */
  const [dashboards, setDashboards] = useState([]);
  const [dashboardList, setDashboardList] = useState([]);
  const [filteredDashboards, setFilteredDashboards] = useState([...dashboards]);
  const [dashboardEditId, setDashboardEditId] = useState('');
  const [isDashboardEdit, setIsDashboardEdit] = useState(false);
  const [selectedDashboards, setSelectedDashboards] = useState([]);

  /* Trusted-attribute controls */
  const [trustedAttributeColumnName, setTrustedAttributeColumnName] = useState('');
  const [trustedAttributeValue, setTrustedAttributeValue] = useState('Email');
  const [isTrustedChecked, setIsTrustedChecked] = useState(false);
  const [isTableauTrustedChecked, setIsTableauTrustedChecked] = useState(false);

  /* Delete / share modals */
  const [deleteDashboardObj, setDeleteDashboardObj] = useState([]);
  const [deleteModalShow, setDeleteModalShow] = useState(false);
  const [shareModalShow, setShareModalShow] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [show, setShow] = useState(false);

  /* Dashboard meta */
  const [dashboardName, setDashboardName] = useState('');
  const [dashboardEmbedId, setDashboardEmbedId] = useState('');
  const [dashboardRole, setDashboardRole] = useState('');
  const [reportType, setReportType] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  const [isDynamicGroup, setIsDynamicGroup] = useState(false);
  const [isClosedGroup, setIsClosedGroup] = useState(false);

  /* Power BI fields */
  const [powerbiDashboardName, setPowerbiDashboardName] = useState('');
  const [reportId, setReportId] = useState('');
  const [workspaceId, setWorkspaceId] = useState('');

  /* Tableau fields */
  const [tableauDashboardName, setTableauDashboardName] = useState('');
  const [tableauDashboardEmbedLink, setTableauDashboardEmbedLink] = useState('');
  const [
    tableauTrustedAttributeColumnName,
    setTableauTrustedAttributeColumnName,
  ] = useState('');
  const [
    tableauTrustedAttributeValue,
    setTableauTrustedAttributeValue,
  ] = useState('');

  /* Import / Excel */
  const [importedData, setImportedData] = useState([]);
  const [excel, setExcel] = useState('');
  const decoded = jwt_decode(localStorage.getItem('auth'));
  const requiredFields = ['Roles', 'Email'];
  const [missingColumns, setMissingColumns] = useState([]);

  /* Feature toggles */
  const [hasDomo, setHasDomo] = useState(false);
  const [hasPowerBI, setHasPowerBI] = useState(false);
  const [hasTableau, setHasTableau] = useState(false);

  /*  ─────────────── Data-source picker (“Datasets” | “Documents”)  ─────────────── */
  const [selectedDataSource, setSelectedDataSource] = useState('');

  /* ─────────────── DB-platform choice ─────────────── */
  const [selectedDbPlatform, setSelectedDbPlatform] = useState('');
  const [isDbPlatformLocked, setIsDbPlatformLocked] = useState(false);

  /* ───────────────File-format picker for Documents (“csv” | “pdf”) ───────────────*/
  const [docFileType, setDocFileType] = useState('');


  /* Prompts & dataset */
  const [datasetId, setDatasetId] = useState('');
  const [queryPrompt, setQueryPrompt] = useState('');
  const [summaryPrompt, setSummaryPrompt] = useState('');
  const [graphPrompt, setGraphPrompt] = useState('');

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
  const [viewTab, setViewTab] = useState('grid');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [primaryActiveTab, setPrimaryActiveTab] = useState('Dashboards');
  const [isChecked, setIsChecked] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [currentRow, setCurrentRow] = useState(null);


  /* lock all DB selectors if we’re editing and platform is frozen */
  const dbCfgLocked = isDashboardEdit && isDbPlatformLocked;

  /* NEW – lock the data-source pill too */
  const dsLocked = isDashboardEdit && !!selectedDataSource;

  /* NEW – if the asset is a document (Excel / PDF) every DB field is inert */
  /* are we editing a document-based dash? */
  const docEditLocked = isDashboardEdit && selectedDataSource === 'Documents';





  /* Validation & errors */
  const [formError, setFormError] = useState({});
  const [error, setError] = useState('');

  /* ─────────────── Constants ─────────────── */
  const tablePlatforms = [
    { value: 'Snowflake', label: 'Snowflake' },
    { value: 'MySQL', label: 'MySQL' },
  ];

  const rolesMapping = [
    {
      Roles: "",
      Email: "",
    },
  ];
  let flag = 0;

  let history = useNavigate();
  const colourStylesRow = {
    control: (styles) => ({
      ...styles,
      borderRadius: "6px",
    }),
    dropdownIndicator: (styles) => ({
      ...styles,
      color: "black",
      fontSize: "0px",
    }),
    indicatorSeparator: (styles) => ({
      ...styles,
      width: "0px",
    }),
  };


  /* ──────────────────────────────  LIFE-CYCLE  ────────────────────────────── */
  useEffect(() => {
    const decodedToken = localStorage.getItem('auth')
      ? jwt_decode(localStorage.getItem('auth'))
      : null;
    flag = decodedToken.platformFlag;
    platformVisibility(flag);

    getDashboards();
    getAllUsers();
    fetchMysqlHosts();
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, []);

  /* ──────────────────────────────  DATA FETCH (shared)  ───────────────────── */
  function getAllUsers() {
    axios
      .get(`${baseURL}/getAllUsersByOrgId`)
      .then((response) => {
        const usersData = response.data.users.filter((u) => u.role === 2);
        setUsers(usersData);

        const userOptions = usersData.map((u) => ({
          value: u.id,
          label: `${u.first_name} ${u.last_name}`,
        }));
        setUserList(userOptions);
      })
      .catch(() => { });
  }

  function getDashboards() {
    axios
      .get(`${baseURL}/getDashboardsById`)
      .then((response) => {
        const dashboards = response.data.dashboards;
        setDashboards(dashboards);
        setFilteredDashboards(dashboards);

        const dashboardOptions = dashboards.map((d) => ({
          value: d.id,
          label: d.dashboard_name,
        }));
        setDashboardList(dashboardOptions);
      })
      .catch(() => { });
  }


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

  const fetchMysqlHosts = async () => {
    setIsMysqlHostsLoading(true);
    try {
      const { data } = await axios.get(`${baseURL}/api/mysql/hosts`);
      const opts = (data.hosts || []).map((h) => ({
        label: `${h.host} (${h.username})`,
        value: { id: h.id, host: h.host },
      }));
      setMysqlHosts(opts);
    } catch (err) {
      console.error('Error fetching MySQL hosts', err);
      setMysqlHosts([]);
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

  /* ──────────────────────────────  MODAL CONTROL  ─────────────────────────── */
  const handleDashboardModalClose = () => {
    setDashboardName('');
    setDashboardEmbedId('');
    setDatasetId('');
    setQueryPrompt('');
    setSummaryPrompt('');
    setGraphPrompt('');

    setTableauDashboardName('');
    setTableauDashboardEmbedLink('');
    setIsTableauTrustedChecked(false);
    setTableauTrustedAttributeColumnName('');
    setTableauTrustedAttributeValue('');

    setIsTrustedChecked(false);
    setTrustedAttributeColumnName('');
    setTrustedAttributeValue('');
    setExcludeUsers([]);

    setPowerbiDashboardName('');
    setReportId('');
    setWorkspaceId('');
    setDashboardRole('');
    setReportType('');
    setIsDynamicGroup(false);
    setIsClosedGroup(false);

    setDocFileType('');
    setSelectedDataSource('');

    setSelectedWarehouse(null);
    setSelectedDatabase(null);
    setSelectedSchema(null);
    setSelectedTable(null);

    setSelectedMysqlHost(null);
    setSelectedMysqlDatabase(null);
    setSelectedMysqlTable(null);
    setMysqlDatabases([]);
    setMysqlTables([]);


    setFormError({});
    setShow(false);
    modalPlatformSet(flag);

    setSelectedDbPlatform('');
    setIsDbPlatformLocked(false);
  };

  const handleShowModal = (modalId) => setShowModal(modalId);
  const handleCloseModal = () => setShowModal(false);

  /* ──────────────────────────────  SHARING  ───────────────────────────────── */
  const handleRemoveUser = (userId) => {
    if (!userId) return;
    axios
      .delete(`${baseURL}/unshareDashboard/${deleteDashboardObj.id}/${userId}`)
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: 'dashboard unshared',
          info: `dashboardId = ${deleteDashboardObj.id}, user = ${userId}`,
        });
        getDashboards();
        handleShareDashboardClick(deleteDashboardObj.id);
      });
  };

  const handleRemoveGroup = (groupObject) => {
    if (!groupObject) return;
    axios
      .delete(
        `${baseURL}/unshareDashboardFromGroup/${deleteDashboardObj.id}/${groupObject.id}`
      )
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: 'dashboard unshared from group',
          info: `dashboardId = ${deleteDashboardObj.id}, groupId = ${groupObject.id}`,
        });
        getDashboards();
        handleShareDashboardClick(deleteDashboardObj.id);
      });
  };

  const handleShare = (selectedUsers) => {
    if (!selectedUsers) return;
    axios
      .post(`${baseURL}/shareDashboard`, {
        dashboardId: deleteDashboardObj.id,
        users: [{ id: selectedUsers.id }],
      })
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: 'dashboard shared',
          info: `dashboardId = ${deleteDashboardObj.id}, user = ${selectedUsers.id}`,
        });
        getDashboards();
        handleShareDashboardClick(deleteDashboardObj.id);
      });
  };

  const handleGroupShare = (selectedGroup) => {
    if (!selectedGroup) return;
    axios
      .post(`${baseURL}/shareDashboardToGroup`, {
        dashboardId: deleteDashboardObj.id,
        groupId: selectedGroup.id,
      })
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: 'dashboard shared to group',
          info: `dashboardId = ${deleteDashboardObj.id}, groupId = ${selectedGroup.id}`,
        });
        getDashboards();
        handleShareDashboardClick(deleteDashboardObj.id);
      });
  };

  const handleShareCancel = () => {
    const newUserList = users.map((user) => ({
      value: user.id,
      label: `${user.first_name} ${user.last_name}`,
    }));
    setUserList(newUserList);
    setDeleteDashboardObj({});
    setSelectedUsers([]);
    setShareModalShow(false);
  };


  /* ──────────────────────────────  DELETE  ───────────────────────────────── */
  const deleteDashboard = (rowId, dashboardName) => {
    axios
      .delete(`${baseURL}/deleteDashboard/${rowId}`)
      .then(() => {
        axios.post(`${baseURL}/logAdminEvent`, {
          eventType: 'dashboard deleted',
          info: `dashboardName = ${dashboardName}`,
        });
        setFormError({});
        getDashboards();
        setDeleteModalShow(false);
        setDeleteDashboardObj({});
        setAction({ action: 'Dashboard Deleted', value: dashboardEmbedId });
      })
      .catch((error) => {
        const err = { deleteDashboard: error };
        setFormError(err);
      });
  };

  const handleBulkDelete = (itemsToDelete) => {
    axios
      .post(`${baseURL}/deleteDashboardsInBulk`, {
        idsToDelete: itemsToDelete,
      })
      .then(() => {
        getDashboards();
        handleCloseModal();
      });
  };

  /* ──────────────────────────────  PAYLOAD UTIL  ─────────────────────────── */

  function isExcelDocument() {
    return selectedDataSource === 'Documents' && docFileType === 'Excel';
  }

  function buildDbPayload() {
    if (isExcelDocument()) {
      // only the platform flag is needed; the file travels via FormData
      return { databasePlatform: 'Excel' };
    }
    if (selectedDbPlatform === 'Snowflake') {
      return {
        databasePlatform: 'Snowflake',
        accountId: acctId,
        warehouse: selectedWarehouse?.value,
        database: selectedDatabase?.value,
        schema: selectedSchema?.value,
        table: selectedTable?.value,
      };
    }
    if (selectedDbPlatform === 'MySQL') {
      return {
        databasePlatform: 'MySQL',
        mysqlConfigId: selectedMysqlHost?.value?.id,
        mysqlDatabase: selectedMysqlDatabase?.value,
        mysqlTable: selectedMysqlTable?.value,
      };
    }
    return {};
  }

  /* ──────────────────────────────  DOMO CRUD  ────────────────────────────── */
  // function saveDashboardInfo() {
  //   if (isTrustedChecked) {
  //     if (dashboardName && dashboardEmbedId && trustedAttributeColumnName) {
  //       setFormError({});
  //       axios
  //         .post(`${baseURL}/saveDashboardDetailsWithAttributes`, {
  //           dashboardName,
  //           dashboardEmbedId,
  //           trustedAttributeColumnName,
  //           trustedAttributeValue: trustedAttributeValue?.length
  //             ? trustedAttributeValue
  //             : 'Email',
  //           excludeUsers,
  //           datasetId,
  //           queryPrompt,
  //           summaryPrompt,
  //           graphPrompt,
  //         })
  //         .then((response) => {
  //           if (response.data.message === 'Dashboard already exixts') {
  //             alert('Dashboard with same Embed Id already exists.');
  //           } else {
  //             const insertId = response.data.insertId;
  //             axios.post(`${baseURL}/logAdminEvent`, {
  //               eventType: 'dashboard saved',
  //               info: `dashboardId = ${insertId}`,
  //             });
  //             setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
  //             getDashboards();
  //             handleDashboardModalClose();
  //             setReRenderSidebar((prev) => !prev);
  //           }
  //         })
  //         .catch((error) => console.log(error));
  //     } else {
  //       const err = {};
  //       if (!dashboardName) err.dashboardName = 'Dashboard Name is mandatory';
  //       if (!dashboardEmbedId)
  //         err.dashboardEmbedId = 'Dashboard Embed Id is mandatory';
  //       if (!trustedAttributeColumnName)
  //         err.trustedAttributeColumnName = 'Trusted Attribute Column Name is mandatory';
  //       setFormError(err);
  //     }
  //   } else {
  //     if (dashboardName && dashboardEmbedId) {
  //       setFormError({});
  //       axios
  //         .post(`${baseURL}/saveDashboardDetails`, {
  //           dashboardName,
  //           dashboardEmbedId,
  //           queryPrompt,
  //           summaryPrompt,
  //           graphPrompt,
  //           ...buildDbPayload(),
  //         })
  //         .then((response) => {
  //           if (response.data.message === 'Dashboard already exixts') {
  //             alert('Dashboard with same Embed Id already exists.');
  //           } else {
  //             const insertId1 = response.data.insertId;
  //             axios.post(`${baseURL}/logAdminEvent`, {
  //               eventType: 'dashboard saved',
  //               info: `dashboardId = ${insertId1}`,
  //             });
  //             setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
  //             getDashboards();
  //             handleDashboardModalClose();
  //           }
  //         })
  //         .catch((error) => console.log(error));
  //     } else {
  //       const err = {};
  //       if (!dashboardName) err.dashboardName = 'Dashboard Name is mandatory';
  //       if (!dashboardEmbedId)
  //         err.dashboardEmbedId = 'Dashboard Embed Id is mandatory';
  //       setFormError(err);
  //     }
  //   }
  // }

  function saveDashboardInfo() {
    /* ─────────────── EXCEL fast-path ─────────────── */
    const excelSelected =
      selectedDataSource === 'Documents' && docFileType === 'Excel';

    if (excelSelected) {
      /* basic form-validation */
      const err = {};
      if (!dashboardName) err.dashboardName = 'Dashboard Name is mandatory';
      if (!dashboardEmbedId) err.dashboardEmbedId = 'Dashboard Embed Id is mandatory';
      if (!excel) err.FileNotFound = 'Please select an Excel file.';
      if (Object.keys(err).length) { setFormError(err); return; }

      const fd = new FormData();
      fd.append('excel', excel);
      fd.append('dashboardName', dashboardName);
      fd.append('dashboardEmbedId', dashboardEmbedId);
      fd.append('databasePlatform', 'Excel');
      fd.append('queryPrompt', queryPrompt ?? '');
      fd.append('summaryPrompt', summaryPrompt ?? '');
      fd.append('graphPrompt', graphPrompt ?? '');

      axios
        .post(`${baseURL}/saveDashboardDetails`, fd)
        .then((response) => {
          if (response.data.message?.includes('already')) {
            alert('Dashboard with same Embed Id already exists.');
            return;
          }
          const insertId = response.data.insertId;
          axios.post(`${baseURL}/logAdminEvent`, {
            eventType: 'dashboard saved',
            info: `dashboardId = ${insertId}`,
          });
          setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
          getDashboards();
          handleDashboardModalClose();
        })
        .catch(console.error);

      return; // Excel flow handled
    }

    /* ─────────────── ORIGINAL LOGIC (Snowflake/MySQL) ─────────────── */
    if (isTrustedChecked) {
      /* …unchanged trusted-attribute branch… */
      if (dashboardName && dashboardEmbedId && trustedAttributeColumnName) {
        setFormError({});
        axios
          .post(`${baseURL}/saveDashboardDetailsWithAttributes`, {
            dashboardName,
            dashboardEmbedId,
            trustedAttributeColumnName,
            trustedAttributeValue: trustedAttributeValue?.length
              ? trustedAttributeValue
              : 'Email',
            excludeUsers,
            datasetId,
            queryPrompt,
            summaryPrompt,
            graphPrompt,
          })
          .then((response) => {
            if (response.data.message === 'Dashboard already exixts') {
              alert('Dashboard with same Embed Id already exists.');
            } else {
              const insertId = response.data.insertId;
              axios.post(`${baseURL}/logAdminEvent`, {
                eventType: 'dashboard saved',
                info: `dashboardId = ${insertId}`,
              });
              setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
              getDashboards();
              handleDashboardModalClose();
              setReRenderSidebar((prev) => !prev);
            }
          })
          .catch(console.error);
      } else {
        const err = {};
        if (!dashboardName) err.dashboardName = 'Dashboard Name is mandatory';
        if (!dashboardEmbedId)
          err.dashboardEmbedId = 'Dashboard Embed Id is mandatory';
        if (!trustedAttributeColumnName)
          err.trustedAttributeColumnName =
            'Trusted Attribute Column Name is mandatory';
        setFormError(err);
      }
    } else {
      /* …unchanged non-trusted branch… */
      if (dashboardName && dashboardEmbedId) {
        setFormError({});
        axios
          .post(`${baseURL}/saveDashboardDetails`, {
            dashboardName,
            dashboardEmbedId,
            queryPrompt,
            summaryPrompt,
            graphPrompt,
            ...buildDbPayload(),
          })
          .then((response) => {
            if (response.data.message === 'Dashboard already exixts') {
              alert('Dashboard with same Embed Id already exists.');
            } else {
              const insertId1 = response.data.insertId;
              axios.post(`${baseURL}/logAdminEvent`, {
                eventType: 'dashboard saved',
                info: `dashboardId = ${insertId1}`,
              });
              setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
              getDashboards();
              handleDashboardModalClose();
            }
          })
          .catch(console.error);
      } else {
        const err = {};
        if (!dashboardName) err.dashboardName = 'Dashboard Name is mandatory';
        if (!dashboardEmbedId)
          err.dashboardEmbedId = 'Dashboard Embed Id is mandatory';
        setFormError(err);
      }
    }
  }


  const updateDashboard = () => {
    if (
      dashboardName &&
      dashboardEmbedId &&
      (!isTrustedChecked || trustedAttributeColumnName)
    ) {
      setFormError({});
      axios
        .put(`${baseURL}/editDashboard/${dashboardEditId}`, {
          dashboardName,
          dashboardEmbedId,
          isTrustedChecked,
          datasetId,
          queryPrompt,
          summaryPrompt,
          graphPrompt,
          ...buildDbPayload(),
          trustedAttributeColumnName: isTrustedChecked
            ? trustedAttributeColumnName
            : null,
          trustedAttributeValue: isTrustedChecked
            ? trustedAttributeValue || 'Email'
            : null,
          excludeUsers,
        })
        .then((res) => {
          if (res.data.message === 'Dashboard already exists') {
            alert('Dashboard with same Embed Id already exists.');
          } else {
            handleDashboardModalClose();
            getDashboards();
            setReRenderSidebar((v) => !v);
            axios.post(`${baseURL}/logAdminEvent`, {
              eventType: 'dashboard updated',
              info: `dashboardId = ${dashboardEditId}`,
            });
            setAction({ action: 'Dashboard Edited', value: dashboardEmbedId });
          }
        });
    } else {
      const err = {};
      if (!dashboardName) err.dashboardName = 'Dashboard Name is mandatory';
      if (!dashboardEmbedId)
        err.dashboardEmbedId = 'Dashboard Embed Id is mandatory';
      if (!trustedAttributeColumnName)
        err.trustedAttributeColumnName =
          'Trusted Attribute Column Name is mandatory';
      setFormError(err);
    }
  };

  /* ──────────────────────────────  TABLEAU CRUD  ─────────────────────────── */
  const saveTableauDashboardInfo = () => {
    if (isTableauTrustedChecked) {
      if (
        tableauDashboardName &&
        tableauDashboardEmbedLink &&
        tableauTrustedAttributeColumnName
      ) {
        setFormError({});
        axios
          .post(`${baseURL}/saveTableauDashboardDetailsWithAttributes`, {
            dashboardName: tableauDashboardName,
            dashboardEmbedLink: tableauDashboardEmbedLink,
            trustedAttributeColumnName: tableauTrustedAttributeColumnName,
            trustedAttributeValue: tableauTrustedAttributeValue || 'Email',
          })
          .then((response) => {
            if (response.data.message === 'Dashboard already exixts') {
              alert('Dashboard with same Embed Id already exists.');
            } else {
              const insertId = response.data.insertId;
              axios.post(`${baseURL}/logAdminEvent`, {
                eventType: 'dashboard saved',
                info: `dashboardId = ${insertId}`,
              });
              setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
              getDashboards();
              handleDashboardModalClose();
              setReRenderSidebar((v) => !v);
            }
          })
          .catch(() => { });
      } else {
        const err = {};
        if (!tableauDashboardName)
          err.tableauDashboardName = 'Dashboard Name is mandatory';
        if (!tableauDashboardEmbedLink)
          err.tableauDashboardEmbedLink = 'Dashboard Embed Link is mandatory';
        if (!tableauTrustedAttributeColumnName)
          err.tableauTrustedAttributeColumnName =
            'Trusted Attribute Column Name is mandatory';
        setFormError(err);
      }
    } else {
      if (tableauDashboardName && tableauDashboardEmbedLink) {
        setFormError({});
        axios
          .post(`${baseURL}/saveTableauDashboardDetails`, {
            dashboardName: tableauDashboardName,
            dashboardEmbedLink: tableauDashboardEmbedLink,
          })
          .then((response) => {
            if (response.data.message === 'Dashboard already exixts') {
              alert('Dashboard with same Embed Id already exists.');
            } else {
              const insertId1 = response.data.insertId;
              axios.post(`${baseURL}/logAdminEvent`, {
                eventType: 'dashboard saved',
                info: `dashboardId = ${insertId1}`,
              });
              setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
              getDashboards();
              handleDashboardModalClose();
            }
          })
          .catch(() => { });
      } else {
        const err = {};
        if (!tableauDashboardName)
          err.tableauDashboardName = 'Dashboard Name is mandatory';
        if (!tableauDashboardEmbedLink)
          err.tableauDashboardEmbedLink = 'Dashboard Embed Link is mandatory';
        setFormError(err);
      }
    }
  };

  const updateTableauDashboard = () => {
    if (
      tableauDashboardName &&
      tableauDashboardEmbedLink &&
      (!isTableauTrustedChecked || tableauTrustedAttributeColumnName)
    ) {
      setFormError({});
      axios
        .put(`${baseURL}/editTableauDashboard/${dashboardEditId}`, {
          dashboardName: tableauDashboardName,
          dashboardEmbedLink: tableauDashboardEmbedLink,
          isTrustedChecked: isTableauTrustedChecked,
          trustedAttributeColumnName: isTableauTrustedChecked
            ? tableauTrustedAttributeColumnName
            : null,
          trustedAttributeValue: isTableauTrustedChecked
            ? tableauTrustedAttributeValue || 'Email'
            : null,
        })
        .then((res) => {
          if (res.data.message === 'Dashboard already exists') {
            alert('Dashboard with same Embed Id already exists.');
          } else {
            handleDashboardModalClose();
            getDashboards();
            axios.post(`${baseURL}/logAdminEvent`, {
              eventType: 'dashboard updated',
              info: `dashboardId = ${dashboardEditId}`,
            });
            setAction({ action: 'Dashboard Edited', value: dashboardEmbedId });
          }
        });
    } else {
      const err = {};
      if (!tableauDashboardName)
        err.tableauDashboardName = 'Dashboard Name is mandatory';
      if (!tableauDashboardEmbedLink)
        err.tableauDashboardEmbedLink = 'Dashboard Embed Link is mandatory';
      if (!tableauTrustedAttributeColumnName)
        err.tableauTrustedAttributeColumnName =
          'Trusted Attribute Column Name is mandatory';
      setFormError(err);
    }
  };

  /* ──────────────────────────────  POWER BI CRUD  ────────────────────────── */
  function savePowerbiDashboardInfo() {
    if (!reportType) {
      setFormError({ groupType: 'Type Selection is mandatory' });
      return;
    }

    if (reportType === 'ClosedGroup') {
      if (powerbiDashboardName && reportId && workspaceId && dashboardRole) {
        setFormError({});

        const excelSelected =
          selectedDataSource === 'Documents' && docFileType === 'Excel';

        /* -------- Excel branch -------- */
        if (excelSelected) {
          if (!excel) {
            setFormError({ FileNotFound: 'Please select a file.' });
            return;
          }

          const fd = new FormData();
          fd.append('excel', excel);
          fd.append('dashboardName', powerbiDashboardName);
          fd.append('reportId', reportId);
          fd.append('workspaceId', workspaceId);
          fd.append('dashboardRole', dashboardRole);
          fd.append('databasePlatform', 'Excel');
          fd.append('queryPrompt', queryPrompt ?? '');
          fd.append('summaryPrompt', summaryPrompt ?? '');
          fd.append('graphPrompt', graphPrompt ?? '');

          axios
            .post(`${baseURL}/savePowerbiDashboardDetailsWithSingleRole`, fd)
            .then((response) => {
              if (response.data.message === 'Dashboard already exixts') {
                alert('Dashboard with same Embed Id already exists.');
              } else {
                const insertId = response.data.insertId;
                axios.post(`${baseURL}/logAdminEvent`, {
                  eventType: 'dashboard saved',
                  info: `dashboardId = ${insertId}`,
                });
                setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
                getDashboards();
                handleDashboardModalClose();
                setReRenderSidebar((v) => !v);
              }
            })
            .catch(console.error);

          return; // Excel path done
        }

        /* -------- original JSON branch (Snowflake / MySQL) -------- */
        axios
          .post(`${baseURL}/savePowerbiDashboardDetailsWithSingleRole`, {
            dashboardName: powerbiDashboardName,
            reportId,
            workspaceId,
            dashboardRole,
            databasePlatform: selectedDbPlatform,
            queryPrompt,
            summaryPrompt,
            graphPrompt,
            ...buildDbPayload(),
          })
          .then((response) => {
            if (response.data.message === 'Dashboard already exixts') {
              alert('Dashboard with same Embed Id already exists.');
            } else {
              const insertId = response.data.insertId;
              axios.post(`${baseURL}/logAdminEvent`, {
                eventType: 'dashboard saved',
                info: `dashboardId = ${insertId}`,
              });
              setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
              getDashboards();
              handleDashboardModalClose();
              setReRenderSidebar((v) => !v);
            }
          })
          .catch(console.error);
      } else {
        const err = {};
        if (!powerbiDashboardName)
          err.powerbiDashboardName = 'Dashboard Name is mandatory';
        if (!reportId) err.reportId = 'Report Id is mandatory';
        if (!workspaceId) err.workspaceId = 'Workspace Id is mandatory';
        if (!dashboardRole) err.dashboardRole = 'Role is mandatory';
        setFormError(err);
      }
    }

    else if (reportType === 'DynamicGroup') {
      if (powerbiDashboardName && reportId && workspaceId) {
        setFormError({});
        if (importedData.length) {
          const objProperties = importedData.map((obj) =>
            Object.getOwnPropertyNames(obj)
          );
          const nullColumns = objProperties.map((x) =>
            requiredFields.filter((k) => !x.includes(k))
          );
          const result = nullColumns.flat();
          setMissingColumns(result);

          if (!result.length) {
            const formData = new FormData();
            formData.append('excel', excel);
            const jsonData = {
              dashboardName: powerbiDashboardName,
              reportId,
              workspaceId,
              queryPrompt,
              summaryPrompt,
              graphPrompt,
              ...buildDbPayload(),
            };
            formData.append('jsonData', JSON.stringify(jsonData));

            axios
              .post(
                `${baseURL}/savePowerbiDashboardDetailsWithDynamicRole`,
                formData,
                {}
              )
              .then(() => {
                getDashboards();
                handleDashboardModalClose();
                setImportedData([]);
                setExcel('');
              });
          } else {
            setFormError({ InvalidData: 'Invalid Data' });
          }
        } else {
          setFormError({ FileNotFound: 'Please select a file.' });
        }
      } else {
        const err = {};
        if (!powerbiDashboardName)
          err.powerbiDashboardName = 'Dashboard Name is mandatory';
        if (!reportId) err.reportId = 'Report Id is mandatory';
        if (!workspaceId) err.workspaceId = 'Workspace Id is mandatory';
        setFormError(err);
      }
    }
  }

  const updatePowerbiDashboard = () => {
    if (isClosedGroup) {
      if (powerbiDashboardName && reportId && workspaceId && dashboardRole) {
        setFormError({});
        axios
          .put(`${baseURL}/editPowerbiDashboard/${dashboardEditId}`, {
            powerbiDashboardName,
            reportId,
            workspaceId,
            dashboardRole,
            databasePlatform: selectedDbPlatform,
            queryPrompt,
            summaryPrompt,
            graphPrompt,
            ...buildDbPayload(),
          })
          .then((res) => {
            if (res.data.message === 'Dashboard already exists') {
              alert('Dashboard with same Embed Id already exists.');
            } else {
              handleDashboardModalClose();
              getDashboards();
              axios.post(`${baseURL}/logAdminEvent`, {
                eventType: 'dashboard updated',
                info: `dashboardId = ${dashboardEditId}`,
              });
              setAction({ action: 'Dashboard Edited', value: dashboardEmbedId });
            }
          });
      } else {
        const err = {};
        if (!powerbiDashboardName)
          err.powerbiDashboardName = 'Dashboard Name is mandatory';
        if (!reportId) err.reportId = 'Report Id is mandatory';
        if (!workspaceId) err.workspaceId = 'Workspace Id is mandatory';
        if (!dashboardRole) err.dashboardRole = 'Role is mandatory';
        setFormError(err);
      }
    } else if (isDynamicGroup) {
      if (powerbiDashboardName && reportId && workspaceId) {
        setFormError({});
        const formData = new FormData();
        if (importedData.length) {
          const objProperties = importedData.map((obj) =>
            Object.getOwnPropertyNames(obj)
          );
          const nullColumns = objProperties.map((x) =>
            requiredFields.filter((k) => !x.includes(k))
          );
          const result = nullColumns.flat();
          setMissingColumns(result);

          if (!result.length) {
            formData.append('excel', excel);
          }
        }
        const jsonData = {
          dashboardName: powerbiDashboardName,
          reportId,
          workspaceId,
          queryPrompt,
          summaryPrompt,
          graphPrompt,
          ...buildDbPayload(),
        };
        formData.append('jsonData', JSON.stringify(jsonData));

        axios
          .put(
            `${baseURL}/updatePowerbiDashboardDetailsWithDynamicRole/${dashboardEditId}`,
            formData,
            {}
          )
          .then(() => {
            getDashboards();
            handleDashboardModalClose();
            setImportedData([]);
            setExcel('');
          });
      } else {
        const err = {};
        if (!powerbiDashboardName)
          err.powerbiDashboardName = 'Dashboard Name is mandatory';
        if (!reportId) err.reportId = 'Report Id is mandatory';
        if (!workspaceId) err.workspaceId = 'Workspace Id is mandatory';
        setFormError(err);
      }
    }
  };

  /* ──────────────────────────────  EDIT DASHBOARD  ───────────────────────────────── */

  // const editDashboard = async (dashboard) => {
  //   /* grab dataset-level metadata for this dashboard */
  //   const datasetInfo = await axios.get(
  //     `${baseURL}/getDatasetInfoById/${dashboard.id}`
  //   );

  //   setIsDashboardEdit(true);
  //   setDashboardEditId(dashboard.id);

  //   /* ───────────────────────────── DOMO ───────────────────────────── */
  //   if (dashboard.dashboard_platform_flag === 0) {
  //     /* 1 . trusted-attribute handling */
  //     if (dashboard.trusted_attribute === 1) {
  //       const res = await axios.get(
  //         `${baseURL}/getDashboardInfoById/${dashboard.id}`
  //       );
  //       const filter_info = JSON.parse(res.data.dashboard[0].filter_info);
  //       if (filter_info?.length) {
  //         setTrustedAttributeColumnName(filter_info[0].column);
  //         setTrustedAttributeValue(filter_info[0].values[0]);
  //       }
  //       setExcludeUsers(res.data.exclude_users ?? []);
  //     }

  //     /* 2 . AI prompts */
  //     setQueryPrompt(datasetInfo.data.dataset[0]?.query_prompt ?? "");
  //     setSummaryPrompt(datasetInfo.data.dataset[0]?.summary_prompt ?? "");
  //     setGraphPrompt(datasetInfo.data.dataset[0]?.graph_prompt ?? "");

  //     /* 3 . decide DB platform (Snowflake | MySQL) */
  //     const ds = datasetInfo.data.dataset[0] || {};


  //     let dbPlatform =
  //       ds.databasePlatform               // explicit (new code path)
  //       || ds.database_platform           // legacy back end
  //       || ds.platform;                   // value from *_table_asset.platform
  //     if (!dbPlatform) {
  //       dbPlatform = ds.mysql_config_id ? "MySQL" : "Snowflake";
  //     }
  //     setSelectedDbPlatform(dbPlatform);
  //     setIsDbPlatformLocked(true);

  //     /* 4 . ────────────────  MySQL pre-populate  ──────────────── */
  //     if (dbPlatform === "MySQL") {
  //       /* make sure host list is ready */
  //       if (!mysqlHosts.length) await fetchMysqlHosts();

  //       /* host */
  //       const hostOpt = mysqlHosts.find(
  //         (h) => h.value.id === ds.mysql_config_id
  //       );
  //       setSelectedMysqlHost(hostOpt ?? null);

  //       /* database */
  //       if (ds.mysql_database) {
  //         const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
  //         setSelectedMysqlDatabase(dbOpt);
  //         /* pre-load table list for cascade */
  //         fetchMysqlTables(hostOpt?.value, ds.mysql_database);
  //       }

  //       /* table */
  //       if (ds.mysql_table) {
  //         setSelectedMysqlTable({
  //           label: ds.mysql_table,
  //           value: ds.mysql_table
  //         });
  //       }

  //       /* CLEAR snowflake selectors so the UI keeps MySQL visible */
  //       setSelectedAccount(null);
  //       setSelectedWarehouse(null);
  //       setSelectedDatabase(null);
  //       setSelectedSchema(null);
  //       setSelectedTable(null);
  //       setSnowflakeWarehouses([]);
  //       setSnowflakeDatabases([]);
  //       setSnowflakeSchemas([]);
  //       setSnowflakeTables([]);
  //     }

  //     /* 5 . ────────────────  Snowflake pre-populate  ───────────── */
  //     if (dbPlatform === "Snowflake") {
  //       const info = {
  //         accountId: ds.accountId || ds.account_id || "",
  //         username: ds.username || ds.sf_username || "",
  //         warehouse_name: ds.warehouse_name || "",
  //         dataset: ds.dataset || "",
  //         schema_name: ds.schema_name || "",
  //         table_name: ds.table_name || ""
  //       };

  //       setSelectedAccount(
  //         info.accountId
  //           ? {
  //             label: info.accountId,
  //             value: { accountId: info.accountId, username: info.username }
  //           }
  //           : null
  //       );
  //       setSelectedWarehouse(
  //         info.warehouse_name
  //           ? { label: info.warehouse_name, value: info.warehouse_name }
  //           : null
  //       );
  //       setSelectedDatabase(
  //         info.dataset ? { label: info.dataset, value: info.dataset } : null
  //       );
  //       setSelectedSchema(
  //         info.schema_name
  //           ? { label: info.schema_name, value: info.schema_name }
  //           : null
  //       );
  //       setSelectedTable(
  //         info.table_name
  //           ? { label: info.table_name, value: info.table_name }
  //           : null
  //       );
  //     }

  //     /* 6 . core dashboard fields */
  //     setDashboardName(dashboard.dashboard_name);
  //     setDashboardEmbedId(dashboard.dashboard_embed_id);
  //     setIsTrustedChecked(dashboard.trusted_attribute === 1);
  //     setSelectedPlatform("DOMO");
  //   }

  //   /* ─────────────────────────── Power BI ─────────────────────────── */
  //   else if (dashboard.dashboard_platform_flag === 1) {
  //     const ds = datasetInfo.data.dataset[0] || {};

  //     /* common prompts */
  //     setQueryPrompt(ds.query_prompt ?? "");
  //     setSummaryPrompt(ds.summary_prompt ?? "");
  //     setGraphPrompt(ds.graph_prompt ?? "");

  //     /* DB platform for this Power BI dash */
  //     const dbPlatform =
  //       ds.databasePlatform || ds.database_platform || "Snowflake";
  //     setSelectedDbPlatform(dbPlatform);
  //     setIsDbPlatformLocked(true);

  //     /* ──────────────────── MySQL pre-populate ──────────────────── */
  //     if (dbPlatform === "MySQL") {
  //       // make sure host list is present
  //       if (!mysqlHosts.length) await fetchMysqlHosts();

  //       /* host */
  //       const hostOpt = mysqlHosts.find(
  //         (h) => h.value.id === ds.mysql_config_id
  //       );
  //       setSelectedMysqlHost(hostOpt ?? null);

  //       /* database */
  //       if (ds.mysql_database) {
  //         const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
  //         setSelectedMysqlDatabase(dbOpt);
  //         // preload tables
  //         fetchMysqlTables(hostOpt?.value, ds.mysql_database);
  //       }

  //       /* table */
  //       if (ds.mysql_table) {
  //         setSelectedMysqlTable({
  //           label: ds.mysql_table,
  //           value: ds.mysql_table
  //         });
  //       }

  //       /* clear Snowflake selectors */
  //       setSelectedAccount(null);
  //       setSelectedWarehouse(null);
  //       setSelectedDatabase(null);
  //       setSelectedSchema(null);
  //       setSelectedTable(null);
  //       setSnowflakeWarehouses([]);
  //       setSnowflakeDatabases([]);
  //       setSnowflakeSchemas([]);
  //       setSnowflakeTables([]);
  //     }


  //     /* Snowflake selectors for Power BI (unchanged from original) */
  //     const info = {
  //       accountId: ds.accountId || ds.account_id || "",
  //       username: ds.username || ds.sf_username || "",
  //       warehouse_name: ds.warehouse_name || "",
  //       dataset: ds.dataset || "",
  //       schema_name: ds.schema_name || "",
  //       table_name: ds.table_name || ""
  //     };

  //     setSelectedAccount(
  //       info.accountId
  //         ? {
  //           label: info.accountId,
  //           value: { accountId: info.accountId, username: info.username }
  //         }
  //         : null
  //     );
  //     setSelectedWarehouse(
  //       info.warehouse_name
  //         ? { label: info.warehouse_name, value: info.warehouse_name }
  //         : null
  //     );
  //     setSelectedDatabase(
  //       info.dataset ? { label: info.dataset, value: info.dataset } : null
  //     );
  //     setSelectedSchema(
  //       info.schema_name
  //         ? { label: info.schema_name, value: info.schema_name }
  //         : null
  //     );
  //     setSelectedTable(
  //       info.table_name
  //         ? { label: info.table_name, value: info.table_name }
  //         : null
  //     );

  //     /* closed- / dynamic-role handling (original logic retained) */
  //     if (dashboard.trusted_attribute === 1) {
  //       setPowerbiDashboardName(dashboard.dashboard_name);
  //       setReportId(dashboard.dashboard_embed_id);
  //       setWorkspaceId(dashboard.workspace_id);
  //       setIsDynamicGroup(true);
  //       setIsClosedGroup(false);
  //     } else {
  //       setPowerbiDashboardName(dashboard.dashboard_name);
  //       setReportId(dashboard.dashboard_embed_id);
  //       setWorkspaceId(dashboard.workspace_id);
  //       setIsClosedGroup(true);
  //       setIsDynamicGroup(false);
  //       setDashboardRole(dashboard.single_role);
  //     }

  //     setSelectedPlatform("PowerBi");
  //   }

  //   /* ─────────────────────────── Tableau ─────────────────────────── */
  //   else if (dashboard.dashboard_platform_flag === 2) {
  //     if (dashboard.trusted_attribute === 1) {
  //       const res = await axios.get(
  //         `${baseURL}/getTableauDashboardInfoById/${dashboard.id}`
  //       );
  //       const filter_info = JSON.parse(res.data.dashboard[0].filter_info);
  //       if (filter_info?.length) {
  //         setTableauTrustedAttributeColumnName(filter_info[0].column);
  //         setTableauTrustedAttributeValue(filter_info[0].values[0]);
  //       }
  //     }

  //     setTableauDashboardName(dashboard.dashboard_name);
  //     setTableauDashboardEmbedLink(dashboard.dashboard_embed_id);
  //     setIsTableauTrustedChecked(dashboard.trusted_attribute === 1);
  //     setSelectedPlatform("Tableau");
  //   }

  //   /* finally, open the modal */
  //   handleShow();
  // };

  /* -----------------------------------------------------------
 *  Edit -> pre-populate modal (DOMO / Power BI / Tableau)
 * --------------------------------------------------------- */
  const editDashboard = async (dashboard) => {
    /* 0.  pull the dataset (table / file) metadata */
    const { data } = await axios.get(
      `${baseURL}/getDatasetInfoById/${dashboard.id}`
    );
    const ds = data.dataset[0] || {};

    /* common state toggles */
    setIsDashboardEdit(true);
    setDashboardEditId(dashboard.id);

    /* helper: file-based assets (Excel / PDF) */
    const handleDocumentAsset = (fileType) => {
      setSelectedDataSource('Documents');        // lock the pill
      setDocFileType(fileType);                  // Excel | PDF
      setExcel({ name: ds.table_name || ds.file_name || 'document' });
      setSelectedDbPlatform('');                 // hide platform picker
      setIsDbPlatformLocked(true);
    };

    /* ───────────────────────────── DOMO ─────────────────────────── */
    if (dashboard.dashboard_platform_flag === 0) {
      /* 1. trusted-attribute */
      if (dashboard.trusted_attribute === 1) {
        const res = await axios.get(
          `${baseURL}/getDashboardInfoById/${dashboard.id}`
        );
        const filter = JSON.parse(res.data.dashboard[0].filter_info || '[]');
        if (filter.length) {
          setTrustedAttributeColumnName(filter[0].column);
          setTrustedAttributeValue(filter[0].values[0]);
        }
        setExcludeUsers(res.data.exclude_users ?? []);
      }

      /* 2. prompts */
      setQueryPrompt(ds.query_prompt ?? '');
      setSummaryPrompt(ds.summary_prompt ?? '');
      setGraphPrompt(ds.graph_prompt ?? '');

      /* 3. figure out platform */
      let dbPlatform =
        ds.databasePlatform ||          // new back-end
        ds.database_platform ||          // legacy back-end
        ds.platform;                       // *_table_asset.platform

      // if (!dbPlatform) dbPlatform = ds.mysql_config_id ? 'MySQL' : 'Snowflake';
      if (!dbPlatform) dbPlatform = ds.mysql_config_id ? 'MySQL' : 'Snowflake';

      /* 🔹 NEW: pre-select “Datasets” unless it’s a file-based asset */
      setSelectedDataSource(
        dbPlatform === 'Excel' || dbPlatform === 'PDF' ? 'Documents' : 'Datasets'
      );

      /* 4. **Documents** – Excel / PDF */
      if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
        handleDocumentAsset(dbPlatform);
      }

      /* 5. **MySQL** */
      else if (dbPlatform === 'MySQL') {
        if (!mysqlHosts.length) await fetchMysqlHosts();
        const hostOpt = mysqlHosts.find((h) => h.value.id === ds.mysql_config_id);
        setSelectedMysqlHost(hostOpt ?? null);

        if (ds.mysql_database) {
          const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
          setSelectedMysqlDatabase(dbOpt);
          fetchMysqlTables(hostOpt?.value, ds.mysql_database);
        }
        if (ds.mysql_table) {
          setSelectedMysqlTable({ label: ds.mysql_table, value: ds.mysql_table });
        }

        /* clear Snowflake UI */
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
      }

      /* 6. **Snowflake** */
      else if (dbPlatform === 'Snowflake') {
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
          ds.dataset ? { label: ds.dataset, value: ds.dataset } : null
        );
        setSelectedSchema(
          ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null
        );
        setSelectedTable(
          ds.table_name ? { label: ds.table_name, value: ds.table_name } : null
        );

        setSelectedDbPlatform('Snowflake');
        setIsDbPlatformLocked(true);
      }

      /* 7. core dash fields */
      setDashboardName(dashboard.dashboard_name);
      setDashboardEmbedId(dashboard.dashboard_embed_id);
      setIsTrustedChecked(dashboard.trusted_attribute === 1);
      setSelectedPlatform('DOMO');
    }

    /* ─────────────────────────── Power BI ───────────────────────── */
    else if (dashboard.dashboard_platform_flag === 1) {
      /* prompts */
      setQueryPrompt(ds.query_prompt ?? '');
      setSummaryPrompt(ds.summary_prompt ?? '');
      setGraphPrompt(ds.graph_prompt ?? '');

      let dbPlatform =
        ds.databasePlatform || ds.database_platform || 'Snowflake';

      /* 1. **Documents** */
      if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
        handleDocumentAsset(dbPlatform);
      }

      /* 2. **MySQL** */
      else if (dbPlatform === 'MySQL') {
        if (!mysqlHosts.length) await fetchMysqlHosts();
        const hostOpt = mysqlHosts.find((h) => h.value.id === ds.mysql_config_id);
        setSelectedMysqlHost(hostOpt ?? null);

        if (ds.mysql_database) {
          const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
          setSelectedMysqlDatabase(dbOpt);
          fetchMysqlTables(hostOpt?.value, ds.mysql_database);
        }
        if (ds.mysql_table) {
          setSelectedMysqlTable({ label: ds.mysql_table, value: ds.mysql_table });
        }

        /* clear Snowflake UI */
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
      }

      /* 3. **Snowflake** (default) */
      else {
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
          ds.dataset ? { label: ds.dataset, value: ds.dataset } : null
        );
        setSelectedSchema(
          ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null
        );
        setSelectedTable(
          ds.table_name ? { label: ds.table_name, value: ds.table_name } : null
        );

        setSelectedDbPlatform('Snowflake');
        setIsDbPlatformLocked(true);
      }

      /* 4. closed- / dynamic-role flags */
      if (dashboard.trusted_attribute === 1) {
        setIsDynamicGroup(true);
        setIsClosedGroup(false);
      } else {
        setIsClosedGroup(true);
        setIsDynamicGroup(false);
        setDashboardRole(dashboard.single_role);
      }

      /* core dash fields */
      setPowerbiDashboardName(dashboard.dashboard_name);
      setReportId(dashboard.dashboard_embed_id);
      setWorkspaceId(dashboard.workspace_id);
      setSelectedPlatform('PowerBi');
    }

    /* ─────────────────────────── Tableau (unchanged) ────────────── */
    else if (dashboard.dashboard_platform_flag === 2) {
      if (dashboard.trusted_attribute === 1) {
        const res = await axios.get(
          `${baseURL}/getTableauDashboardInfoById/${dashboard.id}`
        );
        const filter_info = JSON.parse(res.data.dashboard[0].filter_info);
        if (filter_info?.length) {
          setTableauTrustedAttributeColumnName(filter_info[0].column);
          setTableauTrustedAttributeValue(filter_info[0].values[0]);
        }
      }

      setTableauDashboardName(dashboard.dashboard_name);
      setTableauDashboardEmbedLink(dashboard.dashboard_embed_id);
      setIsTableauTrustedChecked(dashboard.trusted_attribute === 1);
      setSelectedPlatform("Tableau");
    }

    /* finally show the modal */
    handleShow();
  };


  /* ──────────────────────────────  FIELD SETTERS  ─────────────────────────── */
  function handleChangeDashboardName(e) {
    setDashboardName(e.target.value);
  }
  function handleChangeDashboardEmbedId(e) {
    setDashboardEmbedId(e.target.value);
  }

  const handleChangeQueryPrompt = (e) => setQueryPrompt(e.target.value);
  const handleChangeSummaryPrompt = (e) => setSummaryPrompt(e.target.value);
  const handleChangeGraphPrompt = (e) => setGraphPrompt(e.target.value);
  const handleToggleFiltering = () => setEnableFiltering(!enableFiltering);
  const handleExcludeUsersSelect = (v) => setExcludeUsers(v);

  const handleChangePowerbiValues = (e) => {
    const { id, value } = e.target;
    if (id === 'powerbiDashboardName') setPowerbiDashboardName(value);
    else if (id === 'reportId') setReportId(value);
    else if (id === 'workspaceId') setWorkspaceId(value);
    else if (id === 'dashboardRole') setDashboardRole(value);
  };

  const handleChangeTableauValues = (e) => {
    const { id, value } = e.target;
    if (id === 'tableauDashboardName') setTableauDashboardName(value);
    else if (id === 'tableauDashboardEmbedLink')
      setTableauDashboardEmbedLink(value);
  };

  const handleReportTypeChange = (e) => setReportType(e.target.value);
  const handlePlatformChange = (e) => setSelectedPlatform(e.target.value);

  /* ──────────────────────────────  EXCEL HELPERS  ─────────────────────────── */
  const handleExport = (e) => {
    e.preventDefault();
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rolesMapping);
    XLSX.utils.book_append_sheet(wb, ws, 'Bulk Import Template');
    XLSX.writeFile(wb, 'Roles_Mapping.xlsx');
  };

  const readExcel = (file) => {
    const promise = new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsArrayBuffer(file);

      fileReader.onload = (e) => {
        const bufferArray = e.target.result;
        const wb = XLSX.read(bufferArray, { type: 'buffer' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws);
        resolve(data);
      };
      fileReader.onerror = reject;
    });

    promise.then((data) => {
      setImportedData(data);
      setExcel(file);
    });
  };

  /* ──────────────────────────────  PLATFORM FLAGS  ────────────────────────── */
  function platformVisibility(platformFlag) {
    if (platformFlag === 1) {
      setHasDomo(true);
      setHasPowerBI(false);
      setHasTableau(false);
      setSelectedPlatform('DOMO');
    } else if (platformFlag === 2) {
      setHasPowerBI(true);
      setHasDomo(false);
      setHasTableau(false);
      setSelectedPlatform('PowerBi');
    } else if (platformFlag === 3) {
      setHasPowerBI(false);
      setHasDomo(false);
      setHasTableau(true);
      setSelectedPlatform('Tableau');
    } else if (platformFlag === 4) {
      setHasPowerBI(true);
      setHasDomo(true);
      setHasTableau(false);
      setSelectedPlatform('DOMO');
    } else if (platformFlag === 5) {
      setHasPowerBI(false);
      setHasDomo(true);
      setHasTableau(true);
      setSelectedPlatform('DOMO');
    } else if (platformFlag === 6) {
      setHasPowerBI(true);
      setHasDomo(false);
      setHasTableau(true);
      setSelectedPlatform('PowerBi');
    } else if (platformFlag === 7) {
      setHasPowerBI(true);
      setHasDomo(true);
      setHasTableau(true);
      setSelectedPlatform('DOMO');
    }
  }

  function modalPlatformSet(platformFlag) {
    if ([1, 4, 5, 7].includes(platformFlag)) setSelectedPlatform('DOMO');
    else if ([2, 6].includes(platformFlag)) setSelectedPlatform('PowerBi');
    else if (platformFlag === 3) setSelectedPlatform('Tableau');
  }

  /* ──────────────────────────────  NAV / UI  ─────────────────────────────── */
  const viewDashboard = (dashboardId, dashboardPlatform) => {
    history(`/dashboard/view-dashboard/${dashboardId}/${dashboardPlatform}`);
  };

  const handleShow = () => setShow(true);
  const handleShareDashboardClick = (id) => {
    axios
      .get(`${baseURL}/getUsersAssignedToDashboard/${id}`)
      .then((response) => {
        setUserDetails(response.data.userDetails);
        setGroupDetails(response.data.groups);
        const foundDashboard = dashboards.find((d) => d.id === id);
        setDeleteDashboardObj(foundDashboard);
        setShareModalShow(true);
      });
  };

  const handleViewClick = (tabName) => setViewTab(tabName);

  const handleCheckboxChange = (dashboardId) => {
    setSelectedDashboards((prev) =>
      prev.includes(dashboardId)
        ? prev.filter((id) => id !== dashboardId)
        : [...prev, dashboardId]
    );
    setIsChecked(!isChecked);
  };

  const handleOpenMenu = (e, row) => {
    setAnchorEl(e.currentTarget);
    setCurrentRow(row);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setCurrentRow(null);
  };

  /* ──────────────────────────────  DATAGRID  ─────────────────────────────── */
  const dashboardColumns = [
    { field: 'number', headerName: 'ID', width: 70, align: 'center', headerAlign: 'center', resizable: false },
    {
      field: 'dashboard_platform_flag',
      headerName: 'Platform',
      width: 100,
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <img
          className="w-7 h-7 my-2 mx-auto"
          src={
            params.value === 1
              ? powerbiLogo
              : params.value === 0
                ? domoLogo
                : params.value === 2
                  ? tableauLogo
                  : ''
          }
          alt="dashboard_platform_flag"
        />
      ),
      resizable: false,
    },
    { field: 'dashboard_name', headerName: 'Dashboard Name', flex: 1, minWidth: 200, resizable: false },
    { field: 'dashboardOwner', headerName: 'Dashboard Owner', flex: 1, minWidth: 100, resizable: false },
    { field: 'users', headerName: 'Users', width: 150, align: 'center', headerAlign: 'center', resizable: false },
    { field: 'date', headerName: 'Date', width: 150, align: 'center', headerAlign: 'center', resizable: false },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 100,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      renderCell: (params) => (
        <>
          <GridActionsCellItem
            icon={<MoreVertIcon />}
            label="Options"
            onClick={(e) => handleOpenMenu(e, params.row)}
          />
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl) && currentRow?.id === params.row.id}
            onClose={handleCloseMenu}
          >
            <MenuItem onClick={() => viewDashboard(params.row.id, params.row.dashboard_platform_flag)}>View</MenuItem>
            <MenuItem onClick={() => handleShareDashboardClick(params.row.id)}>Share</MenuItem>
            <MenuItem onClick={() => editDashboard(params.row)}>Edit</MenuItem>
            <MenuItem
              onClick={() => {
                setDeleteDashboardObj(params.row);
                setDeleteModalShow(true);
              }}
            >
              Delete
            </MenuItem>
          </Menu>
        </>
      ),
      resizable: false,
    },
  ];

  const dashboardRows =
    filteredDashboards &&
    filteredDashboards
      .sort((a, b) =>
        a.dashboard_name < b.dashboard_name ? -1 : a.dashboard_name > b.dashboard_name ? 1 : 0
      )
      .map((dashboard, index) => ({
        id: dashboard.id,
        number: index + 1,
        dashboard_name: dashboard.dashboard_name,
        dashboardOwner: `${dashboard.first_name} ${dashboard.last_name}`,
        dashboard_platform_flag: dashboard.dashboard_platform_flag,
        date: dashboard.created_on.split('T')[0] || 'N/A',
        users: dashboard.count == null ? 0 : dashboard.count,
        dashboard_embed_id: dashboard.dashboard_embed_id,
        workspace_id: dashboard.workspace_id,
        single_role: dashboard.single_role,
        trusted_attribute: dashboard.trusted_attribute,
        admin_id: dashboard.admin_id,
      }));

  /* ──────────────────────────────  BULLET TEXTAREA  ───────────────────────── */
  const BULLET = '• ';

  function useBulletTextarea(value, setValue) {
    const handleFocus = (e) => {
      if (value.trim() === '') {
        setValue(BULLET);
        requestAnimationFrame(() => {
          const pos = BULLET.length;
          e.target.selectionStart = e.target.selectionEnd = pos;
        });
      }
    };

    const handleKeyDown = (e) => {
      if (e.key !== 'Enter') return;

      e.preventDefault();
      const el = e.target;
      const text = value;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const linePos = text.lastIndexOf('\n', start - 1) + 1;
      const isEmpty = text.slice(linePos, start).trim() === BULLET.trim();

      const insert = isEmpty ? '\n' : `\n${BULLET}`;
      const nextVal = text.slice(0, start) + insert + text.slice(end);
      setValue(nextVal);

      const caret = start + insert.length;
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = caret;
      });
    };

    return { handleFocus, handleKeyDown };
  }

  const { handleFocus: qFocus, handleKeyDown: qKey } = useBulletTextarea(
    queryPrompt,
    setQueryPrompt
  );
  const { handleFocus: sFocus, handleKeyDown: sKey } = useBulletTextarea(
    summaryPrompt,
    setSummaryPrompt
  );
  const { handleFocus: gFocus, handleKeyDown: gKey } = useBulletTextarea(
    graphPrompt,
    setGraphPrompt
  );



  return (
    <>
      {/* ----------------  GLOBAL UI START ----------------*/}


      <label className="px-3 text-2xl text-gray-900 capitalize font-medium">
        Dashboards
      </label>

      {/* Top Bar */}
      <div className="flex items-center justify-between py-2 border-b border-gray-200 mb-2">
        {/* Left tab group */}
        <div className="flex space-x-2">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-md">
            <button
              onClick={() => setPrimaryActiveTab('Dashboards')}
              className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === 'Dashboards'
                ? `bg-white text-${selectedColor}-600 font-semibold shadow`
                : 'text-gray-700 hover:bg-white'
                }`}
            >
              <IconLayoutDashboard size={16} />
              <span>Dashboards</span>
            </button>
            <button
              onClick={() => setPrimaryActiveTab('Datasets')}
              className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === 'Datasets'
                ? `bg-white text-${selectedColor}-600 font-semibold shadow`
                : 'text-gray-700 hover:bg-white'
                }`}
            >
              <IconDatabase size={16} />
              <span>Datasets</span>
            </button>
            <button
              onClick={() => setPrimaryActiveTab('Documents')}
              className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition ${primaryActiveTab === 'Documents'
                ? `bg-white text-${selectedColor}-600 font-semibold shadow`
                : 'text-gray-700 hover:bg-white'
                }`}
            >
              <IconFileText size={16} />
              <span>Documents</span>
            </button>
          </div>
        </div>

      </div>

      {/* ----------------  GLOBAL UI END ----------------*/}



      {/* ----------------  primaryActiveTab === 'Dashboards' START ----------------*/}

      {primaryActiveTab === 'Dashboards' && (

        <div className="mt-3 flex justify-between items-center border-b border-gray-200">
          <div className="flex overflow-x-auto overflow-y-hidden whitespace-nowrap">
            <div className="relative mt-3 mb-3 text-sm">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <IoSearchOutline className="w-5 h-5 text-gray-400" />
              </span>
              <input
                type="text"
                className="w-full py-1.5 pl-10 pr-4 text-gray-700 bg-gray-50 border rounded outline-none"
                placeholder="Search Dashboard"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {selectedDashboards.length > 0 && (
              <button
                type="button"
                onClick={handleBulkDelete}
                className="inline-flex justify-center items-center rounded bg-red-500 px-3 py-2 text-xs font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                <IoTrashOutline className="w-5 h-5 mr-1" />
                <span className="text-sm">Delete Selected</span>
              </button>
            )}

            <div className="flex items-center p-1 space-x-1 text-sm text-gray-600 bg-gray-500/5 rounded-xl">
              <button
                role="tab"
                type="button"
                className={`flex items-center h-8 px-3 font-medium rounded-lg outline-none focus:ring-2 focus:ring-transparent focus:ring-inset ${viewTab === 'grid'
                  ? `text-${selectedColor}-500 shadow bg-white`
                  : 'hover:text-gray-800'
                  }`}
                aria-selected={viewTab === 'grid'}
                onClick={() => handleViewClick('grid')}
              >
                <IoGridOutline className='w-5 h-5' />
              </button>

              <button
                role="tab"
                type="button"
                className={`flex items-center h-8 px-3 font-medium rounded-lg outline-none focus:ring-2 focus:ring-transparent focus:ring-inset ${viewTab === 'tabular'
                  ? `text-${selectedColor}-500 shadow bg-white`
                  : 'hover:text-gray-800'
                  }`}
                aria-selected={viewTab === 'tabular'}
                onClick={() => handleViewClick('tabular')}
              >
                <CiBoxList className='w-5 h-5' />
              </button>
            </div>

            <button
              type="button"
              className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-3 py-2 mb-1 text-xs font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
              onClick={() => {
                handleDashboardModalClose();  // ← clear all the old bits
                setIsDashboardEdit(false);    // add-mode
                setTrustedAttributeValue("Email");
                handleShow();
              }}

            >
              <IoIosAdd className="w-5 h-5 mr-1" />
              <span className="text-sm">Add Dashboard</span>
            </button>
          </div>
        </div>
      )}

      {/* Grid View - only visible when activeTab === 'dashboard' and viewTab === 'grid' */}
      {primaryActiveTab === 'Dashboards' && activeTab === 'dashboard' && viewTab === 'grid' && (
        <div className="py-4 px-2">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {filteredDashboards &&
              filteredDashboards
                .sort((a, b) => {
                  if (a.dashboard_name < b.dashboard_name) return -1;
                  if (a.dashboard_name > b.dashboard_name) return 1;
                  return 0;
                })
                .map((dashboard, index) => (
                  <div
                    key={index}
                    className="bg-white shadow-md rounded-lg px-5 pt-5 pb-4 transition-transform hover:scale-105"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <img
                        src={
                          dashboard.dashboard_platform_flag === 1
                            ? powerbiLogo
                            : dashboard.dashboard_platform_flag === 0
                              ? domoLogo
                              : dashboard.dashboard_platform_flag === 2
                                ? tableauLogo
                                : ""
                        }
                        alt={dashboard.dashboard_name}
                        className="w-8 h-8"
                      />
                     
                    </div>
                    <h3 className="text-md font-semibold text-gray-600 truncate">{dashboard.dashboard_name}</h3>
                    <p className="text-sm text-slate-400 mt-2">Owned by {dashboard.first_name + " " + dashboard.last_name}</p>
                    <div className="flex items-center text-slate-400 mt-2 text-sm gap-1">
                      <FaUsers className="w-4 h-4 mr-1" />
                      <span>{dashboard.count == null ? 0 : dashboard.count} {dashboard.count === 1 ? 'user' : 'users'}</span>
                    </div>
                    <div className="flex items-center text-slate-400 mt-2 text-sm gap-1">
                      <FaRegCalendarAlt className="w-4 h-4 mr-1" />
                      <span>{dashboard.created_on.split("T")[0] || 'N/A'}</span>
                    </div>
                    <div className="flex justify-end items-center mt-4 gap-4 border-t">
                      <div className="flex items-center mt-3 gap-4">
                      

                        <GoTrash
                          className="w-4 h-4 text-gray-600 hover:text-gray-900 font-medium cursor-pointer"
                          onClick={() => {
                            setDeleteDashboardObj(dashboard); // Set the dashboard to delete
                            setDeleteModalShow(true); // Show the delete confirmation modal
                          }}
                        />

                        <IoShareSocialOutline
                          className="w-4 h-4 text-gray-600 hover:text-gray-900 font-medium cursor-pointer"
                          onClick={() => handleShareDashboardClick(dashboard.id)}
                        />
                        <BiEditAlt
                          className="w-4 h-4 text-gray-600 hover:text-gray-900 font-medium cursor-pointer"
                          onClick={() => editDashboard(dashboard)}
                        />
                        <div
                          className={`flex items-center text-${selectedColor}-500 hover:text-${selectedColor}-600 cursor-pointer`}
                          onClick={() => viewDashboard(dashboard.id, dashboard.dashboard_platform_flag)}
                        >
                          <IoEyeOutline className="w-4 h-4 mr-1" />
                          <span className="text-sm">View</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      )}

      {/* Tabular View - only visible when activeTab === 'dashboard' and viewTab === 'tabular' */}
      {primaryActiveTab === 'Dashboards' && activeTab === 'dashboard' && viewTab === 'tabular' && (
        <div className="mt-4" style={{ height: 'auto', width: '100%' }}>
          <StyledDataGrid
            rows={dashboardRows}
            columns={dashboardColumns}
            rowHeight={45}
            columnHeaderHeight={50}
            initialState={{
              pagination: { paginationModel: { pageSize: 10 } },
            }}
            pageSizeOptions={[10, 25, 50]}
            autoHeight
            // checkboxSelection
            disableSelectionOnClick
            disableRowSelectionOnClick
          // onRowSelectionModelChange={(newSelectionModel) => {
          //   // Update the selectedDashboards state
          //   setSelectedDashboards(newSelectionModel);
          // }}
          // selectionModel={selectedDashboards}
          />
        </div>
      )}

      {show && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
          <div className="bg-white rounded shadow-xl w-2/3 2xl:w-5/12 max-h-[80vh] overflow-y-auto transition-transform transform duration-300">
            <div className="px-6 py-4 flex justify-between items-center border-b">
              <h3 className="text-lg font-semibold text-gray-800">Save Dashboard Info</h3>
              <button
                className="text-gray-400 hover:text-gray-500"
                onClick={handleDashboardModalClose}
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
            <div className="px-6 py-4">
              <form className="space-y-6">
                {!isDashboardEdit && (
                  <div className="grid grid-cols-2 gap-6 mt-4">
                    <div>
                      <label htmlFor="platformSelect" className="text-gray-700 ">
                        Select Platform
                      </label>
                      <select
                        id="platformSelect"
                        className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                        value={selectedPlatform}
                        onChange={handlePlatformChange}
                      >
                        <option value="" disabled>Select a platform</option>
                        {hasDomo && <option value="DOMO">DOMO</option>}
                        {hasPowerBI && <option value="PowerBi">PowerBi</option>}
                        {hasTableau && <option value="Tableau">Tableau</option>}
                      </select>
                    </div>
                  </div>
                )}

                {selectedPlatform === "DOMO" && (
                  <div className="space-y-8">


                    {/* Dashboard Information Section */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                      <h3 className="text-lg font-medium text-gray-700 mb-4">Dashboard Information</h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="text-gray-700 font-medium" htmlFor="dashboardName">
                            Dashboard Name <span className="text-red-500 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            name="dashboardName"
                            id="dashboardName"
                            value={dashboardName}
                            onChange={handleChangeDashboardName}
                            className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border 
              border-gray-200 rounded focus:border-${selectedColor}-400 
              focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                            placeholder="Enter dashboard name"
                          />
                          <p className="text-red-500 text-xs mt-1">{formError.dashboardName}</p>
                        </div>

                        <div>
                          <label className="text-gray-700 font-medium" htmlFor="embedId">
                            Embed ID <span className="text-red-500 font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            name="embedId"
                            id="embedId"
                            value={dashboardEmbedId}
                            onChange={handleChangeDashboardEmbedId}
                            className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border 
              border-gray-200 rounded focus:border-${selectedColor}-400 
              focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                            placeholder="Enter embed ID"
                          />
                          <p className="text-red-500 text-xs mt-1">{formError.dashboardEmbedId}</p>
                        </div>
                      </div>


                    </div>


                    {/* ──────────── Snowflake Connection Section ──────────── */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                      {/* Header */}
                      <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium">Database Configuration</h3>
                        </div>
                        <p className="text-sm text-gray-700">
                          Enter the database details to enable EMBED AI interactions.
                        </p>
                      </div>


                      {/* ───────────── Platform picker ───────────── */}
                      <div className="p-6 space-y-6">


                        {/* ───────────── Data source & platform pickers ───────────── */}
                        <div className="space-y-6">

                          {/* Data-source selector – full width */}
                          <div>
                            <label className="text-gray-700 font-medium block mb-2">
                              Select Data Source <span className="text-red-500">*</span>
                            </label>
                            <Select
                              id="dataSourceSelect"
                              options={[
                                { value: 'Datasets', label: 'Datasets' },
                                { value: 'Documents', label: 'Documents' },
                              ]}
                              value={
                                selectedDataSource
                                  ? { value: selectedDataSource, label: selectedDataSource }
                                  : null
                              }
                              onChange={opt => {
                                setSelectedDataSource(opt ? opt.value : '');
                                /* reset downstream picks */
                                setSelectedDbPlatform('');
                                setDocFileType('');
                                setExcel('');
                              }}
                              placeholder="Choose a data source"
                              className="react-select-container w-full"
                              classNamePrefix="react-select"
                              isDisabled={dsLocked}
                              isClearable={!dsLocked}
                            />
                          </div>

                          {/* Platform selector – ONLY when Datasets picked */}
                          {selectedDataSource === 'Datasets' && (
                            <div>
                              <label className="text-gray-700 font-medium block mb-2">
                                Select Platform <span className="text-red-500">*</span>
                              </label>
                              <Select
                                id="dbPlatformSelect"
                                options={tablePlatforms}
                                value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                onChange={opt => setSelectedDbPlatform(opt?.value || '')}
                                // isDisabled={isDbPlatformLocked}
                                isDisabled={dbCfgLocked || dsLocked}
                                placeholder="Choose a database platform…"
                                className="react-select-container w-full"
                                classNamePrefix="react-select"
                              />
                            </div>
                          )}
                        </div>





                        {selectedDataSource === 'Datasets' && (
                          <>
                            {selectedDbPlatform === "Snowflake" && (
                              <div>
                                {/* Snowflake Warehouse → Table grid goes here */}
                                {/* === 2×2 grid for Account / Warehouse / Database / Schema === */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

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
                                      Warehouse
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
                                      Database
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
                                      Schema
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

                                  {/* Table – spans full width */}
                                  <div className="col-span-1 md:col-span-2">
                                    <label htmlFor="snowflakeTable" className="text-gray-700 font-medium block mb-2">
                                      Table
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
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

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
                                        setMysqlDatabases([]); setMysqlTables([]);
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
                                      Database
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

                                  {/* Table – full width */}
                                  <div className="col-span-1 md:col-span-2">
                                    <label className="text-gray-700 font-medium block mb-2">
                                      Table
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
                        )}
                        {selectedDataSource === 'Documents' && (

                          <div className="mt-6 space-y-6">

                            <h4 className="text-md font-medium text-gray-700">Upload Document</h4>

                            {/* file-format + file picker grid */}
                            <div className="grid grid-cols-3 gap-6 items-end">

                              {/* 1/3 – file-format select */}
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  File format <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="docTypeSelect"
                                  options={[
                                    { value: 'Excel', label: 'Excel ' },
                                    { value: 'pdf', label: 'PDF' },
                                  ]}
                                  value={
                                    docFileType ? { value: docFileType, label: docFileType === 'Excel' ? 'Excel ' : 'PDF' } : null
                                  }
                                  onChange={opt => {
                                    setDocFileType(opt ? opt.value : '');
                                    setExcel('');
                                  }}
                                  placeholder="Choose format…"
                                  className="react-select-container"
                                  classNamePrefix="react-select"
                                  isDisabled={docEditLocked}
                                  isClearable={!docEditLocked}
                                />
                              </div>

                              {/* 2/3 – file input
                              <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Select file <span className="text-red-500">*</span>
                                </label>

                                <div className={`mt-1 flex justify-between items-center px-4 py-2 bg-${selectedColor}-50 rounded-md`}>
                                  <span className="text-sm text-gray-500 truncate max-w-[70%]">
                                    {excel ? excel.name : 'No file chosen'}
                                  </span>
                                  <label
                                    className={`cursor-pointer bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-1 px-3 rounded text-sm ${!docFileType && 'opacity-40 cursor-not-allowed'}`}
                                    disabled={docEditLocked || !docFileType}
                                  >
                                    Choose file
                                    <input
                                      type="file"
                                      className="hidden"
                                      disabled={docEditLocked || !docFileType}
                                      accept={
                                        docFileType === 'pdf'
                                          ? '.pdf'
                                          : '.csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel'
                                      }
                                      onChange={(e) => {
                                        if (!e.target.files?.length) return;
                                        if (docFileType === 'pdf') {
                                          setExcel(e.target.files[0]);
                                        } else {
                                          readExcel(e.target.files[0]);
                                        }
                                      }}
                                    />
                                  </label>
                                </div>
                              </div> */}
                              {/* 2/3 – file input */}
                              <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Select file <span className="text-red-500">*</span>
                                </label>

                                <div className={`mt-1 flex justify-between items-center px-4 py-2 bg-${selectedColor}-50 rounded-md`}>
                                  <span className="text-sm text-gray-500 truncate max-w-[70%]">
                                    {excel ? excel.name : 'No file chosen'}
                                  </span>
                                  {!docEditLocked && (
                                    <label
                                      className={`cursor-pointer bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-1 px-3 rounded text-sm ${!docFileType && 'opacity-40 cursor-not-allowed'}`}
                                      disabled={!docFileType}
                                    >
                                      Choose file
                                      <input
                                        type="file"
                                        className="hidden"
                                        disabled={!docFileType}
                                        accept={
                                          docFileType === 'pdf'
                                            ? '.pdf'
                                            : '.csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel'
                                        }
                                        onChange={(e) => {
                                          if (!e.target.files?.length) return;
                                          if (docFileType === 'pdf') {
                                            setExcel(e.target.files[0]);
                                          } else {
                                            readExcel(e.target.files[0]);
                                          }
                                        }}
                                      />
                                    </label>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                        )}

                      </div>

                    </div>



                    {/* Prompts Section */}

                    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                      {/* Header */}
                      <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium">AI Prompt Configuration</h3>
                        </div>
                        <p className="text-sm text-gray-700">
                          Configure how the AI generates content for your dashboard
                        </p>
                      </div>

                      <div className="p-6 space-y-6">
                        {/* ── Query Generation Prompt ─────────────────────────────── */}
                        <div>
                          <div className="flex items-center mb-3">
                            <label
                              htmlFor="queryPrompt"
                              className="flex items-center text-gray-800 font-medium"
                            >
                              <HiOutlineDocumentSearch className="mr-2 text-blue-600" size={20} />
                              Query Generation Prompt
                            </label>
                            <div className="ml-auto group relative">
                              <HiInformationCircle className="text-gray-400 hover:text-gray-600 cursor-pointer" />
                              <div className="absolute right-0 w-64 bg-white p-3 rounded-md shadow-lg text-sm text-gray-600 hidden group-hover:block z-10">
                                Configure how the AI generates search queries from user input
                              </div>
                            </div>
                          </div>

                          <div className="relative">
                            <textarea
                              id="queryPrompt"
                              rows="9"
                              value={queryPrompt}
                              onChange={handleChangeQueryPrompt}
                              onFocus={qFocus}
                              onKeyDown={qKey}
                              className="block w-full px-4 py-3 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none transition-all"
                              placeholder="Enter prompt for query generation..."
                            />
                            <div className="absolute bottom-2 right-3 text-xs text-gray-400">
                              {queryPrompt.length} characters
                            </div>
                          </div>
                        </div>

                        {/* ── Data Summarization Prompt ───────────────────────────── */}
                        <div>
                          <div className="flex items-center mb-3">
                            <label
                              htmlFor="summaryPrompt"
                              className="flex items-center text-gray-800 font-medium"
                            >
                              <HiOutlineDocumentText className="mr-2 text-blue-600" size={20} />
                              Data Summarization Prompt
                            </label>
                            <div className="ml-auto group relative">
                              <HiInformationCircle className="text-gray-400 hover:text-gray-600 cursor-pointer" />
                              <div className="absolute right-0 w-64 bg-white p-3 rounded-md shadow-lg text-sm text-gray-600 hidden group-hover:block z-10">
                                Define how the AI should summarize retrieved data
                              </div>
                            </div>
                          </div>

                          <div className="relative">
                            <textarea
                              id="summaryPrompt"
                              rows="9"
                              value={summaryPrompt}
                              onChange={handleChangeSummaryPrompt}
                              onFocus={sFocus}
                              onKeyDown={sKey}
                              className="block w-full px-4 py-3 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none transition-all"
                              placeholder="Enter prompt for data summarization..."
                            />
                            <div className="absolute bottom-2 right-3 text-xs text-gray-400">
                              {summaryPrompt.length} characters
                            </div>
                          </div>
                        </div>

                        {/* ── Graph Generation Prompt ─────────────────────────────── */}
                        <div>
                          <div className="flex items-center mb-3">
                            <label
                              htmlFor="graphPrompt"
                              className="flex items-center text-gray-800 font-medium"
                            >
                              <FiBarChart2 className="mr-2 text-blue-600" size={20} />
                              Graph Generation Prompt
                            </label>
                            <div className="ml-auto group relative">
                              <HiInformationCircle className="text-gray-400 hover:text-gray-600 cursor-pointer" />
                              <div className="absolute right-0 w-64 bg-white p-3 rounded-md shadow-lg text-sm text-gray-600 hidden group-hover:block z-10">
                                Configure how the AI should visualize data in graphs
                              </div>
                            </div>
                          </div>

                          <div className="relative">
                            <textarea
                              id="graphPrompt"
                              rows="9"
                              value={graphPrompt}
                              onChange={handleChangeGraphPrompt}
                              onFocus={gFocus}
                              onKeyDown={gKey}
                              className="block w-full px-4 py-3 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none transition-all"
                              placeholder="Enter prompt for graph generation..."
                            />
                            <div className="absolute bottom-2 right-3 text-xs text-gray-400">
                              {graphPrompt.length} characters
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>


                    {/* Trusted Attribute Section */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">

                          <h3 className="text-lg font-medium text-gray-700">Trusted Attribute Filtering</h3>
                        </div>

                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="trustedAttribute"
                            checked={isTrustedChecked}
                            onChange={() => setIsTrustedChecked((prev) => !prev)}
                            className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-400"
                          />
                          <label htmlFor="trustedAttribute" className="ml-2 block text-sm font-medium text-gray-700">
                            Enable filtering
                          </label>
                        </div>
                      </div>

                      {isTrustedChecked && (
                        <div className="space-y-6 mt-4 animate-fadeIn">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="text-gray-700 font-medium" htmlFor="trustedAttributeColumnName">
                                Filter By Column <span className="text-red-500 font-bold">*</span>
                              </label>
                              <input
                                type="text"
                                name="trustedAttributeColumnName"
                                id="trustedAttributeColumnName"
                                value={trustedAttributeColumnName}
                                onChange={(e) => setTrustedAttributeColumnName(e.target.value)}
                                className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border 
                  border-gray-200 rounded focus:border-${selectedColor}-400 
                  focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                                placeholder="Enter column name"
                              />
                              <p className="text-red-500 text-xs mt-1">{formError.trustedAttributeColumnName}</p>
                            </div>

                            <div>
                              <label className="text-gray-700 font-medium" htmlFor="trustedAttributeValue">
                                Trusted Attribute <span className="text-red-500 font-bold">*</span>
                              </label>
                              <select
                                id="trustedAttributeValue"
                                value={trustedAttributeValue}
                                onChange={(e) => setTrustedAttributeValue(e.target.value)}
                                className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border 
                  border-gray-200 rounded focus:border-${selectedColor}-400 
                  focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              >
                                <option value="">Select an attribute</option>
                                <option value="email">Email</option>
                                <option value="job_title">Job Title</option>
                                <option value="department">Department</option>
                                <option value="location">Location</option>
                              </select>
                              <p className="text-red-500 text-xs mt-1">{formError.trustedAttributeValue}</p>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between">
                              <label className="text-gray-700 font-medium">
                                Exclude Users
                              </label>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {excludeUsers.length} selected
                              </span>
                            </div>
                            <Select
                              className="mt-2 block w-full"
                              closeMenuOnSelect={false}
                              onChange={handleExcludeUsersSelect}
                              isMulti
                              options={userList}
                              value={excludeUsers}
                              placeholder="Select users to exclude"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedPlatform === "PowerBi" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="powerbiDashboardName" className="text-gray-700 ">
                          Dashboard Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="powerbiDashboardName"
                          id="powerbiDashboardName"
                          value={powerbiDashboardName}
                          onChange={handleChangePowerbiValues}
                          className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                          placeholder="Dashboard Name"
                        />
                        <p className="text-red-500 text-xs mt-1">{formError.powerbiDashboardName}</p>
                      </div>
                      <div>
                        <label htmlFor="reportId" className="text-gray-700 ">
                          Report Id <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="reportId"
                          id="reportId"
                          value={reportId}
                          onChange={handleChangePowerbiValues}
                          className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                          placeholder="Report Id"
                        />
                        <p className="text-red-500 text-xs mt-1">{formError.reportId}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="workspaceId" className="text-gray-700 ">
                          Workspace Id <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="workspaceId"
                          id="workspaceId"
                          value={workspaceId}
                          onChange={handleChangePowerbiValues}
                          className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                          placeholder="Workspace Id"
                        />
                        <p className="text-red-500 text-xs mt-1">{formError.workspaceId}</p>
                      </div>
                      <div>
                        <label className="text-gray-700 ">Type <span className="text-red-500">*</span></label>
                        <div className="flex items-center space-x-4 mt-4">
                          <div className="flex items-center">
                            <input
                              type="radio"
                              id="groupTypeClosedGroup"
                              name="groupType"
                              value="ClosedGroup"
                              checked={isClosedGroup}
                              onChange={(e) => {
                                setIsDynamicGroup(false);
                                setIsClosedGroup(true);
                                handleReportTypeChange(e);
                              }}
                              className="h-4 w-4 text-blue-500 border-gray-300"
                              disabled={isDashboardEdit && isDynamicGroup}
                            />
                            <label htmlFor="groupTypeClosedGroup" className="ml-2 block text-sm text-gray-700">
                              Single Role
                            </label>
                          </div>
                          <div className="flex items-center">
                            <input
                              type="radio"
                              id="groupTypeDynamicGroup"
                              name="groupType"
                              value="DynamicGroup"
                              checked={isDynamicGroup}
                              onChange={(e) => {
                                setIsDynamicGroup(true);
                                setIsClosedGroup(false);
                                handleReportTypeChange(e);
                              }}
                              className="h-4 w-4 text-blue-500 border-gray-300"
                              disabled={isDashboardEdit && isClosedGroup}
                            />
                            <label htmlFor="groupTypeDynamicGroup" className="ml-2 block text-sm text-gray-700">
                              Dynamic Role
                            </label>
                          </div>
                        </div>
                        <p className="text-red-500 text-xs mt-1">{formError.groupType}</p>
                      </div>
                    </div>

                    {isClosedGroup && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="dashboardRole" className="text-gray-700 ">
                            Input Role <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="dashboardRole"
                            id="dashboardRole"
                            value={dashboardRole}
                            onChange={handleChangePowerbiValues}
                            className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                            placeholder="Role"
                          />
                          <p className="text-red-500 text-xs mt-1">{formError.dashboardRole}</p>
                        </div>
                      </div>
                    )}

                    {isDynamicGroup && (
                      <>
                        {isDashboardEdit && (
                          <div className="mb-4">
                            <label className="text-gray-700 ">
                              Roles Mapping Already Saved. Upload again to Re-map the roles
                              <span className="text-red-500">*</span>
                            </label>
                          </div>
                        )}
                        <div className="px-2 py-2 w-2/3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Download Template
                            </label>
                            <button
                              className={`bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-2 px-4 rounded text-sm`}
                              onClick={(e) => handleExport(e)}
                            >
                              Download
                            </button>
                            <p className="text-sm text-gray-600 mt-4 italic">
                              Note: Please download the template and do not remove the first entry in the Excel sheet. Removing it may result in incorrect data import.
                            </p>
                          </div>
                          <div className="mb-4 mt-5">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Upload an Excel Sheet
                            </label>
                            <div className={`mt-1 flex justify-between items-center px-4 py-2 bg-${selectedColor}-50 rounded-md`}>
                              <span className="text-sm text-gray-500">
                                {excel ? excel.name : "No file chosen"}
                              </span>
                              <label className={`cursor-pointer bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-1 px-3 rounded text-sm`}>
                                Choose file
                                <input
                                  type="file"
                                  className="hidden"
                                  name="bulkImport"
                                  id="bulkImport"
                                  onChange={(e) => readExcel(e.target.files[0])}
                                  accept=".xlsx,.xls"
                                />
                              </label>
                            </div>
                            <p className="text-red-500 text-xs mt-1">{formError.FileNotFound}</p>
                            {formError.InvalidData && (
                              <>
                                <p className="text-red-500 text-xs mt-1">
                                  Kindly check if the below mentioned columns are null.
                                </p>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {missingColumns.map((column, index) => (
                                    <span key={index} className="px-2 py-1 text-xs font-medium text-white bg-red-500 rounded-full">
                                      {column}
                                    </span>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                      </>
                    )}

                    {/* Snowflake Connection Section */}
                    {/* ───────────── Platform picker ───────────── */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100">

                      {/* Header */}
                      <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium">Database Configuration</h3>
                        </div>
                        <p className="text-sm text-gray-700">
                          Enter the database details to enable EMBED AI interactions.
                        </p>
                      </div>

                      {/* ───────────── Platform picker ───────────── */}
                      <div className="p-6 space-y-6">


                        {/* ───────────── Data source & platform pickers ───────────── */}
                        <div className="space-y-6">

                          {/* Data-source selector – full width */}
                          <div>
                            <label className="text-gray-700 font-medium block mb-2">
                              Select Data Source <span className="text-red-500">*</span>
                            </label>
                            <Select
                              id="dataSourceSelect"
                              options={[
                                { value: 'Datasets', label: 'Datasets' },
                                { value: 'Documents', label: 'Documents' },
                              ]}
                              value={
                                selectedDataSource
                                  ? { value: selectedDataSource, label: selectedDataSource }
                                  : null
                              }
                              onChange={opt => {
                                setSelectedDataSource(opt ? opt.value : '');
                                /* reset downstream picks */
                                setSelectedDbPlatform('');
                                setDocFileType('');
                                setExcel('');
                              }}
                              placeholder="Choose a data source"
                              className="react-select-container w-full"
                              classNamePrefix="react-select"
                              isDisabled={dsLocked}
                              isClearable={!dsLocked}

                            />
                          </div>

                          {/* Platform selector – ONLY when Datasets picked */}
                          {selectedDataSource === 'Datasets' && (
                            <div>
                              <label className="text-gray-700 font-medium block mb-2">
                                Select Platform <span className="text-red-500">*</span>
                              </label>
                              <Select
                                id="dbPlatformSelect"
                                options={tablePlatforms}
                                value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                onChange={opt => setSelectedDbPlatform(opt?.value || '')}
                                // isDisabled={isDbPlatformLocked}
                                isDisabled={dbCfgLocked || dsLocked}
                                placeholder="Choose a database platform…"
                                className="react-select-container w-full"
                                classNamePrefix="react-select"
                              />
                            </div>
                          )}
                        </div>





                        {selectedDataSource === 'Datasets' && (
                          <>
                            {selectedDbPlatform === "Snowflake" && (
                              <div>
                                {/* Snowflake Warehouse → Table grid goes here */}
                                {/* === 2×2 grid for Account / Warehouse / Database / Schema === */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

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
                                      Warehouse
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
                                      Database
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
                                      Schema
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

                                  {/* Table – spans full width */}
                                  <div className="col-span-1 md:col-span-2">
                                    <label htmlFor="snowflakeTable" className="text-gray-700 font-medium block mb-2">
                                      Table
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
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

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
                                        setMysqlDatabases([]); setMysqlTables([]);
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
                                      Database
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

                                  {/* Table – full width */}
                                  <div className="col-span-1 md:col-span-2">
                                    <label className="text-gray-700 font-medium block mb-2">
                                      Table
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
                        )}
                        {selectedDataSource === 'Documents' && (

                          <div className="mt-6 space-y-6">

                            <h4 className="text-md font-medium text-gray-700">Upload Document</h4>

                            {/* file-format + file picker grid */}
                            <div className="grid grid-cols-3 gap-6 items-end">

                              {/* 1/3 – file-format select */}
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  File format <span className="text-red-500">*</span>
                                </label>
                                <Select
                                  id="docTypeSelect"
                                  options={[
                                    { value: 'Excel', label: 'Excel ' },
                                    { value: 'pdf', label: 'PDF' },
                                  ]}
                                  value={
                                    docFileType ? { value: docFileType, label: docFileType === 'Excel' ? 'Excel ' : 'PDF' } : null
                                  }
                                  onChange={opt => {
                                    setDocFileType(opt ? opt.value : '');
                                    setExcel('');
                                  }}
                                  placeholder="Choose format…"
                                  className="react-select-container"
                                  classNamePrefix="react-select"
                                  isDisabled={docEditLocked}
                                  isClearable={!docEditLocked}
                                />
                              </div>

                              {/* 2/3 – file input */}
                              <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                  Select file <span className="text-red-500">*</span>
                                </label>

                                <div className={`mt-1 flex justify-between items-center px-4 py-2 bg-${selectedColor}-50 rounded-md`}>
                                  <span className="text-sm text-gray-500 truncate max-w-[70%]">
                                    {excel ? excel.name : 'No file chosen'}
                                  </span>
                                  <label
                                    className={`cursor-pointer bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white font-medium py-1 px-3 rounded text-sm ${!docFileType && 'opacity-40 cursor-not-allowed'}`}
                                  >
                                    Choose file
                                    <input
                                      type="file"

                                      className="hidden"
                                      disabled={docEditLocked || !docFileType}
                                      accept={
                                        docFileType === 'pdf'
                                          ? '.pdf'
                                          : '.csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel'
                                      }
                                      onChange={(e) => {
                                        if (!e.target.files?.length) return;
                                        if (docFileType === 'pdf') {
                                          setExcel(e.target.files[0]);
                                        } else {
                                          readExcel(e.target.files[0]);
                                        }
                                      }}
                                    />
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>

                        )}
                      </div>
                    </div>



                    {/* Prompts Section */}

                    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                      {/* Header */}
                      <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                        <div className="flex items-center">
                          <h3 className="text-lg font-medium">AI Prompt Configuration</h3>
                        </div>
                        <p className="text-sm text-gray-700">
                          Configure how the AI generates content for your dashboard
                        </p>
                      </div>

                      <div className="p-6 space-y-6">
                        {/* ── Query Generation Prompt ─────────────────────────────── */}
                        <div>
                          <div className="flex items-center mb-3">
                            <label
                              htmlFor="queryPrompt"
                              className="flex items-center text-gray-800 font-medium"
                            >
                              <HiOutlineDocumentSearch className="mr-2 text-blue-600" size={20} />
                              Query Generation Prompt
                            </label>
                            <div className="ml-auto group relative">
                              <HiInformationCircle className="text-gray-400 hover:text-gray-600 cursor-pointer" />
                              <div className="absolute right-0 w-64 bg-white p-3 rounded-md shadow-lg text-sm text-gray-600 hidden group-hover:block z-10">
                                Configure how the AI generates search queries from user input
                              </div>
                            </div>
                          </div>

                          <div className="relative">
                            <textarea
                              id="queryPrompt"
                              rows="9"
                              value={queryPrompt}
                              onChange={handleChangeQueryPrompt}
                              onFocus={qFocus}
                              onKeyDown={qKey}
                              className="block w-full px-4 py-3 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none transition-all"
                              placeholder="Enter prompt for query generation..."
                            />
                            <div className="absolute bottom-2 right-3 text-xs text-gray-400">
                              {queryPrompt.length} characters
                            </div>
                          </div>
                        </div>

                        {/* ── Data Summarization Prompt ───────────────────────────── */}
                        <div>
                          <div className="flex items-center mb-3">
                            <label
                              htmlFor="summaryPrompt"
                              className="flex items-center text-gray-800 font-medium"
                            >
                              <HiOutlineDocumentText className="mr-2 text-blue-600" size={20} />
                              Data Summarization Prompt
                            </label>
                            <div className="ml-auto group relative">
                              <HiInformationCircle className="text-gray-400 hover:text-gray-600 cursor-pointer" />
                              <div className="absolute right-0 w-64 bg-white p-3 rounded-md shadow-lg text-sm text-gray-600 hidden group-hover:block z-10">
                                Define how the AI should summarize retrieved data
                              </div>
                            </div>
                          </div>

                          <div className="relative">
                            <textarea
                              id="summaryPrompt"
                              rows="9"
                              value={summaryPrompt}
                              onChange={handleChangeSummaryPrompt}
                              onFocus={sFocus}
                              onKeyDown={sKey}
                              className="block w-full px-4 py-3 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none transition-all"
                              placeholder="Enter prompt for data summarization..."
                            />
                            <div className="absolute bottom-2 right-3 text-xs text-gray-400">
                              {summaryPrompt.length} characters
                            </div>
                          </div>
                        </div>

                        {/* ── Graph Generation Prompt ─────────────────────────────── */}
                        <div>
                          <div className="flex items-center mb-3">
                            <label
                              htmlFor="graphPrompt"
                              className="flex items-center text-gray-800 font-medium"
                            >
                              <FiBarChart2 className="mr-2 text-blue-600" size={20} />
                              Graph Generation Prompt
                            </label>
                            <div className="ml-auto group relative">
                              <HiInformationCircle className="text-gray-400 hover:text-gray-600 cursor-pointer" />
                              <div className="absolute right-0 w-64 bg-white p-3 rounded-md shadow-lg text-sm text-gray-600 hidden group-hover:block z-10">
                                Configure how the AI should visualize data in graphs
                              </div>
                            </div>
                          </div>

                          <div className="relative">
                            <textarea
                              id="graphPrompt"
                              rows="9"
                              value={graphPrompt}
                              onChange={handleChangeGraphPrompt}
                              onFocus={gFocus}
                              onKeyDown={gKey}
                              className="block w-full px-4 py-3 text-gray-700 bg-white border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none transition-all"
                              placeholder="Enter prompt for graph generation..."
                            />
                            <div className="absolute bottom-2 right-3 text-xs text-gray-400">
                              {graphPrompt.length} characters
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {selectedPlatform === "Tableau" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="tableauDashboardName" className="text-gray-700 ">
                          Dashboard Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="tableauDashboardName"
                          id="tableauDashboardName"
                          value={tableauDashboardName}
                          onChange={handleChangeTableauValues}
                          className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                          placeholder="Dashboard Name"
                        />
                        <p className="text-red-500 text-xs mt-1">{formError.tableauDashboardName}</p>
                      </div>
                      <div>
                        <label htmlFor="tableauDashboardEmbedLink" className="text-gray-700 ">
                          Embed Link <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="embedLink"
                          id="tableauDashboardEmbedLink"
                          value={tableauDashboardEmbedLink}
                          onChange={handleChangeTableauValues}
                          className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                          placeholder="Embed Link"
                        />
                        <p className="text-red-500 text-xs mt-1">{formError.tableauDashboardEmbedLink}</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="tableauTrustedAttribute"
                          checked={isTableauTrustedChecked}
                          onChange={() => setIsTableauTrustedChecked((prev) => !prev)}
                          className="h-4 w-4 text-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="tableauTrustedAttribute" className="ml-2 block text-sm text-gray-700">
                          Filter by Trusted Attribute
                        </label>
                      </div>

                      {isTableauTrustedChecked && (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="trustedAttributeColumnName"
                              className="text-gray-700 "
                            >
                              Filter By <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              name="trustedAttributeColumnName"
                              id="trustedAttributeColumnName"
                              value={tableauTrustedAttributeColumnName}
                              onChange={(e) => setTableauTrustedAttributeColumnName(e.target.value)}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                              placeholder="Enter Column Name..."
                            />
                            <p className="text-red-500 text-xs mt-1">{formError.tableauTrustedAttributeColumnName}</p>
                          </div>
                          <div>
                            <label htmlFor="trustedAttributeValue" className="text-gray-700 ">
                              Trusted Attribute <span className="text-red-500">*</span>
                            </label>
                            <select
                              id="trustedAttributeValue"
                              value={tableauTrustedAttributeValue}
                              onChange={(e) => setTableauTrustedAttributeValue(e.target.value)}
                              className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                            >
                              <option value="email">Email</option>
                              <option value="job_title">Job Title</option>
                              <option value="department">Department</option>
                              <option value="location">Location</option>
                            </select>
                            <p className="text-red-500 text-xs mt-1">{formError.tableauTrustedAttributeValue}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </form>
            </div>
            <div className="flex justify-end px-6 py-4 border-t mt-4 gap-4">
              <button
                className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                onClick={handleDashboardModalClose}
              >
                Cancel
              </button>
              <button
                className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                onClick={() => {
                  if (selectedPlatform === "DOMO") {
                    isDashboardEdit ? updateDashboard() : saveDashboardInfo();
                  } else if (selectedPlatform === "PowerBi") {
                    isDashboardEdit ? updatePowerbiDashboard() : savePowerbiDashboardInfo();
                  } else if (selectedPlatform === "Tableau") {
                    isDashboardEdit ? updateTableauDashboard() : saveTableauDashboardInfo();
                  }
                }}
              >
                Save
              </button>
            </div>
          </div >
        </div >
      )}
      {/* Share Modal */}
      {
        shareModalShow && (
          <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
            <div className="bg-white rounded shadow-xl w-2/3 2xl:w-5/12 max-h-[80vh] transition-transform transform duration-300 flex flex-col">

              {/* Header */}
              <div className="px-6 py-4 flex justify-between items-center border-b sticky top-0 bg-white z-10">
                <h2 className="text-lg font-semibold text-gray-800">
                  Share {deleteDashboardObj?.dashboard_name}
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
                              onClick={() => handleRemoveUser(user.id)}
                            >
                              <AiOutlineMinusCircle size={20} />
                            </button>
                          </li>
                        ))}
                      {groupDetails
                        .filter(
                          (x) =>
                            x.dashboard_info_id != null &&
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
                              onClick={() => handleRemoveGroup(group)}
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
                            g.dashboard_info_id != null &&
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
                              onClick={() => handleShare(user)}
                            >
                              <AiOutlinePlusCircle size={20} />
                            </button>
                          </li>
                        ))}
                      {groupDetails
                        .filter(
                          (g) =>
                            g.dashboard_info_id == null &&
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
                              onClick={() => handleGroupShare(group)}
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
                            g.dashboard_info_id == null &&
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

      {/* Delete Modal */}

      {
        deleteModalShow && (
          <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300 z-50">
            <div className="bg-white rounded-lg shadow-xl w-1/2 2xl:w-1/3 transition-transform transform duration-300">
              <div className="px-6 py-4 flex justify-between items-center border-b">
                <h3 className="text-lg font-semibold text-gray-800">Delete Dashboard</h3>
                <button
                  className="text-gray-400 hover:text-gray-500"
                  onClick={() => {
                    setDeleteModalShow(false);
                    setDeleteDashboardObj(null);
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
              <div className="px-6 py-4">
                <p className="text-center text-gray-700 text-sm">
                  Are you sure you want to delete{" "}
                  {deleteDashboardObj ? `"${deleteDashboardObj.dashboard_name}"` : ""}
                  {" "}dashboard?
                </p>
              </div>
              <div className="px-6 py-4 border-t flex justify-end space-x-5">
                <button
                  className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                  onClick={() => {
                    setDeleteModalShow(false);
                    setDeleteDashboardObj(null);
                  }}
                >
                  Cancel
                </button>

                <button
                  className="inline-flex justify-center items-center rounded bg-red-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
                  onClick={() =>
                    deleteDashboard(
                      deleteDashboardObj.id,
                      deleteDashboardObj.dashboard_name
                    )
                  }
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )
      }

      {/* ----------------  primaryActiveTab === 'Dashboards' END ----------------*/}


    </>


  )
}

export default DashboardTab







