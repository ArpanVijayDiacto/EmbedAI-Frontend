// /* ------------------------------------------------------------------ *\
//    DatabaseConfiguration.jsx
//    – complete, self-contained DB–source picker (Datasets / Documents)
//    – Snowflake 4-step cascade
//    – MySQL 3-step cascade
//    – Excel / PDF upload branch
//    – Reducer-based state + validation
//    – Emits { payload , isValid , errors } through onChange()
// \* ------------------------------------------------------------------ */

// import React, { useReducer, useEffect, useCallback } from 'react';
// import Select from 'react-select';
// import axios from 'axios';
// import { baseURL } from '../../constants';     // ← your existing constant

// /* ---------- CONSTANTS ---------- */

// export const tablePlatforms = [
//     { value: 'Snowflake', label: 'Snowflake' },
//     { value: 'MySQL', label: 'MySQL' },
// ];

// /* ---------- REDUCER ---------- */

// const initialState = {
//     dataSource: '',          // '' | 'Datasets' | 'Documents'
//     platform: '',          // '' | 'Snowflake' | 'MySQL'
//     docType: '',          // '' | 'Excel' | 'pdf'
//     file: null,

//     /* Snowflake */
//     sfAccounts: [], sfWHs: [], sfDBs: [], sfSchemas: [], sfTables: [],
//     snowflake: { account: null, wh: null, db: null, schema: null, table: null },
//     sfLoading: { wh: false, db: false, schema: false, table: false },

//     /* MySQL */
//     mysqlHosts: [], mysqlDBs: [], mysqlTables: [],
//     mysql: { host: null, db: null, table: null },
//     myLoading: { host: false, db: false, table: false },
// };

// function reducer(state, { type, payload }) {
//     switch (type) {
//         /* generic */
//         case 'SET_DATASOURCE': return { ...initialState, dataSource: payload };
//         case 'SET_PLATFORM': return {
//             ...state, platform: payload,
//             snowflake: initialState.snowflake,
//             mysql: initialState.mysql
//         };
//         case 'SET_DOC_TYPE': return { ...state, docType: payload, file: null };
//         case 'SET_FILE': return { ...state, file: payload };

//         /* Snowflake cascade */
//         case 'SET_SF_ACCOUNTS': return { ...state, sfAccounts: payload };
//         case 'SET_SF_WAREHOUSES': return { ...state, sfWHs: payload };
//         case 'SET_SF_DBS': return { ...state, sfDBs: payload };
//         case 'SET_SF_SCHEMAS': return { ...state, sfSchemas: payload };
//         case 'SET_SF_TABLES': return { ...state, sfTables: payload };
//         case 'SET_SNOWFLAKE': return { ...state, snowflake: { ...state.snowflake, ...payload } };
//         case 'SF_LOADING': return { ...state, sfLoading: { ...state.sfLoading, ...payload } };

//         /* MySQL cascade */
//         case 'SET_MY_HOSTS': return { ...state, mysqlHosts: payload };
//         case 'SET_MY_DBS': return { ...state, mysqlDBs: payload };
//         case 'SET_MY_TABLES': return { ...state, mysqlTables: payload };
//         case 'SET_MYSQL': return { ...state, mysql: { ...state.mysql, ...payload } };
//         case 'MY_LOADING': return { ...state, myLoading: { ...state.myLoading, ...payload } };

//         default: return state;
//     }
// }

// /* ---------- COMPONENT ---------- */

// const DatabaseConfiguration = ({
//     color = 'indigo',          // Tailwind colour slug
//     locked = {},                // { dataSource, platform, doc } booleans
//     initial = null,              // pre-populated values when editing
//     onChange = () => { },          // fn(payload, isValid, errors[])
// }) => {

//     const [state, dispatch] = useReducer(reducer, initialState, () =>
//         initial ? { ...initialState, ...initial } : initialState);

//     /* ========== FETCH HELPERS (Snowflake) ========== */

//     const fetchAccounts = useCallback(async () => {
//         try {
//             const { data } = await axios.get(`${baseURL}/api/snowflake/accounts`);
//             const opts = (data.accounts || []).map(a => ({
//                 label: a.account_id,
//                 value: { accountId: a.account_id, username: a.username }
//             }));
//             dispatch({ type: 'SET_SF_ACCOUNTS', payload: opts });
//         } catch { dispatch({ type: 'SET_SF_ACCOUNTS', payload: [] }); }
//     }, []);

//     const fetchWarehouses = async acc => {
//         if (!acc) return;
//         dispatch({ type: 'SF_LOADING', payload: { wh: true } });
//         try {
//             const { data } = await axios.get(`${baseURL}/api/snowflake/warehouses`,
//                 { params: { accountId: acc.accountId, username: acc.username } });
//             const opts = (data.warehouses || []).map(w => ({ label: w.name, value: w.name }));
//             dispatch({ type: 'SET_SF_WAREHOUSES', payload: opts });
//         } finally { dispatch({ type: 'SF_LOADING', payload: { wh: false } }) }
//     };

