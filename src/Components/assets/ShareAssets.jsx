// ShareAssets.jsx
import React, { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import { useSnackbar } from "notistack";
import { RxCross2, TbPlus, TbMinus } from "../../icons/Icons.jsx";
import { baseURL } from "../../constants";

/**
 * assetMeta shape:
 * {
 *   section: "datasets" | "dashboards",
 *   platform: string,   // e.g. "snowflake", "domo"
 *   id: number | string,
 *   name: string,
 *   config: object      // raw backend row
 * }
 */
const ShareAssets = ({ isOpen, onClose, assetMeta }) => {
    const { enqueueSnackbar } = useSnackbar();

    const [loading, setLoading] = useState(false);
    const [sharedUsers, setSharedUsers] = useState([]);
    const [availableUsers, setAvailableUsers] = useState([]);
    const [sharedGroups, setSharedGroups] = useState([]);
    const [availableGroups, setAvailableGroups] = useState([]);
    const [search, setSearch] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);

    const isDatasetsSection = assetMeta?.section === "datasets";
    const isDashboardsSection = assetMeta?.section === "dashboards";

    const resetState = () => {
        setLoading(false);
        setSharedUsers([]);
        setAvailableUsers([]);
        setSharedGroups([]);
        setAvailableGroups([]);
        setSearch("");
        setActionLoading(false);
        setError(null);
    };

    const handleClose = () => {
        if (actionLoading) return;
        resetState();
        onClose?.();
    };

    // ─────────────────────────────────────────────
    // Fetch sharing info (datasets OR dashboards)
    // ─────────────────────────────────────────────
    const fetchSharingInfo = useCallback(async () => {
        if (!assetMeta || (!isDatasetsSection && !isDashboardsSection)) return;

        setLoading(true);
        setError(null);

        try {
            let res;
            if (isDatasetsSection) {
                // Datasets
                res = await axios.post(`${baseURL}/getUsersAssignedToDatasets`, {
                    assetId: assetMeta.id,
                    platform: assetMeta.platform,
                });
            } else {
                // Dashboards
                res = await axios.get(
                    `${baseURL}/getUsersAssignedToDashboard/${assetMeta.id}`
                );
            }

            const { userDetails = [], groups = [] } = res.data || {};

            let sharedUsers = [];
            let availableUsers = [];
            let sharedGroups = [];
            let availableGroups = [];

            if (isDatasetsSection) {
                // classify by asset_id
                sharedUsers = userDetails.filter((u) => u.asset_id === assetMeta.id);
                availableUsers = userDetails.filter((u) => u.asset_id == null);

                sharedGroups = groups.filter((g) => g.asset_id === assetMeta.id);
                availableGroups = groups.filter((g) => g.asset_id == null);
            } else {
                // dashboards: users by dashboard_id, groups by dashboard_info_id
                sharedUsers = userDetails.filter(
                    (u) => u.dashboard_id == assetMeta.id
                );
                availableUsers = userDetails.filter((u) => u.dashboard_id == null);

                sharedGroups = groups.filter(
                    (g) => g.dashboard_info_id == assetMeta.id
                );
                availableGroups = groups.filter((g) => g.dashboard_info_id == null);
            }

            setSharedUsers(sharedUsers);
            setAvailableUsers(availableUsers);
            setSharedGroups(sharedGroups);
            setAvailableGroups(availableGroups);
        } catch (err) {
            console.error("[ShareAssets] fetchSharingInfo error:", err);
            setError("Failed to load sharing information.");
            enqueueSnackbar("Failed to load sharing information.", {
                variant: "error",
            });
        } finally {
            setLoading(false);
        }
    }, [assetMeta, isDatasetsSection, isDashboardsSection, enqueueSnackbar]);

    useEffect(() => {
        if (isOpen && assetMeta && (isDatasetsSection || isDashboardsSection)) {
            fetchSharingInfo();
        }
        if (!isOpen) {
            resetState();
        }
    }, [
        isOpen,
        assetMeta,
        isDatasetsSection,
        isDashboardsSection,
        fetchSharingInfo,
    ]);

    const getUserDisplayName = (u) => {
        const name = `${u.first_name || ""} ${u.last_name || ""}`.trim();
        return name || u.work_email || "User";
    };

    const getGroupDisplayName = (g) =>
        g.group_name || g.name || g.groupName || "Group";

    const normalizedSearch = search.trim().toLowerCase();

    const filteredAvailableUsers = useMemo(() => {
        if (!normalizedSearch) return availableUsers;
        return availableUsers.filter((u) => {
            const name = getUserDisplayName(u).toLowerCase();
            const email = (u.work_email || "").toLowerCase();
            return (
                name.includes(normalizedSearch) || email.includes(normalizedSearch)
            );
        });
    }, [availableUsers, normalizedSearch]);

    const filteredAvailableGroups = useMemo(() => {
        if (!normalizedSearch) return availableGroups;
        return availableGroups.filter((g) => {
            const name = getGroupDisplayName(g).toLowerCase();
            return name.includes(normalizedSearch);
        });
    }, [availableGroups, normalizedSearch]);

    // ─────────────────────────────────────────────
    // Share / Unshare handlers
    // ─────────────────────────────────────────────

    const handleShareUser = async (user) => {
        if (!assetMeta || (!isDatasetsSection && !isDashboardsSection)) return;
        setActionLoading(true);

        try {
            if (isDatasetsSection) {
                // datasets
                await axios.post(`${baseURL}/shareAsset`, {
                    assetId: assetMeta.id,
                    platform: assetMeta.platform,
                    users: [{ id: user.id }],
                });
            } else {
                // dashboards
                await axios.post(`${baseURL}/shareDashboard`, {
                    dashboardId: assetMeta.id,
                    users: [{ id: user.id }],
                });
            }

            enqueueSnackbar("Shared successfully with user.", {
                variant: "success",
            });

            setAvailableUsers((prev) => prev.filter((u) => u.id !== user.id));
            setSharedUsers((prev) => [
                ...prev,
                isDatasetsSection
                    ? { ...user, asset_id: assetMeta.id }
                    : { ...user, dashboard_id: assetMeta.id },
            ]);
        } catch (err) {
            console.error("[ShareAssets] handleShareUser error:", err);
            const status = err?.response?.status;
            const msg =
                status === 409
                    ? "Already shared with this user."
                    : err?.response?.data ||
                    err?.response?.data?.error ||
                    "Failed to share with user.";
            enqueueSnackbar(msg, { variant: status === 409 ? "info" : "error" });
        } finally {
            setActionLoading(false);
        }
    };

    const handleShareGroup = async (group) => {
        if (!assetMeta || (!isDatasetsSection && !isDashboardsSection)) return;
        setActionLoading(true);

        try {
            if (isDatasetsSection) {
                await axios.post(`${baseURL}/shareAssetToGroups`, {
                    assetId: assetMeta.id,
                    platform: assetMeta.platform,
                    groups: [{ id: group.id }],
                });
            } else {
                await axios.post(`${baseURL}/shareDashboardToGroup`, {
                    dashboardId: assetMeta.id,
                    groupId: group.id,
                });
            }

            enqueueSnackbar("Shared successfully with group.", {
                variant: "success",
            });

            setAvailableGroups((prev) => prev.filter((g) => g.id !== group.id));
            setSharedGroups((prev) => [
                ...prev,
                isDatasetsSection
                    ? { ...group, asset_id: assetMeta.id }
                    : { ...group, dashboard_info_id: assetMeta.id },
            ]);
        } catch (err) {
            console.error("[ShareAssets] handleShareGroup error:", err);
            const status = err?.response?.status;
            const msg =
                status === 409
                    ? "Already shared with this group."
                    : err?.response?.data ||
                    err?.response?.data?.error ||
                    "Failed to share with group.";
            enqueueSnackbar(msg, { variant: status === 409 ? "info" : "error" });
        } finally {
            setActionLoading(false);
        }
    };

    const handleUnshareUser = async (user) => {
        if (!assetMeta || (!isDatasetsSection && !isDashboardsSection)) return;
        setActionLoading(true);

        try {
            if (isDatasetsSection) {
                await axios.delete(
                    `${baseURL}/unshareAsset/${assetMeta.id}/${user.id}`
                );
            } else {
                await axios.delete(
                    `${baseURL}/unshareDashboard/${assetMeta.id}/${user.id}`
                );
            }

            enqueueSnackbar("User removed from sharing list.", {
                variant: "success",
            });

            setSharedUsers((prev) => prev.filter((u) => u.id !== user.id));
            setAvailableUsers((prev) => [
                ...prev,
                isDatasetsSection
                    ? { ...user, asset_id: null, filter_id: null }
                    : { ...user, dashboard_id: null, filter_id: null },
            ]);
        } catch (err) {
            console.error("[ShareAssets] handleUnshareUser error:", err);
            enqueueSnackbar(
                err?.response?.data ||
                err?.response?.data?.error ||
                "Failed to unshare from user.",
                { variant: "error" }
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleUnshareGroup = async (group) => {
        if (!assetMeta || (!isDatasetsSection && !isDashboardsSection)) return;
        setActionLoading(true);

        try {
            if (isDatasetsSection) {
                await axios.delete(
                    `${baseURL}/unshareAssetFromGroup/${assetMeta.id}/${group.id}`
                );
            } else {
                await axios.delete(
                    `${baseURL}/unshareDashboardFromGroup/${assetMeta.id}/${group.id}`
                );
            }

            enqueueSnackbar("Group removed from sharing list.", {
                variant: "success",
            });

            setSharedGroups((prev) => prev.filter((g) => g.id !== group.id));
            setAvailableGroups((prev) => [
                ...prev,
                isDatasetsSection
                    ? { ...group, asset_id: null }
                    : { ...group, dashboard_info_id: null },
            ]);
        } catch (err) {
            console.error("[ShareAssets] handleUnshareGroup error:", err);
            enqueueSnackbar(
                err?.response?.data ||
                err?.response?.data?.error ||
                "Failed to unshare from group.",
                { variant: "error" }
            );
        } finally {
            setActionLoading(false);
        }
    };

    if (!isOpen || !assetMeta) return null;

    const title =
        assetMeta.section === "datasets" ? "Share Dataset" : "Share Dashboard";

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
                        <h2 className="text-base 2xl:text-lg font-medium">{title}</h2>
                        {assetMeta.name && (
                            <p className="text-xs 2xl:text-sm text-gray-500 mt-1">
                                {assetMeta.name}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                    >
                        <RxCross2 className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 px-6 py-4 space-y-4 overflow-y-auto">
                    {/* Search */}
                    <div>
                        <input
                            type="text"
                            className="w-full px-3 py-2  text-xs 2xl:text-sm border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                            placeholder="Search people or groups by name or email"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {loading ? (
                        <p className="text-sm text-gray-500">Loading...</p>
                    ) : (
                        <>
                            {/* Shared with */}
                            <div className="space-y-2">
                                <p className="text-xs 2xl:text-sm font-semibold text-gray-700">
                                    Shared with
                                </p>

                                {sharedUsers.length === 0 && sharedGroups.length === 0 ? (
                                    <p className="text-xs text-gray-400">
                                        Not shared with anyone yet.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {sharedUsers.map((u) => (
                                            <div
                                                key={`u-${u.id}`}
                                                className="flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-200 rounded-md"
                                            >
                                                <div>
                                                    <p className="text-xs 2xl:text-sm text-gray-800">
                                                        {getUserDisplayName(u)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {u.work_email}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleUnshareUser(u)}
                                                    disabled={actionLoading}
                                                    className=" p-1 2xl:p-1.5 rounded-full border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-60"
                                                    title="Remove access"
                                                >
                                                    <TbMinus className="2xl:w-4 2xl:h-4 w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}

                                        {sharedGroups.map((g) => (
                                            <div
                                                key={`g-${g.id}`}
                                                className="flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-200 rounded-md"
                                            >
                                                <div>
                                                    <p className="text-xs 2xl:text-sm text-gray-800">
                                                        {getGroupDisplayName(g)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">Group</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleUnshareGroup(g)}
                                                    disabled={actionLoading}
                                                    className="p-1 2xl:p-1.5 rounded-full border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-60"
                                                    title="Remove access"
                                                >
                                                    <TbMinus className="2xl:w-4 2xl:h-4 w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Additional people / groups */}
                            <div className="space-y-2 pt-2">
                                <p className="text-xs 2xl:text-sm font-semibold text-gray-700">
                                    Share with additional people / groups
                                </p>

                                {filteredAvailableUsers.length === 0 &&
                                    filteredAvailableGroups.length === 0 ? (
                                    <p className="text-xs text-gray-400">
                                        No more users or groups found.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {filteredAvailableUsers.map((u) => (
                                            <div
                                                key={`au-${u.id}`}
                                                className="flex items-center justify-between px-3 py-2 bg-white border border-gray-200 rounded-md"
                                            >
                                                <div>
                                                    <p className="text-xs 2xl:text-sm text-gray-800">
                                                        {getUserDisplayName(u)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {u.work_email}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleShareUser(u)}
                                                    disabled={actionLoading}
                                                    className="p-1 2xl:p-1.5 rounded-full border border-blue-200 text-blue-500 hover:bg-blue-50 disabled:opacity-60"
                                                    title="Share with this user"
                                                >
                                                    <TbPlus className="2xl:w-4 2xl:h-4 w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}

                                        {filteredAvailableGroups.map((g) => (
                                            <div
                                                key={`ag-${g.id}`}
                                                className="flex items-center justify-between px-3 py-2 bg-white border border-gray-200 rounded-md"
                                            >
                                                <div>
                                                    <p className="text-xs 2xl:text-sm text-gray-800">
                                                        {getGroupDisplayName(g)}
                                                    </p>
                                                    <p className="text-xs text-gray-500">Group</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleShareGroup(g)}
                                                    disabled={actionLoading}
                                                    className="p-1 2xl:p-1.5 rounded-full border border-blue-200 text-blue-500 hover:bg-blue-50 disabled:opacity-60"
                                                    title="Share with this group"
                                                >
                                                     <TbPlus className="2xl:w-4 2xl:h-4 w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t flex justify-end gap-3 flex-shrink-0">
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={actionLoading}
                        className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm 2xl:text-sm text-gray-800 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShareAssets;
