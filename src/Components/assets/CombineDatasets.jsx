


// // CombineDatasets.jsx
// import React, { useEffect, useMemo, useState } from "react";
// import axios from "axios";
// import { useSnackbar } from "notistack";
// import { RxCross2 } from "../../icons/Icons.jsx";
// import { baseURL } from "../../constants";
// import Select, { components } from "react-select";

// import SnowflakeLogo from "../../assets/snowflake.png";
// import MySQLLogo from "../../assets/mysqllogo3.png";
// import MsSQLLogo from "../../assets/MsSql.png";
// import LakehouseLogo from "../../assets/lakehouse.png";
// import ClickhouseLogo from "../../assets/clickhouse_logo.png"; // ✅ NEW

// const PLATFORM_LABELS = {
//     snowflake: "Snowflake",
//     mysql: "MySQL",
//     mssql: "MSSQL",
//     lakehouse: "Lakehouse",
//     clickhouse: "Clickhouse", // ✅ NEW
// };

// const platformValueToBackend = {
//     snowflake: "Snowflake",
//     mysql: "MySQL",
//     mssql: "MSSQL",
//     lakehouse: "Lakehouse",
//     clickhouse: "Clickhouse", // ✅ NEW (matches your Assets.jsx usage)
// };

// const PLATFORM_LOGOS = {
//     snowflake: SnowflakeLogo,
//     mysql: MySQLLogo,
//     mssql: MsSQLLogo,
//     lakehouse: LakehouseLogo,
//     clickhouse: ClickhouseLogo, // ✅ NEW
// };

// function isSingleAsset(asset) {
//     if (!asset || typeof asset !== "object") return false;

//     if (asset.asset_type && asset.asset_type !== "single") return false;
//     if (asset.assetType && asset.assetType !== "single") return false;

//     if (Array.isArray(asset.tableNames) && asset.tableNames.length > 1) {
//         return false;
//     }

//     if (asset.table_name || asset.tableName) return true;

//     return true;
// }

// const CombineDatasets = ({
//     isOpen,
//     onClose,
//     onCombined,
//     mode = "create",          // ✅
//     combinedAssetId = "",     // ✅
//     brandColors = {}
// }) => {
//     const { enqueueSnackbar } = useSnackbar();

//     const [rawAssets, setRawAssets] = useState(null);
//     const [loading, setLoading] = useState(false);

//     const [selectedDbKey, setSelectedDbKey] = useState("");
//     const [selectedAssetIds, setSelectedAssetIds] = useState([]);
//     const [datasetName, setDatasetName] = useState("");
//     const [search, setSearch] = useState("");
//     const [submitting, setSubmitting] = useState(false);

//     const [combinedDetails, setCombinedDetails] = useState(null);
//     const [lockedAssetIds, setLockedAssetIds] = useState(new Set());


//     const brand_button_primary_bg =
//         brandColors.brand_button_primary_bg || "#4f46e5";
//     const brand_button_bg_hover_two =
//         brandColors.brand_button_bg_hover_two || "#2563eb";

//     useEffect(() => {
//         if (!isOpen) return;

//         const root = document.documentElement;

//         const prev = {
//             primary: root.style.getPropertyValue("--brand-button-primary-bg"),
//             hoverTwo: root.style.getPropertyValue("--brand-button-bg-hover-two"),
//         };

//         root.style.setProperty("--brand-button-primary-bg", brand_button_primary_bg);
//         root.style.setProperty("--brand-button-bg-hover-two", brand_button_bg_hover_two);

//         return () => {
//             if (prev.primary) root.style.setProperty("--brand-button-primary-bg", prev.primary);
//             else root.style.removeProperty("--brand-button-primary-bg");

//             if (prev.hoverTwo) root.style.setProperty("--brand-button-bg-hover-two", prev.hoverTwo);
//             else root.style.removeProperty("--brand-button-bg-hover-two");
//         };
//     }, [isOpen, brand_button_primary_bg, brand_button_bg_hover_two]);


//     const resetState = () => {
//         setRawAssets(null);
//         setLoading(false);
//         setSelectedDbKey("");
//         setSelectedAssetIds([]);
//         setDatasetName("");
//         setSearch("");
//         setSubmitting(false);
//         setCombinedDetails(null);
//         setLockedAssetIds(new Set()); // ✅ add this
//     };


//     const handleClose = () => {
//         if (submitting) return;
//         resetState();
//         onClose?.();
//     };

//     // Fetch assets when modal opens
//     useEffect(() => {
//         if (!isOpen) {
//             resetState();
//             return;
//         }

//         let cancelled = false;

//         const fetchAssets = async () => {
//             setLoading(true);
//             try {
//                 const res = await axios.get(`${baseURL}/getUserAssets`);
//                 if (!cancelled) {
//                     setRawAssets(res.data || {});
//                 }
//             } catch (err) {
//                 console.error("[CombineDatasets] getUserAssets error:", err);
//                 if (!cancelled) {
//                     enqueueSnackbar("Failed to load datasets.", { variant: "error" });
//                 }
//             } finally {
//                 if (!cancelled) setLoading(false);
//             }
//         };

//         fetchAssets();
//         return () => {
//             cancelled = true;
//         };
//     }, [isOpen, enqueueSnackbar]);

//     useEffect(() => {
//         if (!isOpen) return;

//         let cancelled = false;

//         const fetchDetails = async () => {
//             if (mode !== "edit" || !combinedAssetId) {
//                 setCombinedDetails(null);
//                 return;
//             }
//             try {
//                 const res = await axios.get(
//                     `${baseURL}/combinedAssetDetails/${combinedAssetId}`
//                 );
//                 if (!cancelled) setCombinedDetails(res.data || null);
//             } catch (err) {
//                 console.error("[CombineDatasets] combinedAssetDetails error:", err);
//                 if (!cancelled) {
//                     enqueueSnackbar("Failed to load combined dataset details.", { variant: "error" });
//                 }
//             }
//         };

//         fetchDetails();

//         return () => { cancelled = true; };
//     }, [isOpen, mode, combinedAssetId, enqueueSnackbar]);

//     useEffect(() => {
//         if (!isOpen) return;
//         if (mode !== "edit") return;
//         if (!combinedDetails || !rawAssets) return;

