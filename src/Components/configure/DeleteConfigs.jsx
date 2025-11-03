// // DeleteConfigs.jsx
// import React, { useEffect, useMemo, useState } from "react";
// import axios from "axios";
// import { useCookies } from "react-cookie";
// import jwt_decode from "jwt-decode";
// import toast from "react-hot-toast";
// import { baseURL } from "../../constants";

// // kind: 'BI' | 'DB'
// // platform: 'DOMO' | 'PowerBi' | 'Tableau' | 'Snowflake' | 'MySQL' | 'MSSQL' | 'Lakehouse'
// export default function DeleteConfigs({
//     isOpen,
//     onClose,
//     kind,
//     platform,
//     configId,
//     // Fire this after a successful delete so parent can refresh the grid
//     onDeleted = () => { },
// }) {
//     const [cookies] = useCookies(["auth"]);
//     const [loading, setLoading] = useState(false);
//     const [relations, setRelations] = useState(null);
//     const [confirmText, setConfirmText] = useState("");
//     const [deleting, setDeleting] = useState(false);

//     const token = useMemo(() => {
//         try {
//             return cookies.auth ? jwt_decode(cookies.auth) : {};
//         } catch {
//             return {};
//         }
//     }, [cookies.auth]);

//     // ------- Endpoint maps -------
//     const relationsUrl = useMemo(() => {
//         if (!configId) return null;
//         if (kind === "BI") {
//             const map = {
//                 DOMO: `${baseURL}/clientInfo/${configId}/relations`,
//                 PowerBi: `${baseURL}/powerbi/clientInfo/${configId}/relations`,
//                 Tableau: `${baseURL}/tableau/clientInfo/${configId}/relations`,
//             };
//             return map[platform];
//         } else {
//             const map = {
//                 Snowflake: `${baseURL}/snowflake/config/${configId}/assetRelations`,
//                 MySQL: `${baseURL}/mysql/config/${configId}/assetRelations`,
//                 MSSQL: `${baseURL}/mssql/config/${configId}/assetRelations`,
//                 Lakehouse: `${baseURL}/lakehouse/config/${configId}/assetRelations`,
//             };
//             return map[platform];
//         }
//     }, [kind, platform, configId]);

//     const doDelete = async () => {
//         // Use the same delete endpoints you already had in Configure.jsx
//         try {
//             setDeleting(true);
//             if (kind === "BI") {
//                 const commonData = {
//                     userDetails: {
//                         organisationId: token.organisationId,
//                         adminId: token.adminId,
//                     },
//                 };
//                 if (platform === "DOMO") {
//                     await axios.delete(`${baseURL}/clientInfo/${configId}`, { data: commonData });
//                 } else if (platform === "PowerBi") {
//                     await axios.delete(`${baseURL}/powerbi/clientInfo/${configId}`, { data: commonData });
//                 } else if (platform === "Tableau") {
//                     await axios.delete(`${baseURL}/tableau/clientInfo/${configId}`, { data: commonData });
//                 }
//             } else {
//                 // DB deletes only require adminId per your backend
//                 const commonData = { userDetails: { adminId: token.adminId } };
//                 if (platform === "Snowflake") {
//                     await axios.delete(`${baseURL}/snowflake/config/${configId}`, { data: commonData });
//                 } else if (platform === "MySQL") {
//                     await axios.delete(`${baseURL}/mysql/config/${configId}`, { data: commonData });
//                 } else if (platform === "MSSQL") {
//                     await axios.delete(`${baseURL}/mssql/config/${configId}`, { data: commonData });
//                 } else if (platform === "Lakehouse") {
//                     await axios.delete(`${baseURL}/lakehouse/config/${configId}`, { data: commonData });
//                 }
//             }
//             toast.success("Deleted");
//             onDeleted();
//             handleClose();
//         } catch (e) {
//             toast.error(e?.response?.data || "Delete failed");
//         } finally {
//             setDeleting(false);
//         }
//     };

