import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
    useCallback,
    forwardRef,
    useImperativeHandle,
    memo,
} from "react";
import axios from "axios";
import { baseURL } from "../../constants";
import LoaderDashboard from "../../utils/LoaderDashboard";
import { PowerBIEmbed } from "powerbi-client-react";
import { models } from "powerbi-client";

const EmbedContent = memo(function EmbedContent({
    dashboardPlatform,
    domoSrc,
    iframeRef,
    powerbiConfig,
    embedLink,
    embedToken,
}) {
    if (dashboardPlatform === "0") {
        // ✅ IMPORTANT: src comes from state, not hardcoded "", so React won't wipe it
        return (
            <iframe
                ref={iframeRef}
                id="iframe1"
                src={domoSrc || undefined}
                className="w-full h-full"
                title="Domo Dashboard"
            />
        );
    }

    if (dashboardPlatform === "1") {
        return (
            <div className="w-full h-full">
                <PowerBIEmbed
                    cssClassName="powerbi-embed w-full h-full"
                    embedConfig={powerbiConfig}
                />
            </div>
        );
    }

    if (dashboardPlatform === "2") {
        return (
            <tableau-viz
                id="tableauViz"
                src={embedLink}
                token={embedToken}
                className="w-full h-full"
            />
        );
    }

    return null;
});