//         const combined = combinedDetails.combined || {};
//         const platformLower = (combined.platformLower || combined.database_type || "").toLowerCase();
//         const group = combinedDetails.group || {};
//         const memberIds = combinedDetails.memberAssetIds || [];

//         const memberIdStrings = (memberIds || []).map(String);

//         setDatasetName(combined.name || "");
//         setSelectedAssetIds(memberIdStrings.slice(0, 3));      // ✅ normalize ids
//         setLockedAssetIds(new Set(memberIdStrings));           // ✅ lock original members


//         // Compute selectedDbKey exactly like dbOptions keys
//         let key = "";

//         if (platformLower === "snowflake") {
//             const db = group.database_name || "";
//             key = `snowflake|${db.toLowerCase()}`;
//         } else if (platformLower === "mysql") {
//             const db = group.database_name || "";
//             key = `mysql|${db.toLowerCase()}`;
//         } else if (platformLower === "mssql") {
//             const db = group.database_name || "";
//             const sch = group.schema_name || "";
//             key = `mssql|${db.toLowerCase()}|${sch.toLowerCase()}`;
//         } else if (platformLower === "lakehouse") {
//             const cfg = group.lakehouse_config_id;
//             const sch = group.schema_name || "";
//             key = `lakehouse|${String(cfg)}|${sch.toLowerCase()}`;
//         } else if (platformLower === "clickhouse") {
//             const cfg = group.clickhouse_config_id;
//             const sch = group.schema_name || "";
//             key = `clickhouse|${String(cfg)}|${sch.toLowerCase()}`;
//         }

//         setSelectedDbKey(key);
//         setSearch("");
//     }, [isOpen, mode, combinedDetails, rawAssets]);



//     // Build database options (grouped by platform + db/schema)
//     const dbOptions = useMemo(() => {
//         if (!rawAssets) return [];

//         const map = new Map();

//         const ensureGroup = (key, info) => {
//             if (!map.has(key)) {
//                 map.set(key, { ...info, assets: [] });
//             }
//             return map.get(key);
//         };

//         // Snowflake
//         (rawAssets.snowflakeAssets || []).forEach((a) => {
//             if (!isSingleAsset(a)) return;

//             const databaseName = a.database_name || a.databaseName;
//             if (!databaseName) return;

//             const key = `snowflake|${(databaseName || "").toLowerCase()}`;
//             const group = ensureGroup(key, {
//                 key,
//                 platformValue: "snowflake",
//                 platformLabel: PLATFORM_LABELS.snowflake,
//                 backendPlatform: platformValueToBackend.snowflake,
//                 platformLogo: PLATFORM_LOGOS.snowflake,
//                 title: `Snowflake: ${databaseName}`,
//                 subtitle: databaseName,
//             });

//             group.assets.push({
//                 id: a.id,
//                 tableName: a.table_name || a.tableName || a.name,
//                 databaseName,
//                 schemaName: a.schema_name || a.schemaName,
//             });
//         });

//         // MySQL
//         (rawAssets.mysqlAssets || []).forEach((a) => {
//             if (!isSingleAsset(a)) return;

//             const databaseName =
//                 a.database_name || a.mysqlDatabaseName || a.databaseName;
//             if (!databaseName) return;

//             const key = `mysql|${(databaseName || "").toLowerCase()}`;
//             const group = ensureGroup(key, {
//                 key,
//                 platformValue: "mysql",
//                 platformLabel: PLATFORM_LABELS.mysql,
//                 backendPlatform: platformValueToBackend.mysql,
//                 platformLogo: PLATFORM_LOGOS.mysql,
//                 title: `MySQL: ${databaseName}`,
//                 subtitle: databaseName,
//             });

//             group.assets.push({
//                 id: a.id,
//                 tableName: a.table_name || a.tableName || a.name,
//                 databaseName,
//                 schemaName: null,
//             });
//         });

//         // MSSQL
//         (rawAssets.mssqlAssets || []).forEach((a) => {
//             if (!isSingleAsset(a)) return;

//             const databaseName = a.database_name || a.databaseName;
//             const schemaName = a.schema_name || a.schemaName;
//             if (!databaseName) return;

//             const key = `mssql|${(databaseName || "").toLowerCase()}|${(
//                 schemaName || ""
//             ).toLowerCase()}`;
//             const group = ensureGroup(key, {
//                 key,
//                 platformValue: "mssql",
//                 platformLabel: PLATFORM_LABELS.mssql,
//                 backendPlatform: platformValueToBackend.mssql,
//                 platformLogo: PLATFORM_LOGOS.mssql,
//                 title: `MSSQL: ${databaseName}${schemaName ? ` · ${schemaName}` : ""}`,
//                 subtitle: schemaName ? `${databaseName}.${schemaName}` : databaseName,
//             });

//             group.assets.push({
//                 id: a.id,
//                 tableName: a.table_name || a.tableName || a.name,
//                 databaseName,
//                 schemaName,
//             });
//         });

//         // Lakehouse
//         (rawAssets.lakehouseAssets || []).forEach((a) => {
//             if (!isSingleAsset(a)) return;

//             const schemaName = a.schema_name || a.schemaName;
//             const configId = a.lakehouse_config_id;
//             if (!configId || !schemaName) return;

//             const key = `lakehouse|${String(configId)}|${schemaName.toLowerCase()}`;
//             const group = ensureGroup(key, {
//                 key,
//                 platformValue: "lakehouse",
//                 platformLabel: PLATFORM_LABELS.lakehouse,
//                 backendPlatform: platformValueToBackend.lakehouse,
//                 platformLogo: PLATFORM_LOGOS.lakehouse,
//                 title: `Lakehouse: ${schemaName}`,
//                 subtitle: schemaName,
//             });

//             group.assets.push({
//                 id: a.id,
//                 tableName: a.table_name || a.tableName || a.name,
//                 databaseName: null,
//                 schemaName,
//             });
//         });

//         // ✅ NEW: Clickhouse
//         (rawAssets.clickhouseAssets || []).forEach((a) => {
//             if (!isSingleAsset(a)) return;

