
// AiChatPanel.jsx
import React, { useContext, useEffect, useState } from "react";
import { Tooltip } from "@mui/material";
import Robot from "../../assets/robot.png";
import { baseURL } from "../../constants";
import { FeatureContext } from "../../context/FeatureContext.jsx";

export default function AiChatPanel({ dashboardId, token, onOpen }) {
    const featureObject = useContext(FeatureContext);
    const [isAiEnabled, setIsAiEnabled] = useState(null); // null=loading

    useEffect(() => {
        let alive = true;

        if (!dashboardId) return;

        const fetchAiFlag = async () => {
            try {
                if (!featureObject?.["AI Chat"]) {
                    if (alive) setIsAiEnabled(false);
                    return;
                }
                const resp = await fetch(`${baseURL}/ai-flag/${dashboardId}`, {
                    method: "GET",
                    headers: { accessToken: token },
                });
                if (!alive) return;
                if (!resp.ok) throw new Error(await resp.text());
                const { isAiEnabled } = await resp.json();
                setIsAiEnabled(Boolean(isAiEnabled));
            } catch (e) {
                console.error("AI-flag check failed:", e?.message || e);
                if (alive) setIsAiEnabled(false);
            }
        };

        fetchAiFlag();
        return () => { alive = false; };
    }, [dashboardId, token, featureObject]);

    if (isAiEnabled === null) {
        return (
            <div className="h-9 min-w-[48px] rounded-lg bg-gray-200 animate-pulse" aria-hidden />
        );
    }
    if (!isAiEnabled) return null;

    return (
        <Tooltip title="Beta version" arrow>
            <button
                onClick={onOpen}
                className="
          relative inline-flex items-center gap-2
          bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-600
          text-white font-semibold h-9 px-3 md:px-4 rounded-lg
          shadow-lg shadow-indigo-500/25
          hover:shadow-xl hover:shadow-indigo-500/30
          hover:-translate-y-0.5
          transition-all duration-200 ease-out
          focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
          border border-indigo-500/20
        "
                aria-label="Open AI assistant"
            >
                <span className="relative">
                    <img src={Robot} alt="" className="w-4 h-4 md:w-5 md:h-5" />
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                </span>
                <span className="text-xs md:text-sm">AI</span>
            </button>
        </Tooltip>
    );
}
``