//     const fetchRelations = async () => {
//         if (!relationsUrl) return;
//         setLoading(true);
//         try {
//             const res = await axios.get(relationsUrl);
//             setRelations(res.data || {});
//         } catch (e) {
//             // Even if relations fail, allow delete (user asked to keep it simple)
//             toast.error("Couldn’t fetch relations");
//             setRelations(null);
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         if (isOpen) {
//             setConfirmText("");
//             setRelations(null);
//             fetchRelations();
//         }
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [isOpen, relationsUrl]);

//     const handleClose = () => {
//         setConfirmText("");
//         setRelations(null);
//         setLoading(false);
//         onClose();
//     };

//     if (!isOpen) return null;

//     const isDeleteEnabled = confirmText.trim() === "DELETE ALL";

//     return (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center">
//             <div className="absolute inset-0 bg-black/40" onClick={handleClose} />
//             <div
//                 className="
//           relative bg-white rounded-2xl shadow-2xl
//           w-full max-w-6xl 2xl:max-w-7xl
//           h-[600px] 2xl:h-[800px]
//           flex flex-col
//         "
//             >
//                 {/* Header (fixed) */}
//                 <div className="px-6 py-4 border-b flex-shrink-0">
//                     <h3 className="text-lg font-semibold text-gray-900">
//                         {platform} — Delete Configuration
//                     </h3>
//                     <p className="text-sm text-gray-500 mt-1">
//                         Review connected items before deleting this configuration.
//                     </p>
//                 </div>

//                 {/* Body (scrollable) */}
//                 <div className="px-6 py-5 overflow-y-auto flex-1">
//                     {loading ? (
//                         <p className="text-gray-600">Loading…</p>
//                     ) : kind === "BI" ? (
//                         <BiRelationsView data={relations} />
//                     ) : (
//                         <DbRelationsView data={relations} />
//                     )}
//                 </div>

//                 {/* Footer (fixed) */}
//                 <div className="px-6 py-4 border-t flex items-center justify-between flex-shrink-0">
//                     <div className="mr-4">
//                         <p className="text-xs font-semibold text-gray-700 mb-2">DELETE ALL AT ONCE</p>
//                         <p className="text-xs text-gray-500">
//                             Type : <span className="font-semibold">DELETE ALL</span> to delete everything attached to this configuration
//                         </p>
//                     </div>
//                     <div className="flex items-center gap-3">
//                         <input
//                             type="text"
//                             value={confirmText}
//                             onChange={(e) => setConfirmText(e.target.value)}
//                             placeholder="DELETE ALL"
//                             className="border rounded-md px-4 py-2 text-sm w-[320px] outline-none focus:ring focus:ring-gray-200"
//                         />
//                         <button
//                             type="button"
//                             onClick={handleClose}
//                             disabled={deleting}
//                             className="inline-flex justify-center items-center px-6 py-2 leading-5 text-sm bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-300 rounded"
//                         >
//                             Cancel
//                         </button>
//                         <button
//                             type="button"
//                             onClick={doDelete}
//                             disabled={!isDeleteEnabled || deleting}
//                             className={`inline-flex justify-center items-center rounded px-6 py-2 leading-5 text-sm font-semibold text-white shadow-sm ${isDeleteEnabled && !deleting ? "bg-red-600 hover:bg-red-700" : "bg-red-300 cursor-not-allowed"
//                                 }`}
//                         >
//                             {deleting ? "Deleting…" : "Delete"}
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// }

// /* ==================== BI (Dashboards) view ==================== */

// function BiRelationsView({ data }) {
//     const dashboards = data?.dashboards ?? [];
//     // correct nesting under shares.*
//     const rawUsers = data?.shares?.users ?? data?.users ?? [];
//     const rawGroups = data?.shares?.groups ?? data?.groups ?? [];

//     // alias group_id -> groups_info_id so either works
//     const groups = rawGroups.map(g => ({
//         ...g,
//         groups_info_id: g.groups_info_id ?? g.group_id ?? null,
//     }));

//     const users = rawUsers; // keys already match: id, user_id, dashboard_id, dashboard_name, first_name, last_name