//     const fetchDatabases = async (acc, wh) => {
//         if (!acc || !wh) return;
//         dispatch({ type: 'SF_LOADING', payload: { db: true } });
//         try {
//             const { data } = await axios.get(`${baseURL}/api/snowflake/databases`,
//                 { params: { accountId: acc.accountId, username: acc.username, warehouse: wh } });
//             const opts = (data.databases || []).map(d => ({ label: d.name, value: d.name }));
//             dispatch({ type: 'SET_SF_DBS', payload: opts });
//         } finally { dispatch({ type: 'SF_LOADING', payload: { db: false } }) }
//     };

//     const fetchSchemas = async (acc, wh, db) => {
//         if (!acc || !wh || !db) return;
//         dispatch({ type: 'SF_LOADING', payload: { schema: true } });
//         try {
//             const { data } = await axios.get(`${baseURL}/api/snowflake/schemas`,
//                 {
//                     params: {
//                         accountId: acc.accountId, username: acc.username,
//                         warehouse: wh, database: db
//                     }
//                 });
//             const opts = (data.schemas || []).map(s => ({ label: s.name, value: s.name }));
//             dispatch({ type: 'SET_SF_SCHEMAS', payload: opts });
//         } finally { dispatch({ type: 'SF_LOADING', payload: { schema: false } }) }
//     };

//     const fetchTables = async (acc, wh, db, schema) => {
//         if (!acc || !wh || !db || !schema) return;
//         dispatch({ type: 'SF_LOADING', payload: { table: true } });
//         try {
//             const { data } = await axios.get(`${baseURL}/api/snowflake/tables`,
//                 {
//                     params: {
//                         accountId: acc.accountId, username: acc.username,
//                         warehouse: wh, database: db, schema
//                     }
//                 });
//             const opts = (data.tables || []).map(t => ({ label: t.name, value: t.name }));
//             dispatch({ type: 'SET_SF_TABLES', payload: opts });
//         } finally { dispatch({ type: 'SF_LOADING', payload: { table: false } }) }
//     };

//     /* ========== FETCH HELPERS (MySQL) ========== */

//     const fetchMyHosts = useCallback(async () => {
//         dispatch({ type: 'MY_LOADING', payload: { host: true } });
//         try {
//             const { data } = await axios.get(`${baseURL}/api/mysql/hosts`);
//             const opts = (data.hosts || []).map(h => ({
//                 label: `${h.host} (${h.username})`,
//                 value: { id: h.id, host: h.host }
//             }));
//             dispatch({ type: 'SET_MY_HOSTS', payload: opts });
//         } finally { dispatch({ type: 'MY_LOADING', payload: { host: false } }) }
//     }, []);

//     const fetchMyDatabases = async hostVal => {
//         if (!hostVal) return;
//         dispatch({ type: 'MY_LOADING', payload: { db: true } });
//         try {
//             const { data } = await axios.get(`${baseURL}/api/mysql/databases`,
//                 { params: { mysqlConfigId: hostVal.id, host: hostVal.host } });
//             dispatch({
//                 type: 'SET_MY_DBS',
//                 payload: (data.databases || []).map(d => ({ label: d, value: d }))
//             });
//         } finally { dispatch({ type: 'MY_LOADING', payload: { db: false } }) }
//     };

//     const fetchMyTables = async (hostVal, db) => {
//         if (!hostVal || !db) return;
//         dispatch({ type: 'MY_LOADING', payload: { table: true } });
//         try {
//             const { data } = await axios.get(`${baseURL}/api/mysql/tables`,
//                 { params: { mysqlConfigId: hostVal.id, host: hostVal.host, database: db } });
//             dispatch({
//                 type: 'SET_MY_TABLES',
//                 payload: (data.tables || []).map(t => ({ label: t.tableName, value: t.tableName }))
//             });
//         } finally { dispatch({ type: 'MY_LOADING', payload: { table: false } }) }
//     };

//     /* ========== VALIDATION & OUTBOUND PAYLOAD ========== */

//     const buildPayload = s => {
//         if (s.dataSource === 'Documents')
//             return { databasePlatform: s.docType === 'Excel' ? 'Excel' : 'PDF' };

//         if (s.platform === 'Snowflake')
//             return {
//                 databasePlatform: 'Snowflake',
//                 accountId: s.snowflake.account?.value?.accountId,
//                 warehouse: s.snowflake.wh?.value,
//                 database: s.snowflake.db?.value,
//                 schema: s.snowflake.schema?.value,
//                 table: s.snowflake.table?.value,
//             };

