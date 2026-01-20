import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import axios from "axios";
import { baseURL } from "../../constants";
import LoaderDashboard from "../../utils/LoaderDashboard";
import { PowerBIEmbed } from "powerbi-client-react";
import { models } from "powerbi-client";

/**
 * Dashboard platforms:
 * "0" => Domo (iframe blob)
 * "1" => Power BI (powerbi-client-react)
 * "2" => Tableau (tableau-viz web component)
 *
 * Props:
 * - dashboardId: string
 * - dashboardPlatform: "0" | "1" | "2"
 * - token: string (auth)
 * - decoded: object (jwt decoded; must include adminId, organisationId)
 * - zoomLevel: number
 * - onLoadingChange?: (boolean) => void
 */
export default function DashboardEmbed({
    dashboardId,
    dashboardPlatform,
    token,
    decoded,
    zoomLevel = 1,
    onLoadingChange,
}) {
    const iframeRef = useRef(null);
    const powerBIRef = useRef(null);
    const containerRef = useRef(null);

    const [loading, setLoading] = useState(false);

    // Power BI state
    const [powerBiAccessToken, setPowerBiAccessToken] = useState("");
    const [powerBiEmbedUrl, setPowerBiEmbedUrl] = useState("");
    const [powerBiReportId, setPowerBiReportId] = useState("");

    // Tableau state
    const [embedLink, setEmbedLink] = useState("");
    const [embedToken, setEmbedToken] = useState(null);

    const setLoadingSafe = useCallback(
        (v) => {
            setLoading(v);
            onLoadingChange?.(v);
        },
        [onLoadingChange]
    );

    const logViewEvent = useCallback(async () => {
        if (!decoded?.adminId || !decoded?.organisationId) return;
        try {
            await axios.post(`${baseURL}/logEvent`, {
                eventType: "View Dashboard",
                dashboardId,
                userId: decoded.adminId,
                organisationId: decoded.organisationId,
            });
        } catch (e) {
            // non-blocking
            console.warn("logEvent failed:", e?.message || e);
        }
    }, [decoded, dashboardId]);

    const getDomoIframe = useCallback(async () => {
        try {
            setLoadingSafe(true);

            const res = await fetch(`${baseURL}/domo/dashboard/${dashboardId}`, {
                method: "GET",
                headers: { accessToken: token },
            });

            const blob = await res.blob();
            const urlObject = URL.createObjectURL(blob);

            if (iframeRef.current) iframeRef.current.setAttribute("src", urlObject);

            await logViewEvent();
        } catch (e) {
            console.error("Error fetching Domo dashboard:", e);
        } finally {
            setLoadingSafe(false);
        }
    }, [dashboardId, token, logViewEvent, setLoadingSafe]);

    const getPowerBiToken = useCallback(async () => {
        try {
            setLoadingSafe(true);

            const res = await axios.get(`${baseURL}/getEmbedToken/${dashboardId}`);
            setPowerBiAccessToken(res.data.accessToken);
            setPowerBiEmbedUrl(res.data.embedUrl?.[0]?.embedUrl || "");
            setPowerBiReportId(res.data.embedUrl?.[0]?.reportId || "");

            await logViewEvent();
        } catch (e) {
            console.error("Error fetching Power BI token:", e);
        } finally {
            setLoadingSafe(false);
        }
    }, [dashboardId, logViewEvent, setLoadingSafe]);

    const getTableauToken = useCallback(async () => {
        try {
            setLoadingSafe(true);

            const res = await axios.get(`${baseURL}/getTableauToken/${dashboardId}`);
            setEmbedToken(res.data.token);
            setEmbedLink(res.data.embedLink);

            await logViewEvent();
        } catch (e) {
            console.error("Error fetching Tableau token:", e);
        } finally {
            setLoadingSafe(false);
        }
    }, [dashboardId, logViewEvent, setLoadingSafe]);

    // Fetch embeds on platform/dashboard change
    useEffect(() => {
        if (!dashboardId) return;

        if (dashboardPlatform === "0") getDomoIframe();
        else if (dashboardPlatform === "1") getPowerBiToken();
        else if (dashboardPlatform === "2") getTableauToken();
    }, [dashboardId, dashboardPlatform, getDomoIframe, getPowerBiToken, getTableauToken]);

    // Apply zoom transform to the actual embed element
    useEffect(() => {
        let el = null;

        if (dashboardPlatform === "0") el = iframeRef.current;
        else if (dashboardPlatform === "1") el = powerBIRef.current?.querySelector("iframe");
        else if (dashboardPlatform === "2") el = document.getElementById("tableauViz");

        if (!el) return;

        el.style.transform = `scale(${zoomLevel})`;
        el.style.transformOrigin = "0 0";
        el.style.width = `${100 / zoomLevel}%`;
        el.style.height = `${100 / zoomLevel}%`;
    }, [zoomLevel, dashboardPlatform]);

    // Expose a fullscreen helper by attaching it to containerRef (parent can call via ref if desired)
    const requestFullscreen = useCallback(() => {
        let el = null;

        if (dashboardPlatform === "0") el = iframeRef.current;
        else if (dashboardPlatform === "1") el = powerBIRef.current?.querySelector("iframe");
        else if (dashboardPlatform === "2") el = document.getElementById("tableauViz");

        if (!el) return;

        if (!document.fullscreenElement) el.requestFullscreen().catch(console.error);
        else document.exitFullscreen().catch(console.error);
    }, [dashboardPlatform]);

    // optional: attach to ref for parent usage (if they pass one)
    // but keeping as internal return for now

    const powerbiConfig = useMemo(
        () => ({
            type: "report",
            id: powerBiReportId,
            embedUrl: powerBiEmbedUrl,
            accessToken: powerBiAccessToken,
            tokenType: models.TokenType.Embed,
            settings: { panes: { filters: { expanded: false, visible: true } } },
        }),
        [powerBiReportId, powerBiEmbedUrl, powerBiAccessToken]
    );

    return (
        <div className="flex flex-col justify-center items-center h-full bg-white p-2 mt-4 py-8 px-10">
            {loading ? (
                <div className="flex justify-center items-center w-full h-full">
                    <LoaderDashboard />
                    <span className="ml-2">Loading Dashboard</span>
                </div>
            ) : (
                <div
                    ref={containerRef}
                    className="w-full h-full max-w-full max-h-full overflow-hidden"
                    data-request-fullscreen // just a marker
                >
                    {dashboardPlatform === "0" && (
                        <iframe ref={iframeRef} id="iframe1" src="" className="w-full h-full" />
                    )}

                    {dashboardPlatform === "1" && (
                        <div ref={powerBIRef} className="w-full h-full">
                            <PowerBIEmbed cssClassName="powerbi-embed w-full h-full" embedConfig={powerbiConfig} />
                        </div>
                    )}

                    {dashboardPlatform === "2" && (
                        <tableau-viz id="tableauViz" src={embedLink} token={embedToken} className="w-full h-full" />
                    )}
                </div>
            )}

            {/* Helper button is NOT rendered. Parent header should call fullscreen logic. */}
            {/* If you want, we can expose requestFullscreen via forwardRef. */}
        </div>
    );
}