//             const configId = a.clickhouse_config_id;
//             const dbName = a.schema_name || a.schemaName; // clickhouse "database"
//             if (!configId || !dbName) return;

//             const host = a.host || a.server_name || a.serverName || "";

//             // group by connection (configId) + database name
//             const key = `clickhouse|${String(configId)}|${String(dbName).toLowerCase()}`;
//             const group = ensureGroup(key, {
//                 key,
//                 platformValue: "clickhouse",
//                 platformLabel: PLATFORM_LABELS.clickhouse,
//                 backendPlatform: platformValueToBackend.clickhouse,
//                 platformLogo: PLATFORM_LOGOS.clickhouse,
//                 title: `Clickhouse: ${dbName}${host ? ` · ${host}` : ""}`,
//                 subtitle: dbName,
//             });

//             group.assets.push({
//                 id: a.id,
//                 tableName: a.table_name || a.tableName || a.name,
//                 // show under "Database" column (non-mssql/lakehouse)
//                 databaseName: dbName,
//                 schemaName: null,
//             });
//         });

//         return Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title));
//     }, [rawAssets]);

//     const selectedDb = useMemo(
//         () => dbOptions.find((opt) => opt.key === selectedDbKey) || null,
//         [dbOptions, selectedDbKey]
//     );

//     const normalizedSearch = search.trim().toLowerCase();

//     const tablesForSelectedDb = useMemo(() => {
//         if (!selectedDb) return [];
//         if (!normalizedSearch) return selectedDb.assets;

//         return selectedDb.assets.filter((a) => {
//             const t = (a.tableName || "").toLowerCase();
//             const d = (a.databaseName || "").toLowerCase();
//             const s = (a.schemaName || "").toLowerCase();
//             return (
//                 t.includes(normalizedSearch) ||
//                 d.includes(normalizedSearch) ||
//                 s.includes(normalizedSearch)
//             );
//         });
//     }, [selectedDb, normalizedSearch]);

//     const handleToggleAsset = (id) => {
//         // ✅ in edit mode, do not allow changing locked members
//         if (mode === "edit" && lockedAssetIds.has(id)) {
//             enqueueSnackbar("This table is already part of the combined dataset and cannot be changed.", {
//                 variant: "info",
//             });
//             return;
//         }

//         setSelectedAssetIds((prev) => {
//             if (prev.includes(id)) {
//                 return prev.filter((x) => x !== id);
//             }
//             if (prev.length >= 3) {
//                 enqueueSnackbar("You can only combine up to 3 tables.", { variant: "info" });
//                 return prev;
//             }
//             return [...prev, id];
//         });
//     };


//     const handleSubmit = async () => {
//         if (!selectedDb) return;

//         const trimmedName = datasetName.trim();
//         if (!trimmedName || selectedAssetIds.length < 2) return;

//         try {
//             setSubmitting(true);

//             if (mode === "edit" && combinedAssetId) {
//                 const payload = {
//                     combinedAssetId,
//                     assetIds: selectedAssetIds,
//                     name: trimmedName,
//                 };

//                 const res = await axios.post(`${baseURL}/updateCombinedAsset`, payload);

//                 enqueueSnackbar(
//                     res.data?.message || "Combined dataset updated successfully.",
//                     { variant: "success" }
//                 );

//                 onCombined?.(res.data);
//                 handleClose();
//                 return;
//             }

//             // create mode (existing)
//             const payload = {
//                 platform: selectedDb.backendPlatform,
//                 assetIds: selectedAssetIds,
//                 name: trimmedName,
//             };

//             const res = await axios.post(`${baseURL}/createCombinedAsset`, payload);

//             enqueueSnackbar(
//                 res.data?.message || "Combined dataset created successfully.",
//                 { variant: "success" }
//             );

//             onCombined?.(res.data);
//             handleClose();
//         } catch (err) {
//             console.error("[CombineDatasets] submit error:", err);
//             const msg =
//                 err?.response?.data?.message ||
//                 err?.response?.data ||
//                 (mode === "edit" ? "Failed to update combined dataset." : "Failed to create combined dataset.");
//             enqueueSnackbar(msg, { variant: "error" });
//             setSubmitting(false);
//         }
//     };

//     if (!isOpen) return null;

//     const disableCombine =
//         submitting || !selectedDb || selectedAssetIds.length < 2 || !datasetName.trim();

//     // React Select custom styles
//     const selectStyles = {
//         control: (base, state) => ({
//             ...base,
//             minHeight: "40px",
//             borderRadius: "0.375rem",
//             borderColor: state.isFocused ? "#4f46e5" : "#d1d5db",
//             boxShadow: "none",
//             "&:hover": {
//                 borderColor: state.isFocused ? "#4f46e5" : "#9ca3af",
//             },
//             fontSize: "0.875rem",
//         }),
//         valueContainer: (base) => ({
//             ...base,
//             padding: "0 0.5rem",
//         }),
//         singleValue: (base) => ({
//             ...base,
//             margin: 0,
//         }),
//         input: (base) => ({
//             ...base,
//             margin: 0,
//         }),
//         placeholder: (base) => ({
//             ...base,
//             margin: 0,
//         }),
//         menu: (base) => ({
//             ...base,
//             zIndex: 60,
//         }),
//         menuPortal: (base) => ({
//             ...base,
//             zIndex: 60,
//         }),
//     };

//     // Custom Option component for React Select
//     const CustomOption = (props) => {
//         const { data } = props;
//         return (
//             <components.Option {...props}>
//                 <div className="flex items-center gap-2">
//                     <img
//                         src={data.platformLogo}
//                         alt={data.platformLabel}
//                         className="w-5 h-5 object-contain flex-shrink-0 mr-2"
//                     />
//                     <div className="flex-1 min-w-0">
//                         <div className="text-sm text-gray-800 font-medium truncate">
//                             {data.label}
//                         </div>
//                         <div className="text-xs text-gray-500 mt-0.5">
//                             {data.platformLabel}
//                         </div>
//                     </div>
//                 </div>
//             </components.Option>
//         );
//     };