//     return (
//         <div className="w-full">
//             {/* Top row heading mirrors your sketch: left dashboards, right "Shares" with Users & Groups */}
//             <div className="grid grid-cols-12 gap-4 mb-3">
//                 <div className="col-span-5">
//                     <h4 className="text-sm font-semibold text-gray-800 mb-2">Dashboards</h4>
//                     <Box>
//                         <SimpleTable rows={dashboards} cols={["id", "dashboard_name"]} />
//                     </Box>
//                 </div>
//                 <div className="col-span-7">
//                     <h4 className="text-sm font-semibold text-gray-800 mb-2">Shares</h4>
//                     <div className="grid grid-cols-2 gap-4">
//                         <div>
//                             <h5 className="text-xs font-medium text-gray-700 mb-2">Users</h5>
//                             <Box>
//                                 <SimpleTable
//                                     rows={users}
//                                     cols={["id", "user_id", "dashboard_id", "dashboard_name", "first_name", "last_name"]}
//                                 />
//                             </Box>
//                         </div>
//                         <div>
//                             <h5 className="text-xs font-medium text-gray-700 mb-2">Groups</h5>
//                             <Box>
//                                 {/* show groups_info_id (aliased from group_id if needed) */}
//                                 <SimpleTable
//                                     rows={groups}
//                                     cols={["id", "groups_info_id", "dashboard_id", "dashboard_name", "group_name"]}
//                                 />
//                             </Box>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// }


// /* ==================== DB (Datasets / Assets) view ==================== */
// function DbRelationsView({ data }) {
//     const assets = data?.assets ?? [];
//     const aiReadiness = data?.aiReadiness ?? [];
//     const combined = data?.combinedAssets ?? [];
//     const userShares = data?.shares?.users ?? [];
//     const groupShares = data?.shares?.groups ?? [];
//     const savedQueries = data?.savedQueries ?? [];

//     return (
//         <div className="w-full">
//             {/* Row 1: Assets (left) and Shares (right with 3 columns) */}
//             <div className="grid grid-cols-12 gap-4 mb-4">
//                 <div className="col-span-5">
//                     <h4 className="text-sm font-semibold text-gray-800 mb-2">Assets</h4>
//                     <Box>
//                         <SimpleTable rows={assets} cols={["asset_id", "asset_name", "asset_type"]} />
//                     </Box>
//                 </div>

//                 <div className="col-span-7">
//                     <h4 className="text-sm font-semibold text-gray-800 mb-2">Shares</h4>
//                     <div className="grid grid-cols-3 gap-4">
//                         <div>
//                             <h5 className="text-xs font-medium text-gray-700 mb-2">Users</h5>
//                             <Box>
//                                 <SimpleTable
//                                     rows={userShares}
//                                     cols={["id", "user_id", "asset_id", "asset_name", "first_name", "last_name"]}
//                                 />
//                             </Box>
//                         </div>
//                         <div>
//                             <h5 className="text-xs font-medium text-gray-700 mb-2">Groups</h5>
//                             <Box>
//                                 <SimpleTable
//                                     rows={groupShares}
//                                     cols={["id", "groups_info_id", "asset_id", "asset_name", "group_name"]}
//                                 />
//                             </Box>
//                         </div>
//                         <div>
//                             <h5 className="text-xs font-medium text-gray-700 mb-2">Saved Queries</h5>
//                             <Box>
//                                 <SimpleTable rows={savedQueries} cols={["asset_id", "asset_name"]} />
//                             </Box>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Row 2: AI Readiness + Combined Assets */}
//             <div className="grid grid-cols-12 gap-4">
//                 <div className="col-span-6">
//                     <h4 className="text-sm font-semibold text-gray-800 mb-2">AI Readiness</h4>
//                     <Box>
//                         <SimpleTable rows={aiReadiness} cols={["asset_id", "asset_name"]} />
//                     </Box>
//                 </div>
//                 <div className="col-span-6">
//                     <h4 className="text-sm font-semibold text-gray-800 mb-2">Combined Assets</h4>
//                     <Box>
//                         <SimpleTable rows={combined} cols={["asset_id", "combined_asset_id", "asset_name"]} />
//                     </Box>
//                 </div>
//             </div>
//         </div>
//     );
// }

// /* ---------------- shared small components ---------------- */

// function Box({ children }) {
//     return (
//         <div className="border rounded-md bg-white min-h-[140px]">
//             {children}
//         </div>
//     );
// }

