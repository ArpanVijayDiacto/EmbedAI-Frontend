import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import jwt_decode from "jwt-decode";
import axios from "axios";
import { baseURL } from "../../constants";

import { FiMinus, FiPlus } from "react-icons/fi";
import { TfiArrowsHorizontal } from "react-icons/tfi";
import { IoIosExpand } from "react-icons/io";
import { IconArrowLeft } from "@tabler/icons-react";

import DashboardEmbed from "./DashboardEmbed";
import AiChatPanel from "./AiChatPanel";

export default function ViewDashboardRefactored() {
    const navigate = useNavigate();
    const { id, dashboardPlatform } = useParams();

    const token = localStorage.getItem("auth");
    const decoded = token ? jwt_decode(token) : null;
    const role = decoded?.role;

    const [dashboardName, setDashboardName] = useState("");
    const [zoomLevel, setZoomLevel] = useState(1);

    // fetch dashboard name (same as your existing logic)
    useEffect(() => {
        if (!id) return;
        (async () => {
            try {
                const { data } = await axios.get(`${baseURL}/getDashboardName`, {
                    params: { dashboardId: id },
                });
                setDashboardName(data?.[0]?.dashboardName || "");
            } catch (e) {
                console.error("Error fetching dashboard name:", e);
            }
        })();
    }, [id]);

    const handleRoleNavigate = useCallback(() => {
        if (role === 1) navigate("/dashboard/settings/dashboards");
        else if (role === 2) navigate("/dashboard/user-assets");
        else navigate("/dashboard/settings/dashboards");
    }, [role, navigate]);

    const zoomIn = () => setZoomLevel((z) => Math.min(z + 0.1, 2));
    const zoomOut = () => setZoomLevel((z) => Math.max(z - 0.1, 0.5));
    const resetZoom = () => setZoomLevel(1);

    // Fullscreen logic (same targeting logic as before)
    const toggleFullscreen = () => {
        let el = null;
        if (dashboardPlatform === "0") el = document.getElementById("iframe1");
        else if (dashboardPlatform === "1")
            el = document.querySelector(".powerbi-embed iframe");
        else if (dashboardPlatform === "2") el = document.getElementById("tableauViz");

        if (!el) return;
        if (!document.fullscreenElement) el.requestFullscreen().catch(console.error);
        else document.exitFullscreen().catch(console.error);
    };

    // You can wire this into your existing panel open logic later
    const openAiPanel = () => {
        console.log("Open AI panel (button-only component right now)");
    };

    return (
        <div className="flex flex-col h-full relative">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0 relative z-40">
                <div className="flex items-center justify-between">
                    {/* Left */}
                    <div className="flex items-center space-x-4">
                        <button
                            className="flex items-center text-gray-600 hover:text-gray-800"
                            onClick={handleRoleNavigate}
                            aria-label="Go back"
                        >
                            <IconArrowLeft size={20} className="mr-1" />
                        </button>

                        <div className="h-7 w-px bg-gray-300" />

                        <div className="flex items-center space-x-2 text-gray-600 text-sm">
                            <span>
                                {dashboardName || (
                                    <span className="italic text-gray-400">Loading Dashboard Name</span>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Right */}
                    <div className="flex items-center space-x-3">
                        {/* Zoom */}
                        <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg p-1">
                            <button
                                onClick={zoomOut}
                                className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all duration-150"
                            >
                                <FiMinus className="text-gray-600 w-4 h-4" />
                            </button>

                            <div className="px-3 py-2 text-sm font-medium text-gray-700 min-w-[60px] text-center">
                                {Math.round(zoomLevel * 100)}%
                            </div>

                            <button
                                onClick={zoomIn}
                                className="p-2 hover:bg-white hover:shadow-sm rounded-md transition-all duration-150"
                            >
                                <FiPlus className="text-gray-600 w-4 h-4" />
                            </button>
                        </div>

                        {/* Reset + Fullscreen */}
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={resetZoom}
                                className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all duration-150 group"
                                title="Reset Zoom"
                            >
                                <TfiArrowsHorizontal className="text-gray-600 group-hover:text-gray-800 w-4 h-4" />
                            </button>

                            <button
                                onClick={toggleFullscreen}
                                className="p-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-all duration-150 group"
                                title="Toggle Fullscreen"
                            >
                                <IoIosExpand className="text-gray-600 group-hover:text-gray-800 w-4 h-4" />
                            </button>
                        </div>

                        {/* AI Button only */}
                        <AiChatPanel dashboardId={id} token={token} onOpen={openAiPanel} />
                    </div>
                </div>
            </div>

            {/* Embed Body */}
            <DashboardEmbed
                dashboardId={id}
                dashboardPlatform={dashboardPlatform}
                token={token}
                decoded={decoded}
                zoomLevel={zoomLevel}
            />
        </div>
    );
}