//     // Custom SingleValue component for React Select
//     const CustomSingleValue = (props) => {
//         const { data } = props;
//         return (
//             <components.SingleValue {...props}>
//                 <div className="flex items-center gap-2">
//                     <img
//                         src={data.platformLogo}
//                         alt={data.platformLabel}
//                         className="w-5 h-5 object-contain flex-shrink-0"
//                     />
//                     <div className="text-sm text-gray-800 truncate">{data.label}</div>
//                 </div>
//             </components.SingleValue>
//         );
//     };

//     return (
//         <div
//             className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
//             style={{
//                 "--brand-button-primary-bg": brand_button_primary_bg,
//                 "--brand-button-bg-hover-two": brand_button_bg_hover_two,
//             }}
//         >
//             <div
//                 className="
//           bg-white rounded-lg shadow-xl
//           w-full max-w-xl 2xl:max-w-2xl
//           max-h-[520px] 2xl:max-h-[720px]
//           flex flex-col
//           overflow-hidden
//         "
//             >
//                 {/* Header */}
//                 <div className="px-6 py-4 border-b flex items-center justify-between flex-shrink-0">
//                     <div>
//                         {/* <h2 className="text-base 2xl:text-lg font-medium">Combine datasets</h2>
//                         <p className="text-xs 2xl:text-sm text-gray-500 mt-1">
//                             Pick a database, then select up to 3 tables.
//                         </p> */}

//                         <h2 className="text-base 2xl:text-lg font-medium">
//                             {mode === "edit" ? "Edit combined dataset" : "Combine datasets"}
//                         </h2>
//                         <p className="text-xs 2xl:text-sm text-gray-500 mt-1">
//                             {mode === "edit"
//                                 ? "Update the selected tables and dataset name."
//                                 : "Pick a database, then select up to 3 tables."}
//                         </p>

//                     </div>
//                     <button
//                         type="button"
//                         onClick={handleClose}
//                         className="text-gray-400 hover:text-gray-600 text-xl leading-none"
//                     >
//                         <RxCross2 className="w-5 h-5" />
//                     </button>
//                 </div>

//                 {/* Body */}
//                 <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto min-h-0">
//                     {loading ? (
//                         <p className="text-sm text-gray-500">Loading...</p>
//                     ) : dbOptions.length === 0 ? (
//                         <p className="text-sm text-gray-500">
//                             No eligible dataset assets found. Create some datasets first.
//                         </p>
//                     ) : (
//                         <>
//                             {/* Select database */}
//                             <div className="space-y-1">
//                                 <label className="block text-sm font-medium text-gray-700 mb-2">
//                                     Select database
//                                 </label>
//                                 <Select
//                                     options={dbOptions.map((opt) => ({
//                                         value: opt.key,
//                                         label: opt.title,
//                                         subtitle: opt.subtitle,
//                                         platformLabel: opt.platformLabel,
//                                         platformLogo: opt.platformLogo,
//                                     }))}
//                                     value={
//                                         selectedDb
//                                             ? {
//                                                 value: selectedDb.key,
//                                                 label: selectedDb.title,
//                                                 subtitle: selectedDb.subtitle,
//                                                 platformLabel: selectedDb.platformLabel,
//                                                 platformLogo: selectedDb.platformLogo,
//                                             }
//                                             : null
//                                     }
//                                     onChange={(option) => {
//                                         const value = option?.value || "";
//                                         setSelectedDbKey(value);
//                                         setSelectedAssetIds([]);
//                                         setDatasetName("");
//                                         setSearch("");
//                                     }}
//                                     placeholder="Choose a database…"
//                                     isSearchable={false}
//                                     isClearable
//                                     styles={selectStyles}
//                                     menuPortalTarget={document.body}
//                                     isDisabled={loading || (mode === "edit")}

//                                     components={{
//                                         Option: CustomOption,
//                                         SingleValue: CustomSingleValue,
//                                     }}
//                                 />
//                             </div>

//                             {/* Search + table list only after DB selected */}
//                             {selectedDb && (
//                                 <>
//                                     {/* Search tables */}
//                                     <div>
//                                         <input
//                                             type="text"
//                                             className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:border-[var(--brand-button-primary-bg)]"
//                                             style={{ boxShadow: "none" }}
//                                             placeholder="Search tables…"
//                                             value={search}
//                                             onChange={(e) => setSearch(e.target.value)}
//                                         />
//                                     </div>

//                                     {/* Dataset name – only when >1 table selected */}
//                                     {selectedAssetIds.length > 1 && (
//                                         <div className="space-y-1">
//                                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                                                 Dataset name <span className="text-red-600">*</span>
//                                             </label>
//                                             <input
//                                                 type="text"
//                                                 className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:border-[var(--brand-button-primary-bg)]"
//                                                 style={{ boxShadow: "none" }}
//                                                 placeholder="Enter combined dataset name"
//                                                 value={datasetName}
//                                                 onChange={(e) => setDatasetName(e.target.value)}
//                                             />
//                                         </div>
//                                     )}

//                                     {/* Table list */}
//                                     <div className="border border-gray-200 rounded-md overflow-hidden">
//                                         {/* Header */}
//                                         <div className="grid grid-cols-[auto,1fr,1fr] bg-gray-50 text-[10px] 2xl:text-[11px] font-semibold text-gray-600 uppercase tracking-wide">
//                                             <div className="px-3 py-2 pr-3 flex items-center justify-center">
//                                                 <span className="inline-block h-4 w-4" />
//                                             </div>
//                                             <div className="px-3 py-2">Table name</div>
//                                             <div className="px-3 py-2">
//                                                 {selectedDb.platformValue === "mssql" ||
//                                                     selectedDb.platformValue === "lakehouse"
//                                                     ? "Schema"
//                                                     : "Database"}
//                                             </div>
//                                         </div>

//                                         {/* Rows */}
//                                         <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
//                                             {tablesForSelectedDb.length === 0 ? (
//                                                 <div className="px-3 py-3 text-sm text-gray-500">
//                                                     No tables found.
//                                                 </div>
//                                             ) : (
//                                                 tablesForSelectedDb.map((a) => {
//                                                     const idStr = String(a.id);
//                                                     const checked = selectedAssetIds.includes(idStr);
//                                                     const isLocked = mode === "edit" && lockedAssetIds.has(idStr);