//         if (s.platform === 'MySQL')
//             return {
//                 databasePlatform: 'MySQL',
//                 mysqlConfigId: s.mysql.host?.value?.id,
//                 mysqlDatabase: s.mysql.db?.value,
//                 mysqlTable: s.mysql.table?.value,
//             };
//         return {};
//     };

//     useEffect(() => {
//         const errs = [];
//         if (!state.dataSource) errs.push('Choose a data source');
//         if (state.dataSource === 'Datasets' && !state.platform)
//             errs.push('Choose db platform');
//         if (state.dataSource === 'Documents') {
//             if (!state.docType) errs.push('Choose file type');
//             if (!state.file) errs.push('Upload a file');
//         }
//         onChange(buildPayload(state), errs.length === 0, errs);
//     }, [state, onChange]);

//     /* ========== JSX ========== */

//     const tw = (cls) => cls.replace(/\{c\}/g, color);   // tiny helper

//     return (
//         <div className="bg-white rounded-lg shadow-sm border border-gray-100">
//             {/* header */}
//             <div className="bg-gray-50 p-4 rounded-t-lg">
//                 <h3 className="text-lg font-medium text-gray-900">Database Configuration</h3>
//                 <p className="text-sm text-gray-700">Enable EMBED-AI by wiring a dataset.</p>
//             </div>

//             <div className="p-6 space-y-6">
//                 {/* ----- DATA SOURCE ----- */}
//                 <div>
//                     <label className="block mb-2 font-medium text-gray-700">
//                         Select Data Source <span className="text-red-500">*</span>
//                     </label>
//                     <Select
//                         value={state.dataSource ? { value: state.dataSource, label: state.dataSource } : null}
//                         options={[{ value: 'Datasets', label: 'Datasets' },
//                         { value: 'Documents', label: 'Documents' }]}
//                         onChange={o => dispatch({ type: 'SET_DATASOURCE', payload: o?.value || '' })}
//                         isDisabled={locked.dataSource}
//                         isClearable={!locked.dataSource}
//                     />
//                 </div>

//                 {/* ----- DB PLATFORM (Datasets) ----- */}
//                 {state.dataSource === 'Datasets' && (
//                     <div>
//                         <label className="block mb-2 font-medium text-gray-700">
//                             Select Platform <span className="text-red-500">*</span>
//                         </label>
//                         <Select
//                             value={tablePlatforms.find(p => p.value === state.platform) || null}
//                             options={tablePlatforms}
//                             onChange={o => dispatch({ type: 'SET_PLATFORM', payload: o?.value || '' })}
//                             isDisabled={locked.platform}
//                             isClearable={!locked.platform}
//                         />
//                     </div>
//                 )}

//                 {/* ----- SNOWFLAKE CASCADE ----- */}
//                 {state.dataSource === 'Datasets' && state.platform === 'Snowflake' && (
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                         {/* account */}
//                         <SelectField
//                             label="Snowflake Account"
//                             required
//                             options={state.sfAccounts}
//                             value={state.snowflake.account}
//                             onMenuOpen={fetchAccounts}
//                             onChange={(opt) => {
//                                 dispatch({ type: 'SET_SNOWFLAKE', payload: { account: opt, wh: null, db: null, schema: null, table: null } });
//                                 dispatch({ type: 'SET_SF_WAREHOUSES', payload: [] });
//                                 fetchWarehouses(opt?.value);
//                             }}
//                         />
//                         {/* warehouse */}
//                         <SelectField
//                             label="Warehouse"
//                             options={state.sfWHs}
//                             value={state.snowflake.wh}
//                             isDisabled={!state.snowflake.account}
//                             isLoading={state.sfLoading.wh}
//                             onMenuOpen={() => fetchWarehouses(state.snowflake.account?.value)}
//                             onChange={opt => {
//                                 dispatch({ type: 'SET_SNOWFLAKE', payload: { wh: opt, db: null, schema: null, table: null } });
//                                 dispatch({ type: 'SET_SF_DBS', payload: [] });
//                                 fetchDatabases(state.snowflake.account?.value, opt?.value);
//                             }}
//                         />
//                         {/* database */}
//                         <SelectField
//                             label="Database"
//                             options={state.sfDBs}
//                             value={state.snowflake.db}
//                             isDisabled={!state.snowflake.wh}
//                             isLoading={state.sfLoading.db}
//                             onMenuOpen={() => fetchDatabases(state.snowflake.account?.value, state.snowflake.wh?.value)}
//                             onChange={opt => {
//                                 dispatch({ type: 'SET_SNOWFLAKE', payload: { db: opt, schema: null, table: null } });
//                                 dispatch({ type: 'SET_SF_SCHEMAS', payload: [] });
//                                 fetchSchemas(state.snowflake.account?.value, state.snowflake.wh?.value, opt?.value);
//                             }}
//                         />
//                         {/* schema */}
//                         <SelectField
//                             label="Schema"
//                             options={state.sfSchemas}
//                             value={state.snowflake.schema}
//                             isDisabled={!state.snowflake.db}
//                             isLoading={state.sfLoading.schema}
//                             onMenuOpen={() => fetchSchemas(state.snowflake.account?.value, state.snowflake.wh?.value, state.snowflake.db?.value)}
//                             onChange={opt => {
//                                 dispatch({ type: 'SET_SNOWFLAKE', payload: { schema: opt, table: null } });
//                                 dispatch({ type: 'SET_SF_TABLES', payload: [] });
//                                 fetchTables(state.snowflake.account?.value, state.snowflake.wh?.value, state.snowflake.db?.value, opt?.value);
//                             }}
//                         />
//                         {/* table (full width) */}
//                         <div className="col-span-1 md:col-span-2">
//                             <SelectField
//                                 label="Table"
//                                 options={state.sfTables}
//                                 value={state.snowflake.table}
//                                 isDisabled={!state.snowflake.schema}
//                                 isLoading={state.sfLoading.table}
//                                 onMenuOpen={() => fetchTables(state.snowflake.account?.value, state.snowflake.wh?.value, state.snowflake.db?.value, state.snowflake.schema?.value)}
//                                 onChange={opt => dispatch({ type: 'SET_SNOWFLAKE', payload: { table: opt } })}
//                             />
//                         </div>
//                     </div>
//                 )}

