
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

import { CiBoxList } from 'react-icons/ci';

import { FiBarChart2 } from 'react-icons/fi';

import {
    HiInformationCircle,
    HiOutlineDocumentSearch,
    HiOutlineDocumentText,
} from 'react-icons/hi';


import {
    IconAdjustments,
    IconPhoneCall,
    IconPlus,
    IconSearch,
    IconSend,
    IconTable,
    IconShare,
    IconEdit,
    IconTrash,

} from '@tabler/icons-react';

/* ─────────────── Project modules ───────────── */
import { useTheme } from '../../ThemeContext.js';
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


const Dashboards = () => {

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
    const [selectedTables, setSelectedTables] = useState([]);   // Snowflake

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
    const [selectedMysqlTables, setSelectedMysqlTables] = useState([]);   // MySQL


    /* MySQL loading flags */
    const [isMysqlHostsLoading, setIsMysqlHostsLoading] = useState(false);
    const [isMysqlDbLoading, setIsMysqlDbLoading] = useState(false);
    const [isMysqlTblLoading, setIsMysqlTblLoading] = useState(false);

    const [datasetMode, setDatasetMode] = useState('new');   // 'new' | 'existing'
    const [existingDatasets, setExistingDatasets] = useState([]);  // [{value,label}]
    const [selectedDataset, setSelectedDataset] = useState(null);
    const [isDatasetsLoading, setIsDatasetsLoading] = useState(false);

    /* ─────────────── UI controls ─────────────── */
    const [searchText, setSearchText] = useState('');
    const [debouncedSearchText] = useDebounce(searchText, 300);
    const [viewTab, setViewTab] = useState('grid');
    const [activeTab, setActiveTab] = useState('dashboard');
    const [primaryActiveTab, setPrimaryActiveTab] = useState('Dashboards');
    const [isChecked, setIsChecked] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [currentRow, setCurrentRow] = useState(null);


    /* ─────────────── Data-asset picker (existing datasets) ─────────────── */
    const [assetsRaw, setAssetsRaw] = useState([]);          // 🔺 full rows from BE
    const [assetGroups, setAssetGroups] = useState([]);      // 🔺 [{label,value}]
    const [selectedAssetGroup, setSelectedAssetGroup] = useState(null);   // 🔺
    const [assetTables, setAssetTables] = useState([]);      // 🔺 tables for chosen group
    const [selectedAssetTables, setSelectedAssetTables] = useState([]);   // 🔺 <– replaces selectedDataset for tables


    /* tableName → description map */
    const [tableDescriptions, setTableDescriptions] = useState({});

    /* which badge is “active” in the description area */
    const [selectedTableForDescription, setSelectedTableForDescription] = useState(null);


    /* lock all DB selectors if we’re editing and platform is frozen */
    const dbCfgLocked = isDashboardEdit && isDbPlatformLocked;

    /* NEW – lock the data-source pill too */
    // const dsLocked = isDashboardEdit && !!selectedDataSource;

    const dsLocked = isDashboardEdit && isDbPlatformLocked;
    /* NEW – if the asset is a document (Excel / PDF) every DB field is inert */
    /* are we editing a document-based dash? */
    // const docEditLocked = isDashboardEdit && selectedDataSource === 'Documents';
    const docEditLocked = isDashboardEdit && isDbPlatformLocked && selectedDataSource === 'Documents';

    // Show/Hide the DB & Prompt blocks


    const [errorMessage, setErrorMessage] = useState('');


    const [isAiEnabled, setIsAiEnabled] = useState(false);

    const MAX_TABLES = 3;

    /* Validation & errors */
    const [formError, setFormError] = useState({});
    const [error, setError] = useState('');

    // Prepare options array
    const platformOptions = [
        ...(hasDomo ? [{ value: 'DOMO', label: 'DOMO' }] : []),
        ...(hasPowerBI ? [{ value: 'PowerBi', label: 'PowerBi' }] : []),
        ...(hasTableau ? [{ value: 'Tableau', label: 'Tableau' }] : [])
    ];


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

    /* ──────────────────────────────  DB-platform detector  ──────────────────── */
    /**
     * Decide which DB platform (if any) is configured on the dataset-meta record.
     * Returns '' when *nothing* is configured so the modal remains UNLOCKED.
     */
    function detectDbPlatform(meta = {}) {
        if (meta.databasePlatform) return meta.databasePlatform;      // newest key
        if (meta.database_platform) return meta.database_platform;     // legacy
        if (meta.platform) return meta.platform;              // table_asset
        if (meta.mysql_config_id) return 'MySQL';
        if (meta.accountId) return 'Snowflake';
        return '';                   // ← NO DB CONFIGURED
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


    /* Snowflake / MySQL “new database” */
    function handleTablesChange(setter, opts) {
        /* normalise react-select value to a clean array */
        const list = Array.isArray(opts) ? opts : opts ? [opts] : [];

        /* ── enforce the 3-table limit ─────────────────────────────── */
        if (list.length > MAX_TABLES) {
            setErrorMessage(`( Maximum of ${MAX_TABLES} tables allowed )`);
            return;                                   // ignore the extra pick
        }
        setErrorMessage('');                        // clear any old warning

        /* update whichever “selectedTables” state we were given */
        setter(list);


        const next = { ...tableDescriptions };

        // add empty entries for any newly-selected tables
        list.forEach(o => {
            if (!(o.value in next)) next[o.value] = '';
        });

        // remove descriptions for tables that were deselected
        Object.keys(next).forEach(k => {
            if (!list.some(o => o.value === k)) delete next[k];
        });

        setTableDescriptions(next);

        /* if the currently highlighted badge was removed, reset the textarea */
        if (!list.some(o => o.value === selectedTableForDescription?.value)) {
            setSelectedTableForDescription(null);
        }
    }

    /* “Select from configured” (existing assets) */
    function handleTablePick(opts) {
        const list = Array.isArray(opts) ? opts : opts ? [opts] : [];

        if (list.length > MAX_TABLES) {
            setErrorMessage(`( Maximum of ${MAX_TABLES} tables allowed )`);
            return;
        }
        setErrorMessage('');
        setSelectedAssetTables(list);
        setSelectedDataset(list);        // keep legacy state in sync
    }

    function handleDescChange(e) {
        const t = selectedTableForDescription?.value;
        if (!t) return;
        setTableDescriptions(prev => ({ ...prev, [t]: e.target.value }));
    }


    /**  Fetch all table-assets the user can access for the chosen platform.  */

    async function fetchExistingDatasets(platform) {
        if (!platform) { setExistingDatasets([]); return; }

        setIsDatasetsLoading(true);
        try {
            const { data } = await axios.post(`${baseURL}/getAllTableAssets`, {
                platform,
                userDetails: decoded
            });

            /* ──────────────────────────────────────────────────────────────
               ❶  DATASETS   (Snowflake / MySQL)   – keep the grouping logic
            ─────────────────────────────────────────────────────────────── */
            if (platform !== 'Excel') {
                setAssetsRaw(data);

                /* build schema/database group list … (unchanged) */
                const map = {};
                data.forEach(r => {
                    const g =
                        r.platform === 'Snowflake' ? r.schema_name
                            : r.platform === 'MySQL' ? r.database_name
                                : 'Other';
                    if (!map[g]) map[g] = [];
                    map[g].push(r);
                });
                const grpOpts = Object.keys(map).map(g => ({ label: g, value: g }));
                setAssetGroups(grpOpts);
                setExistingDatasets([]);
                /* (optional) pre-select first group */
                if (grpOpts.length) handleGroupPick(grpOpts[0]);
                // not used for datasets any more
                return;                           // 🔚
            }

            /* ──────────────────────────────────────────────────────────────
               ❷  DOCUMENTS   (Excel / PDF)   – keep the **old** list
            ─────────────────────────────────────────────────────────────── */
            const docOpts = data.map(r => ({
                value: r.asset_id,
                label: r.table_name || r.file_name           // show file name
            }));
            setExistingDatasets(docOpts);                  // 🔺 back for <Select>
            /* clear dataset-specific state so it doesn’t leak */
            setAssetsRaw([]); setAssetGroups([]);


        } catch (err) {
            console.error('Error fetching assets', err);
            setExistingDatasets([]); setAssetsRaw([]); setAssetGroups([]);
        } finally {
            setIsDatasetsLoading(false);
        }
    }



    /* 🔺 pick a schema / database */
    function handleGroupPick(opt) {
        setSelectedAssetGroup(opt);
        setSelectedAssetTables([]);        // reset 2nd dropdown
        if (!opt) { setAssetTables([]); return; }

        /* filter rows that belong to this group */
        const rows = assetsRaw.filter(r =>
            (r.platform === 'Snowflake' && r.schema_name === opt.value) ||
            (r.platform === 'MySQL' && r.database_name === opt.value)
        );

        /* table dropdown options keep the *whole* row in .value */
        const tblOpts = rows.map(r => ({
            label: r.table_name,
            value: r             // keep full row so we still have asset_id
        }));
        setAssetTables(tblOpts);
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

        setSelectedTables([]);
        setSelectedMysqlTables([]);
        setTableDescriptions({});
        setSelectedTableForDescription(null);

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

    /* ──────────────────────────────  PAYLOAD UTIL  ─────────────────────────── */


    function buildDbPayload() {
        /* 0. AI disabled → no DB payload */
        if (!isAiEnabled) return {};

        /* ─── ❶  SELECT FROM CONFIGURED  ───────────────────────────────── */
        if (datasetMode === 'existing' && selectedDataset) {
            const selArr = Array.isArray(selectedDataset)
                ? selectedDataset
                : [selectedDataset];

            const assetIds = selArr
                .map(o =>
                    o?.data?.asset_id ??
                    o?.value?.asset_id ??
                    o?.asset_id ??
                    null
                )
                .filter(Boolean);

            return {
                databasePlatform:
                    selectedDbPlatform ||
                    (selectedDataSource === 'Documents' ? 'Excel' : ''),
                assetIds
            };
        }

        /* ─── ❷  NEW  DOCUMENT (Excel / PDF)  ──────────────────────────── */
        if (isExcelDocument()) {
            return { databasePlatform: 'Excel' };
        }

        /* ─── ❸  NEW  SNOWFLAKE  ──────────────────────────────────────── */
        if (selectedDbPlatform === 'Snowflake') {
            /* merge single- & multi-select */
            const tblArr = selectedTables.length
                ? selectedTables
                : selectedTable
                    ? [selectedTable]
                    : [];

            return {
                databasePlatform: 'Snowflake',
                accountId: acctId,
                warehouse: selectedWarehouse?.value,
                database: selectedDatabase?.value,
                schema: selectedSchema?.value,
                tables: tblArr.map(t => ({
                    tableName: t.value,
                    tableDescription: tableDescriptions[t.value] || ''
                }))
            };
        }

        /* ─── ❹  NEW  MySQL  ──────────────────────────────────────────── */
        if (selectedDbPlatform === 'MySQL') {
            const tblArr = selectedMysqlTables.length
                ? selectedMysqlTables
                : selectedMysqlTable
                    ? [selectedMysqlTable]
                    : [];

            return {
                databasePlatform: 'MySQL',
                mysqlConfigId: selectedMysqlHost?.value?.id,
                mysqlDatabase: selectedMysqlDatabase?.value,
                tables: tblArr.map(t => ({
                    tableName: t.value,
                    tableDescription: tableDescriptions[t.value] || ''
                }))
            };
        }

        return {};
    }


    /* ──────────────────────────────  DOMO CRUD  ────────────────────────────── */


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
            fd.append('ai_is_enabled', isAiEnabled ? 1 : 0);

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
                        ai_is_enabled: isAiEnabled ? 1 : 0,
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
                    ai_is_enabled: isAiEnabled ? 1 : 0,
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
        /* ─────────── Excel fast-path (Documents) ─────────── */
        const excelSelected =
            selectedDataSource === 'Documents' && docFileType === 'Excel';

        if (excelSelected) {
            const err = {};
            if (!tableauDashboardName) err.tableauDashboardName = 'Dashboard Name is mandatory';
            if (!tableauDashboardEmbedLink) err.tableauDashboardEmbedLink = 'Dashboard Embed Link is mandatory';
            if (!excel) err.FileNotFound = 'Please select an Excel file.';
            if (Object.keys(err).length) { setFormError(err); return; }

            const fd = new FormData();
            fd.append('excel', excel);
            fd.append('dashboardName', tableauDashboardName);
            fd.append('dashboardEmbedLink', tableauDashboardEmbedLink);
            fd.append('databasePlatform', 'Excel');
            fd.append('queryPrompt', queryPrompt ?? '');
            fd.append('summaryPrompt', summaryPrompt ?? '');
            fd.append('graphPrompt', graphPrompt ?? '');
            fd.append('ai_is_enabled', isAiEnabled ? 1 : 0);

            axios.post(`${baseURL}/saveTableauDashboardDetails`, fd)
                .then(res => {
                    if (res.data.message?.includes('already')) {
                        alert('Dashboard with same Embed Id already exists.');
                    } else {
                        const insertId = res.data.insertId;
                        axios.post(`${baseURL}/logAdminEvent`, {
                            eventType: 'dashboard saved',
                            info: `dashboardId = ${insertId}`,
                        });
                        setAction({ action: 'Dashboard Added', value: dashboardEmbedId });
                        getDashboards();
                        handleDashboardModalClose();
                        setReRenderSidebar(v => !v);
                    }
                })
                .catch(console.error);
            return;           // Excel handled
        }

        /* ─────────── Attribute / Non-attribute paths ─────────── */
        if (isTableauTrustedChecked) {
            if (tableauDashboardName && tableauDashboardEmbedLink && tableauTrustedAttributeColumnName) {
                setFormError({});
                axios.post(`${baseURL}/saveTableauDashboardDetailsWithAttributes`, {
                    dashboardName: tableauDashboardName,
                    dashboardEmbedLink: tableauDashboardEmbedLink,
                    trustedAttributeColumnName: tableauTrustedAttributeColumnName,
                    trustedAttributeValue: tableauTrustedAttributeValue || 'Email',
                    queryPrompt,
                    summaryPrompt,
                    graphPrompt,
                    ai_is_enabled: isAiEnabled ? 1 : 0,
                    ...buildDbPayload(),
                })
                    .then(handleTableauSaveResponse)
                    .catch(console.error);
            } else {
                const err = {};
                if (!tableauDashboardName) err.tableauDashboardName = 'Dashboard Name is mandatory';
                if (!tableauDashboardEmbedLink) err.tableauDashboardEmbedLink = 'Dashboard Embed Link is mandatory';
                if (!tableauTrustedAttributeColumnName) err.tableauTrustedAttributeColumnName = 'Trusted Attribute Column Name is mandatory';
                setFormError(err);
            }
        } else {
            if (tableauDashboardName && tableauDashboardEmbedLink) {
                setFormError({});
                axios.post(`${baseURL}/saveTableauDashboardDetails`, {
                    dashboardName: tableauDashboardName,
                    dashboardEmbedLink: tableauDashboardEmbedLink,
                    queryPrompt,
                    summaryPrompt,
                    graphPrompt,
                    ai_is_enabled: isAiEnabled ? 1 : 0,
                    ...buildDbPayload(),
                })
                    .then(handleTableauSaveResponse)
                    .catch(console.error);
            } else {
                const err = {};
                if (!tableauDashboardName) err.tableauDashboardName = 'Dashboard Name is mandatory';
                if (!tableauDashboardEmbedLink) err.tableauDashboardEmbedLink = 'Dashboard Embed Link is mandatory';
                setFormError(err);
            }
        }

        /* helper */
        function handleTableauSaveResponse(response) {
            if (response.data.message === 'Dashboard already exixts') {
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
        }
    };

    const updateTableauDashboard = () => {
        if (
            tableauDashboardName &&
            tableauDashboardEmbedLink &&
            (!isTableauTrustedChecked || tableauTrustedAttributeColumnName)
        ) {
            setFormError({});
            axios.put(`${baseURL}/editTableauDashboard/${dashboardEditId}`, {
                dashboardName: tableauDashboardName,
                dashboardEmbedLink: tableauDashboardEmbedLink,
                isTrustedChecked: isTableauTrustedChecked,
                trustedAttributeColumnName: isTableauTrustedChecked ? tableauTrustedAttributeColumnName : null,
                trustedAttributeValue: isTableauTrustedChecked ? (tableauTrustedAttributeValue || 'Email') : null,
                queryPrompt,
                summaryPrompt,
                graphPrompt,
                ai_is_enabled: isAiEnabled ? 1 : 0,
                ...buildDbPayload(),
            })
                .then(res => {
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
            if (!tableauDashboardName) err.tableauDashboardName = 'Dashboard Name is mandatory';
            if (!tableauDashboardEmbedLink) err.tableauDashboardEmbedLink = 'Dashboard Embed Link is mandatory';
            if (!tableauTrustedAttributeColumnName)
                err.tableauTrustedAttributeColumnName = 'Trusted Attribute Column Name is mandatory';
            setFormError(err);
        }
    }

    /* ──────────────────────────────  POWER BI CRUD  ────────────────────────── */
    function savePowerbiDashboardInfo() {
        if (!reportType) { setFormError({ groupType: 'Type Selection is mandatory' }); return; }

        /* ---------- CLOSED-GROUP (single role) ---------- */
        if (reportType === 'ClosedGroup') {
            if (powerbiDashboardName && reportId && workspaceId && dashboardRole) {
                setFormError({});

                const excelSelected =
                    selectedDataSource === 'Documents' && docFileType === 'Excel';

                /* ---- Excel branch ---- */
                if (excelSelected) {
                    if (!excel) { setFormError({ FileNotFound: 'Please select a file.' }); return; }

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
                    fd.append('ai_is_enabled', isAiEnabled ? 1 : 0);

                    axios.post(`${baseURL}/savePowerbiDashboardDetailsWithSingleRole`, fd)
                        .then(handlePbSave)
                        .catch(console.error);
                    return;
                }

                /* ---- JSON branch (Snowflake / MySQL) ---- */
                axios.post(`${baseURL}/savePowerbiDashboardDetailsWithSingleRole`, {
                    dashboardName: powerbiDashboardName,
                    reportId,
                    workspaceId,
                    dashboardRole,
                    queryPrompt,
                    summaryPrompt,
                    graphPrompt,
                    ai_is_enabled: isAiEnabled ? 1 : 0,
                    ...buildDbPayload(),
                })
                    .then(handlePbSave)
                    .catch(console.error);

            } else {
                const err = {};
                if (!powerbiDashboardName) err.powerbiDashboardName = 'Dashboard Name is mandatory';
                if (!reportId) err.reportId = 'Report Id is mandatory';
                if (!workspaceId) err.workspaceId = 'Workspace Id is mandatory';
                if (!dashboardRole) err.dashboardRole = 'Role is mandatory';
                setFormError(err);
            }
        }

        /* ---------- DYNAMIC-GROUP ---------- */
        else if (reportType === 'DynamicGroup') {
            if (powerbiDashboardName && reportId && workspaceId) {
                setFormError({});

                if (!excel) { setFormError({ FileNotFound: 'Please select a file.' }); return; }
                if (importedData.length && missingColumns.length) { setFormError({ InvalidData: 'Invalid Data' }); return; }

                const formData = new FormData();
                formData.append('excel', excel);
                const jsonData = {
                    dashboardName: powerbiDashboardName,
                    reportId,
                    workspaceId,
                    queryPrompt,
                    summaryPrompt,
                    graphPrompt,
                    ai_is_enabled: isAiEnabled ? 1 : 0,
                    ...buildDbPayload(),
                };
                formData.append('jsonData', JSON.stringify(jsonData));

                axios.post(`${baseURL}/savePowerbiDashboardDetailsWithDynamicRole`, formData, {})
                    .then(() => {
                        getDashboards();
                        handleDashboardModalClose();
                        setImportedData([]); setExcel('');
                    });
            } else {
                const err = {};
                if (!powerbiDashboardName) err.powerbiDashboardName = 'Dashboard Name is mandatory';
                if (!reportId) err.reportId = 'Report Id is mandatory';
                if (!workspaceId) err.workspaceId = 'Workspace Id is mandatory';
                setFormError(err);
            }
        }

        /* helper */
        function handlePbSave(response) {
            if (response.data.message === 'Dashboard already exixts') {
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
            setReRenderSidebar(v => !v);
        }
    }

    const updatePowerbiDashboard = () => {
        /* ---------- CLOSED-GROUP ---------- */
        if (isClosedGroup) {
            if (powerbiDashboardName && reportId && workspaceId && dashboardRole) {
                setFormError({});
                axios.put(`${baseURL}/editPowerbiDashboard/${dashboardEditId}`, {
                    powerbiDashboardName,
                    reportId,
                    workspaceId,
                    dashboardRole,
                    queryPrompt,
                    summaryPrompt,
                    graphPrompt,
                    ai_is_enabled: isAiEnabled ? 1 : 0,
                    ...buildDbPayload(),
                })
                    .then(handlePbUpdate);
            } else {
                const err = {};
                if (!powerbiDashboardName) err.powerbiDashboardName = 'Dashboard Name is mandatory';
                if (!reportId) err.reportId = 'Report Id is mandatory';
                if (!workspaceId) err.workspaceId = 'Workspace Id is mandatory';
                if (!dashboardRole) err.dashboardRole = 'Role is mandatory';
                setFormError(err);
            }
        }

        /* ---------- DYNAMIC-GROUP ---------- */
        else if (isDynamicGroup) {
            if (powerbiDashboardName && reportId && workspaceId) {
                setFormError({});
                const formData = new FormData();

                if (importedData.length && !missingColumns.length) formData.append('excel', excel);

                const jsonData = {
                    dashboardName: powerbiDashboardName,
                    reportId,
                    workspaceId,
                    queryPrompt,
                    summaryPrompt,
                    graphPrompt,
                    ai_is_enabled: isAiEnabled ? 1 : 0,
                    ...buildDbPayload(),
                };
                formData.append('jsonData', JSON.stringify(jsonData));

                axios.put(
                    `${baseURL}/updatePowerbiDashboardDetailsWithDynamicRole/${dashboardEditId}`,
                    formData, {}
                )
                    .then(() => {
                        getDashboards();
                        handleDashboardModalClose();
                        setImportedData([]); setExcel('');
                    });
            } else {
                const err = {};
                if (!powerbiDashboardName) err.powerbiDashboardName = 'Dashboard Name is mandatory';
                if (!reportId) err.reportId = 'Report Id is mandatory';
                if (!workspaceId) err.workspaceId = 'Workspace Id is mandatory';
                setFormError(err);
            }
        }

        /* helper */
        function handlePbUpdate(res) {
            if (res.data.message === 'Dashboard already exists') {
                alert('Dashboard with same Embed Id already exists.');
                return;
            }
            handleDashboardModalClose();
            getDashboards();
            axios.post(`${baseURL}/logAdminEvent`, {
                eventType: 'dashboard updated',
                info: `dashboardId = ${dashboardEditId}`,
            });
            setAction({ action: 'Dashboard Edited', value: dashboardEmbedId });
        }
    };


    /* ──────────────────────────────  EDIT DASHBOARD  ───────────────────────────────── */


    // const editDashboard = async (dashboard) => {
    //     /* ─────────── 1. hard reset ─────────── */
    //     setSelectedDataSource('');
    //     setSelectedDbPlatform('');
    //     setIsDbPlatformLocked(false);

    //     /* ─────────── 2. fetch dataset meta ─────────── */
    //     const { data } = await axios.get(
    //         `${baseURL}/getDatasetInfoById/${dashboard.id}`
    //     );
    //     const rows = data.dataset || [];
    //     const ds = rows[0] || {};

    //     /* ─────────── 3. AI flag (tinyint → bool) ─────────── */
    //     const aiFlag = Boolean(ds.is_ai_enabled);          // 🆕
    //     setIsAiEnabled(aiFlag);                            // 🆕
    //     /* NOTE: all AI hydration happens further down **inside** aiFlag checks */

    //     /* helper to inflate table chips + description map */
    //     function hydrateMultiTableState(r, tableSetter, descSetter) {
    //         if (!Array.isArray(r) || !r.length) return;
    //         const opts = r.map(x => ({ label: x.table_name, value: x.table_name }));
    //         const descs = Object.fromEntries(
    //             r.map(x => [x.table_name, x.table_description || ''])
    //         );
    //         tableSetter(opts);
    //         descSetter(descs);
    //         setSelectedTableForDescription(
    //             opts.length ? { label: opts[0].label, value: opts[0].value } : null
    //         );
    //     }

    //     /* common toggles */
    //     setIsDashboardEdit(true);
    //     setDashboardEditId(dashboard.id);

    //     /* helper – Excel/PDF */
    //     const handleDocumentAsset = (fileType) => {
    //         setSelectedDataSource('Documents');
    //         setDocFileType(fileType);
    //         setExcel({ name: ds.table_name || ds.file_name || 'document' });
    //         setSelectedDbPlatform('');
    //         setIsDbPlatformLocked(true);
    //     };

    //     /* ───────────────────────────── DOMO ─────────────────────────── */
    //     if (dashboard.dashboard_platform_flag === 0) {
    //         /* Trusted-attribute block – independent of AI */
    //         if (dashboard.trusted_attribute === 1) {
    //             const res = await axios.get(
    //                 `${baseURL}/getDashboardInfoById/${dashboard.id}`
    //             );
    //             const filter = JSON.parse(res.data.dashboard[0].filter_info || '[]');
    //             if (filter.length) {
    //                 setTrustedAttributeColumnName(filter[0].column);
    //                 setTrustedAttributeValue(filter[0].values[0]);
    //             }
    //             setExcludeUsers(res.data.exclude_users ?? []);
    //         }

    //         /* =================  AI-specific hydration  ================= */
    //         if (aiFlag) {                                   // 🆕 guard
    //             /* 1. prompts */
    //             setQueryPrompt(ds.query_prompt ?? '');
    //             setSummaryPrompt(ds.summary_prompt ?? '');
    //             setGraphPrompt(ds.graph_prompt ?? '');

    //             /* 2. detect DB platform (or Excel/PDF) */
    //             const dbPlatform = detectDbPlatform(ds);

    //             if (!dbPlatform) {
    //                 setSelectedDataSource('');
    //                 setSelectedDbPlatform('');
    //                 setIsDbPlatformLocked(false);
    //             } else {
    //                 setSelectedDataSource(
    //                     dbPlatform === 'Excel' || dbPlatform === 'PDF'
    //                         ? 'Documents'
    //                         : 'Datasets'
    //                 );
    //             }

    //             /* 3-A. Documents (Excel / PDF) */
    //             if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
    //                 handleDocumentAsset(dbPlatform);
    //             }
    //             /* 3-B. MySQL */
    //             else if (dbPlatform === 'MySQL') {
    //                 if (!mysqlHosts.length) await fetchMysqlHosts();
    //                 const hostOpt = mysqlHosts.find(h => h.value.id === ds.mysql_config_id);
    //                 setSelectedMysqlHost(hostOpt ?? null);

    //                 if (ds.mysql_database) {
    //                     const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
    //                     setSelectedMysqlDatabase(dbOpt);
    //                     fetchMysqlTables(hostOpt?.value, ds.mysql_database);
    //                 }

    //                 hydrateMultiTableState(rows, setSelectedMysqlTables, setTableDescriptions);

    //                 /* clear Snowflake UI */
    //                 setSelectedAccount(null);
    //                 setSelectedWarehouse(null);
    //                 setSelectedDatabase(null);
    //                 setSelectedSchema(null);
    //                 setSelectedTable(null);
    //                 setSnowflakeWarehouses([]);
    //                 setSnowflakeDatabases([]);
    //                 setSnowflakeSchemas([]);
    //                 setSnowflakeTables([]);

    //                 setSelectedDbPlatform('MySQL');
    //                 setIsDbPlatformLocked(true);
    //             }
    //             /* 3-C. Snowflake */
    //             else if (dbPlatform === 'Snowflake') {
    //                 setSelectedAccount(
    //                     ds.accountId
    //                         ? {
    //                             label: ds.accountId,
    //                             value: { accountId: ds.accountId, username: ds.sf_username }
    //                         }
    //                         : null
    //                 );
    //                 setSelectedWarehouse(
    //                     ds.warehouse_name
    //                         ? { label: ds.warehouse_name, value: ds.warehouse_name }
    //                         : null
    //                 );
    //                 setSelectedDatabase(
    //                     ds.dataset ? { label: ds.dataset, value: ds.dataset } : null
    //                 );
    //                 setSelectedSchema(
    //                     ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null
    //                 );

    //                 hydrateMultiTableState(rows, setSelectedTables, setTableDescriptions);

    //                 setSelectedDbPlatform('Snowflake');
    //                 setIsDbPlatformLocked(true);
    //             }
    //         } // end aiFlag guard

    //         /* 4. core fields (always) */
    //         setDashboardName(dashboard.dashboard_name);
    //         setDashboardEmbedId(dashboard.dashboard_embed_id);
    //         setIsTrustedChecked(dashboard.trusted_attribute === 1);
    //         setSelectedPlatform('DOMO');
    //     }

    //     /* ───────────────────── Power BI & Tableau (unchanged) ───────────────────── */
    //     /* (AI toggle not wired there yet, but you can replicate the same pattern.)   */

    //     /* ─────────────────────────── Power BI ───────────────────────── */
    //     else if (dashboard.dashboard_platform_flag === 1) {
    //         /* prompts */
    //         setQueryPrompt(ds.query_prompt ?? '');
    //         setSummaryPrompt(ds.summary_prompt ?? '');
    //         setGraphPrompt(ds.graph_prompt ?? '');

    //         const dbPlatform = detectDbPlatform(ds);

    //         /* 0. nothing configured → unlock modal */
    //         if (!dbPlatform) {
    //             setSelectedDataSource('');
    //             setSelectedDbPlatform('');
    //             setIsDbPlatformLocked(false);
    //         }
    //         /* 1. **Documents** */
    //         else if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
    //             handleDocumentAsset(dbPlatform);
    //         }

    //         /* 2. **MySQL** */
    //         else if (dbPlatform === 'MySQL') {
    //             if (!mysqlHosts.length) await fetchMysqlHosts();
    //             const hostOpt = mysqlHosts.find((h) => h.value.id === ds.mysql_config_id);
    //             setSelectedMysqlHost(hostOpt ?? null);

    //             if (ds.mysql_database) {
    //                 const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
    //                 setSelectedMysqlDatabase(dbOpt);
    //                 fetchMysqlTables(hostOpt?.value, ds.mysql_database);
    //             }

    //             /* multi-table hydrate */
    //             hydrateMultiTableState(rows, setSelectedMysqlTables, setTableDescriptions);

    //             /* clear Snowflake UI */
    //             setSelectedAccount(null);
    //             setSelectedWarehouse(null);
    //             setSelectedDatabase(null);
    //             setSelectedSchema(null);
    //             setSelectedTable(null);
    //             setSnowflakeWarehouses([]);
    //             setSnowflakeDatabases([]);
    //             setSnowflakeSchemas([]);
    //             setSnowflakeTables([]);

    //             setSelectedDbPlatform('MySQL');
    //             setIsDbPlatformLocked(true);
    //         }

    //         /* 3. **Snowflake** (default) */
    //         else {
    //             setSelectedAccount(
    //                 ds.accountId
    //                     ? {
    //                         label: ds.accountId,
    //                         value: { accountId: ds.accountId, username: ds.sf_username },
    //                     }
    //                     : null
    //             );
    //             setSelectedWarehouse(
    //                 ds.warehouse_name
    //                     ? { label: ds.warehouse_name, value: ds.warehouse_name }
    //                     : null
    //             );
    //             setSelectedDatabase(
    //                 ds.dataset ? { label: ds.dataset, value: ds.dataset } : null
    //             );
    //             setSelectedSchema(
    //                 ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null
    //             );

    //             /* multi-table hydrate */
    //             hydrateMultiTableState(rows, setSelectedTables, setTableDescriptions);

    //             setSelectedDbPlatform('Snowflake');
    //             setIsDbPlatformLocked(true);
    //         }

    //         /* 4. closed- / dynamic-role flags */
    //         if (dashboard.trusted_attribute === 1) {
    //             setIsDynamicGroup(true);
    //             setIsClosedGroup(false);
    //         } else {
    //             setIsClosedGroup(true);
    //             setIsDynamicGroup(false);
    //             setDashboardRole(dashboard.single_role);
    //         }

    //         /* core dash fields */
    //         setPowerbiDashboardName(dashboard.dashboard_name);
    //         setReportId(dashboard.dashboard_embed_id);
    //         setWorkspaceId(dashboard.workspace_id);
    //         setSelectedPlatform('PowerBi');
    //     }

    //     /* ─────────────────────────── Tableau (unchanged) ────────────── */
    //     else if (dashboard.dashboard_platform_flag === 2) {
    //         if (dashboard.trusted_attribute === 1) {
    //             const res = await axios.get(
    //                 `${baseURL}/getTableauDashboardInfoById/${dashboard.id}`
    //             );
    //             const filter_info = JSON.parse(res.data.dashboard[0].filter_info);
    //             if (filter_info?.length) {
    //                 setTableauTrustedAttributeColumnName(filter_info[0].column);
    //                 setTableauTrustedAttributeValue(filter_info[0].values[0]);
    //             }
    //         }

    //         setTableauDashboardName(dashboard.dashboard_name);
    //         setTableauDashboardEmbedLink(dashboard.dashboard_embed_id);
    //         setIsTableauTrustedChecked(dashboard.trusted_attribute === 1);
    //         setSelectedPlatform('Tableau');
    //     }

    //     /* ─────────── 8. reveal modal ─────────── */
    //     handleShow();
    // };

    /**
 * Edit-modal pre-population
 * ––– now IDENTICAL across **DOMO / Power BI / Tableau**
 * ––– AI-aware, multi-table, multi-platform
 */
    // const editDashboard = async (dashboard) => {
    //     /* ─────────── 1. HARD RESET ─────────── */
    //     setSelectedDataSource('');
    //     setSelectedDbPlatform('');
    //     setIsDbPlatformLocked(false);

    //     /* ─────────── 2.  FETCH DATASET META ─────────── */
    //     const { data } = await axios.get(`${baseURL}/getDatasetInfoById/${dashboard.id}`);
    //     const rows = data.dataset || [];
    //     const ds = rows[0] || {};

    //     /* ─────────── 3. AI FLAG ─────────── */
    //     const aiFlag = Boolean(ds.is_ai_enabled);          // tinyint → bool
    //     setIsAiEnabled(aiFlag);                            // drives ⬆ UI toggle

    //     /* helper → inflate table chips + description map */
    //     function hydrateMultiTableState(r, tableSetter, descSetter) {
    //         if (!Array.isArray(r) || !r.length) return;
    //         const opts = r.map(x => ({ label: x.table_name, value: x.table_name }));
    //         const descs = Object.fromEntries(r.map(x => [x.table_name, x.table_description || '']));
    //         tableSetter(opts);
    //         descSetter(descs);
    //         setSelectedTableForDescription(
    //             opts.length ? { label: opts[0].label, value: opts[0].value } : null
    //         );
    //     }

    //     /* common toggles */
    //     setIsDashboardEdit(true);
    //     setDashboardEditId(dashboard.id);

    //     /* helper – Excel / PDF */
    //     const handleDocumentAsset = (fileType) => {
    //         setSelectedDataSource('Documents');
    //         setDocFileType(fileType);
    //         setExcel({ name: ds.table_name || ds.file_name || 'document' });
    //         setSelectedDbPlatform('');
    //         setIsDbPlatformLocked(true);
    //     };

    //     /* ─────────────────────────────  DOMO  ───────────────────────────── */
    //     if (dashboard.dashboard_platform_flag === 0) {
    //         /* Trusted-attribute block */
    //         if (dashboard.trusted_attribute === 1) {
    //             const res = await axios.get(`${baseURL}/getDashboardInfoById/${dashboard.id}`);
    //             const filter = JSON.parse(res.data.dashboard[0].filter_info || '[]');
    //             if (filter.length) {
    //                 setTrustedAttributeColumnName(filter[0].column);
    //                 setTrustedAttributeValue(filter[0].values[0]);
    //             }
    //             setExcludeUsers(res.data.exclude_users ?? []);
    //         }

    //         /* ==========  AI-specific hydration  ========== */
    //         if (aiFlag) {
    //             /* prompts */
    //             setQueryPrompt(ds.query_prompt ?? '');
    //             setSummaryPrompt(ds.summary_prompt ?? '');
    //             setGraphPrompt(ds.graph_prompt ?? '');

    //             /* detect platform */
    //             const dbPlatform = detectDbPlatform(ds);

    //             if (!dbPlatform) {
    //                 setSelectedDataSource('');
    //                 setSelectedDbPlatform('');
    //                 setIsDbPlatformLocked(false);
    //             } else {
    //                 setSelectedDataSource(
    //                     dbPlatform === 'Excel' || dbPlatform === 'PDF' ? 'Documents' : 'Datasets'
    //                 );
    //             }

    //             /*  Documents  */
    //             if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
    //                 handleDocumentAsset(dbPlatform);
    //             }
    //             /*  MySQL  */
    //             else if (dbPlatform === 'MySQL') {
    //                 if (!mysqlHosts.length) await fetchMysqlHosts();
    //                 const hostOpt = mysqlHosts.find(h => h.value.id === ds.mysql_config_id);
    //                 setSelectedMysqlHost(hostOpt ?? null);

    //                 if (hostOpt) await fetchMysqlDatabases(hostOpt.value);                       // ⬅ new
    //                 if (ds.mysql_database) {
    //                     const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
    //                     setSelectedMysqlDatabase(dbOpt);
    //                     await fetchMysqlTables(hostOpt?.value, ds.mysql_database);               // ⬅ new
    //                 }

    //                 hydrateMultiTableState(rows, setSelectedMysqlTables, setTableDescriptions);

    //                 /* clear Snowflake UI */
    //                 setSelectedAccount(null);
    //                 setSelectedWarehouse(null);
    //                 setSelectedDatabase(null);
    //                 setSelectedSchema(null);
    //                 setSelectedTable(null);
    //                 setSnowflakeWarehouses([]);
    //                 setSnowflakeDatabases([]);
    //                 setSnowflakeSchemas([]);
    //                 setSnowflakeTables([]);

    //                 setSelectedDbPlatform('MySQL');
    //                 setIsDbPlatformLocked(true);
    //             }
    //             /*  Snowflake  */
    //             else if (dbPlatform === 'Snowflake') {
    //                 const account = ds.accountId ? { label: ds.accountId, value: { accountId: ds.accountId, username: ds.sf_username } } : null;
    //                 const warehouse = ds.warehouse_name ? { label: ds.warehouse_name, value: ds.warehouse_name } : null;
    //                 const database = ds.dataset ? { label: ds.dataset, value: ds.dataset } : null;
    //                 const schema = ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null;

    //                 setSelectedAccount(account);
    //                 setSelectedWarehouse(warehouse);
    //                 setSelectedDatabase(database);
    //                 setSelectedSchema(schema);

    //                 /* auto-load option lists while selects are disabled */
    //                 if (account) await fetchWarehouses(account.value);
    //                 if (warehouse) await fetchDatabases(warehouse.value);
    //                 if (database) await fetchSchemas(warehouse.value, database.value);
    //                 if (schema) await fetchTables(warehouse.value, database.value, schema.value);

    //                 hydrateMultiTableState(rows, setSelectedTables, setTableDescriptions);

    //                 setSelectedDbPlatform('Snowflake');
    //                 setIsDbPlatformLocked(true);
    //             }
    //         } /* end aiFlag guard */

    //         /* core DOMO fields */
    //         setDashboardName(dashboard.dashboard_name);
    //         setDashboardEmbedId(dashboard.dashboard_embed_id);
    //         setIsTrustedChecked(dashboard.trusted_attribute === 1);
    //         setSelectedPlatform('DOMO');
    //     }

    //     /* ───────────────────────────  POWER BI  ────────────────────────── */
    //     else if (dashboard.dashboard_platform_flag === 1) {
    //         /* ===== AI-specific block ===== */
    //         if (aiFlag) {
    //             /* prompts */
    //             setQueryPrompt(ds.query_prompt ?? '');
    //             setSummaryPrompt(ds.summary_prompt ?? '');
    //             setGraphPrompt(ds.graph_prompt ?? '');

    //             const dbPlatform = detectDbPlatform(ds);

    //             if (!dbPlatform) {
    //                 setSelectedDataSource('');
    //                 setSelectedDbPlatform('');
    //                 setIsDbPlatformLocked(false);
    //             } else {
    //                 setSelectedDataSource(
    //                     dbPlatform === 'Excel' || dbPlatform === 'PDF' ? 'Documents' : 'Datasets'
    //                 );
    //             }

    //             if (!dbPlatform) {
    //                 setSelectedDataSource('');
    //                 setSelectedDbPlatform('');
    //                 setIsDbPlatformLocked(false);
    //             } else if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
    //                 handleDocumentAsset(dbPlatform);
    //             }
    //             else if (dbPlatform === 'MySQL') {
    //                 // if (!mysqlHosts.length) await fetchMysqlHosts();
    //                 const hostOpt = mysqlHosts.find(h => h.value.id === ds.mysql_config_id);
    //                 setSelectedMysqlHost(hostOpt ?? null);

    //                 if (hostOpt) await fetchMysqlDatabases(hostOpt.value);                       // ⬅ new
    //                 if (ds.mysql_database) {
    //                     const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
    //                     setSelectedMysqlDatabase(dbOpt);
    //                     await fetchMysqlTables(hostOpt?.value, ds.mysql_database);               // ⬅ new
    //                 }

    //                 hydrateMultiTableState(rows, setSelectedMysqlTables, setTableDescriptions);

    //                 /* clear Snowflake UI */
    //                 setSelectedAccount(null);
    //                 setSelectedWarehouse(null);
    //                 setSelectedDatabase(null);
    //                 setSelectedSchema(null);
    //                 setSelectedTable(null);
    //                 setSnowflakeWarehouses([]);
    //                 setSnowflakeDatabases([]);
    //                 setSnowflakeSchemas([]);
    //                 setSnowflakeTables([]);

    //                 setSelectedDbPlatform('MySQL');
    //                 setIsDbPlatformLocked(true);
    //             }
    //             else {  /* Snowflake */
    //                 const account = ds.accountId ? { label: ds.accountId, value: { accountId: ds.accountId, username: ds.sf_username } } : null;
    //                 const warehouse = ds.warehouse_name ? { label: ds.warehouse_name, value: ds.warehouse_name } : null;
    //                 const database = ds.dataset ? { label: ds.dataset, value: ds.dataset } : null;
    //                 const schema = ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null;

    //                 setSelectedAccount(account);
    //                 setSelectedWarehouse(warehouse);
    //                 setSelectedDatabase(database);
    //                 setSelectedSchema(schema);

    //                 if (account) await fetchWarehouses(account.value);              // ⬅ new
    //                 if (warehouse) await fetchDatabases(warehouse.value);             // ⬅ new
    //                 if (database) await fetchSchemas(warehouse.value, database.value); // ⬅ new
    //                 if (schema) await fetchTables(warehouse.value, database.value, schema.value); // ⬅ new

    //                 hydrateMultiTableState(rows, setSelectedTables, setTableDescriptions);

    //                 setSelectedDbPlatform('Snowflake');
    //                 setIsDbPlatformLocked(true);
    //             }
    //         } else {
    //             /* AI disabled → unlock data-source section */
    //             setSelectedDataSource('');
    //             setSelectedDbPlatform('');
    //             setIsDbPlatformLocked(false);
    //             setQueryPrompt('');
    //             setSummaryPrompt('');
    //             setGraphPrompt('');
    //         }

    //         /* closed- / dynamic-role flags */
    //         if (dashboard.trusted_attribute === 1) {
    //             setIsDynamicGroup(true);
    //             setIsClosedGroup(false);
    //         } else {
    //             setIsClosedGroup(true);
    //             setIsDynamicGroup(false);
    //             setDashboardRole(dashboard.single_role);
    //         }

    //         /* core PBI fields */
    //         setPowerbiDashboardName(dashboard.dashboard_name);
    //         setReportId(dashboard.dashboard_embed_id);
    //         setWorkspaceId(dashboard.workspace_id);
    //         setSelectedPlatform('PowerBi');
    //     }

    //     /* ───────────────────────────  TABLEAU  ─────────────────────────── */
    //     else if (dashboard.dashboard_platform_flag === 2) {
    //         /* Trusted-attribute section */
    //         if (dashboard.trusted_attribute === 1) {
    //             const res = await axios.get(`${baseURL}/getTableauDashboardInfoById/${dashboard.id}`);
    //             const fi = JSON.parse(res.data.dashboard[0].filter_info || '[]');
    //             if (fi.length) {
    //                 setTableauTrustedAttributeColumnName(fi[0].column);
    //                 setTableauTrustedAttributeValue(fi[0].values[0]);
    //             }
    //             setExcludeUsers(res.data.exclude_users ?? []);
    //         }

    //         /* ===== AI-specific block ===== */
    //         if (aiFlag) {
    //             setQueryPrompt(ds.query_prompt ?? '');
    //             setSummaryPrompt(ds.summary_prompt ?? '');
    //             setGraphPrompt(ds.graph_prompt ?? '');

    //             const dbPlatform = detectDbPlatform(ds);

    //             if (!dbPlatform) {
    //                 setSelectedDataSource('');
    //                 setSelectedDbPlatform('');
    //                 setIsDbPlatformLocked(false);
    //             } else {
    //                 setSelectedDataSource(
    //                     dbPlatform === 'Excel' || dbPlatform === 'PDF' ? 'Documents' : 'Datasets'
    //                 );
    //             }

    //             if (!dbPlatform) {
    //                 setSelectedDataSource('');
    //                 setSelectedDbPlatform('');
    //                 setIsDbPlatformLocked(false);
    //             } else if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
    //                 handleDocumentAsset(dbPlatform);
    //             }
    //             else if (dbPlatform === 'MySQL') {
    //                 if (!mysqlHosts.length) await fetchMysqlHosts();
    //                 const hostOpt = mysqlHosts.find(h => h.value.id === ds.mysql_config_id);
    //                 setSelectedMysqlHost(hostOpt ?? null);

    //                 if (hostOpt) await fetchMysqlDatabases(hostOpt.value);                       // ⬅ new
    //                 if (ds.mysql_database) {
    //                     const dbOpt = { label: ds.mysql_database, value: ds.mysql_database };
    //                     setSelectedMysqlDatabase(dbOpt);
    //                     await fetchMysqlTables(hostOpt?.value, ds.mysql_database);               // ⬅ new
    //                 }

    //                 hydrateMultiTableState(rows, setSelectedMysqlTables, setTableDescriptions);

    //                 /* clear Snowflake UI */
    //                 setSelectedAccount(null);
    //                 setSelectedWarehouse(null);
    //                 setSelectedDatabase(null);
    //                 setSelectedSchema(null);
    //                 setSelectedTable(null);
    //                 setSnowflakeWarehouses([]);
    //                 setSnowflakeDatabases([]);
    //                 setSnowflakeSchemas([]);
    //                 setSnowflakeTables([]);

    //                 setSelectedDbPlatform('MySQL');
    //                 setIsDbPlatformLocked(true);
    //             }
    //             else {  /* Snowflake */
    //                 const account = ds.accountId ? { label: ds.accountId, value: { accountId: ds.accountId, username: ds.sf_username } } : null;
    //                 const warehouse = ds.warehouse_name ? { label: ds.warehouse_name, value: ds.warehouse_name } : null;
    //                 const database = ds.dataset ? { label: ds.dataset, value: ds.dataset } : null;
    //                 const schema = ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null;

    //                 setSelectedAccount(account);
    //                 setSelectedWarehouse(warehouse);
    //                 setSelectedDatabase(database);
    //                 setSelectedSchema(schema);

    //                 if (account) await fetchWarehouses(account.value);              // ⬅ new
    //                 if (warehouse) await fetchDatabases(warehouse.value);             // ⬅ new
    //                 if (database) await fetchSchemas(warehouse.value, database.value); // ⬅ new
    //                 if (schema) await fetchTables(warehouse.value, database.value, schema.value); // ⬅ new

    //                 hydrateMultiTableState(rows, setSelectedTables, setTableDescriptions);

    //                 setSelectedDbPlatform('Snowflake');
    //                 setIsDbPlatformLocked(true);
    //             }
    //         } else {
    //             /* AI disabled */
    //             setSelectedDataSource('');
    //             setSelectedDbPlatform('');
    //             setIsDbPlatformLocked(false);
    //             setQueryPrompt('');
    //             setSummaryPrompt('');
    //             setGraphPrompt('');
    //         }

    //         /* core Tableau fields */
    //         setTableauDashboardName(dashboard.dashboard_name);
    //         setTableauDashboardEmbedLink(dashboard.dashboard_embed_id);
    //         setIsTableauTrustedChecked(dashboard.trusted_attribute === 1);
    //         setSelectedPlatform('Tableau');
    //     }

    //     /* ───────────  REVEAL MODAL  ─────────── */
    //     handleShow();
    // };


    const editDashboard = async (dashboard) => {
        /* 1. RESET */
        setSelectedDataSource('');
        setSelectedDbPlatform('');
        setIsDbPlatformLocked(false);

        /* 2. META */
        const { data } = await axios.get(`${baseURL}/getDatasetInfoById/${dashboard.id}`);
        const rows = data.dataset || [];
        const ds = rows[0] || {};

        /* 3. AI FLAG */
        const aiFlag = !!ds.is_ai_enabled;
        setIsAiEnabled(aiFlag);

        /* helper → chips + desc map */
        const hydrateMulti = (r, tableSetter, descSetter) => {
            if (!r?.length) return;
            const opts = r.map(x => ({ label: x.table_name, value: x.table_name }));
            const descs = Object.fromEntries(r.map(x => [x.table_name, x.table_description || '']));
            tableSetter(opts);
            descSetter(descs);
            setSelectedTableForDescription(opts[0] ?? null);
        };

        /* common toggles */
        setIsDashboardEdit(true);
        setDashboardEditId(dashboard.id);

        /* helper – Excel / PDF */
        const handleDoc = (type) => {
            setSelectedDataSource('Documents');
            setDocFileType(type);
            setExcel({ name: ds.table_name || ds.file_name || 'document' });
            setSelectedDbPlatform('');
            setIsDbPlatformLocked(true);
        };

        /* ───────── DOMO ───────── */
        if (dashboard.dashboard_platform_flag === 0) {
            /* trusted-attribute */
            if (dashboard.trusted_attribute === 1) {
                const res = await axios.get(`${baseURL}/getDashboardInfoById/${dashboard.id}`);
                const filter = JSON.parse(res.data.dashboard[0]?.filter_info || '[]');
                if (filter[0]) {
                    setTrustedAttributeColumnName(filter[0].column);
                    setTrustedAttributeValue(filter[0].values[0]);
                }
                setExcludeUsers(res.data.exclude_users ?? []);
            }

            /* AI */
            if (aiFlag) {
                setQueryPrompt(ds.query_prompt ?? '');
                setSummaryPrompt(ds.summary_prompt ?? '');
                setGraphPrompt(ds.graph_prompt ?? '');

                const dbPlatform = detectDbPlatform(ds);
                setSelectedDataSource(
                    dbPlatform === 'Excel' || dbPlatform === 'PDF' ? 'Documents' : 'Datasets'
                );

                if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
                    handleDoc(dbPlatform);
                } else if (dbPlatform === 'MySQL') {
                    /* MySQL values only — no heavy fetch */
                    setSelectedMysqlHost(mysqlHosts.find(h => h.value.id === ds.mysql_config_id) ?? null);
                    if (ds.mysql_database) setSelectedMysqlDatabase({ label: ds.mysql_database, value: ds.mysql_database });
                    hydrateMulti(rows, setSelectedMysqlTables, setTableDescriptions);
                    clearSnowflake();
                    setSelectedDbPlatform('MySQL');
                    setIsDbPlatformLocked(true);
                } else if (dbPlatform === 'Snowflake') {
                    setSelectedAccount(ds.accountId ? { label: ds.accountId, value: { accountId: ds.accountId, username: ds.sf_username } } : null);
                    setSelectedWarehouse(ds.warehouse_name ? { label: ds.warehouse_name, value: ds.warehouse_name } : null);
                    setSelectedDatabase(ds.dataset ? { label: ds.dataset, value: ds.dataset } : null);
                    setSelectedSchema(ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null);
                    hydrateMulti(rows, setSelectedTables, setTableDescriptions);
                    setSelectedDbPlatform('Snowflake');
                    setIsDbPlatformLocked(true);
                }
            }

            /* core DOMO */
            setDashboardName(dashboard.dashboard_name);
            setDashboardEmbedId(dashboard.dashboard_embed_id);
            setIsTrustedChecked(dashboard.trusted_attribute === 1);
            setSelectedPlatform('DOMO');
        }

        /* ───────── POWER BI ───────── */
        else if (dashboard.dashboard_platform_flag === 1) {
            if (aiFlag) {
                setQueryPrompt(ds.query_prompt ?? '');
                setSummaryPrompt(ds.summary_prompt ?? '');
                setGraphPrompt(ds.graph_prompt ?? '');

                const dbPlatform = detectDbPlatform(ds);
                setSelectedDataSource(
                    dbPlatform === 'Excel' || dbPlatform === 'PDF' ? 'Documents' : 'Datasets'
                );

                if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
                    handleDoc(dbPlatform);
                } else if (dbPlatform === 'MySQL') {
                    setSelectedMysqlHost(mysqlHosts.find(h => h.value.id === ds.mysql_config_id) ?? null);
                    if (ds.mysql_database) setSelectedMysqlDatabase({ label: ds.mysql_database, value: ds.mysql_database });
                    hydrateMulti(rows, setSelectedMysqlTables, setTableDescriptions);
                    clearSnowflake();
                    setSelectedDbPlatform('MySQL');
                    setIsDbPlatformLocked(true);
                } else if (dbPlatform === 'Snowflake') {
                    setSelectedAccount(ds.accountId ? { label: ds.accountId, value: { accountId: ds.accountId, username: ds.sf_username } } : null);
                    setSelectedWarehouse(ds.warehouse_name ? { label: ds.warehouse_name, value: ds.warehouse_name } : null);
                    setSelectedDatabase(ds.dataset ? { label: ds.dataset, value: ds.dataset } : null);
                    setSelectedSchema(ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null);

                    hydrateMulti(rows,                             /* chips + descriptions */
                        opts => {                                    /* ⬅ dropdown fix */
                            setSelectedTables(opts);                   // multi
                            setSelectedTable(opts[0] ?? null);         // single
                        },
                        setTableDescriptions
                    );

                    setSelectedDbPlatform('Snowflake');
                    setIsDbPlatformLocked(true);
                }
            } else {
                unlockAi();
            }

            /* single/dynamic role */
            if (dashboard.trusted_attribute === 1) { setIsDynamicGroup(true); setIsClosedGroup(false); }
            else { setIsClosedGroup(true); setIsDynamicGroup(false); setDashboardRole(dashboard.single_role); }

            /* core PBI */
            setPowerbiDashboardName(dashboard.dashboard_name);
            setReportId(dashboard.dashboard_embed_id);
            setWorkspaceId(dashboard.workspace_id);
            setSelectedPlatform('PowerBi');
        }

        /* ───────── TABLEAU ───────── */
        else if (dashboard.dashboard_platform_flag === 2) {
            /* trusted-attribute */
            if (dashboard.trusted_attribute === 1) {
                const res = await axios.get(`${baseURL}/getTableauDashboardInfoById/${dashboard.id}`);
                const fi = JSON.parse(res.data.dashboard[0]?.filter_info || '[]');
                if (fi[0]) {
                    setTableauTrustedAttributeColumnName(fi[0].column);
                    setTableauTrustedAttributeValue(fi[0].values[0]);
                }
                setExcludeUsers(res.data.exclude_users ?? []);
            }

            if (aiFlag) {
                setQueryPrompt(ds.query_prompt ?? '');
                setSummaryPrompt(ds.summary_prompt ?? '');
                setGraphPrompt(ds.graph_prompt ?? '');

                const dbPlatform = detectDbPlatform(ds);
                setSelectedDataSource(
                    dbPlatform === 'Excel' || dbPlatform === 'PDF' ? 'Documents' : 'Datasets'
                );

                if (dbPlatform === 'Excel' || dbPlatform === 'PDF') {
                    handleDoc(dbPlatform);
                } else if (dbPlatform === 'MySQL') {
                    setSelectedMysqlHost(mysqlHosts.find(h => h.value.id === ds.mysql_config_id) ?? null);
                    if (ds.mysql_database) setSelectedMysqlDatabase({ label: ds.mysql_database, value: ds.mysql_database });
                    hydrateMulti(rows, setSelectedMysqlTables, setTableDescriptions);
                    clearSnowflake();
                    setSelectedDbPlatform('MySQL');
                    setIsDbPlatformLocked(true);
                } else if (dbPlatform === 'Snowflake') {
                    setSelectedAccount(ds.accountId ? { label: ds.accountId, value: { accountId: ds.accountId, username: ds.sf_username } } : null);
                    setSelectedWarehouse(ds.warehouse_name ? { label: ds.warehouse_name, value: ds.warehouse_name } : null);
                    setSelectedDatabase(ds.dataset ? { label: ds.dataset, value: ds.dataset } : null);
                    setSelectedSchema(ds.schema_name ? { label: ds.schema_name, value: ds.schema_name } : null);

                    hydrateMulti(rows,
                        opts => {
                            setSelectedTables(opts);
                            setSelectedTable(opts[0] ?? null);
                        },
                        setTableDescriptions
                    );

                    setSelectedDbPlatform('Snowflake');
                    setIsDbPlatformLocked(true);
                }
            } else {
                unlockAi();
            }

            /* core Tableau */
            setTableauDashboardName(dashboard.dashboard_name);
            setTableauDashboardEmbedLink(dashboard.dashboard_embed_id);
            setIsTableauTrustedChecked(dashboard.trusted_attribute === 1);
            setSelectedPlatform('Tableau');
        }

        /* show modal */
        handleShow();

        /* helpers */
        function clearSnowflake() {
            setSelectedAccount(null);
            setSelectedWarehouse(null);
            setSelectedDatabase(null);
            setSelectedSchema(null);
            setSelectedTables([]);
            setSnowflakeWarehouses([]); setSnowflakeDatabases([]); setSnowflakeSchemas([]); setSnowflakeTables([]);
        }
        function unlockAi() {
            setSelectedDataSource(''); setSelectedDbPlatform(''); setIsDbPlatformLocked(false);
            setQueryPrompt(''); setSummaryPrompt(''); setGraphPrompt('');
        }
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

    const handlePlatformChange = (input) => {
        let value;

        // Check if input is from React Select (object with value property)
        if (input && typeof input === 'object' && 'value' in input) {
            value = input.value;
        }
        // Check if input is from native select (event object with target)
        else if (input && input.target) {
            value = input.target.value;
        }
        // Handle null/undefined cases
        else {
            value = '';
        }

        setSelectedPlatform(value);
    };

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


    function resetAiFields() {
        /* wipe DB-config */
        setSelectedDataSource('');
        setSelectedDbPlatform('');
        setDatasetMode('new');
        setSelectedDataset(null);
        setDocFileType('');
        setExcel('');
        setSelectedAccount(null);
        setSelectedWarehouse(null);
        setSelectedDatabase(null);
        setSelectedSchema(null);
        setSelectedTable(null);
        setSelectedTables([]);
        setSelectedMysqlHost(null);
        setSelectedMysqlDatabase(null);
        setSelectedMysqlTable(null);
        setSelectedMysqlTables([]);
        /* wipe prompts */
        setQueryPrompt('');
        setSummaryPrompt('');
        setGraphPrompt('');
    }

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

    const handleSearchChange = (e) => setSearchText(e.target.value);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    // Helper function to capitalize the first letter of each word
    const capitalizeDashboardName = (name) => {
        if (!name || typeof name !== 'string') return '';

        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    };


    return (
        <>

            {/* ----------------  primaryActiveTab === 'Dashboards' START ----------------*/}

            {primaryActiveTab === 'Dashboards' && (

                <div className="mt-3 flex justify-between items-center border-b border-gray-200">
                    {/* Search Bar */}
                    <div className="flex items-center space-x-1 rounded-md text-sm transition border border-gray-200 bg-white shadow-sm mb-3">
                        <div className="flex items-center space-x-1 pl-3 pr-2 py-2 text-gray-700">
                            <IconSearch size={16} />
                            <input
                                type="text"
                                value={searchText}
                                onChange={handleSearchChange}
                                placeholder="Search dashboards..."
                                className="text-sm focus:outline-none bg-transparent border-0 w-40"
                            />
                        </div>
                        {searchText.length > 0 && (
                            <button className={`px-3 py-2 text-gray-800 hover:text-${selectedColor}-600 border-l`}>
                                <IconSend className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center space-x-4 mb-3">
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
                            className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white shadow-sm`}
                            onClick={() => {
                                handleDashboardModalClose();  // ← clear all the old bits
                                setIsDashboardEdit(false);    // add-mode
                                setTrustedAttributeValue("Email");
                                handleShow();
                            }}

                        >
                            <IoIosAdd className="w-5 h-5" />
                            <span className="text-sm">Add Dashboard</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Grid View - only visible when activeTab === 'dashboard' and viewTab === 'grid' */}
            {primaryActiveTab === 'Dashboards' && activeTab === 'dashboard' && viewTab === 'grid' && (
                <div className="flex-1 overflow-y-auto py-4 ">
                    {/* Assets Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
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
                                        className="bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
                                    >
                                        {/* Header */}
                                        <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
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
                                                        alt={
                                                            dashboard.dashboard_platform_flag === 1
                                                                ? "PowerBI"
                                                                : dashboard.dashboard_platform_flag === 0
                                                                    ? "DOMO"
                                                                    : dashboard.dashboard_platform_flag === 2
                                                                        ? "Tableau"
                                                                        : "Dashboard"
                                                        }
                                                        className="w-6 h-6 object-contain" />
                                                </div>
                                                <div>
                                                    <h3 className="font-medium text-sm text-gray-800">
                                                        {dashboard.dashboard_platform_flag === 1
                                                            ? "PowerBI"
                                                            : dashboard.dashboard_platform_flag === 0
                                                                ? "DOMO"
                                                                : dashboard.dashboard_platform_flag === 2
                                                                    ? "Tableau"
                                                                    : "Unknown Platform"}
                                                    </h3>
                                                    <p className="text-xs text-gray-500">
                                                        Dashboard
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
                                                    {capitalizeDashboardName(dashboard.dashboard_name)}
                                                </h4>
                                                <div className="h-[2px] w-20 bg-gray-200 mb-3"></div>
                                            </div>

                                            <p className="text-sm font-semibold text-gray-700 mb-2">
                                                Owned by:{' '}
                                                <span className="text-gray-500 font-normal">
                                                    {dashboard.first_name + " " + dashboard.last_name}
                                                </span>
                                            </p>
                                            <p className="text-sm font-semibold text-gray-700 mb-2">
                                                Shared:{' '}
                                                <span className="text-gray-500 font-normal">
                                                    {dashboard.count == null ? 0 : dashboard.count} {dashboard.count === 1 ? 'user' : 'users'}
                                                </span>
                                            </p>

                                            <p className="text-sm font-semibold text-gray-700 mb-2">
                                                Date:{' '}
                                                <span className="text-gray-500 font-normal">
                                                    {formatDate(dashboard.created_on)}
                                                </span>
                                            </p>

                                        </div>

                                        {/* Footer */}
                                        <div className="bg-gray-50 px-3 py-2.5 border-t mt-auto">
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                                                        title="Share"
                                                        onClick={() => handleShareDashboardClick(dashboard.id)}
                                                    >
                                                        <IconShare size={17} />
                                                    </button>

                                                    {/* Edit: only for Snowflake / MySQL */}

                                                    <button
                                                        className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                                                        title="Edit"
                                                        onClick={() => editDashboard(dashboard)}
                                                    >
                                                        <IconEdit size={17} />
                                                    </button>


                                                    <button
                                                        className="p-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all duration-200"
                                                        title="Delete"
                                                    >
                                                        <IconTrash rash size={17} />
                                                    </button>
                                                </div>


                                                <div className={`p-[2px] rounded-full bg-${selectedColor}-600`}>
                                                    <button
                                                        className={`bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-sm transition-all duration-200 font-medium rounded-full`}
                                                        onClick={() => viewDashboard(dashboard.id, dashboard.dashboard_platform_flag)}
                                                    >
                                                        <span>View</span>
                                                    </button>

                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                    </div>

                    {/* If no assets in the array */}
                    {filteredDashboards.length === 0 && (
                        <div className="flex flex-col items-center justify-center p-10 bg-gray-50 rounded-lg mt-4 border border-dashed border-gray-300">
                            <div className="text-gray-400 mb-4">
                                <IconTable size={48} />
                            </div>
                            <h3 className="text-gray-600 font-medium mb-2">No assets found</h3>
                        </div>
                    )}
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

                                    <div className="shadow-sm border border-gray-100 rounded-t-lg">
                                        {/* Header Section - Gray Background */}
                                        <div className="bg-gray-50 p-4 rounded-t-lg text-black border-b border-gray-100">
                                            <div className="flex items-center">
                                                <h3 className="text-lg font-medium">Select a platform</h3>
                                            </div>
                                        </div>

                                        {/* Body Section - White Background */}
                                        <div className="bg-white p-6 rounded-b-lg">

                                            <div className="grid grid-cols-1 gap-6">
                                                <div>
                                                    <label htmlFor="platformSelect" className="text-gray-700">
                                                        Select Platform
                                                    </label>
                                                    <div className="mt-2">
                                                        <Select
                                                            id="platformSelect"
                                                            options={platformOptions}
                                                            value={platformOptions.find(option => option.value === selectedPlatform) || null}
                                                            onChange={handlePlatformChange}
                                                            placeholder="Select a platform"
                                                            isSearchable={false}
                                                            className="react-select-container"
                                                            classNamePrefix="react-select"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                )}

                                {selectedPlatform === "DOMO" && (
                                    <div className="space-y-8">


                                        {/* Dashboard Information Section */}
                                        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                                            {/* Header */}
                                            <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                                                <div className="flex items-center">
                                                    <h3 className="text-lg font-medium">Connect Your Dashboard</h3>
                                                </div>
                                                <p className="text-sm text-gray-700">
                                                    Enter the dashboard details to connect with your dashboard.
                                                </p>
                                            </div>

                                            <div className="p-6 space-y-6">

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

                                        {/* ─────────── Enable Embed AI ─────────── */}
                                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-8 relative">
                                            <div className="flex items-center justify-between p-4">
                                                <h3 className="text-lg font-medium text-gray-700">Enable Embed AI</h3>

                                                {/* <input
                                                    type="checkbox"
                                                    className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-400"

                                                /> */}
                                                <input
                                                    type="checkbox"
                                                    checked={isAiEnabled}
                                                    onChange={e => {
                                                        const on = e.target.checked;
                                                        setIsAiEnabled(on);
                                                        if (!on) resetAiFields();        // wipe when turned OFF
                                                    }}
                                                    className="absolute left-1/2 -translate-x-1/2 w-full h-full peer appearance-none rounded-md"
                                                />
                                                <span className="w-10 h-5 flex items-center flex-shrink-0 ml-2 p-0.5 bg-gray-300 rounded-full duration-300 ease-in-out
         peer-checked:bg-blue-400 after:w-4 after:h-4 after:bg-white after:rounded-full after:shadow-md
         after:duration-300 peer-checked:after:translate-x-5 cursor-pointer after:content-[''] after:inline-block"></span>
                                            </div>
                                        </div>


                                        {isAiEnabled && (

                                            <>
                                                {/* ──────────── Database / Dataset Configuration SECTION ──────────── */}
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

                                                    {/* ───────────── Pickers & Forms ───────────── */}
                                                    <div className="p-6 space-y-6">
                                                        {/* ───────────── Data-source & platform pickers ───────────── */}
                                                        <div className="space-y-6">
                                                            {/* Data-source selector */}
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
                                                                        /* reset everything downstream */
                                                                        setSelectedDbPlatform('');
                                                                        setDatasetMode('new');
                                                                        setSelectedDataset(null);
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

                                                            {/* Platform selector */}
                                                            {selectedDataSource === 'Datasets' && (
                                                                <div>
                                                                    <label className="text-gray-700 font-medium block mb-2">
                                                                        Select Platform <span className="text-red-500">*</span>
                                                                    </label>
                                                                    {/* <Select
                                                                id="dbPlatformSelect"
                                                                options={tablePlatforms}                            
                                                                value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                                               
                                                                onChange={opt => {
                                                                    const platform = opt?.value || '';
                                                                    setSelectedDbPlatform(platform);
                                                                    setDatasetMode('new');
                                                                    setSelectedDataset(null);
                                                                    setExistingDatasets([]);        
                                                                }}
                                                                isDisabled={dbCfgLocked || dsLocked}
                                                                placeholder="Choose a database platform…"
                                                                className="react-select-container w-full"
                                                                classNamePrefix="react-select"
                                                            /> */}
                                                                    <Select
                                                                        id="dbPlatformSelect"
                                                                        options={tablePlatforms}
                                                                        value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                                                        onChange={opt => {
                                                                            const platform = opt?.value || '';
                                                                            setSelectedDbPlatform(platform);
                                                                            setExistingDatasets([]);          // <-- force refetch
                                                                            setDatasetMode('new');
                                                                            setSelectedDataset(null);
                                                                        }}
                                                                        isDisabled={dbCfgLocked || dsLocked}
                                                                        placeholder="Choose a database platform…"
                                                                        className="react-select-container w-full"
                                                                        classNamePrefix="react-select"
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* ───────────── MODE PICK (new / existing) ───────────── */}
                                                        {selectedDataSource === 'Datasets' && selectedDbPlatform && (
                                                            <div className="mt-6 space-y-4">
                                                                {/* radio buttons */}
                                                                <div className="flex items-center space-x-6">
                                                                    <label className="inline-flex items-center">
                                                                        <input
                                                                            type="radio"
                                                                            className="h-4 w-4 text-blue-600 border-gray-300"
                                                                            name="datasetMode"
                                                                            value="new"
                                                                            checked={datasetMode === 'new'}
                                                                            onChange={() => {
                                                                                setDatasetMode('new');
                                                                                setSelectedDataset(null);
                                                                            }}
                                                                        />
                                                                        <span className="ml-2 text-sm text-gray-700">
                                                                            Configure new database
                                                                        </span>
                                                                    </label>

                                                                    <label className="inline-flex items-center">
                                                                        <input
                                                                            type="radio"
                                                                            className="h-4 w-4 text-blue-600 border-gray-300"
                                                                            name="datasetMode"
                                                                            value="existing"
                                                                            checked={datasetMode === 'existing'}
                                                                            onChange={() => {
                                                                                setDatasetMode('existing');
                                                                                setSelectedDataset(null);
                                                                                /* lazy-load once per platform */
                                                                                if (!existingDatasets.length) fetchExistingDatasets(selectedDbPlatform);
                                                                            }}
                                                                        />
                                                                        <span className="ml-2 text-sm text-gray-700">
                                                                            Select from configured
                                                                        </span>
                                                                    </label>
                                                                </div>

                                                                {/* Existing-dataset dropdown */}
                                                                {/*
                                                        
                                                        {datasetMode === 'existing' && (
                                                            <div>
                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                    Select Dataset <span className="text-red-500">*</span>
                                                                </label>
                                                                <Select
                                                                    id="existingDatasetSelect"
                                                                    options={existingDatasets}            
                                                                    value={selectedDataset}
                                                                    onChange={opt => setSelectedDataset(opt)}
                                                                    isLoading={isDatasetsLoading}
                                                                    placeholder="Choose a dataset…"
                                                                    className="react-select-container w-full"
                                                                    classNamePrefix="react-select"
                                                                    noOptionsMessage={() =>
                                                                        isDatasetsLoading ? 'Loading…' : 'No datasets found'
                                                                    }
                                                                    isMulti
                                                                />
                                                            </div>
                                                        )}
                                                        */}

                                                                {datasetMode === 'existing' && (
                                                                    <>
                                                                        {/* ── 1️⃣  Group picker (schema / database) ───────────────────── */}
                                                                        <div className="mb-4">
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                {selectedDbPlatform === 'Snowflake' ? 'Schema' : 'Database'}
                                                                            </label>
                                                                            <Select
                                                                                id="assetGroupSelect"
                                                                                options={assetGroups}
                                                                                value={selectedAssetGroup}
                                                                                onChange={handleGroupPick}
                                                                                isLoading={isDatasetsLoading}
                                                                                placeholder="Choose…"
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() =>
                                                                                    isDatasetsLoading ? 'Loading…' : 'No groups found'
                                                                                }
                                                                            />
                                                                        </div>

                                                                        {/* ── 2️⃣  Table picker – appears after group selection ────────── */}
                                                                        <div>
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                            </label>
                                                                            <Select
                                                                                id="assetTableSelect"
                                                                                options={assetTables}
                                                                                value={selectedAssetTables}
                                                                                onChange={handleTablePick}
                                                                                isMulti           /* keep multi-select like before */
                                                                                closeMenuOnSelect={false}
                                                                                isDisabled={!selectedAssetGroup}
                                                                                placeholder={
                                                                                    selectedAssetGroup ? 'Choose one or more…' : 'Select a schema / DB first'
                                                                                }
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() => 'No tables found'}
                                                                            />
                                                                        </div>
                                                                    </>
                                                                )}

                                                            </div>
                                                        )}

                                                        {/* ───────────── PLATFORM-SPECIFIC FORMS ───────────── */}
                                                        {selectedDataSource === 'Datasets' && (
                                                            <>
                                                                {/* ====================  S N O W F L A K E  ==================== */}
                                                                {selectedDbPlatform === 'Snowflake' && (
                                                                    <div>
                                                                        {/* grid Account / WH / DB / Schema */}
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
                                                                                    onChange={option => {
                                                                                        setSelectedAccount(option || null);
                                                                                        /* reset cascade */
                                                                                        setSelectedWarehouse(null);
                                                                                        setSelectedDatabase(null);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeWarehouses([]);
                                                                                        setSnowflakeDatabases([]);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchWarehouses(option.value);
                                                                                    }}
                                                                                    placeholder="Select an account…"
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isDisabled={datasetMode === 'existing'}
                                                                                    onMenuOpen={fetchAccounts}
                                                                                    noOptionsMessage={() => "No accounts configured"}
                                                                                />
                                                                            </div>

                                                                            {/* Warehouse */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Warehouse
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeWarehouse"
                                                                                    options={snowflakeWarehouses}
                                                                                    value={selectedWarehouse}
                                                                                    onChange={option => {
                                                                                        setSelectedWarehouse(option);
                                                                                        setSelectedDatabase(null);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeDatabases([]);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchDatabases(option.value);
                                                                                    }}
                                                                                    placeholder={selectedAccount ? "Select a warehouse…" : "First select an account"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedAccount}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedAccount && fetchWarehouses(selectedAccount.value)}
                                                                                    isLoading={isWarehousesLoading}
                                                                                    noOptionsMessage={() => "No warehouses available"}
                                                                                />
                                                                            </div>

                                                                            {/* Database */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Database
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeDatabase"
                                                                                    options={snowflakeDatabases}
                                                                                    value={selectedDatabase}
                                                                                    onChange={option => {
                                                                                        setSelectedDatabase(option);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchSchemas(selectedWarehouse.value, option.value);
                                                                                    }}
                                                                                    placeholder={selectedWarehouse ? "Select a database…" : "First select a warehouse"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedWarehouse}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedWarehouse && fetchDatabases(selectedWarehouse.value)}
                                                                                    isLoading={isDatabasesLoading}
                                                                                    noOptionsMessage={() => "No databases available"}
                                                                                />
                                                                            </div>

                                                                            {/* Schema */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Schema
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeSchema"
                                                                                    options={snowflakeSchemas}
                                                                                    value={selectedSchema}
                                                                                    onChange={option => {
                                                                                        setSelectedSchema(option);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchTables(selectedWarehouse.value, selectedDatabase.value, option.value);
                                                                                    }}
                                                                                    placeholder={selectedDatabase ? "Select a schema…" : "First select a database"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedDatabase}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedDatabase && fetchSchemas(selectedWarehouse.value, selectedDatabase.value)}
                                                                                    isLoading={isSchemasLoading}
                                                                                    noOptionsMessage={() => "No schemas available"}
                                                                                />
                                                                            </div>

                                                                            {/* Tables (multi) */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeTables"
                                                                                    options={snowflakeTables}
                                                                                    value={selectedTables}
                                                                                    onChange={opts => handleTablesChange(setSelectedTables, opts)}
                                                                                    isMulti
                                                                                    closeMenuOnSelect={false}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    placeholder={selectedSchema ? "Select one or more…" : "First select a schema"}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedSchema}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedSchema && fetchTables(selectedWarehouse.value, selectedDatabase.value, selectedSchema.value)}
                                                                                    isLoading={isTablesLoading}
                                                                                    noOptionsMessage={() => "No tables available"}
                                                                                />

                                                                                {/* chips */}
                                                                                {selectedTables.length > 0 && (
                                                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                                                        {selectedTables.map(t => (
                                                                                            <div
                                                                                                key={t.value}
                                                                                                onClick={() => setSelectedTableForDescription(t)}
                                                                                                className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm cursor-pointer transition
                          ${selectedTableForDescription?.value === t.value
                                                                                                        ? 'bg-blue-100 border-blue-300 text-blue-800 ring-2 ring-blue-200'
                                                                                                        : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'}`}
                                                                                            >
                                                                                                {t.label}
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </div>

                                                                            {/* Description */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table Description
                                                                                </label>
                                                                                <textarea
                                                                                    rows={7}
                                                                                    className={`mt-3 block w-full px-4 py-3 text-gray-700 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none transition-all
                    ${selectedTables.length === 0 && 'cursor-not-allowed opacity-60 bg-gray-100'}`}
                                                                                    placeholder={
                                                                                        selectedTableForDescription
                                                                                            ? `Enter description for ${selectedTableForDescription.label}…`
                                                                                            : selectedTables.length
                                                                                                ? 'Click a table badge to start writing…'
                                                                                                : 'Choose a table first…'
                                                                                    }
                                                                                    value={
                                                                                        selectedTableForDescription
                                                                                            ? tableDescriptions[selectedTableForDescription.value] || ''
                                                                                            : ''
                                                                                    }
                                                                                    onChange={handleDescChange}
                                                                                    disabled={datasetMode === 'existing' || selectedTables.length === 0}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* ======================  M y S Q L  ====================== */}
                                                                {selectedDbPlatform === 'MySQL' && (
                                                                    <div>
                                                                        {/* Host / DB / Table (multi) */}
                                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                            {/* host */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    MySQL Host <span className="text-red-500">*</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlHostSelect"
                                                                                    options={mysqlHosts}
                                                                                    value={selectedMysqlHost}
                                                                                    onChange={opt => {
                                                                                        setSelectedMysqlHost(opt || null);
                                                                                        setSelectedMysqlDatabase(null);
                                                                                        setSelectedMysqlTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setMysqlDatabases([]);
                                                                                        setMysqlTables([]);
                                                                                        if (opt) fetchMysqlDatabases(opt.value);
                                                                                    }}
                                                                                    isDisabled={datasetMode === 'existing'}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlHostsLoading}
                                                                                    onMenuOpen={fetchMysqlHosts}
                                                                                    placeholder="Select a host…"
                                                                                    noOptionsMessage={() => "No hosts configured"}
                                                                                />
                                                                            </div>

                                                                            {/* database */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Database
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlDatabaseSelect"
                                                                                    options={mysqlDatabases}
                                                                                    value={selectedMysqlDatabase}
                                                                                    onChange={opt => {
                                                                                        setSelectedMysqlDatabase(opt);
                                                                                        setSelectedMysqlTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setMysqlTables([]);
                                                                                        if (opt) fetchMysqlTables(selectedMysqlHost?.value, opt.value);
                                                                                    }}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedMysqlHost}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlDbLoading}
                                                                                    placeholder={selectedMysqlHost ? "Select a database…" : "First select a host"}
                                                                                    noOptionsMessage={() => "No databases"}
                                                                                />
                                                                            </div>

                                                                            {/* tables (multi) */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlTableSelect"
                                                                                    options={mysqlTables}
                                                                                    value={selectedMysqlTables}
                                                                                    onChange={opts => handleTablesChange(setSelectedMysqlTables, opts)}
                                                                                    isMulti
                                                                                    closeMenuOnSelect={false}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedMysqlDatabase}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlTblLoading}
                                                                                    placeholder={selectedMysqlDatabase ? "Select one or more…" : "First select a database"}
                                                                                    noOptionsMessage={() => "No tables"}
                                                                                />

                                                                                {/* chips */}
                                                                                {selectedMysqlTables.length > 0 && (
                                                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                                                        {selectedMysqlTables.map(t => (
                                                                                            <div
                                                                                                key={t.value}
                                                                                                onClick={() => setSelectedTableForDescription(t)}
                                                                                                className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm cursor-pointer transition
                          ${selectedTableForDescription?.value === t.value
                                                                                                        ? 'bg-blue-100 border-blue-300 text-blue-800 ring-2 ring-blue-200'
                                                                                                        : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'}`}
                                                                                            >
                                                                                                {t.label}
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </div>

                                                                            {/* description */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table Description
                                                                                </label>
                                                                                <textarea
                                                                                    rows={7}
                                                                                    className={`mt-3 block w-full px-4 py-3 text-gray-700 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none transition-all
                    ${selectedMysqlTables.length === 0 && 'cursor-not-allowed opacity-60 bg-gray-100'}`}
                                                                                    placeholder={
                                                                                        selectedTableForDescription
                                                                                            ? `Enter description for ${selectedTableForDescription.label}…`
                                                                                            : selectedMysqlTables.length
                                                                                                ? 'Click a table badge to start writing…'
                                                                                                : 'Choose a table first…'
                                                                                    }
                                                                                    value={
                                                                                        selectedTableForDescription
                                                                                            ? tableDescriptions[selectedTableForDescription.value] || ''
                                                                                            : ''
                                                                                    }
                                                                                    onChange={handleDescChange}
                                                                                    disabled={datasetMode === 'existing' || selectedMysqlTables.length === 0}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}

                                                        {/* ───────────── DOCUMENTS (Excel / PDF) ───────────── */}
                                                        {/* ───────────── DOCUMENTS (Excel / PDF) ───────────── */}
                                                        {selectedDataSource === 'Documents' && (
                                                            <>
                                                                {/* ╭────────────────────  NEW • EXISTING radio  ────────────────────╮ */}
                                                                <div className="mt-6 space-y-4">
                                                                    <div className="flex items-center space-x-6">
                                                                        {/* Upload NEW */}
                                                                        <label className="inline-flex items-center">
                                                                            <input
                                                                                type="radio"
                                                                                className="h-4 w-4 text-blue-600 border-gray-300"
                                                                                name="docMode"
                                                                                value="new"
                                                                                checked={datasetMode === 'new'}
                                                                                onChange={() => {
                                                                                    setDatasetMode('new');
                                                                                    setSelectedDataset(null);
                                                                                    setDocFileType('');
                                                                                    setExcel('');
                                                                                }}
                                                                            />
                                                                            <span className="ml-2 text-sm text-gray-700">Upload new document</span>
                                                                        </label>

                                                                        {/* Select EXISTING */}
                                                                        <label className="inline-flex items-center">
                                                                            <input
                                                                                type="radio"
                                                                                className="h-4 w-4 text-blue-600 border-gray-300"
                                                                                name="docMode"
                                                                                value="existing"
                                                                                checked={datasetMode === 'existing'}
                                                                                onChange={() => {
                                                                                    setDatasetMode('existing');
                                                                                    setSelectedDataset(null);
                                                                                    setDocFileType('');
                                                                                    setExcel('');
                                                                                    /* lazy-load once per switch */
                                                                                    fetchExistingDatasets('Excel');          // Excel/PDF live in the Excel asset table
                                                                                }}
                                                                            />
                                                                            <span className="ml-2 text-sm text-gray-700">Select from configured</span>
                                                                        </label>
                                                                    </div>

                                                                    {/* Existing-document dropdown */}
                                                                    {datasetMode === 'existing' && (
                                                                        <div>
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                Select Document <span className="text-red-500">*</span>
                                                                            </label>
                                                                            <Select
                                                                                id="existingDocSelect"
                                                                                options={existingDatasets}                 /* [{value:assetId,label:'file_name.xlsx'}, …] */
                                                                                value={selectedDataset}
                                                                                onChange={opt => setSelectedDataset(opt)}
                                                                                isLoading={isDatasetsLoading}
                                                                                placeholder="Choose a document…"
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() =>
                                                                                    isDatasetsLoading ? 'Loading…' : 'No documents found'
                                                                                }
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                {/* ╰──────────────────────────────────────────────────────────────────╯ */}

                                                                {/* ╭──────────────────────  UPLOAD UI  ──────────────────────────────╮ */}
                                                                {datasetMode === 'new' && (
                                                                    <div className="mt-6 space-y-6">
                                                                        <h4 className="text-md font-medium text-gray-700">Upload Document</h4>

                                                                        <div className="grid grid-cols-3 gap-6 items-end">
                                                                            {/* File-format select */}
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
                                                                                        docFileType
                                                                                            ? { value: docFileType, label: docFileType === 'Excel' ? 'Excel ' : 'PDF' }
                                                                                            : null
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

                                                                            {/* File-picker */}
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
                                                                                                onChange={e => {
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
                                                                {/* ╰──────────────────────────────────────────────────────────────────╯ */}
                                                            </>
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






                                    </div>
                                )}

                                {selectedPlatform === "PowerBi" && (
                                    <>

                                        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                                            {/* Header */}
                                            <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                                                <div className="flex items-center">
                                                    <h3 className="text-lg font-medium">Connect Your Dashboard</h3>
                                                </div>
                                                <p className="text-sm text-gray-700">
                                                    Enter the dashboard details to connect with your dashboard.
                                                </p>
                                            </div>

                                            <div className="p-6 space-y-6">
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
                                            </div>

                                        </div>


                                        {/* ─────────── Enable Embed AI ─────────── */}
                                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-8 relative">
                                            <div className="flex items-center justify-between p-4">
                                                <h3 className="text-lg font-medium text-gray-700">Enable Embed AI</h3>

                                                {/* <input
                                                    type="checkbox"
                                                    className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-400"

                                                /> */}
                                                <input
                                                    type="checkbox"
                                                    checked={isAiEnabled}
                                                    onChange={e => {
                                                        const on = e.target.checked;
                                                        setIsAiEnabled(on);
                                                        if (!on) resetAiFields();        // wipe when turned OFF
                                                    }}
                                                    className="absolute left-1/2 -translate-x-1/2 w-full h-full peer appearance-none rounded-md"
                                                />
                                                <span className="w-10 h-5 flex items-center flex-shrink-0 ml-2 p-0.5 bg-gray-300 rounded-full duration-300 ease-in-out
         peer-checked:bg-blue-400 after:w-4 after:h-4 after:bg-white after:rounded-full after:shadow-md
         after:duration-300 peer-checked:after:translate-x-5 cursor-pointer after:content-[''] after:inline-block"></span>
                                            </div>
                                        </div>


                                        {isAiEnabled && (

                                            <>
                                                {/* ──────────── Database / Dataset Configuration SECTION ──────────── */}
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

                                                    {/* ───────────── Pickers & Forms ───────────── */}
                                                    <div className="p-6 space-y-6">
                                                        {/* ───────────── Data-source & platform pickers ───────────── */}
                                                        <div className="space-y-6">
                                                            {/* Data-source selector */}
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
                                                                        /* reset everything downstream */
                                                                        setSelectedDbPlatform('');
                                                                        setDatasetMode('new');
                                                                        setSelectedDataset(null);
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

                                                            {/* Platform selector */}
                                                            {selectedDataSource === 'Datasets' && (
                                                                <div>
                                                                    <label className="text-gray-700 font-medium block mb-2">
                                                                        Select Platform <span className="text-red-500">*</span>
                                                                    </label>
                                                                    {/* <Select
                                                                id="dbPlatformSelect"
                                                                options={tablePlatforms}                            
                                                                value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                                               
                                                                onChange={opt => {
                                                                    const platform = opt?.value || '';
                                                                    setSelectedDbPlatform(platform);
                                                                    setDatasetMode('new');
                                                                    setSelectedDataset(null);
                                                                    setExistingDatasets([]);        
                                                                }}
                                                                isDisabled={dbCfgLocked || dsLocked}
                                                                placeholder="Choose a database platform…"
                                                                className="react-select-container w-full"
                                                                classNamePrefix="react-select"
                                                            /> */}
                                                                    <Select
                                                                        id="dbPlatformSelect"
                                                                        options={tablePlatforms}
                                                                        value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                                                        onChange={opt => {
                                                                            const platform = opt?.value || '';
                                                                            setSelectedDbPlatform(platform);
                                                                            setExistingDatasets([]);          // <-- force refetch
                                                                            setDatasetMode('new');
                                                                            setSelectedDataset(null);
                                                                        }}
                                                                        isDisabled={dbCfgLocked || dsLocked}
                                                                        placeholder="Choose a database platform…"
                                                                        className="react-select-container w-full"
                                                                        classNamePrefix="react-select"
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* ───────────── MODE PICK (new / existing) ───────────── */}
                                                        {selectedDataSource === 'Datasets' && selectedDbPlatform && (
                                                            <div className="mt-6 space-y-4">
                                                                {/* radio buttons */}
                                                                <div className="flex items-center space-x-6">
                                                                    <label className="inline-flex items-center">
                                                                        <input
                                                                            type="radio"
                                                                            className="h-4 w-4 text-blue-600 border-gray-300"
                                                                            name="datasetMode"
                                                                            value="new"
                                                                            checked={datasetMode === 'new'}
                                                                            onChange={() => {
                                                                                setDatasetMode('new');
                                                                                setSelectedDataset(null);
                                                                            }}
                                                                        />
                                                                        <span className="ml-2 text-sm text-gray-700">
                                                                            Configure new database
                                                                        </span>
                                                                    </label>

                                                                    <label className="inline-flex items-center">
                                                                        <input
                                                                            type="radio"
                                                                            className="h-4 w-4 text-blue-600 border-gray-300"
                                                                            name="datasetMode"
                                                                            value="existing"
                                                                            checked={datasetMode === 'existing'}
                                                                            onChange={() => {
                                                                                setDatasetMode('existing');
                                                                                setSelectedDataset(null);
                                                                                /* lazy-load once per platform */
                                                                                if (!existingDatasets.length) fetchExistingDatasets(selectedDbPlatform);
                                                                            }}
                                                                        />
                                                                        <span className="ml-2 text-sm text-gray-700">
                                                                            Select from configured
                                                                        </span>
                                                                    </label>
                                                                </div>

                                                                {/* Existing-dataset dropdown */}
                                                                {/*
                                                        
                                                        {datasetMode === 'existing' && (
                                                            <div>
                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                    Select Dataset <span className="text-red-500">*</span>
                                                                </label>
                                                                <Select
                                                                    id="existingDatasetSelect"
                                                                    options={existingDatasets}            
                                                                    value={selectedDataset}
                                                                    onChange={opt => setSelectedDataset(opt)}
                                                                    isLoading={isDatasetsLoading}
                                                                    placeholder="Choose a dataset…"
                                                                    className="react-select-container w-full"
                                                                    classNamePrefix="react-select"
                                                                    noOptionsMessage={() =>
                                                                        isDatasetsLoading ? 'Loading…' : 'No datasets found'
                                                                    }
                                                                    isMulti
                                                                />
                                                            </div>
                                                        )}
                                                        */}

                                                                {datasetMode === 'existing' && (
                                                                    <>
                                                                        {/* ── 1️⃣  Group picker (schema / database) ───────────────────── */}
                                                                        <div className="mb-4">
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                {selectedDbPlatform === 'Snowflake' ? 'Schema' : 'Database'}
                                                                            </label>
                                                                            <Select
                                                                                id="assetGroupSelect"
                                                                                options={assetGroups}
                                                                                value={selectedAssetGroup}
                                                                                onChange={handleGroupPick}
                                                                                isLoading={isDatasetsLoading}
                                                                                placeholder="Choose…"
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() =>
                                                                                    isDatasetsLoading ? 'Loading…' : 'No groups found'
                                                                                }
                                                                            />
                                                                        </div>

                                                                        {/* ── 2️⃣  Table picker – appears after group selection ────────── */}
                                                                        <div>
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                            </label>
                                                                            <Select
                                                                                id="assetTableSelect"
                                                                                options={assetTables}
                                                                                value={selectedAssetTables}
                                                                                onChange={handleTablePick}
                                                                                isMulti           /* keep multi-select like before */
                                                                                closeMenuOnSelect={false}
                                                                                isDisabled={!selectedAssetGroup}
                                                                                placeholder={
                                                                                    selectedAssetGroup ? 'Choose one or more…' : 'Select a schema / DB first'
                                                                                }
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() => 'No tables found'}
                                                                            />
                                                                        </div>
                                                                    </>
                                                                )}

                                                            </div>
                                                        )}

                                                        {/* ───────────── PLATFORM-SPECIFIC FORMS ───────────── */}
                                                        {selectedDataSource === 'Datasets' && (
                                                            <>
                                                                {/* ====================  S N O W F L A K E  ==================== */}
                                                                {selectedDbPlatform === 'Snowflake' && (
                                                                    <div>
                                                                        {/* grid Account / WH / DB / Schema */}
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
                                                                                    onChange={option => {
                                                                                        setSelectedAccount(option || null);
                                                                                        /* reset cascade */
                                                                                        setSelectedWarehouse(null);
                                                                                        setSelectedDatabase(null);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeWarehouses([]);
                                                                                        setSnowflakeDatabases([]);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchWarehouses(option.value);
                                                                                    }}
                                                                                    placeholder="Select an account…"
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isDisabled={datasetMode === 'existing'}
                                                                                    onMenuOpen={fetchAccounts}
                                                                                    noOptionsMessage={() => "No accounts configured"}
                                                                                />
                                                                            </div>

                                                                            {/* Warehouse */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Warehouse
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeWarehouse"
                                                                                    options={snowflakeWarehouses}
                                                                                    value={selectedWarehouse}
                                                                                    onChange={option => {
                                                                                        setSelectedWarehouse(option);
                                                                                        setSelectedDatabase(null);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeDatabases([]);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchDatabases(option.value);
                                                                                    }}
                                                                                    placeholder={selectedAccount ? "Select a warehouse…" : "First select an account"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedAccount}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedAccount && fetchWarehouses(selectedAccount.value)}
                                                                                    isLoading={isWarehousesLoading}
                                                                                    noOptionsMessage={() => "No warehouses available"}
                                                                                />
                                                                            </div>

                                                                            {/* Database */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Database
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeDatabase"
                                                                                    options={snowflakeDatabases}
                                                                                    value={selectedDatabase}
                                                                                    onChange={option => {
                                                                                        setSelectedDatabase(option);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchSchemas(selectedWarehouse.value, option.value);
                                                                                    }}
                                                                                    placeholder={selectedWarehouse ? "Select a database…" : "First select a warehouse"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedWarehouse}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedWarehouse && fetchDatabases(selectedWarehouse.value)}
                                                                                    isLoading={isDatabasesLoading}
                                                                                    noOptionsMessage={() => "No databases available"}
                                                                                />
                                                                            </div>

                                                                            {/* Schema */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Schema
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeSchema"
                                                                                    options={snowflakeSchemas}
                                                                                    value={selectedSchema}
                                                                                    onChange={option => {
                                                                                        setSelectedSchema(option);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchTables(selectedWarehouse.value, selectedDatabase.value, option.value);
                                                                                    }}
                                                                                    placeholder={selectedDatabase ? "Select a schema…" : "First select a database"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedDatabase}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedDatabase && fetchSchemas(selectedWarehouse.value, selectedDatabase.value)}
                                                                                    isLoading={isSchemasLoading}
                                                                                    noOptionsMessage={() => "No schemas available"}
                                                                                />
                                                                            </div>

                                                                            {/* Tables (multi) */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeTables"
                                                                                    options={snowflakeTables}
                                                                                    value={selectedTables}
                                                                                    onChange={opts => handleTablesChange(setSelectedTables, opts)}
                                                                                    isMulti
                                                                                    closeMenuOnSelect={false}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    placeholder={selectedSchema ? "Select one or more…" : "First select a schema"}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedSchema}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedSchema && fetchTables(selectedWarehouse.value, selectedDatabase.value, selectedSchema.value)}
                                                                                    isLoading={isTablesLoading}
                                                                                    noOptionsMessage={() => "No tables available"}
                                                                                />

                                                                                {/* chips */}
                                                                                {selectedTables.length > 0 && (
                                                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                                                        {selectedTables.map(t => (
                                                                                            <div
                                                                                                key={t.value}
                                                                                                onClick={() => setSelectedTableForDescription(t)}
                                                                                                className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm cursor-pointer transition
                          ${selectedTableForDescription?.value === t.value
                                                                                                        ? 'bg-blue-100 border-blue-300 text-blue-800 ring-2 ring-blue-200'
                                                                                                        : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'}`}
                                                                                            >
                                                                                                {t.label}
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </div>

                                                                            {/* Description */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table Description
                                                                                </label>
                                                                                <textarea
                                                                                    rows={7}
                                                                                    className={`mt-3 block w-full px-4 py-3 text-gray-700 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none transition-all
                    ${selectedTables.length === 0 && 'cursor-not-allowed opacity-60 bg-gray-100'}`}
                                                                                    placeholder={
                                                                                        selectedTableForDescription
                                                                                            ? `Enter description for ${selectedTableForDescription.label}…`
                                                                                            : selectedTables.length
                                                                                                ? 'Click a table badge to start writing…'
                                                                                                : 'Choose a table first…'
                                                                                    }
                                                                                    value={
                                                                                        selectedTableForDescription
                                                                                            ? tableDescriptions[selectedTableForDescription.value] || ''
                                                                                            : ''
                                                                                    }
                                                                                    onChange={handleDescChange}
                                                                                    disabled={datasetMode === 'existing' || selectedTables.length === 0}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* ======================  M y S Q L  ====================== */}
                                                                {selectedDbPlatform === 'MySQL' && (
                                                                    <div>
                                                                        {/* Host / DB / Table (multi) */}
                                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                            {/* host */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    MySQL Host <span className="text-red-500">*</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlHostSelect"
                                                                                    options={mysqlHosts}
                                                                                    value={selectedMysqlHost}
                                                                                    onChange={opt => {
                                                                                        setSelectedMysqlHost(opt || null);
                                                                                        setSelectedMysqlDatabase(null);
                                                                                        setSelectedMysqlTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setMysqlDatabases([]);
                                                                                        setMysqlTables([]);
                                                                                        if (opt) fetchMysqlDatabases(opt.value);
                                                                                    }}
                                                                                    isDisabled={datasetMode === 'existing'}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlHostsLoading}
                                                                                    onMenuOpen={fetchMysqlHosts}
                                                                                    placeholder="Select a host…"
                                                                                    noOptionsMessage={() => "No hosts configured"}
                                                                                />
                                                                            </div>

                                                                            {/* database */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Database
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlDatabaseSelect"
                                                                                    options={mysqlDatabases}
                                                                                    value={selectedMysqlDatabase}
                                                                                    onChange={opt => {
                                                                                        setSelectedMysqlDatabase(opt);
                                                                                        setSelectedMysqlTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setMysqlTables([]);
                                                                                        if (opt) fetchMysqlTables(selectedMysqlHost?.value, opt.value);
                                                                                    }}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedMysqlHost}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlDbLoading}
                                                                                    placeholder={selectedMysqlHost ? "Select a database…" : "First select a host"}
                                                                                    noOptionsMessage={() => "No databases"}
                                                                                />
                                                                            </div>

                                                                            {/* tables (multi) */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlTableSelect"
                                                                                    options={mysqlTables}
                                                                                    value={selectedMysqlTables}
                                                                                    onChange={opts => handleTablesChange(setSelectedMysqlTables, opts)}
                                                                                    isMulti
                                                                                    closeMenuOnSelect={false}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedMysqlDatabase}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlTblLoading}
                                                                                    placeholder={selectedMysqlDatabase ? "Select one or more…" : "First select a database"}
                                                                                    noOptionsMessage={() => "No tables"}
                                                                                />

                                                                                {/* chips */}
                                                                                {selectedMysqlTables.length > 0 && (
                                                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                                                        {selectedMysqlTables.map(t => (
                                                                                            <div
                                                                                                key={t.value}
                                                                                                onClick={() => setSelectedTableForDescription(t)}
                                                                                                className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm cursor-pointer transition
                          ${selectedTableForDescription?.value === t.value
                                                                                                        ? 'bg-blue-100 border-blue-300 text-blue-800 ring-2 ring-blue-200'
                                                                                                        : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'}`}
                                                                                            >
                                                                                                {t.label}
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </div>

                                                                            {/* description */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table Description
                                                                                </label>
                                                                                <textarea
                                                                                    rows={7}
                                                                                    className={`mt-3 block w-full px-4 py-3 text-gray-700 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none transition-all
                    ${selectedMysqlTables.length === 0 && 'cursor-not-allowed opacity-60 bg-gray-100'}`}
                                                                                    placeholder={
                                                                                        selectedTableForDescription
                                                                                            ? `Enter description for ${selectedTableForDescription.label}…`
                                                                                            : selectedMysqlTables.length
                                                                                                ? 'Click a table badge to start writing…'
                                                                                                : 'Choose a table first…'
                                                                                    }
                                                                                    value={
                                                                                        selectedTableForDescription
                                                                                            ? tableDescriptions[selectedTableForDescription.value] || ''
                                                                                            : ''
                                                                                    }
                                                                                    onChange={handleDescChange}
                                                                                    disabled={datasetMode === 'existing' || selectedMysqlTables.length === 0}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}

                                                        {/* ───────────── DOCUMENTS (Excel / PDF) ───────────── */}
                                                        {/* ───────────── DOCUMENTS (Excel / PDF) ───────────── */}
                                                        {selectedDataSource === 'Documents' && (
                                                            <>
                                                                {/* ╭────────────────────  NEW • EXISTING radio  ────────────────────╮ */}
                                                                <div className="mt-6 space-y-4">
                                                                    <div className="flex items-center space-x-6">
                                                                        {/* Upload NEW */}
                                                                        <label className="inline-flex items-center">
                                                                            <input
                                                                                type="radio"
                                                                                className="h-4 w-4 text-blue-600 border-gray-300"
                                                                                name="docMode"
                                                                                value="new"
                                                                                checked={datasetMode === 'new'}
                                                                                onChange={() => {
                                                                                    setDatasetMode('new');
                                                                                    setSelectedDataset(null);
                                                                                    setDocFileType('');
                                                                                    setExcel('');
                                                                                }}
                                                                            />
                                                                            <span className="ml-2 text-sm text-gray-700">Upload new document</span>
                                                                        </label>

                                                                        {/* Select EXISTING */}
                                                                        <label className="inline-flex items-center">
                                                                            <input
                                                                                type="radio"
                                                                                className="h-4 w-4 text-blue-600 border-gray-300"
                                                                                name="docMode"
                                                                                value="existing"
                                                                                checked={datasetMode === 'existing'}
                                                                                onChange={() => {
                                                                                    setDatasetMode('existing');
                                                                                    setSelectedDataset(null);
                                                                                    setDocFileType('');
                                                                                    setExcel('');
                                                                                    /* lazy-load once per switch */
                                                                                    fetchExistingDatasets('Excel');          // Excel/PDF live in the Excel asset table
                                                                                }}
                                                                            />
                                                                            <span className="ml-2 text-sm text-gray-700">Select from configured</span>
                                                                        </label>
                                                                    </div>

                                                                    {/* Existing-document dropdown */}
                                                                    {datasetMode === 'existing' && (
                                                                        <div>
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                Select Document <span className="text-red-500">*</span>
                                                                            </label>
                                                                            <Select
                                                                                id="existingDocSelect"
                                                                                options={existingDatasets}                 /* [{value:assetId,label:'file_name.xlsx'}, …] */
                                                                                value={selectedDataset}
                                                                                onChange={opt => setSelectedDataset(opt)}
                                                                                isLoading={isDatasetsLoading}
                                                                                placeholder="Choose a document…"
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() =>
                                                                                    isDatasetsLoading ? 'Loading…' : 'No documents found'
                                                                                }
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                {/* ╰──────────────────────────────────────────────────────────────────╯ */}

                                                                {/* ╭──────────────────────  UPLOAD UI  ──────────────────────────────╮ */}
                                                                {datasetMode === 'new' && (
                                                                    <div className="mt-6 space-y-6">
                                                                        <h4 className="text-md font-medium text-gray-700">Upload Document</h4>

                                                                        <div className="grid grid-cols-3 gap-6 items-end">
                                                                            {/* File-format select */}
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
                                                                                        docFileType
                                                                                            ? { value: docFileType, label: docFileType === 'Excel' ? 'Excel ' : 'PDF' }
                                                                                            : null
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

                                                                            {/* File-picker */}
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
                                                                                                onChange={e => {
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
                                                                {/* ╰──────────────────────────────────────────────────────────────────╯ */}
                                                            </>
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


                                    </>
                                )}

                                {selectedPlatform === "Tableau" && (
                                    <>


                                        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
                                            {/* Header */}
                                            <div className="bg-gray-50 p-4 rounded-t-lg text-black">
                                                <div className="flex items-center">
                                                    <h3 className="text-lg font-medium">Connect Your Dashboard</h3>
                                                </div>
                                                <p className="text-sm text-gray-700">
                                                    Enter the dashboard details to connect with your dashboard.
                                                </p>
                                            </div>

                                            <div className="p-6 space-y-6">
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
                                            </div>
                                        </div>

                                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center">

                                                    <h3 className="text-lg font-medium text-gray-700">Trusted Attribute Filtering</h3>
                                                </div>

                                                <div className="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        id="tableauTrustedAttribute"
                                                        checked={isTableauTrustedChecked}
                                                        onChange={() => setIsTableauTrustedChecked((prev) => !prev)}
                                                        className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-400"
                                                    />
                                                    <label htmlFor="trustedAttribute" className="ml-2 block text-sm font-medium text-gray-700">
                                                        Enable filtering
                                                    </label>
                                                </div>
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

                                        {/* ─────────── Enable Embed AI ─────────── */}
                                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 mb-8 relative">
                                            <div className="flex items-center justify-between p-4">
                                                <h3 className="text-lg font-medium text-gray-700">Enable Embed AI</h3>

                                                <input
                                                    type="checkbox"
                                                    checked={isAiEnabled}
                                                    onChange={e => {
                                                        const on = e.target.checked;
                                                        setIsAiEnabled(on);
                                                        if (!on) resetAiFields();        // wipe when turned OFF
                                                    }}
                                                    className="absolute left-1/2 -translate-x-1/2 w-full h-full peer appearance-none rounded-md"
                                                />
                                                <span className="w-10 h-5 flex items-center flex-shrink-0 ml-2 p-0.5 bg-gray-300 rounded-full duration-300 ease-in-out
         peer-checked:bg-blue-400 after:w-4 after:h-4 after:bg-white after:rounded-full after:shadow-md
         after:duration-300 peer-checked:after:translate-x-5 cursor-pointer after:content-[''] after:inline-block"></span>
                                            </div>
                                        </div>

                                        {isAiEnabled && (

                                            <>
                                                {/* ──────────── Database / Dataset Configuration SECTION ──────────── */}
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

                                                    {/* ───────────── Pickers & Forms ───────────── */}
                                                    <div className="p-6 space-y-6">
                                                        {/* ───────────── Data-source & platform pickers ───────────── */}
                                                        <div className="space-y-6">
                                                            {/* Data-source selector */}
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
                                                                        /* reset everything downstream */
                                                                        setSelectedDbPlatform('');
                                                                        setDatasetMode('new');
                                                                        setSelectedDataset(null);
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

                                                            {/* Platform selector */}
                                                            {selectedDataSource === 'Datasets' && (
                                                                <div>
                                                                    <label className="text-gray-700 font-medium block mb-2">
                                                                        Select Platform <span className="text-red-500">*</span>
                                                                    </label>
                                                                    {/* <Select
                                                                id="dbPlatformSelect"
                                                                options={tablePlatforms}                            
                                                                value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                                               
                                                                onChange={opt => {
                                                                    const platform = opt?.value || '';
                                                                    setSelectedDbPlatform(platform);
                                                                    setDatasetMode('new');
                                                                    setSelectedDataset(null);
                                                                    setExistingDatasets([]);        
                                                                }}
                                                                isDisabled={dbCfgLocked || dsLocked}
                                                                placeholder="Choose a database platform…"
                                                                className="react-select-container w-full"
                                                                classNamePrefix="react-select"
                                                            /> */}
                                                                    <Select
                                                                        id="dbPlatformSelect"
                                                                        options={tablePlatforms}
                                                                        value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                                                        onChange={opt => {
                                                                            const platform = opt?.value || '';
                                                                            setSelectedDbPlatform(platform);
                                                                            setExistingDatasets([]);          // <-- force refetch
                                                                            setDatasetMode('new');
                                                                            setSelectedDataset(null);
                                                                        }}
                                                                        isDisabled={dbCfgLocked || dsLocked}
                                                                        placeholder="Choose a database platform…"
                                                                        className="react-select-container w-full"
                                                                        classNamePrefix="react-select"
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* ───────────── MODE PICK (new / existing) ───────────── */}
                                                        {selectedDataSource === 'Datasets' && selectedDbPlatform && (
                                                            <div className="mt-6 space-y-4">
                                                                {/* radio buttons */}
                                                                <div className="flex items-center space-x-6">
                                                                    <label className="inline-flex items-center">
                                                                        <input
                                                                            type="radio"
                                                                            className="h-4 w-4 text-blue-600 border-gray-300"
                                                                            name="datasetMode"
                                                                            value="new"
                                                                            checked={datasetMode === 'new'}
                                                                            onChange={() => {
                                                                                setDatasetMode('new');
                                                                                setSelectedDataset(null);
                                                                            }}
                                                                        />
                                                                        <span className="ml-2 text-sm text-gray-700">
                                                                            Configure new database
                                                                        </span>
                                                                    </label>

                                                                    <label className="inline-flex items-center">
                                                                        <input
                                                                            type="radio"
                                                                            className="h-4 w-4 text-blue-600 border-gray-300"
                                                                            name="datasetMode"
                                                                            value="existing"
                                                                            checked={datasetMode === 'existing'}
                                                                            onChange={() => {
                                                                                setDatasetMode('existing');
                                                                                setSelectedDataset(null);
                                                                                /* lazy-load once per platform */
                                                                                if (!existingDatasets.length) fetchExistingDatasets(selectedDbPlatform);
                                                                            }}
                                                                        />
                                                                        <span className="ml-2 text-sm text-gray-700">
                                                                            Select from configured
                                                                        </span>
                                                                    </label>
                                                                </div>

                                                                {/* Existing-dataset dropdown */}
                                                                {/*
                                                        
                                                        {datasetMode === 'existing' && (
                                                            <div>
                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                    Select Dataset <span className="text-red-500">*</span>
                                                                </label>
                                                                <Select
                                                                    id="existingDatasetSelect"
                                                                    options={existingDatasets}            
                                                                    value={selectedDataset}
                                                                    onChange={opt => setSelectedDataset(opt)}
                                                                    isLoading={isDatasetsLoading}
                                                                    placeholder="Choose a dataset…"
                                                                    className="react-select-container w-full"
                                                                    classNamePrefix="react-select"
                                                                    noOptionsMessage={() =>
                                                                        isDatasetsLoading ? 'Loading…' : 'No datasets found'
                                                                    }
                                                                    isMulti
                                                                />
                                                            </div>
                                                        )}
                                                        */}

                                                                {datasetMode === 'existing' && (
                                                                    <>
                                                                        {/* ── 1️⃣  Group picker (schema / database) ───────────────────── */}
                                                                        <div className="mb-4">
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                {selectedDbPlatform === 'Snowflake' ? 'Schema' : 'Database'}
                                                                            </label>
                                                                            <Select
                                                                                id="assetGroupSelect"
                                                                                options={assetGroups}
                                                                                value={selectedAssetGroup}
                                                                                onChange={handleGroupPick}
                                                                                isLoading={isDatasetsLoading}
                                                                                placeholder="Choose…"
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() =>
                                                                                    isDatasetsLoading ? 'Loading…' : 'No groups found'
                                                                                }
                                                                            />
                                                                        </div>

                                                                        {/* ── 2️⃣  Table picker – appears after group selection ────────── */}
                                                                        <div>
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                            </label>
                                                                            <Select
                                                                                id="assetTableSelect"
                                                                                options={assetTables}
                                                                                value={selectedAssetTables}
                                                                                onChange={handleTablePick}
                                                                                isMulti           /* keep multi-select like before */
                                                                                closeMenuOnSelect={false}
                                                                                isDisabled={!selectedAssetGroup}
                                                                                placeholder={
                                                                                    selectedAssetGroup ? 'Choose one or more…' : 'Select a schema / DB first'
                                                                                }
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() => 'No tables found'}
                                                                            />
                                                                        </div>
                                                                    </>
                                                                )}

                                                            </div>
                                                        )}

                                                        {/* ───────────── PLATFORM-SPECIFIC FORMS ───────────── */}
                                                        {selectedDataSource === 'Datasets' && (
                                                            <>
                                                                {/* ====================  S N O W F L A K E  ==================== */}
                                                                {selectedDbPlatform === 'Snowflake' && (
                                                                    <div>
                                                                        {/* grid Account / WH / DB / Schema */}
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
                                                                                    onChange={option => {
                                                                                        setSelectedAccount(option || null);
                                                                                        /* reset cascade */
                                                                                        setSelectedWarehouse(null);
                                                                                        setSelectedDatabase(null);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeWarehouses([]);
                                                                                        setSnowflakeDatabases([]);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchWarehouses(option.value);
                                                                                    }}
                                                                                    placeholder="Select an account…"
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isDisabled={datasetMode === 'existing'}
                                                                                    onMenuOpen={fetchAccounts}
                                                                                    noOptionsMessage={() => "No accounts configured"}
                                                                                />
                                                                            </div>

                                                                            {/* Warehouse */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Warehouse
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeWarehouse"
                                                                                    options={snowflakeWarehouses}
                                                                                    value={selectedWarehouse}
                                                                                    onChange={option => {
                                                                                        setSelectedWarehouse(option);
                                                                                        setSelectedDatabase(null);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeDatabases([]);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchDatabases(option.value);
                                                                                    }}
                                                                                    placeholder={selectedAccount ? "Select a warehouse…" : "First select an account"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedAccount}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedAccount && fetchWarehouses(selectedAccount.value)}
                                                                                    isLoading={isWarehousesLoading}
                                                                                    noOptionsMessage={() => "No warehouses available"}
                                                                                />
                                                                            </div>

                                                                            {/* Database */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Database
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeDatabase"
                                                                                    options={snowflakeDatabases}
                                                                                    value={selectedDatabase}
                                                                                    onChange={option => {
                                                                                        setSelectedDatabase(option);
                                                                                        setSelectedSchema(null);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeSchemas([]);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchSchemas(selectedWarehouse.value, option.value);
                                                                                    }}
                                                                                    placeholder={selectedWarehouse ? "Select a database…" : "First select a warehouse"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedWarehouse}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedWarehouse && fetchDatabases(selectedWarehouse.value)}
                                                                                    isLoading={isDatabasesLoading}
                                                                                    noOptionsMessage={() => "No databases available"}
                                                                                />
                                                                            </div>

                                                                            {/* Schema */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Schema
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeSchema"
                                                                                    options={snowflakeSchemas}
                                                                                    value={selectedSchema}
                                                                                    onChange={option => {
                                                                                        setSelectedSchema(option);
                                                                                        setSelectedTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setSnowflakeTables([]);
                                                                                        if (option) fetchTables(selectedWarehouse.value, selectedDatabase.value, option.value);
                                                                                    }}
                                                                                    placeholder={selectedDatabase ? "Select a schema…" : "First select a database"}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedDatabase}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedDatabase && fetchSchemas(selectedWarehouse.value, selectedDatabase.value)}
                                                                                    isLoading={isSchemasLoading}
                                                                                    noOptionsMessage={() => "No schemas available"}
                                                                                />
                                                                            </div>

                                                                            {/* Tables (multi) */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="snowflakeTables"
                                                                                    options={snowflakeTables}
                                                                                    value={selectedTables}
                                                                                    onChange={opts => handleTablesChange(setSelectedTables, opts)}
                                                                                    isMulti
                                                                                    closeMenuOnSelect={false}
                                                                                    className={`snowflake-select w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    placeholder={selectedSchema ? "Select one or more…" : "First select a schema"}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedSchema}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    onMenuOpen={() => selectedSchema && fetchTables(selectedWarehouse.value, selectedDatabase.value, selectedSchema.value)}
                                                                                    isLoading={isTablesLoading}
                                                                                    noOptionsMessage={() => "No tables available"}
                                                                                />

                                                                                {/* chips */}
                                                                                {selectedTables.length > 0 && (
                                                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                                                        {selectedTables.map(t => (
                                                                                            <div
                                                                                                key={t.value}
                                                                                                onClick={() => setSelectedTableForDescription(t)}
                                                                                                className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm cursor-pointer transition
                          ${selectedTableForDescription?.value === t.value
                                                                                                        ? 'bg-blue-100 border-blue-300 text-blue-800 ring-2 ring-blue-200'
                                                                                                        : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'}`}
                                                                                            >
                                                                                                {t.label}
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </div>

                                                                            {/* Description */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table Description
                                                                                </label>
                                                                                <textarea
                                                                                    rows={7}
                                                                                    className={`mt-3 block w-full px-4 py-3 text-gray-700 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none transition-all
                    ${selectedTables.length === 0 && 'cursor-not-allowed opacity-60 bg-gray-100'}`}
                                                                                    placeholder={
                                                                                        selectedTableForDescription
                                                                                            ? `Enter description for ${selectedTableForDescription.label}…`
                                                                                            : selectedTables.length
                                                                                                ? 'Click a table badge to start writing…'
                                                                                                : 'Choose a table first…'
                                                                                    }
                                                                                    value={
                                                                                        selectedTableForDescription
                                                                                            ? tableDescriptions[selectedTableForDescription.value] || ''
                                                                                            : ''
                                                                                    }
                                                                                    onChange={handleDescChange}
                                                                                    disabled={datasetMode === 'existing' || selectedTables.length === 0}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}

                                                                {/* ======================  M y S Q L  ====================== */}
                                                                {selectedDbPlatform === 'MySQL' && (
                                                                    <div>
                                                                        {/* Host / DB / Table (multi) */}
                                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                            {/* host */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    MySQL Host <span className="text-red-500">*</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlHostSelect"
                                                                                    options={mysqlHosts}
                                                                                    value={selectedMysqlHost}
                                                                                    onChange={opt => {
                                                                                        setSelectedMysqlHost(opt || null);
                                                                                        setSelectedMysqlDatabase(null);
                                                                                        setSelectedMysqlTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setMysqlDatabases([]);
                                                                                        setMysqlTables([]);
                                                                                        if (opt) fetchMysqlDatabases(opt.value);
                                                                                    }}
                                                                                    isDisabled={datasetMode === 'existing'}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlHostsLoading}
                                                                                    onMenuOpen={fetchMysqlHosts}
                                                                                    placeholder="Select a host…"
                                                                                    noOptionsMessage={() => "No hosts configured"}
                                                                                />
                                                                            </div>

                                                                            {/* database */}
                                                                            <div>
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Database
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlDatabaseSelect"
                                                                                    options={mysqlDatabases}
                                                                                    value={selectedMysqlDatabase}
                                                                                    onChange={opt => {
                                                                                        setSelectedMysqlDatabase(opt);
                                                                                        setSelectedMysqlTables([]);
                                                                                        setSelectedTableForDescription(null);
                                                                                        setMysqlTables([]);
                                                                                        if (opt) fetchMysqlTables(selectedMysqlHost?.value, opt.value);
                                                                                    }}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedMysqlHost}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlDbLoading}
                                                                                    placeholder={selectedMysqlHost ? "Select a database…" : "First select a host"}
                                                                                    noOptionsMessage={() => "No databases"}
                                                                                />
                                                                            </div>

                                                                            {/* tables (multi) */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table <span className="text-yellow-500 text-sm">{errorMessage}</span>
                                                                                </label>
                                                                                <Select
                                                                                    id="mysqlTableSelect"
                                                                                    options={mysqlTables}
                                                                                    value={selectedMysqlTables}
                                                                                    onChange={opts => handleTablesChange(setSelectedMysqlTables, opts)}
                                                                                    isMulti
                                                                                    closeMenuOnSelect={false}
                                                                                    isDisabled={datasetMode === 'existing' || !selectedMysqlDatabase}
                                                                                    className={`w-full ${datasetMode === 'existing' ? 'opacity-40 pointer-events-none' : ''}`}
                                                                                    isClearable
                                                                                    isSearchable
                                                                                    isLoading={isMysqlTblLoading}
                                                                                    placeholder={selectedMysqlDatabase ? "Select one or more…" : "First select a database"}
                                                                                    noOptionsMessage={() => "No tables"}
                                                                                />

                                                                                {/* chips */}
                                                                                {selectedMysqlTables.length > 0 && (
                                                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                                                        {selectedMysqlTables.map(t => (
                                                                                            <div
                                                                                                key={t.value}
                                                                                                onClick={() => setSelectedTableForDescription(t)}
                                                                                                className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium shadow-sm cursor-pointer transition
                          ${selectedTableForDescription?.value === t.value
                                                                                                        ? 'bg-blue-100 border-blue-300 text-blue-800 ring-2 ring-blue-200'
                                                                                                        : 'bg-gray-100 border-gray-300 text-gray-800 hover:bg-gray-300'}`}
                                                                                            >
                                                                                                {t.label}
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </div>

                                                                            {/* description */}
                                                                            <div className="col-span-1 md:col-span-2">
                                                                                <label className="text-gray-700 font-medium block mb-2">
                                                                                    Table Description
                                                                                </label>
                                                                                <textarea
                                                                                    rows={7}
                                                                                    className={`mt-3 block w-full px-4 py-3 text-gray-700 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 resize-none transition-all
                    ${selectedMysqlTables.length === 0 && 'cursor-not-allowed opacity-60 bg-gray-100'}`}
                                                                                    placeholder={
                                                                                        selectedTableForDescription
                                                                                            ? `Enter description for ${selectedTableForDescription.label}…`
                                                                                            : selectedMysqlTables.length
                                                                                                ? 'Click a table badge to start writing…'
                                                                                                : 'Choose a table first…'
                                                                                    }
                                                                                    value={
                                                                                        selectedTableForDescription
                                                                                            ? tableDescriptions[selectedTableForDescription.value] || ''
                                                                                            : ''
                                                                                    }
                                                                                    onChange={handleDescChange}
                                                                                    disabled={datasetMode === 'existing' || selectedMysqlTables.length === 0}
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}

                                                        {/* ───────────── DOCUMENTS (Excel / PDF) ───────────── */}
                                                        {/* ───────────── DOCUMENTS (Excel / PDF) ───────────── */}
                                                        {selectedDataSource === 'Documents' && (
                                                            <>
                                                                {/* ╭────────────────────  NEW • EXISTING radio  ────────────────────╮ */}
                                                                <div className="mt-6 space-y-4">
                                                                    <div className="flex items-center space-x-6">
                                                                        {/* Upload NEW */}
                                                                        <label className="inline-flex items-center">
                                                                            <input
                                                                                type="radio"
                                                                                className="h-4 w-4 text-blue-600 border-gray-300"
                                                                                name="docMode"
                                                                                value="new"
                                                                                checked={datasetMode === 'new'}
                                                                                onChange={() => {
                                                                                    setDatasetMode('new');
                                                                                    setSelectedDataset(null);
                                                                                    setDocFileType('');
                                                                                    setExcel('');
                                                                                }}
                                                                            />
                                                                            <span className="ml-2 text-sm text-gray-700">Upload new document</span>
                                                                        </label>

                                                                        {/* Select EXISTING */}
                                                                        <label className="inline-flex items-center">
                                                                            <input
                                                                                type="radio"
                                                                                className="h-4 w-4 text-blue-600 border-gray-300"
                                                                                name="docMode"
                                                                                value="existing"
                                                                                checked={datasetMode === 'existing'}
                                                                                onChange={() => {
                                                                                    setDatasetMode('existing');
                                                                                    setSelectedDataset(null);
                                                                                    setDocFileType('');
                                                                                    setExcel('');
                                                                                    /* lazy-load once per switch */
                                                                                    fetchExistingDatasets('Excel');          // Excel/PDF live in the Excel asset table
                                                                                }}
                                                                            />
                                                                            <span className="ml-2 text-sm text-gray-700">Select from configured</span>
                                                                        </label>
                                                                    </div>

                                                                    {/* Existing-document dropdown */}
                                                                    {datasetMode === 'existing' && (
                                                                        <div>
                                                                            <label className="text-gray-700 font-medium block mb-2">
                                                                                Select Document <span className="text-red-500">*</span>
                                                                            </label>
                                                                            <Select
                                                                                id="existingDocSelect"
                                                                                options={existingDatasets}                 /* [{value:assetId,label:'file_name.xlsx'}, …] */
                                                                                value={selectedDataset}
                                                                                onChange={opt => setSelectedDataset(opt)}
                                                                                isLoading={isDatasetsLoading}
                                                                                placeholder="Choose a document…"
                                                                                className="react-select-container w-full"
                                                                                classNamePrefix="react-select"
                                                                                noOptionsMessage={() =>
                                                                                    isDatasetsLoading ? 'Loading…' : 'No documents found'
                                                                                }
                                                                            />
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                {/* ╰──────────────────────────────────────────────────────────────────╯ */}

                                                                {/* ╭──────────────────────  UPLOAD UI  ──────────────────────────────╮ */}
                                                                {datasetMode === 'new' && (
                                                                    <div className="mt-6 space-y-6">
                                                                        <h4 className="text-md font-medium text-gray-700">Upload Document</h4>

                                                                        <div className="grid grid-cols-3 gap-6 items-end">
                                                                            {/* File-format select */}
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
                                                                                        docFileType
                                                                                            ? { value: docFileType, label: docFileType === 'Excel' ? 'Excel ' : 'PDF' }
                                                                                            : null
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

                                                                            {/* File-picker */}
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
                                                                                                onChange={e => {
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
                                                                {/* ╰──────────────────────────────────────────────────────────────────╯ */}
                                                            </>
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

export default Dashboards