//                                                     return (
//                                                         <div
//                                                             key={a.id}
//                                                             onClick={() => {
//                                                                 if (!isLocked) handleToggleAsset(idStr);
//                                                             }}
//                                                             className={`w-full text-left transition-colors
//                                                                 ${isLocked ? "bg-gray-50 cursor-not-allowed opacity-70" : "hover:bg-gray-50 cursor-pointer"}
//                                                             `}
//                                                         >
//                                                             <div className="grid grid-cols-[auto,1fr,1fr] items-center text-sm">
//                                                                 <div className="px-3 py-2 pr-3 flex items-center justify-center">
//                                                                     <input
//                                                                         type="checkbox"
//                                                                         className={`h-4 w-4 rounded border-gray-300 ${isLocked ? "cursor-not-allowed" : "cursor-pointer"}`}
//                                                                         style={{ accentColor: brand_button_primary_bg }}
//                                                                         checked={checked}
//                                                                         disabled={isLocked}
//                                                                         onChange={() => handleToggleAsset(idStr)}
//                                                                         onClick={(e) => e.stopPropagation()}
//                                                                     />
//                                                                 </div>

//                                                                 <div className="px-3 py-2">
//                                                                     <span className="text-gray-800 truncate">
//                                                                         {a.tableName || "—"}
//                                                                     </span>
//                                                                 </div>

//                                                                 <div className="px-3 py-2">
//                                                                     <span className="text-gray-600 truncate">
//                                                                         {selectedDb.platformValue === "mssql" ||
//                                                                             selectedDb.platformValue === "lakehouse"
//                                                                             ? a.schemaName || "—"
//                                                                             : a.databaseName || "—"}
//                                                                     </span>
//                                                                 </div>
//                                                             </div>
//                                                         </div>
//                                                     );
//                                                 })
//                                             )}
//                                         </div>
//                                     </div>
//                                     <p className="text-xs text-gray-500 whitespace-pre-line">
//                                         {mode === "edit"
//                                             ? "You can combine up to 3 tables from the same connection.\nExisting tables in the list will remain unchanged."
//                                             : "You can combine up to 3 tables from the same connection."}
//                                     </p>
//                                 </>
//                             )}
//                         </>
//                     )}
//                 </div>

//                 {/* Footer */}
//                 <div className="px-6 py-4 border-t flex justify-between items-center flex-shrink-0">
//                     <p className="text-xs text-gray-500">
//                         {selectedDb ? `${selectedAssetIds.length} of 3 tables selected` : ""}
//                     </p>
//                     <div className="flex items-center gap-3">
//                         <button
//                             type="button"
//                             onClick={handleClose}
//                             disabled={submitting}
//                             className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm 2xl:text-sm text-gray-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             type="button"
//                             onClick={handleSubmit}
//                             disabled={disableCombine}
//                             className="
//                 px-4 py-2 rounded-md text-sm 2xl:text-sm font-medium text-white
//                 bg-[var(--brand-button-primary-bg)]
//                 hover:bg-[var(--brand-button-bg-hover-two)]
//                 disabled:opacity-60 disabled:cursor-not-allowed
//                 transition-colors
//               "
//                         >
//                             {submitting ? "Combining…" : "Combine datasets"}
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default CombineDatasets;


// CombineDatasets.jsx
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSnackbar } from "notistack";
import { RxCross2 } from "../../icons/Icons.jsx";
import { baseURL } from "../../constants";
import Select, { components } from "react-select";

import SnowflakeLogo from "../../assets/snowflake.png";
import MySQLLogo from "../../assets/mysqllogo3.png";
import MsSQLLogo from "../../assets/MsSql.png";
import LakehouseLogo from "../../assets/lakehouse.png";
import ClickhouseLogo from "../../assets/clickhouse_logo.png";

const PLATFORM_LABELS = {
    snowflake: "Snowflake",
    mysql: "MySQL",
    mssql: "MSSQL",
    lakehouse: "Lakehouse",
    clickhouse: "Clickhouse",
};

const platformValueToBackend = {
    snowflake: "Snowflake",
    mysql: "MySQL",
    mssql: "MSSQL",
    lakehouse: "Lakehouse",
    clickhouse: "Clickhouse",
};

const PLATFORM_LOGOS = {
    snowflake: SnowflakeLogo,
    mysql: MySQLLogo,
    mssql: MsSQLLogo,
    lakehouse: LakehouseLogo,
    clickhouse: ClickhouseLogo,
};

function isSingleAsset(asset) {
    if (!asset || typeof asset !== "object") return false;

    if (asset.asset_type && asset.asset_type !== "single") return false;
    if (asset.assetType && asset.assetType !== "single") return false;

    if (Array.isArray(asset.tableNames) && asset.tableNames.length > 1) {
        return false;
    }

    if (asset.table_name || asset.tableName) return true;

    return true;
}