//                 {/* ----- MYSQL CASCADE ----- */}
//                 {state.dataSource === 'Datasets' && state.platform === 'MySQL' && (
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                         {/* host */}
//                         <SelectField
//                             label="MySQL Host"
//                             required
//                             options={state.mysqlHosts}
//                             value={state.mysql.host}
//                             isLoading={state.myLoading.host}
//                             onMenuOpen={fetchMyHosts}
//                             onChange={opt => {
//                                 dispatch({ type: 'SET_MYSQL', payload: { host: opt, db: null, table: null } });
//                                 dispatch({ type: 'SET_MY_DBS', payload: [] });
//                                 fetchMyDatabases(opt?.value);
//                             }}
//                         />
//                         {/* database */}
//                         <SelectField
//                             label="Database"
//                             options={state.mysqlDBs}
//                             value={state.mysql.db}
//                             isDisabled={!state.mysql.host}
//                             isLoading={state.myLoading.db}
//                             onMenuOpen={() => fetchMyDatabases(state.mysql.host?.value)}
//                             onChange={opt => {
//                                 dispatch({ type: 'SET_MYSQL', payload: { db: opt, table: null } });
//                                 dispatch({ type: 'SET_MY_TABLES', payload: [] });
//                                 fetchMyTables(state.mysql.host?.value, opt?.value);
//                             }}
//                         />
//                         {/* table (full) */}
//                         <div className="col-span-1 md:col-span-2">
//                             <SelectField
//                                 label="Table"
//                                 options={state.mysqlTables}
//                                 value={state.mysql.table}
//                                 isDisabled={!state.mysql.db}
//                                 isLoading={state.myLoading.table}
//                                 onMenuOpen={() => fetchMyTables(state.mysql.host?.value, state.mysql.db?.value)}
//                                 onChange={opt => dispatch({ type: 'SET_MYSQL', payload: { table: opt } })}
//                             />
//                         </div>
//                     </div>
//                 )}

//                 {/* ----- DOCUMENT UPLOAD ----- */}
//                 {state.dataSource === 'Documents' && (
//                     <div className="space-y-6">
//                         {/* type */}
//                         <SelectField
//                             label="File format"
//                             required
//                             options={[{ value: 'Excel', label: 'Excel' }, { value: 'pdf', label: 'PDF' }]}
//                             value={state.docType ? { value: state.docType, label: state.docType === 'Excel' ? 'Excel' : 'PDF' } : null}
//                             isDisabled={locked.doc}
//                             onChange={o => dispatch({ type: 'SET_DOC_TYPE', payload: o?.value || '' })}
//                         />
//                         {/* file input */}
//                         <div>
//                             <label className="block mb-2 text-sm font-medium text-gray-700">
//                                 Select file <span className="text-red-500">*</span>
//                             </label>
//                             <div className={`flex justify-between items-center px-4 py-2 bg-${color}-50 rounded-md`}>
//                                 <span className="truncate max-w-[70%] text-sm text-gray-500">
//                                     {state.file ? state.file.name : 'No file chosen'}
//                                 </span>
//                                 {!locked.doc && (
//                                     <label className={`cursor-pointer bg-${color}-500 hover:bg-${color}-600 text-white font-medium py-1 px-3 rounded text-sm`}>
//                                         Choose file
//                                         <input
//                                             type="file"
//                                             className="hidden"
//                                             disabled={!state.docType}
//                                             accept={state.docType === 'pdf' ? '.pdf' :
//                                                 '.csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel'}
//                                             onChange={e => dispatch({ type: 'SET_FILE', payload: e.target.files?.[0] })}
//                                         />
//                                     </label>
//                                 )}
//                             </div>
//                         </div>
//                     </div>
//                 )}

