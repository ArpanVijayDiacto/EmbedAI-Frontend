import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import jwt_decode from "jwt-decode";
import axios from "axios";
import { baseURL } from "../../constants";
import { useSnackbar } from "notistack";

import { TbMinus, TbPlus , TbArrowBigLeft , TbArrowAutofitContent, AiOutlineFullscreen} from "../../icons/Icons.jsx";

import { IconArrowLeft } from "@tabler/icons-react";

import DashboardEmbed from "./DashboardEmbed";
import AiChatPanel from "./AiChatPanel";

export default function ViewDashboard() {
    const { enqueueSnackbar } = useSnackbar();
    const navigate = useNavigate();
    const { id, dashboardPlatform } = useParams();

    const token = localStorage.getItem("auth");
    const decoded = useMemo(() => (token ? jwt_decode(token) : null), [token]);
    const role = decoded?.role;

    const [dashboardName, setDashboardName] = useState("");
    const [loadingDashboardName, setLoadingDashboardName] = useState(true);

    // --- Zoom state (UI only) ---
    const [zoomPct, setZoomPct] = useState(100);
    const MIN_ZOOM = 50;
    const MAX_ZOOM = 200;
    const STEP = 10;

    const embedRef = useRef(null);

    const handleEmbedError = useCallback(
        (msg) => {
            enqueueSnackbar(msg || "Something went wrong. Please try again later.", {
                variant: "error",
            });
        },
        [enqueueSnackbar]
    );

    useEffect(() => {
        embedRef.current?.setZoom?.(zoomPct);
    }, [zoomPct]);

    const handleZoomIn = useCallback(() => {
        setZoomPct((z) => Math.min(MAX_ZOOM, z + STEP));
    }, []);

    const handleZoomOut = useCallback(() => {
        setZoomPct((z) => Math.max(MIN_ZOOM, z - STEP));
    }, []);

    const handleZoomReset = useCallback(() => setZoomPct(100), []);

    const toggleFullscreen = useCallback(() => {
        embedRef.current?.toggleFullscreen?.();
    }, []);

    useEffect(() => {
        if (!id) return;
        setLoadingDashboardName(true);
        (async () => {
            try {
                const { data } = await axios.get(`${baseURL}/getDashboardName`, {
                    params: { dashboardId: id },
                    headers: token ? { accessToken: token } : undefined,
                });
                setDashboardName(data?.[0]?.dashboardName || "");
            } catch (e) {
                console.error("Error fetching dashboard name:", e);
            } finally {
                setLoadingDashboardName(false);
            }
        })();
    }, [id, token]);

    const handleRoleNavigate = useCallback(() => {
        if (role === 1) navigate("/dashboard/settings/dashboards");
        else if (role === 2) navigate("/dashboard/user-assets");
        else navigate("/dashboard/settings/dashboards");
    }, [role, navigate]);

    return (
        // ✅ AiChatPanel now owns the side panel and controls the layout width
        <AiChatPanel dashboardId={id} token={token}>
            {({ openButton }) => (
                <div className="flex h-full w-full min-h-0">
                    {/* Main column */}
                    <div className="flex flex-col flex-1 min-w-0 min-h-0">
                        <header className="bg-white border-b border-slate-200 shadow-sm shrink-0">
                            <div className="px-4 py-3">
                                <div className="flex items-center justify-between gap-6">
                                    {/* Left */}
                                    <div className="flex items-center gap-4 min-w-0 flex-1">
                                        <button
                                            onClick={handleRoleNavigate}
                                            className="group flex items-center justify-center w-9 h-9 rounded-lg
                        border border-slate-200 bg-white 
                        hover:bg-[var(--brand-button-bg-hover-one)]
                        transition-all duration-200 shrink-0"
                                            aria-label="Go back"
                                        >
                                            <TbArrowBigLeft
                                                size={18}
                                                className="text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)] transition-colors"
                                            />
                                        </button>

                                        <div className="h-8 w-px bg-slate-200" />

                                        <div className="min-w-0 flex-1">
                                            {loadingDashboardName ? (
                                                <>
                                                    <div className="h-3 w-28 bg-slate-100 rounded animate-pulse" />
                                                    <div className="h-4 w-40 bg-slate-100 rounded animate-pulse mt-1" />
                                                </>
                                            ) : (
                                                <>
                                                    <h2 className="text-xs text-slate-500">Dashboard Name</h2>
                                                    <p className="text-base font-semibold text-slate-900 truncate mt-0.5">
                                                        {dashboardName || "-"}
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right */}
                                    <div className="flex items-center gap-3 shrink-0">
                                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                                            <button
                                                onClick={handleZoomOut}
                                                className="p-2.5 hover:bg-[var(--brand-button-bg-hover-one)] transition-colors border-r border-slate-200"
                                                title="Zoom Out"
                                                aria-label="Zoom Out"
                                            >
                                                <TbMinus className="w-4 h-4 text-slate-600 hover:text-[var(--brand-button-text-hover-one)]" />
                                            </button>

                                            <div className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white min-w-[65px] text-center border-r border-slate-200">
                                                {zoomPct}%
                                            </div>

                                            <button
                                                onClick={handleZoomIn}
                                                className="p-2.5 hover:bg-[var(--brand-button-bg-hover-one)] transition-colors"
                                                title="Zoom In"
                                                aria-label="Zoom In"
                                            >
                                                <TbPlus className="w-4 h-4 text-slate-600 hover:text-[var(--brand-button-text-hover-one)]" />
                                            </button>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={handleZoomReset}
                                                className="group p-2.5 rounded-lg border border-slate-200 bg-white 
                          hover:bg-[var(--brand-button-bg-hover-one)]
                          transition-all duration-200"
                                                title="Fit to Screen (100%)"
                                                aria-label="Fit to Screen"
                                            >
                                                <TbArrowAutofitContent className="w-4 h-4 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)] transition-colors" />
                                            </button>

                                            <button
                                                onClick={toggleFullscreen}
                                                className="group p-2.5 rounded-lg border border-slate-200 bg-white 
                          hover:bg-[var(--brand-button-bg-hover-one)]
                          transition-all duration-200"
                                                title="Toggle Fullscreen"
                                                aria-label="Toggle Fullscreen"
                                            >
                                                <AiOutlineFullscreen className="w-4 h-4 text-slate-600 group-hover:text-[var(--brand-button-text-hover-one)] transition-colors" />
                                            </button>
                                        </div>

                                        <div className="h-8 w-px bg-slate-200" />

                                        {/* ✅ This is the AI button (AIInteractButton) provided by AiChatPanel */}
                                        {openButton}
                                    </div>
                                </div>
                            </div>
                        </header>

                        <div className="flex-1 min-h-0 min-w-0">
                            <DashboardEmbed
                                ref={embedRef}
                                dashboardId={id}
                                dashboardPlatform={dashboardPlatform}
                                token={token}
                                decoded={decoded}
                                onError={handleEmbedError}
                            />
                        </div>
                    </div>
                </div>
            )}
        </AiChatPanel>
    );
}