const CombineDatasets = ({
    isOpen,
    onClose,
    onCombined,
    mode = "create",
    combinedAssetId = "",
}) => {
    const { enqueueSnackbar } = useSnackbar();

    const [rawAssets, setRawAssets] = useState(null);
    const [loading, setLoading] = useState(false);

    const [selectedDbKey, setSelectedDbKey] = useState("");
    const [selectedAssetIds, setSelectedAssetIds] = useState([]);
    const [datasetName, setDatasetName] = useState("");
    const [search, setSearch] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [combinedDetails, setCombinedDetails] = useState(null);
    const [lockedAssetIds, setLockedAssetIds] = useState(new Set());

    const resetState = () => {
        setRawAssets(null);
        setLoading(false);
        setSelectedDbKey("");
        setSelectedAssetIds([]);
        setDatasetName("");
        setSearch("");
        setSubmitting(false);
        setCombinedDetails(null);
        setLockedAssetIds(new Set());
    };

    const handleClose = () => {
        if (submitting) return;
        resetState();
        onClose?.();
    };

    // Fetch assets when modal opens
    useEffect(() => {
        if (!isOpen) {
            resetState();
            return;
        }

        let cancelled = false;

        const fetchAssets = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${baseURL}/getUserAssets`);
                if (!cancelled) setRawAssets(res.data || {});
            } catch (err) {
                console.error("[CombineDatasets] getUserAssets error:", err);
                if (!cancelled) enqueueSnackbar("Failed to load datasets.", { variant: "error" });
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchAssets();
        return () => {
            cancelled = true;
        };
    }, [isOpen, enqueueSnackbar]);

    // Edit mode: fetch details
    useEffect(() => {
        if (!isOpen) return;

        let cancelled = false;

        const fetchDetails = async () => {
            if (mode !== "edit" || !combinedAssetId) {
                setCombinedDetails(null);
                return;
            }
            try {
                const res = await axios.get(`${baseURL}/combinedAssetDetails/${combinedAssetId}`);
                if (!cancelled) setCombinedDetails(res.data || null);
            } catch (err) {
                console.error("[CombineDatasets] combinedAssetDetails error:", err);
                if (!cancelled) enqueueSnackbar("Failed to load combined dataset details.", { variant: "error" });
            }
        };

        fetchDetails();
        return () => {
            cancelled = true;
        };
    }, [isOpen, mode, combinedAssetId, enqueueSnackbar]);

    // Prefill edit mode selection
    useEffect(() => {
        if (!isOpen) return;
        if (mode !== "edit") return;
        if (!combinedDetails || !rawAssets) return;

        const combined = combinedDetails.combined || {};
        const platformLower = (combined.platformLower || combined.database_type || "").toLowerCase();
        const group = combinedDetails.group || {};
        const memberIds = combinedDetails.memberAssetIds || [];

        const memberIdStrings = (memberIds || []).map(String);

        setDatasetName(combined.name || "");
        setSelectedAssetIds(memberIdStrings.slice(0, 3));
        setLockedAssetIds(new Set(memberIdStrings));

        let key = "";

        if (platformLower === "snowflake") {
            const db = group.database_name || "";
            key = `snowflake|${db.toLowerCase()}`;
        } else if (platformLower === "mysql") {
            const db = group.database_name || "";
            key = `mysql|${db.toLowerCase()}`;
        } else if (platformLower === "mssql") {
            const db = group.database_name || "";
            const sch = group.schema_name || "";
            key = `mssql|${db.toLowerCase()}|${sch.toLowerCase()}`;
        } else if (platformLower === "lakehouse") {
            const cfg = group.lakehouse_config_id;
            const sch = group.schema_name || "";
            key = `lakehouse|${String(cfg)}|${sch.toLowerCase()}`;
        } else if (platformLower === "clickhouse") {
            const cfg = group.clickhouse_config_id;
            const sch = group.schema_name || "";
            key = `clickhouse|${String(cfg)}|${sch.toLowerCase()}`;
        }

        setSelectedDbKey(key);
        setSearch("");
    }, [isOpen, mode, combinedDetails, rawAssets]);

    // Build database options
    const dbOptions = useMemo(() => {
        if (!rawAssets) return [];

        const map = new Map();

        const ensureGroup = (key, info) => {
            if (!map.has(key)) map.set(key, { ...info, assets: [] });
            return map.get(key);
        };

        (rawAssets.snowflakeAssets || []).forEach((a) => {
            if (!isSingleAsset(a)) return;
            const databaseName = a.database_name || a.databaseName;
            if (!databaseName) return;

            const key = `snowflake|${databaseName.toLowerCase()}`;
            const group = ensureGroup(key, {
                key,
                platformValue: "snowflake",
                platformLabel: PLATFORM_LABELS.snowflake,
                backendPlatform: platformValueToBackend.snowflake,
                platformLogo: PLATFORM_LOGOS.snowflake,
                title: `Snowflake: ${databaseName}`,
                subtitle: databaseName,
            });

            group.assets.push({
                id: a.id,
                tableName: a.table_name || a.tableName || a.name,
                databaseName,
                schemaName: a.schema_name || a.schemaName,
            });
        });

        (rawAssets.mysqlAssets || []).forEach((a) => {
            if (!isSingleAsset(a)) return;
            const databaseName = a.database_name || a.mysqlDatabaseName || a.databaseName;
            if (!databaseName) return;

            const key = `mysql|${databaseName.toLowerCase()}`;
            const group = ensureGroup(key, {
                key,
                platformValue: "mysql",
                platformLabel: PLATFORM_LABELS.mysql,
                backendPlatform: platformValueToBackend.mysql,
                platformLogo: PLATFORM_LOGOS.mysql,
                title: `MySQL: ${databaseName}`,
                subtitle: databaseName,
            });

            group.assets.push({
                id: a.id,
                tableName: a.table_name || a.tableName || a.name,
                databaseName,
                schemaName: null,
            });
        });

        (rawAssets.mssqlAssets || []).forEach((a) => {
            if (!isSingleAsset(a)) return;
            const databaseName = a.database_name || a.databaseName;
            const schemaName = a.schema_name || a.schemaName;
            if (!databaseName) return;

            const key = `mssql|${databaseName.toLowerCase()}|${(schemaName || "").toLowerCase()}`;
            const group = ensureGroup(key, {
                key,
                platformValue: "mssql",
                platformLabel: PLATFORM_LABELS.mssql,
                backendPlatform: platformValueToBackend.mssql,
                platformLogo: PLATFORM_LOGOS.mssql,
                title: `MSSQL: ${databaseName}${schemaName ? ` · ${schemaName}` : ""}`,
                subtitle: schemaName ? `${databaseName}.${schemaName}` : databaseName,
            });

            group.assets.push({
                id: a.id,
                tableName: a.table_name || a.tableName || a.name,
                databaseName,
                schemaName,
            });
        });

        (rawAssets.lakehouseAssets || []).forEach((a) => {
            if (!isSingleAsset(a)) return;
            const schemaName = a.schema_name || a.schemaName;
            const configId = a.lakehouse_config_id;
            if (!configId || !schemaName) return;

            const key = `lakehouse|${String(configId)}|${schemaName.toLowerCase()}`;
            const group = ensureGroup(key, {
                key,
                platformValue: "lakehouse",
                platformLabel: PLATFORM_LABELS.lakehouse,
                backendPlatform: platformValueToBackend.lakehouse,
                platformLogo: PLATFORM_LOGOS.lakehouse,
                title: `Lakehouse: ${schemaName}`,
                subtitle: schemaName,
            });

            group.assets.push({
                id: a.id,
                tableName: a.table_name || a.tableName || a.name,
                databaseName: null,
                schemaName,
            });
        });

        (rawAssets.clickhouseAssets || []).forEach((a) => {
            if (!isSingleAsset(a)) return;

            const configId = a.clickhouse_config_id;
            const dbName = a.schema_name || a.schemaName;
            if (!configId || !dbName) return;

            const host = a.host || a.server_name || a.serverName || "";

            const key = `clickhouse|${String(configId)}|${String(dbName).toLowerCase()}`;
            const group = ensureGroup(key, {
                key,
                platformValue: "clickhouse",
                platformLabel: PLATFORM_LABELS.clickhouse,
                backendPlatform: platformValueToBackend.clickhouse,
                platformLogo: PLATFORM_LOGOS.clickhouse,
                title: `Clickhouse: ${dbName}${host ? ` · ${host}` : ""}`,
                subtitle: dbName,
            });

            group.assets.push({
                id: a.id,
                tableName: a.table_name || a.tableName || a.name,
                databaseName: dbName,
                schemaName: null,
            });
        });

        return Array.from(map.values()).sort((a, b) => a.title.localeCompare(b.title));
    }, [rawAssets]);

    const selectedDb = useMemo(() => dbOptions.find((opt) => opt.key === selectedDbKey) || null, [dbOptions, selectedDbKey]);
    const normalizedSearch = search.trim().toLowerCase();

    const tablesForSelectedDb = useMemo(() => {
        if (!selectedDb) return [];
        if (!normalizedSearch) return selectedDb.assets;

        return selectedDb.assets.filter((a) => {
            const t = (a.tableName || "").toLowerCase();
            const d = (a.databaseName || "").toLowerCase();
            const s = (a.schemaName || "").toLowerCase();
            return t.includes(normalizedSearch) || d.includes(normalizedSearch) || s.includes(normalizedSearch);
        });
    }, [selectedDb, normalizedSearch]);

    const handleToggleAsset = (id) => {
        if (mode === "edit" && lockedAssetIds.has(id)) {
            enqueueSnackbar("This table is already part of the combined dataset and cannot be changed.", { variant: "info" });
            return;
        }

        setSelectedAssetIds((prev) => {
            if (prev.includes(id)) return prev.filter((x) => x !== id);
            if (prev.length >= 3) {
                enqueueSnackbar("You can only combine up to 3 tables.", { variant: "info" });
                return prev;
            }
            return [...prev, id];
        });
    };

    const handleSubmit = async () => {
        if (!selectedDb) return;

        const trimmedName = datasetName.trim();
        if (!trimmedName || selectedAssetIds.length < 2) return;

        try {
            setSubmitting(true);

            if (mode === "edit" && combinedAssetId) {
                const payload = { combinedAssetId, assetIds: selectedAssetIds, name: trimmedName };
                const res = await axios.post(`${baseURL}/updateCombinedAsset`, payload);

                enqueueSnackbar(res.data?.message || "Combined dataset updated successfully.", { variant: "success" });
                onCombined?.(res.data);
                handleClose();
                return;
            }

            const payload = { platform: selectedDb.backendPlatform, assetIds: selectedAssetIds, name: trimmedName };
            const res = await axios.post(`${baseURL}/createCombinedAsset`, payload);

            enqueueSnackbar(res.data?.message || "Combined dataset created successfully.", { variant: "success" });
            onCombined?.(res.data);
            handleClose();
        } catch (err) {
            console.error("[CombineDatasets] submit error:", err);
            const msg =
                err?.response?.data?.message ||
                err?.response?.data ||
                (mode === "edit" ? "Failed to update combined dataset." : "Failed to create combined dataset.");
            enqueueSnackbar(msg, { variant: "error" });
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const disableCombine = submitting || !selectedDb || selectedAssetIds.length < 2 || !datasetName.trim();

    // ✅ React Select styles using CSS variables instead of hardcoded colors
    const selectStyles = {
        control: (base, state) => ({
            ...base,
            minHeight: "40px",
            borderRadius: "0.375rem",
            borderColor: state.isFocused ? "var(--brand-button-primary-bg)" : "#d1d5db",
            boxShadow: "none",
            "&:hover": {
                borderColor: state.isFocused ? "var(--brand-button-primary-bg)" : "#9ca3af",
            },
            fontSize: "0.875rem",
        }),
        valueContainer: (base) => ({ ...base, padding: "0 0.5rem" }),
        singleValue: (base) => ({ ...base, margin: 0 }),
        input: (base) => ({ ...base, margin: 0 }),
        placeholder: (base) => ({ ...base, margin: 0 }),
        menu: (base) => ({ ...base, zIndex: 60 }),
        menuPortal: (base) => ({ ...base, zIndex: 60 }),
    };

    const CustomOption = (props) => {
        const { data } = props;
        return (
            <components.Option {...props}>
                <div className="flex items-center gap-2">
                    <img src={data.platformLogo} alt={data.platformLabel} className="w-5 h-5 object-contain flex-shrink-0 mr-2" />
                    <div className="flex-1 min-w-0">
                        <div className="text-sm text-gray-800 font-medium truncate">{data.label}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{data.platformLabel}</div>
                    </div>
                </div>
            </components.Option>
        );
    };

    const CustomSingleValue = (props) => {
        const { data } = props;
        return (
            <components.SingleValue {...props}>
                <div className="flex items-center gap-2">
                    <img src={data.platformLogo} alt={data.platformLabel} className="w-5 h-5 object-contain flex-shrink-0" />
                    <div className="text-sm text-gray-800 truncate">{data.label}</div>
                </div>
            </components.SingleValue>
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div
                className="
          bg-white rounded-lg shadow-xl
          w-full max-w-xl 2xl:max-w-2xl
          max-h-[520px] 2xl:max-h-[720px]
          flex flex-col
          overflow-hidden
        "
            >
                {/* Header */}
                <div className="px-6 py-4 border-b flex items-center justify-between flex-shrink-0">
                    <div>
                        <h2 className="text-base 2xl:text-lg font-medium">
                            {mode === "edit" ? "Edit combined dataset" : "Combine datasets"}
                        </h2>
                        <p className="text-xs 2xl:text-sm text-gray-500 mt-1">
                            {mode === "edit"
                                ? "Update the selected tables and dataset name."
                                : "Pick a database, then select up to 3 tables."}
                        </p>
                    </div>
                    <button type="button" onClick={handleClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
                        <RxCross2 className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto min-h-0">
                    {loading ? (
                        <p className="text-sm text-gray-500">Loading...</p>
                    ) : dbOptions.length === 0 ? (
                        <p className="text-sm text-gray-500">No eligible dataset assets found. Create some datasets first.</p>
                    ) : (
                        <>
                            {/* Select database */}
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Select database</label>
                                <Select
                                    options={dbOptions.map((opt) => ({
                                        value: opt.key,
                                        label: opt.title,
                                        subtitle: opt.subtitle,
                                        platformLabel: opt.platformLabel,
                                        platformLogo: opt.platformLogo,
                                    }))}
                                    value={
                                        selectedDb
                                            ? {
                                                value: selectedDb.key,
                                                label: selectedDb.title,
                                                subtitle: selectedDb.subtitle,
                                                platformLabel: selectedDb.platformLabel,
                                                platformLogo: selectedDb.platformLogo,
                                            }
                                            : null
                                    }
                                    onChange={(option) => {
                                        const value = option?.value || "";
                                        setSelectedDbKey(value);
                                        setSelectedAssetIds([]);
                                        setDatasetName("");
                                        setSearch("");
                                    }}
                                    placeholder="Choose a database…"
                                    isSearchable={false}
                                    isClearable
                                    styles={selectStyles}
                                    menuPortalTarget={document.body}
                                    isDisabled={loading || mode === "edit"}
                                    components={{ Option: CustomOption, SingleValue: CustomSingleValue }}
                                />
                            </div>

                            {selectedDb && (
                                <>
                                    <div>
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:border-[var(--brand-button-primary-bg)]"
                                            style={{ boxShadow: "none" }}
                                            placeholder="Search tables…"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                        />
                                    </div>

                                    {selectedAssetIds.length > 1 && (
                                        <div className="space-y-1">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Dataset name <span className="text-red-600">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:border-[var(--brand-button-primary-bg)]"
                                                style={{ boxShadow: "none" }}
                                                placeholder="Enter combined dataset name"
                                                value={datasetName}
                                                onChange={(e) => setDatasetName(e.target.value)}
                                            />
                                        </div>
                                    )}

                                    <div className="border border-gray-200 rounded-md overflow-hidden">
                                        <div className="grid grid-cols-[auto,1fr,1fr] bg-gray-50 text-[10px] 2xl:text-[11px] font-semibold text-gray-600 uppercase tracking-wide">
                                            <div className="px-3 py-2 pr-3 flex items-center justify-center">
                                                <span className="inline-block h-4 w-4" />
                                            </div>
                                            <div className="px-3 py-2">Table name</div>
                                            <div className="px-3 py-2">
                                                {selectedDb.platformValue === "mssql" || selectedDb.platformValue === "lakehouse" ? "Schema" : "Database"}
                                            </div>
                                        </div>

                                        <div className="max-h-60 overflow-y-auto divide-y divide-gray-100">
                                            {tablesForSelectedDb.length === 0 ? (
                                                <div className="px-3 py-3 text-sm text-gray-500">No tables found.</div>
                                            ) : (
                                                tablesForSelectedDb.map((a) => {
                                                    const idStr = String(a.id);
                                                    const checked = selectedAssetIds.includes(idStr);
                                                    const isLocked = mode === "edit" && lockedAssetIds.has(idStr);

                                                    return (
                                                        <div
                                                            key={a.id}
                                                            onClick={() => {
                                                                if (!isLocked) handleToggleAsset(idStr);
                                                            }}
                                                            className={`w-full text-left transition-colors ${isLocked ? "bg-gray-50 cursor-not-allowed opacity-70" : "hover:bg-gray-50 cursor-pointer"
                                                                }`}
                                                        >
                                                            <div className="grid grid-cols-[auto,1fr,1fr] items-center text-sm">
                                                                <div className="px-3 py-2 pr-3 flex items-center justify-center">
                                                                    <input
                                                                        type="checkbox"
                                                                        className={`h-4 w-4 rounded border-gray-300 ${isLocked ? "cursor-not-allowed" : "cursor-pointer"}`}
                                                                        style={{ accentColor: "var(--brand-button-primary-bg)" }}
                                                                        checked={checked}
                                                                        disabled={isLocked}
                                                                        onChange={() => handleToggleAsset(idStr)}
                                                                        onClick={(e) => e.stopPropagation()}
                                                                    />
                                                                </div>

                                                                <div className="px-3 py-2">
                                                                    <span className="text-gray-800 truncate">{a.tableName || "—"}</span>
                                                                </div>

                                                                <div className="px-3 py-2">
                                                                    <span className="text-gray-600 truncate">
                                                                        {selectedDb.platformValue === "mssql" || selectedDb.platformValue === "lakehouse"
                                                                            ? a.schemaName || "—"
                                                                            : a.databaseName || "—"}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>

                                    <p className="text-xs text-gray-500 whitespace-pre-line">
                                        {mode === "edit"
                                            ? "You can combine up to 3 tables from the same connection.\nExisting tables in the list will remain unchanged."
                                            : "You can combine up to 3 tables from the same connection."}
                                    </p>
                                </>
                            )}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t flex justify-between items-center flex-shrink-0">
                    <p className="text-xs text-gray-500">{selectedDb ? `${selectedAssetIds.length} of 3 tables selected` : ""}</p>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={submitting}
                            className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm 2xl:text-sm text-gray-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={disableCombine}
                            className="
                px-4 py-2 rounded-md text-sm 2xl:text-sm font-medium text-white
                bg-[var(--brand-button-primary-bg)]
                hover:bg-[var(--brand-button-bg-hover-two)]
                disabled:opacity-60 disabled:cursor-not-allowed
                transition-colors
              "
                        >
                            {submitting ? "Combining…" : "Combine datasets"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CombineDatasets;