//             </div>
//         </div>
//     );
// };

// /* ---------- REUSABLE SelectField ---------- */

// const SelectField = ({
//     label, required = false, ...rest
// }) => (
//     <div>
//         <label className="block mb-2 font-medium text-gray-700">
//             {label}{required && <span className="text-red-500">*</span>}
//         </label>
//         <Select className="w-full" {...rest} />
//     </div>
// );

// export default React.memo(DatabaseConfiguration);




/* eslint react-hooks/exhaustive-deps: 0 */

import React, {
    useState,
    useEffect,
    useCallback,
    useMemo,
    forwardRef,
    useImperativeHandle,
} from 'react';
import Select from 'react-select';
import axios from 'axios';
import * as XLSX from 'xlsx';

import { baseURL } from '../../constants';

/** ───────────────────────── table‐platform picker */
const TABLE_PLATFORMS = [
    { value: 'Snowflake', label: 'Snowflake' },
    { value: 'MySQL', label: 'MySQL' },
];

/** ───────────────────────── component */
const DatabaseConfiguration = forwardRef(
    (
        {
            /** UI palette (Tailwind colour name: blue / indigo …)       */
            selectedColor = 'blue',

            /** edit-mode seed; keys may be omitted if not known          */
            initial = /*{}*/ {},

            /** when parent needs the live snapshot (payload, file, …)    */
            onChange = () => { },

            /** lock all upstream pickers (edit mode)                     */
            isDashboardEdit = false,
        },
        ref
    ) => {
        /* ╔════════════════════════════════  DATA-SOURCE & PLATFORM ═══ */
        const [selectedDataSource, setSelectedDataSource] = useState(
            initial.selectedDataSource || ''
        );                                       // '' | "Datasets" | "Documents"

        const [selectedDbPlatform, setSelectedDbPlatform] = useState(
            initial.selectedDbPlatform || ''
        );                                       // '' | "Snowflake" | "MySQL"

        /* ───────── lock flags (edit mode) */
        const dbCfgLocked = isDashboardEdit && initial.selectedDbPlatform;
        const dsLocked = isDashboardEdit && initial.selectedDataSource;
        const docEditLocked = isDashboardEdit &&
            initial.selectedDataSource === 'Documents';

        /* ╔════════════════════════════════  DOCUMENTS (Excel / PDF) ═ */
        const [docFileType, setDocFileType] = useState(initial.docFileType || '');
        const [excelFile, setExcelFile] = useState(initial.excelFile || '');

        const isExcelDocument = useCallback(
            () => selectedDataSource === 'Documents' && docFileType === 'Excel',
            [selectedDataSource, docFileType]
        );

        /* read & stage XLSX (only needed by Power-BI dynamic-role) */
        const [importedRows, setImportedRows] = useState([]);
        const readExcel = (file) => {
            const reader = new FileReader();
            reader.readAsArrayBuffer(file);
            reader.onload = (e) => {
                const wb = XLSX.read(e.target.result, { type: 'buffer' });
                const firstSheet = wb.Sheets[wb.SheetNames[0]];
                setImportedRows(XLSX.utils.sheet_to_json(firstSheet));
                setExcelFile(file);
            };
        };

        /* ╔════════════════════════════════  SNOWFLAKE CASCADE ════════ */
        const [snowflakeAccounts, setSnowflakeAccounts] = useState([]);
        const [snowflakeWarehouses, setSnowflakeWarehouses] = useState([]);
        const [snowflakeDatabases, setSnowflakeDatabases] = useState([]);
        const [snowflakeSchemas, setSnowflakeSchemas] = useState([]);
        const [snowflakeTables, setSnowflakeTables] = useState([]);

        const [selectedAccount, setSelectedAccount] = useState(initial.selectedAccount || null);
        const [selectedWarehouse, setSelectedWarehouse] = useState(initial.selectedWarehouse || null);
        const [selectedDatabase, setSelectedDatabase] = useState(initial.selectedDatabase || null);
        const [selectedSchema, setSelectedSchema] = useState(initial.selectedSchema || null);
        const [selectedTable, setSelectedTable] = useState(initial.selectedTable || null);

        /* loading flags */
        const [isWHLoading, setWHLoading] = useState(false);
        const [isDBLoading, setDBLoading] = useState(false);
        const [isSCHLoading, setSCHLoading] = useState(false);
        const [isTBLLoading, setTBLLoading] = useState(false);

        /* helpers */
        const resolveAccount = () => {
            if (!selectedAccount) return { accountId: null, username: null };
            const { accountId, username } = selectedAccount.value;
            return { accountId, username };
        };

        /* fetchers */
        const fetchAccounts = async () => {
            try {
                const { data } = await axios.get(`${baseURL}/api/snowflake/accounts`);
                setSnowflakeAccounts(
                    (data.accounts || []).map((a) => ({
                        label: a.account_id,
                        value: { accountId: a.account_id, username: a.username },
                    }))
                );
            } catch (err) {
                console.error('Snowflake accounts', err);
                setSnowflakeAccounts([]);
            }
        };

        const fetchWarehouses = async (acc = resolveAccount()) => {
            if (!acc.accountId) return;
            setWHLoading(true);
            try {
                const { data } = await axios.get(`${baseURL}/api/snowflake/warehouses`, {
                    params: acc,
                });
                const opts = (data.warehouses || []).map((w) => ({
                    label: w.name,
                    value: w.name,
                }));
                setSnowflakeWarehouses(opts);
            } catch (e) {
                setSnowflakeWarehouses([]);
                console.error(e);
            } finally {
                setWHLoading(false);
            }
        };

        const fetchDatabases = async (warehouse) => {
            if (!warehouse) return;
            setDBLoading(true);
            try {
                const { accountId, username } = resolveAccount();
                const { data } = await axios.get(`${baseURL}/api/snowflake/databases`, {
                    params: { accountId, username, warehouse },
                });
                setSnowflakeDatabases(
                    (data.databases || []).map((d) => ({ label: d.name, value: d.name }))
                );
            } catch (e) {
                setSnowflakeDatabases([]);
            } finally {
                setDBLoading(false);
            }
        };

        const fetchSchemas = async (warehouse, database) => {
            if (!warehouse || !database) return;
            setSCHLoading(true);
            try {
                const { accountId, username } = resolveAccount();
                const { data } = await axios.get(`${baseURL}/api/snowflake/schemas`, {
                    params: { accountId, username, warehouse, database },
                });
                setSnowflakeSchemas(
                    (data.schemas || []).map((s) => ({ label: s.name, value: s.name }))
                );
            } catch (e) {
                setSnowflakeSchemas([]);
            } finally {
                setSCHLoading(false);
            }
        };

        const fetchTables = async (warehouse, database, schema) => {
            if (!warehouse || !database || !schema) return;
            setTBLLoading(true);
            try {
                const { accountId, username } = resolveAccount();
                const { data } = await axios.get(`${baseURL}/api/snowflake/tables`, {
                    params: { accountId, username, warehouse, database, schema },
                });
                setSnowflakeTables(
                    (data.tables || []).map((t) => ({ label: t.name, value: t.name }))
                );
            } catch (e) {
                setSnowflakeTables([]);
            } finally {
                setTBLLoading(false);
            }
        };

        /* ╔════════════════════════════════  MYSQL CASCADE ════════════ */
        const [mysqlHosts, setMysqlHosts] = useState([]);
        const [mysqlDatabases, setMysqlDatabases] = useState([]);
        const [mysqlTables, setMysqlTables] = useState([]);

        const [selectedMysqlHost, setSelectedMysqlHost] = useState(initial.selectedMysqlHost || null);
        const [selectedMysqlDatabase, setSelectedMysqlDatabase] = useState(initial.selectedMysqlDatabase || null);
        const [selectedMysqlTable, setSelectedMysqlTable] = useState(initial.selectedMysqlTable || null);

        const [isHostLoading, setHostLoading] = useState(false);
        const [isMyDbLoading, setMyDbLoading] = useState(false);
        const [isTblLoading, setTblLoading] = useState(false);

        const fetchMysqlHosts = async () => {
            setHostLoading(true);
            try {
                const { data } = await axios.get(`${baseURL}/api/mysql/hosts`);
                setMysqlHosts(
                    (data.hosts || []).map((h) => ({
                        label: `${h.host} (${h.username})`,
                        value: { id: h.id, host: h.host },
                    }))
                );
            } catch (err) {
                setMysqlHosts([]);
            } finally {
                setHostLoading(false);
            }
        };

        const fetchMysqlDatabases = async (hostCfg) => {
            if (!hostCfg) return;
            setMyDbLoading(true);
            try {
                const { data } = await axios.get(`${baseURL}/api/mysql/databases`, {
                    params: { mysqlConfigId: hostCfg.id, host: hostCfg.host },
                });
                setMysqlDatabases(
                    (data.databases || []).map((d) => ({ label: d, value: d }))
                );
            } catch (err) {
                setMysqlDatabases([]);
            } finally {
                setMyDbLoading(false);
            }
        };

        const fetchMysqlTables = async (hostCfg, database) => {
            if (!hostCfg || !database) return;
            setTblLoading(true);
            try {
                const { data } = await axios.get(`${baseURL}/api/mysql/tables`, {
                    params: {
                        mysqlConfigId: hostCfg.id,
                        host: hostCfg.host,
                        database,
                    },
                });
                setMysqlTables(
                    (data.tables || []).map((t) => ({ label: t.tableName, value: t.tableName }))
                );
            } catch (err) {
                setMysqlTables([]);
            } finally {
                setTblLoading(false);
            }
        };

        /* ╔════════════════════════════════  PAYLOAD MAKER ════════════ */
        const buildDbPayload = useCallback(() => {
            /* Documents (Excel / PDF) */
            if (isExcelDocument() || docFileType === 'pdf')
                return { databasePlatform: docFileType === 'pdf' ? 'PDF' : 'Excel' };

            /* Snowflake */
            if (selectedDbPlatform === 'Snowflake')
                return {
                    databasePlatform: 'Snowflake',
                    accountId: selectedAccount?.value.accountId,
                    warehouse: selectedWarehouse?.value,
                    database: selectedDatabase?.value,
                    schema: selectedSchema?.value,
                    table: selectedTable?.value,
                };

            /* MySQL */
            if (selectedDbPlatform === 'MySQL')
                return {
                    databasePlatform: 'MySQL',
                    mysqlConfigId: selectedMysqlHost?.value.id,
                    mysqlDatabase: selectedMysqlDatabase?.value,
                    mysqlTable: selectedMysqlTable?.value,
                };

            /* nothing picked yet */
            return {};
        }, [
            selectedDbPlatform,
            selectedAccount,
            selectedWarehouse,
            selectedDatabase,
            selectedSchema,
            selectedTable,
            selectedMysqlHost,
            selectedMysqlDatabase,
            selectedMysqlTable,
            docFileType,
        ]);

        /* ╔════════════════════════════════  CALLBACK OUT  ════════════ */
        const snapshot = useMemo(
            () => ({
                selectedDataSource,
                selectedDbPlatform,
                docFileType,
                excelFile,
                importedRows,
                payload: buildDbPayload(),
            }),
            [
                selectedDataSource,
                selectedDbPlatform,
                docFileType,
                excelFile,
                importedRows,
                buildDbPayload,
            ]
        );
        useEffect(() => onChange(snapshot), [snapshot]);

        /* expose to parent ref if needed */
        useImperativeHandle(ref, () => ({
            get value() {
                return snapshot;
            },
        }));

        /* ╔════════════════════════════════  INITIAL FETCHES ══════════ */
        useEffect(() => {
            fetchAccounts();
            fetchMysqlHosts();
            // eslint-disable-next-line
        }, []);

        /* ╔════════════════════════════════  RENDER  ══════════════════ */
        return (
            <div className="space-y-6">
                {/* ───── Data-source select ─────────────────────────────── */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Data source <span className="text-red-500">*</span>
                    </label>
                    <Select
                        options={[
                            { value: 'Datasets', label: 'Datasets' },
                            { value: 'Documents', label: 'Documents' },
                        ]}
                        value={
                            selectedDataSource
                                ? { value: selectedDataSource, label: selectedDataSource }
                                : null
                        }
                        onChange={(opt) => {
                            setSelectedDataSource(opt?.value || '');
                            /* reset downstream */
                            setSelectedDbPlatform('');
                            setDocFileType('');
                            setExcelFile('');
                        }}
                        isDisabled={dsLocked}
                        isClearable={!dsLocked}
                        classNamePrefix="react-select"
                    />
                </div>

                {/* ───── Platform picker ────────────────────────────────── */}
                {selectedDataSource === 'Datasets' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            DB platform <span className="text-red-500">*</span>
                        </label>
                        <Select
                            options={TABLE_PLATFORMS}
                            value={TABLE_PLATFORMS.find((p) => p.value === selectedDbPlatform) || null}
                            onChange={(opt) => setSelectedDbPlatform(opt?.value || '')}
                            isDisabled={dbCfgLocked || dsLocked}
                            isClearable={!dbCfgLocked}
                            classNamePrefix="react-select"
                        />
                    </div>
                )}

                {/* ───── Snowflake cascade ──────────────────────────────── */}
                {selectedDataSource === 'Datasets' && selectedDbPlatform === 'Snowflake' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Account */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Account <span className="text-red-500">*</span>
                            </label>
                            <Select
                                options={snowflakeAccounts}
                                value={selectedAccount}
                                onChange={(opt) => {
                                    setSelectedAccount(opt || null);
                                    // reset cascade ↓
                                    setSelectedWarehouse(null);
                                    setSelectedDatabase(null);
                                    setSelectedSchema(null);
                                    setSelectedTable(null);
                                    setSnowflakeWarehouses([]);
                                    setSnowflakeDatabases([]);
                                    setSnowflakeSchemas([]);
                                    setSnowflakeTables([]);
                                    if (opt) fetchWarehouses(opt.value);
                                }}
                                onMenuOpen={fetchAccounts}
                                isClearable
                                isSearchable
                                placeholder="Select"
                            />
                        </div>

                        {/* Warehouse */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Warehouse
                            </label>
                            <Select
                                options={snowflakeWarehouses}
                                value={selectedWarehouse}
                                onChange={(opt) => {
                                    setSelectedWarehouse(opt);
                                    setSelectedDatabase(null);
                                    setSelectedSchema(null);
                                    setSelectedTable(null);
                                    setSnowflakeDatabases([]);
                                    setSnowflakeSchemas([]);
                                    setSnowflakeTables([]);
                                    if (opt) fetchDatabases(opt.value);
                                }}
                                isDisabled={!selectedAccount}
                                isLoading={isWHLoading}
                                placeholder="Select"
                            />
                        </div>

                        {/* Database */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Database
                            </label>
                            <Select
                                options={snowflakeDatabases}
                                value={selectedDatabase}
                                onChange={(opt) => {
                                    setSelectedDatabase(opt);
                                    setSelectedSchema(null);
                                    setSelectedTable(null);
                                    setSnowflakeSchemas([]);
                                    setSnowflakeTables([]);
                                    if (opt) fetchSchemas(selectedWarehouse.value, opt.value);
                                }}
                                isDisabled={!selectedWarehouse}
                                isLoading={isDBLoading}
                                placeholder="Select"
                            />
                        </div>

                        {/* Schema */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Schema
                            </label>
                            <Select
                                options={snowflakeSchemas}
                                value={selectedSchema}
                                onChange={(opt) => {
                                    setSelectedSchema(opt);
                                    setSelectedTable(null);
                                    setSnowflakeTables([]);
                                    if (opt)
                                        fetchTables(selectedWarehouse.value, selectedDatabase.value, opt.value);
                                }}
                                isDisabled={!selectedDatabase}
                                isLoading={isSCHLoading}
                                placeholder="Select"
                            />
                        </div>

                        {/* Table (full width) */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Table
                            </label>
                            <Select
                                options={snowflakeTables}
                                value={selectedTable}
                                onChange={(opt) => setSelectedTable(opt)}
                                isDisabled={!selectedSchema}
                                isLoading={isTBLLoading}
                                placeholder="Select"
                            />
                        </div>
                    </div>
                )}

                {/* ───── MySQL cascade ─────────────────────────────────── */}
                {selectedDataSource === 'Datasets' && selectedDbPlatform === 'MySQL' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Host */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Host <span className="text-red-500">*</span>
                            </label>
                            <Select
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
                                onMenuOpen={fetchMysqlHosts}
                                isLoading={isHostLoading}
                                isClearable
                                placeholder="Select"
                            />
                        </div>

                        {/* Database */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Database
                            </label>
                            <Select
                                options={mysqlDatabases}
                                value={selectedMysqlDatabase}
                                onChange={(opt) => {
                                    setSelectedMysqlDatabase(opt);
                                    setSelectedMysqlTable(null);
                                    setMysqlTables([]);
                                    if (opt) fetchMysqlTables(selectedMysqlHost.value, opt.value);
                                }}
                                isDisabled={!selectedMysqlHost}
                                isLoading={isMyDbLoading}
                                placeholder="Select"
                            />
                        </div>

                        {/* Table (full width) */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Table
                            </label>
                            <Select
                                options={mysqlTables}
                                value={selectedMysqlTable}
                                onChange={(opt) => setSelectedMysqlTable(opt)}
                                isDisabled={!selectedMysqlDatabase}
                                isLoading={isTblLoading}
                                placeholder="Select"
                            />
                        </div>
                    </div>
                )}

                {/* ───── Documents (Excel / PDF) ────────────────────────── */}
                {selectedDataSource === 'Documents' && (
                    <>
                        {/* File-type picker */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                File format <span className="text-red-500">*</span>
                            </label>
                            <Select
                                options={[
                                    { value: 'Excel', label: 'Excel' },
                                    { value: 'pdf', label: 'PDF' },
                                ]}
                                value={docFileType ? { value: docFileType, label: docFileType } : null}
                                onChange={(opt) => {
                                    setDocFileType(opt?.value || '');
                                    setExcelFile('');
                                }}
                                isDisabled={docEditLocked}
                                isClearable={!docEditLocked}
                                classNamePrefix="react-select"
                            />
                        </div>

                        {/* File input */}
                        <div className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded">
                            <span className="text-sm text-gray-600 truncate">
                                {excelFile ? excelFile.name : 'No file chosen'}
                            </span>
                            {!docEditLocked && (
                                <label
                                    className={`cursor-pointer bg-${selectedColor}-500 hover:bg-${selectedColor}-600 text-white text-sm px-3 py-1 rounded`}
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
                                            const f = e.target.files?.[0];
                                            if (!f) return;
                                            if (docFileType === 'pdf') setExcelFile(f);
                                            else readExcel(f);
                                        }}
                                    />
                                </label>
                            )}
                        </div>
                    </>
                )}
            </div>
        );
    }
);

export default DatabaseConfiguration;