const DashboardEmbed = forwardRef(function DashboardEmbed(
    { dashboardId, dashboardPlatform, token, decoded, onLoadingChange, onError },
    ref
) {
    const containerRef = useRef(null);   // fullscreen target
    const scrollRef = useRef(null);      // handles scroll/centering
    const zoomLayerRef = useRef(null);   // the element we "zoom" visually
    const iframeRef = useRef(null);

    const [loading, setLoading] = useState(false);

    // Domo
    const [domoSrc, setDomoSrc] = useState("");
    const domoUrlRef = useRef(null);

    // Power BI
    const [powerBiAccessToken, setPowerBiAccessToken] = useState("");
    const [powerBiEmbedUrl, setPowerBiEmbedUrl] = useState("");
    const [powerBiReportId, setPowerBiReportId] = useState("");

    // Tableau
    const [embedLink, setEmbedLink] = useState("");
    const [embedToken, setEmbedToken] = useState(null);

    const notifyError = useCallback(
        (err, fallbackMsg) => {
            // default
            let msg = fallbackMsg || "Something went wrong. Please try again later.";

            // axios error
            const status = err?.response?.status;
            if (status === 404) msg = "Dashboard not found.";
            else if (status === 401 || status === 403) msg = "You don’t have access to this dashboard.";
            else if (status >= 500) msg = "Server error while loading dashboard. Please try again later.";

            // fetch error (we pass {status, text})
            if (err?.status) {
                if (err.status === 404) msg = "Dashboard not found.";
                else if (err.status === 401 || err.status === 403) msg = "You don’t have access to this dashboard.";
                else if (err.status >= 500) msg = "Server error while loading dashboard. Please try again later.";
                else if (err?.text) msg = err.text;
            }

            onError?.(msg);
        },
        [onError]
    );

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
            await axios.post(
                `${baseURL}/logEvent`,
                {
                    eventType: "View Dashboard",
                    dashboardId,
                    userId: decoded.adminId,
                    organisationId: decoded.organisationId,
                },
                token ? { headers: { accessToken: token } } : undefined
            );
        } catch (e) {
            // non-blocking
            console.warn("logEvent failed:", e?.message || e);
        }
    }, [decoded, dashboardId, token]);

    const getDomoIframe = useCallback(async () => {
        try {
            setLoadingSafe(true);

            const res = await fetch(`${baseURL}/domo/dashboard/${dashboardId}`, {
                method: "GET",
                headers: { accessToken: token },
            });

            if (!res.ok) {
                const text = await res.text().catch(() => "");
                notifyError({ status: res.status, text }, "Failed to load dashboard.");
                return;
            }

            const blob = await res.blob();
            const urlObject = URL.createObjectURL(blob);

            if (domoUrlRef.current) URL.revokeObjectURL(domoUrlRef.current);
            domoUrlRef.current = urlObject;

            setDomoSrc(urlObject);
            await logViewEvent();
        } catch (e) {
            console.error("Error fetching Domo dashboard:", e);
            notifyError(e, "Failed to load dashboard.");
        } finally {
            setLoadingSafe(false);
        }
    }, [dashboardId, token, logViewEvent, setLoadingSafe, notifyError]);


    const getPowerBiToken = useCallback(async () => {
        try {
            setLoadingSafe(true);

            const res = await axios.get(`${baseURL}/getEmbedToken/${dashboardId}`, {
                headers: token ? { accessToken: token } : undefined,
            });

            setPowerBiAccessToken(res.data.accessToken);
            setPowerBiEmbedUrl(res.data.embedUrl?.[0]?.embedUrl || "");
            setPowerBiReportId(res.data.embedUrl?.[0]?.reportId || "");

            await logViewEvent();
        } catch (e) {
            console.error("Error fetching Power BI token:", e);
            notifyError(e, "Failed to load dashboard.");
        } finally {
            setLoadingSafe(false);
        }
    }, [dashboardId, token, logViewEvent, setLoadingSafe, notifyError]);

    const getTableauToken = useCallback(async () => {
        try {
            setLoadingSafe(true);

            const res = await axios.get(`${baseURL}/getTableauToken/${dashboardId}`, {
                headers: token ? { accessToken: token } : undefined,
            });

            setEmbedToken(res.data.token);
            setEmbedLink(res.data.embedLink);

            await logViewEvent();
        } catch (e) {
            console.error("Error fetching Tableau token:", e);
            notifyError(e, "Failed to load dashboard.");
        } finally {
            setLoadingSafe(false);
        }
    }, [dashboardId, token, logViewEvent, setLoadingSafe, notifyError]);


    // Fetch embed only on id/platform changes (NOT on zoom/panel clicks)
    useEffect(() => {
        if (!dashboardId) return;

        if (dashboardPlatform === "0") getDomoIframe();
        else if (dashboardPlatform === "1") getPowerBiToken();
        else if (dashboardPlatform === "2") getTableauToken();
    }, [dashboardId, dashboardPlatform, getDomoIframe, getPowerBiToken, getTableauToken]);

    // Cleanup blob on unmount
    useEffect(() => {
        return () => {
            if (domoUrlRef.current) {
                URL.revokeObjectURL(domoUrlRef.current);
                domoUrlRef.current = null;
            }
        };
    }, []);

    // Stable PowerBI config (do NOT tie to zoom)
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

    // ---- Imperative API: fullscreen + zoom (no rerender of embed content) ----
    const applyZoom = useCallback((pct) => {
        const z = Math.max(10, Math.min(500, Number(pct))) / 100;
        const zoomLayer = zoomLayerRef.current;
        const scroll = scrollRef.current;
        if (!zoomLayer || !scroll) return;

        const supportsZoom = typeof document !== "undefined" && "zoom" in zoomLayer.style;

        // ✅ Center when zoom < 1 to avoid ugly big top-left gap
        if (z < 1) {
            scroll.style.display = "flex";
            scroll.style.alignItems = "center";
            scroll.style.justifyContent = "center";
        } else {
            scroll.style.display = "block";
            scroll.style.alignItems = "";
            scroll.style.justifyContent = "";
        }

        if (supportsZoom) {
            zoomLayer.style.zoom = String(z);
            zoomLayer.style.transform = "";
            zoomLayer.style.transformOrigin = "";
            zoomLayer.style.width = "100%";
            zoomLayer.style.height = "100%";
            return;
        }

        // Fallback (rare): transform scaling
        zoomLayer.style.zoom = "";
        zoomLayer.style.transform = `scale(${z})`;
        zoomLayer.style.transformOrigin = "0 0";
        zoomLayer.style.width = `${100 / z}%`;
        zoomLayer.style.height = `${100 / z}%`;
    }, []);

    useImperativeHandle(ref, () => ({
        toggleFullscreen: async () => {
            const el = containerRef.current;
            if (!el) return;

            try {
                if (!document.fullscreenElement) await el.requestFullscreen();
                else await document.exitFullscreen();
            } catch (e) {
                console.error("Fullscreen toggle failed:", e);
            }
        },
        setZoom: (pct) => applyZoom(pct),
    }), [applyZoom]);

    return (
        <div className="h-full w-full bg-white">
            {loading ? (
                <div className="flex justify-center items-center w-full h-full">
                    <LoaderDashboard />
                    <span className="ml-2">Loading Dashboard</span>
                </div>
            ) : (
                <div ref={containerRef} className="w-full h-full overflow-hidden">
                    {/* ✅ scroll area is inside embed container (never window) */}
                    <div ref={scrollRef} className="w-full h-full overflow-auto">
                        {/* ✅ zoom changes happen here WITHOUT react rerender */}
                        <div ref={zoomLayerRef} className="w-full h-full">
                            <EmbedContent
                                dashboardPlatform={dashboardPlatform}
                                domoSrc={domoSrc}
                                iframeRef={iframeRef}
                                powerbiConfig={powerbiConfig}
                                embedLink={embedLink}
                                embedToken={embedToken}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
});

export default memo(DashboardEmbed);