// function SimpleTable({ rows, cols }) {
//     if (!rows || rows.length === 0) {
//         return <div className="p-3 text-sm text-gray-500">No Data</div>;
//     }
//     return (
//         <div className="overflow-auto">
//             <table className="min-w-full text-sm">
//                 <thead className="bg-gray-50">
//                     <tr>
//                         {cols.map((c) => (
//                             <th key={c} className="text-left px-3 py-2 font-medium text-gray-700 capitalize">
//                                 {c.replace(/_/g, " ")}
//                             </th>
//                         ))}
//                     </tr>
//                 </thead>
//                 <tbody>
//                     {rows.map((r, i) => (
//                         <tr key={i} className="odd:bg-white even:bg-gray-50">
//                             {cols.map((c) => (
//                                 <td key={c} className="px-3 py-2 text-gray-800 break-all">
//                                     {r?.[c] ?? "—"}
//                                 </td>
//                             ))}
//                         </tr>
//                     ))}
//                 </tbody>
//             </table>
//         </div>
//     );
// }

// DeleteConfigs.jsx
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useCookies } from "react-cookie";
import jwt_decode from "jwt-decode";
import toast from "react-hot-toast";
import { baseURL } from "../../constants";

// kind: 'BI' | 'DB'
// platform: 'DOMO' | 'PowerBi' | 'Tableau' | 'Snowflake' | 'MySQL' | 'MSSQL' | 'Lakehouse'
export default function DeleteConfigs({
    isOpen,
    onClose,
    kind,
    platform,
    configId,
    // Fire this after a successful delete so parent can refresh the grid
    onDeleted = () => { },
}) {
    const [cookies] = useCookies(["auth"]);
    const [loading, setLoading] = useState(false);
    const [relations, setRelations] = useState(null);
    const [confirmText, setConfirmText] = useState("");
    const [deleting, setDeleting] = useState(false);

    const token = useMemo(() => {
        try {
            return cookies.auth ? jwt_decode(cookies.auth) : {};
        } catch {
            return {};
        }
    }, [cookies.auth]);

    // ------- Endpoint maps -------
    const relationsUrl = useMemo(() => {
        if (!configId) return null;
        if (kind === "BI") {
            const map = {
                DOMO: `${baseURL}/clientInfo/${configId}/relations`,
                PowerBi: `${baseURL}/powerbi/clientInfo/${configId}/relations`,
                Tableau: `${baseURL}/tableau/clientInfo/${configId}/relations`,
            };
            return map[platform];
        } else {
            const map = {
                Snowflake: `${baseURL}/snowflake/config/${configId}/assetRelations`,
                MySQL: `${baseURL}/mysql/config/${configId}/assetRelations`,
                MSSQL: `${baseURL}/mssql/config/${configId}/assetRelations`,
                Lakehouse: `${baseURL}/lakehouse/config/${configId}/assetRelations`,
            };
            return map[platform];
        }
    }, [kind, platform, configId]);

    const doDelete = async () => {
        // Use the same delete endpoints you already had in Configure.jsx
        try {
            setDeleting(true);
            if (kind === "BI") {

                if (platform === "DOMO") {
                    await axios.delete(`${baseURL}/deleteBiPlatformCredentials/${configId}`, {
                        data: { dashboardPlatformFlag: 0 }
                    })
                } else if (platform === "PowerBi") {
                    await axios.delete(`${baseURL}/deleteBiPlatformCredentials/${configId}`, {
                        data: { dashboardPlatformFlag: 1 }
                    })
                } else if (platform === "Tableau") {
                    await axios.delete(`${baseURL}/deleteBiPlatformCredentials/${configId}`, {
                        data: { dashboardPlatformFlag: 2 }
                    })
                }
            } else {
                // DB deletes only require adminId per your backend

                if (platform === "Snowflake") {
                    await axios.delete(`${baseURL}/deleteDatabaseCredentials/${configId}`, {
                        data: { databasePlatformFlag: 'Snowflake' }
                    })
                } else if (platform === "MySQL") {
                    await axios.delete(`${baseURL}/deleteDatabaseCredentials/${configId}`, {
                        data: { databasePlatformFlag: 'MySQL' }
                    })
                } else if (platform === "MSSQL") {
                    await axios.delete(`${baseURL}/deleteDatabaseCredentials/${configId}`, {
                        data: { databasePlatformFlag: 'MSSQL' }
                    })
                } else if (platform === "Lakehouse") {
                    await axios.delete(`${baseURL}/deleteDatabaseCredentials/${configId}`, {
                        data: { databasePlatformFlag: 'Lakehouse' }
                    })
                }
            }
            toast.success("Deleted");
            onDeleted();
            handleClose();
        } catch (e) {
            toast.error(e?.response?.data || "Delete failed");
        } finally {
            setDeleting(false);
        }
    };

    const fetchRelations = async () => {
        if (!relationsUrl) return;
        setLoading(true);
        try {
            const res = await axios.get(relationsUrl);
            setRelations(res.data || {});
        } catch (e) {
            // Even if relations fail, allow delete (user asked to keep it simple)
            toast.error("Couldn’t fetch relations");
            setRelations(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            setConfirmText("");
            setRelations(null);
            fetchRelations();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, relationsUrl]);

    const handleClose = () => {
        setConfirmText("");
        setRelations(null);
        setLoading(false);
        onClose();
    };

    if (!isOpen) return null;

    const isDeleteEnabled = confirmText.trim() === "DELETE ALL";

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={handleClose} />
            <div
                className="
          relative bg-white rounded-2xl shadow-2xl
          w-full max-w-6xl 2xl:max-w-7xl
          max-h-[600px] 2xl:max-h-[800px] /* This matches your request */
          flex flex-col
        "
            >
                {/* Header (fixed) */}
                <div className="px-6 py-4 border-b flex-shrink-0">
                    <h3 className="text-lg font-semibold text-gray-900">
                        {platform} — Delete Configuration
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                        Review connected items before deleting this configuration.
                    </p>
                </div>

                {/* Body (scrollable) */}
                <div className="px-6 py-5 overflow-y-auto flex-1">
                    {loading ? (
                        <p className="text-gray-600">Loading…</p>
                    ) : kind === "BI" ? (
                        <BiRelationsView data={relations} />
                    ) : (
                        <DbRelationsView data={relations} />
                    )}
                </div>

                {/* Footer (fixed) */}
                <div className="px-6 py-6 border-t flex items-center justify-between flex-shrink-0">
                    <div className="mr-4">
                        <p className="text-xs font-semibold text-gray-700 mb-2">DELETE ALL AT ONCE</p>
                        <p className="text-xs text-gray-500">
                            Type : <span className="font-semibold">DELETE ALL</span> to delete everything attached to this configuration
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <input
                            type="text"
                            value={confirmText}
                            onChange={(e) => setConfirmText(e.target.value)}
                            placeholder="DELETE ALL"
                            className="border rounded-md px-4 py-2 text-sm w-[320px] outline-none focus:ring focus:ring-gray-200"
                        />
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={deleting}
                            className="inline-flex justify-center items-center px-6 py-2 leading-5 text-sm bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-300 rounded"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={doDelete}
                            disabled={!isDeleteEnabled || deleting}
                            className={`inline-flex justify-center items-center rounded px-6 py-2 leading-5 text-sm font-semibold text-white shadow-sm ${isDeleteEnabled && !deleting ? "bg-red-600 hover:bg-red-700" : "bg-red-300 cursor-not-allowed"
                                }`}
                        >
                            {deleting ? "Deleting…" : "Delete"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ==================== BI (Dashboards) view ==================== */

function BiRelationsView({ data }) {
    const dashboards = data?.dashboards ?? [];
    // correct nesting under shares.*
    const rawUsers = data?.shares?.users ?? data?.users ?? [];
    const rawGroups = data?.shares?.groups ?? data?.groups ?? [];

    // alias group_id -> groups_info_id so either works
    const groups = rawGroups.map(g => ({
        ...g,
        groups_info_id: g.groups_info_id ?? g.group_id ?? null,
    }));

    // Combine first_name and last_name
    const users = rawUsers.map(u => ({
        ...u,
        name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || '—',
    }));

    return (
        <div className="w-full">
            {/* Top row heading mirrors your sketch: left dashboards, right "Shares" with Users & Groups */}
            <div className="grid grid-cols-12 gap-4 mb-3">
                <div className="col-span-4">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Dashboards</h4>
                    <Box>
                        <SimpleTable rows={dashboards} cols={["dashboard_name"]} />
                    </Box>
                </div>
                <div className="col-span-8">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Shares</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h5 className="text-xs font-medium text-gray-700 mb-2">Users</h5>
                            <Box>
                                <SimpleTable
                                    rows={users}
                                    cols={["name", "dashboard_name"]}
                                />
                            </Box>
                        </div>
                        <div>
                            <h5 className="text-xs font-medium text-gray-700 mb-2">Groups</h5>
                            <Box>
                                <SimpleTable
                                    rows={groups}
                                    cols={["group_name", "dashboard_name"]}
                                />
                            </Box>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


/* ==================== DB (Datasets / Assets) view ==================== */
function DbRelationsView({ data }) {
    const assets = data?.assets ?? [];
    const aiReadiness = data?.aiReadiness ?? [];
    const combined = data?.combinedAssets ?? [];
    const rawUserShares = data?.shares?.users ?? [];
    const groupShares = data?.shares?.groups ?? [];
    const savedQueries = data?.savedQueries ?? [];

    // Combine first_name and last_name
    const userShares = rawUserShares.map(u => ({
        ...u,
        name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || '—',
    }));

    return (
        <div className="w-full">
            {/* Row 1: Assets (left) and Shares (right with 2 columns) */}
            <div className="grid grid-cols-12 gap-4">
                <div className="col-span-5">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Assets</h4>
                    <Box>
                        <SimpleTable rows={assets} cols={["asset_name", "asset_type"]} />
                    </Box>
                </div>

                <div className="col-span-7">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Shares</h4>
                    {/* Change: grid-cols-3 -> grid-cols-2 to fix empty space */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h5 className="text-xs font-medium text-gray-700 mb-2">Users</h5>
                            <Box>
                                <SimpleTable
                                    rows={userShares}
                                    cols={["name", "asset_name"]}
                                />
                            </Box>
                        </div>
                        <div>
                            <h5 className="text-xs font-medium text-gray-700 mb-2">Groups</h5>
                            <Box>
                                <SimpleTable
                                    rows={groupShares}
                                    cols={["group_name", "asset_name"]}
                                />
                            </Box>
                        </div>
                    </div>
                </div>
            </div>

            {/* Row 2: AI Readiness + Saved Queries + Combined Assets */}
            {/* Change: 3 items in one row, so col-span-4 for each */}
            <div className="grid grid-cols-12 gap-4 mt-12">
                <div className="col-span-4">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">AI Readiness</h4>
                    <Box>
                        <SimpleTable rows={aiReadiness} cols={["asset_name"]} />
                    </Box>
                </div>
                <div className="col-span-4">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Saved Queries</h4>
                    <Box>
                        <SimpleTable rows={savedQueries} cols={["asset_name"]} />
                    </Box>
                </div>
                <div className="col-span-4">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Combined Assets</h4>
                    <Box>
                        <SimpleTable rows={combined} cols={["asset_name"]} />
                    </Box>
                </div>
            </div>
        </div>
    );
}

/* ---------------- shared small components ---------------- */

function Box({ children }) {
    return (
        /* h-full makes boxes in a row the same height */
        <div className="border rounded-md bg-white min-h-[140px] h-full">
            {children}
        </div>
    );
}

function SimpleTable({ rows, cols }) {
    if (!rows || rows.length === 0) {
        return <div className="p-3 text-sm text-gray-500">No Data</div>;
    }
    return (
        <div className="overflow-auto">
            <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                    <tr>
                        {cols.map((c) => (
                            <th key={c} className="text-left px-3 py-2 font-medium text-gray-700 capitalize">
                                {c.replace(/_/g, " ")}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r, i) => (
                        <tr key={i} className="odd:bg-white even:bg-gray-50">
                            {cols.map((c) => (
                                <td key={c} className="px-3 py-2 text-gray-800 break-words">
                                    {r?.[c] ?? "—"}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}