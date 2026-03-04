// // AiCharts.jsx

// import React, { useState, useEffect, useRef, useMemo } from "react";
// import ReactECharts from "echarts-for-react";
// import axios from "axios";
// import jwt_decode from "jwt-decode";
// import { baseURL } from "../../constants";
// import { TbChevronDown, TbChartBar, TbLoader2, TbCheck, TbAlertCircle } from "../../icons/Icons";

// const DEFAULT_BRAND_COLOR = "#4f46e5";
// const DEFAULT_CHART_COLORS = [
//     "#1D4ED8", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6",
//     "#06B6D4", "#F97316", "#22C55E", "#E11D48", "#64748B",
// ];

// const normalizeHex = (v) => {
//     const raw = String(v || "").trim();
//     return raw.startsWith("#") ? raw : `#${raw}`;
// };

// const isValidHex6 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());

// // (Keep clamp01, clamp255, hexToRgb, rgbToHex, lighten, darken, computeChartColorsFromBase from previous code to save space)
// // ... [Paste Color Helper Functions Here] ...
// const clamp01 = (v) => Math.max(0, Math.min(1, v));
// const clamp255 = (v) => Math.max(0, Math.min(255, v));
// const hexToRgb = (hex) => {
//     const clean = String(hex || "").replace("#", "");
//     if (clean.length !== 6) return { r: 0, g: 0, b: 0 };
//     const r = parseInt(clean.slice(0, 2), 16);
//     const g = parseInt(clean.slice(2, 4), 16);
//     const b = parseInt(clean.slice(4, 6), 16);
//     return { r, g, b };
// };
// const rgbToHex = ({ r, g, b }) => {
//     const toHex = (v) => clamp255(v).toString(16).padStart(2, "0");
//     return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
// };
// const lighten = (hex, amount) => {
//     const a = clamp01(amount);
//     const { r, g, b } = hexToRgb(hex);
//     return rgbToHex({
//         r: Math.round(r + (255 - r) * a),
//         g: Math.round(g + (255 - g) * a),
//         b: Math.round(b + (255 - b) * a),
//     });
// };
// const darken = (hex, amount) => {
//     const a = clamp01(amount);
//     const { r, g, b } = hexToRgb(hex);
//     return rgbToHex({
//         r: Math.round(r * (1 - a)),
//         g: Math.round(g * (1 - a)),
//         b: Math.round(b * (1 - a)),
//     });
// };
// const computeChartColorsFromBase = (baseHex) => {
//     const base = baseHex || DEFAULT_BRAND_COLOR;
//     return {
//         seriesA: base,
//         seriesB: darken(base, 0.16),
//         accent: lighten(base, 0.6),
//     };
// };

// export default function AiCharts({ responseData, question }) {
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState(null);
//     const [availableCharts, setAvailableCharts] = useState([]);
//     const [chartMappings, setChartMappings] = useState({});
//     const [selectedChart, setSelectedChart] = useState("");
//     const [chartPalette, setChartPalette] = useState(DEFAULT_CHART_COLORS);
//     const [brandPrimary, setBrandPrimary] = useState(DEFAULT_BRAND_COLOR);
//     const [isMenuOpen, setIsMenuOpen] = useState(false);

//     const menuRef = useRef(null);
//     const chartWrapperRef = useRef(null);
//     const reactEchartsRef = useRef(null);

//     useEffect(() => {
//         const handleClickOutside = (event) => {
//             if (menuRef.current && !menuRef.current.contains(event.target)) {
//                 setIsMenuOpen(false);
//             }
//         };
//         document.addEventListener("mousedown", handleClickOutside);
//         return () => document.removeEventListener("mousedown", handleClickOutside);
//     }, []);

//     useEffect(() => {
//         if (!chartWrapperRef.current) return;
//         const handleResize = () => {
//             const instance = reactEchartsRef.current?.getEchartsInstance();
//             if (instance && !instance.isDisposed()) {
//                 instance.resize();
//             }
//         };
//         const observer = new ResizeObserver(() => {
//             handleResize();
//             setTimeout(handleResize, 250);
//         });
//         observer.observe(chartWrapperRef.current);
//         window.addEventListener("resize", handleResize);
//         return () => {
//             observer.disconnect();
//             window.removeEventListener("resize", handleResize);
//         };
//     }, []);

//     useEffect(() => {
//         const fetchBranding = async () => {
//             try {
//                 const token = localStorage.getItem("auth");
//                 if (!token) return;
//                 const decoded = jwt_decode(token);
//                 const orgId = decoded?.organisationId;
//                 if (!orgId) return;
//                 const res = await axios.get(`${baseURL}/getColorTheme`, { params: { org_id: orgId } });
//                 const themeData = res.data;
//                 const fetchedPrimary = normalizeHex(themeData?.colorTheme || DEFAULT_BRAND_COLOR);
//                 if (isValidHex6(fetchedPrimary)) setBrandPrimary(fetchedPrimary);
//                 const chartBaseRaw = themeData?.brandChartColor;
//                 if (chartBaseRaw && chartBaseRaw !== "DEFAULT") {
//                     const normalizedBase = normalizeHex(chartBaseRaw);
//                     if (isValidHex6(normalizedBase)) {
//                         const derived = computeChartColorsFromBase(normalizedBase);
//                         setChartPalette([derived.seriesA, derived.seriesB, derived.accent, ...DEFAULT_CHART_COLORS]);
//                     }
//                 }
//             } catch (err) {
//                 console.warn("Branding fetch failed, using defaults");
//             }
//         };
//         fetchBranding();
//     }, []);

//     useEffect(() => {
//         let isMounted = true;
//         const generateCharts = async () => {
//             if (!responseData || !responseData.rows || responseData.rows.length === 0) {
//                 if (isMounted) {
//                     setLoading(false);
//                     setError("No data available to visualize.");
//                 }
//                 return;
//             }
//             setLoading(true);
//             setError(null);
//             try {
//                 const token = localStorage.getItem("auth");
//                 const res = await axios.post(
//                     `${baseURL}/v1/ai/api/getCharts`,
//                     { responseData, question },
//                     { headers: { accessToken: token } }
//                 );
//                 if (!isMounted) return;
//                 const { chart_types, chart_type_mappings, message } = res.data;
//                 if (!chart_types || chart_types.length === 0) {
//                     setError(message || "No suitable chart found.");
//                 } else {
//                     setAvailableCharts(chart_types);
//                     setChartMappings(chart_type_mappings);
//                     setSelectedChart(chart_types[0]);
//                 }
//             } catch (err) {
//                 console.error("Chart Generation Error:", err);
//                 if (isMounted) setError("Failed to generate charts.");
//             } finally {
//                 if (isMounted) setLoading(false);
//             }
//         };
//         generateCharts();
//         return () => { isMounted = false; };
//     }, [responseData, question]);

//     const activeOption = useMemo(() => {
//         if (!selectedChart || !chartMappings[selectedChart]) return null;
//         return {
//             ...chartMappings[selectedChart],
//             color: chartPalette,
//         };
//     }, [selectedChart, chartMappings, chartPalette]);

//     if (loading) {
//         return (
//             <div className="w-full h-[350px] flex items-center justify-center bg-slate-50/50 rounded-xl border border-slate-200">
//                 <div className="flex flex-col items-center gap-3">
//                     <TbLoader2 className="w-8 h-8 text-[var(--brand-button-primary-bg)] animate-spin" />
//                     <span className="text-xs font-medium text-slate-500 animate-pulse">Designing visualizations...</span>
//                 </div>
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="w-full h-[200px] flex items-center justify-center bg-slate-50/50 rounded-xl border border-slate-200">
//                 <div className="flex flex-col items-center gap-2 text-slate-400">
//                     <TbAlertCircle className="w-6 h-6" />
//                     <span className="text-xs">{error}</span>
//                 </div>
//             </div>
//         );
//     }

//     return (
//         <div className="w-full bg-slate-50/50 rounded-xl border border-slate-200 overflow-hidden animate-in fade-in duration-500">
//             <div className="px-5 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
//                 <div className="flex items-center gap-2">
//                     <div className="p-1.5 rounded-md bg-slate-100 text-slate-500"><TbChartBar className="w-4 h-4" /></div>
//                     <div><div className="text-sm font-semibold text-slate-800">Visual Analysis</div><div className="text-[10px] text-slate-500">Powered by your data</div></div>
//                 </div>
//                 {availableCharts.length > 1 && (
//                     <div className="relative" ref={menuRef}>
//                         <button type="button" onClick={() => setIsMenuOpen((o) => !o)} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-200 ${isMenuOpen ? "bg-slate-50 border-[var(--brand-button-primary-bg)] text-[var(--brand-button-primary-bg)]" : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"}`} style={{ "--brand-focus": brandPrimary }}>
//                             <span className="text-xs font-medium">{selectedChart}</span>
//                             <TbChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMenuOpen ? "rotate-180" : ""}`} />
//                         </button>
//                         <div className={`absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden origin-top-right transition-[opacity,transform] duration-200 ease-out ${isMenuOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 -translate-y-2 pointer-events-none"}`}>
//                             <div className="py-1">
//                                 {availableCharts.map((chartName) => (
//                                     <button key={chartName} type="button" onClick={() => { setSelectedChart(chartName); setIsMenuOpen(false); }} className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors duration-150 ${selectedChart === chartName ? "bg-[var(--brand-button-bg-hover-one)] text-[var(--brand-button-primary-bg)] font-medium" : "text-gray-700 hover:bg-gray-50"}`}>
//                                         {chartName}
//                                         {selectedChart === chartName && <TbCheck className="w-3.5 h-3.5" />}
//                                     </button>
//                                 ))}
//                             </div>
//                         </div>
//                     </div>
//                 )}
//                 {availableCharts.length === 1 && (
//                     <div className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-xs font-medium text-slate-600">{availableCharts[0]}</div>
//                 )}
//             </div>
//             <div className="p-5 bg-white" ref={chartWrapperRef}>
//                 {activeOption && <ReactECharts ref={reactEchartsRef} option={activeOption} style={{ height: '350px', width: '100%' }} notMerge={true} lazyUpdate={true} />}
//             </div>
//         </div>
//     );
// }

import React, { useState, useEffect, useRef, useMemo } from "react";
import ReactECharts from "echarts-for-react";
import axios from "axios";
import jwt_decode from "jwt-decode";
import { baseURL } from "../../constants";
import {
    TbChevronDown,
    TbChartBar,
    TbLoader2,
    TbCheck,
    TbAlertCircle,
} from "../../icons/Icons";

const DEFAULT_BRAND_COLOR = "#4f46e5";
const DEFAULT_CHART_COLORS = [
    "#1D4ED8", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6",
    "#06B6D4", "#F97316", "#22C55E", "#E11D48", "#64748B",
];

const normalizeHex = (v) => {
    const raw = String(v || "").trim();
    return raw.startsWith("#") ? raw : `#${raw}`;
};

const isValidHex6 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());

// Color helper functions
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const clamp255 = (v) => Math.max(0, Math.min(255, v));
const hexToRgb = (hex) => {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return { r: 0, g: 0, b: 0 };
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return { r, g, b };
};
const rgbToHex = ({ r, g, b }) => {
    const toHex = (v) => clamp255(v).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};
const lighten = (hex, amount) => {
    const a = clamp01(amount);
    const { r, g, b } = hexToRgb(hex);
    return rgbToHex({
        r: Math.round(r + (255 - r) * a),
        g: Math.round(g + (255 - g) * a),
        b: Math.round(b + (255 - b) * a),
    });
};
const darken = (hex, amount) => {
    const a = clamp01(amount);
    const { r, g, b } = hexToRgb(hex);
    return rgbToHex({
        r: Math.round(r * (1 - a)),
        g: Math.round(g * (1 - a)),
        b: Math.round(b * (1 - a)),
    });
};
const computeChartColorsFromBase = (baseHex) => {
    const base = baseHex || DEFAULT_BRAND_COLOR;
    return {
        seriesA: base,
        seriesB: darken(base, 0.16),
        accent: lighten(base, 0.6),
    };
};

export default function AiCharts({ responseData, question }) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [availableCharts, setAvailableCharts] = useState([]);
    const [chartMappings, setChartMappings] = useState({});
    const [selectedChart, setSelectedChart] = useState("");
    const [chartPalette, setChartPalette] = useState(DEFAULT_CHART_COLORS);
    const [brandPrimary, setBrandPrimary] = useState(DEFAULT_BRAND_COLOR);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const menuRef = useRef(null);
    const chartWrapperRef = useRef(null);
    const reactEchartsRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!chartWrapperRef.current) return;
        const handleResize = () => {
            const instance = reactEchartsRef.current?.getEchartsInstance();
            if (instance && !instance.isDisposed()) {
                instance.resize();
            }
        };
        const observer = new ResizeObserver(() => {
            handleResize();
            setTimeout(handleResize, 250);
        });
        observer.observe(chartWrapperRef.current);
        window.addEventListener("resize", handleResize);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    useEffect(() => {
        const fetchBranding = async () => {
            try {
                const token = localStorage.getItem("auth");
                if (!token) return;
                const decoded = jwt_decode(token);
                const orgId = decoded?.organisationId;
                if (!orgId) return;
                const res = await axios.get(`${baseURL}/getColorTheme`, {
                    params: { org_id: orgId },
                });
                const themeData = res.data;
                const fetchedPrimary = normalizeHex(
                    themeData?.colorTheme || DEFAULT_BRAND_COLOR
                );
                if (isValidHex6(fetchedPrimary)) setBrandPrimary(fetchedPrimary);
                const chartBaseRaw = themeData?.brandChartColor;
                if (chartBaseRaw && chartBaseRaw !== "DEFAULT") {
                    const normalizedBase = normalizeHex(chartBaseRaw);
                    if (isValidHex6(normalizedBase)) {
                        const derived = computeChartColorsFromBase(normalizedBase);
                        setChartPalette([
                            derived.seriesA,
                            derived.seriesB,
                            derived.accent,
                            ...DEFAULT_CHART_COLORS,
                        ]);
                    }
                }
            } catch (err) {
                console.warn("Branding fetch failed, using defaults");
            }
        };
        fetchBranding();
    }, []);

    useEffect(() => {
        let isMounted = true;
        const generateCharts = async () => {
            if (!responseData || !responseData.rows || responseData.rows.length === 0) {
                if (isMounted) {
                    setLoading(false);
                    setError("No data available to visualize.");
                }
                return;
            }
            setLoading(true);
            setError(null);
            try {
                const token = localStorage.getItem("auth");
                const res = await axios.post(
                    `${baseURL}/v1/ai/api/getCharts`,
                    { responseData, question },
                    { headers: { accessToken: token } }
                );
                if (!isMounted) return;
                const { chart_types, chart_type_mappings, message } = res.data;
                if (!chart_types || chart_types.length === 0) {
                    setError(message || "No suitable chart found.");
                } else {
                    setAvailableCharts(chart_types);
                    setChartMappings(chart_type_mappings);
                    setSelectedChart(chart_types[0]);
                }
            } catch (err) {
                console.error("Chart Generation Error:", err);
                if (isMounted) setError("Failed to generate charts.");
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        generateCharts();
        return () => {
            isMounted = false;
        };
    }, [responseData, question]);

    const activeOption = useMemo(() => {
        if (!selectedChart || !chartMappings[selectedChart]) return null;
        return {
            ...chartMappings[selectedChart],
            color: chartPalette,
        };
    }, [selectedChart, chartMappings, chartPalette]);

    if (loading) {
        return (
            <div className="w-full h-[350px] flex items-center justify-center bg-slate-50/50 rounded-xl border border-slate-200">
                <div className="flex flex-col items-center gap-3">
                    <TbLoader2 className="w-8 h-8 text-[var(--brand-button-primary-bg)] animate-spin" />
                    <span className="text-xs font-medium text-slate-500 animate-pulse">
                        Designing visualizations...
                    </span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full h-[200px] flex items-center justify-center bg-slate-50/50 rounded-xl border border-slate-200">
                <div className="flex flex-col items-center gap-2 text-slate-400">
                    <TbAlertCircle className="w-6 h-6" />
                    <span className="text-xs">{error}</span>
                </div>
            </div>
        );
    }

    return (
        // ✅ FIXED: Removed overflow-hidden to allow dropdown to show in dock mode
        <div className="w-full bg-slate-50/50 rounded-xl border border-slate-200 animate-in fade-in duration-500 relative">
            <div className="px-5 py-4 border-b border-slate-200 bg-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-slate-100 text-slate-500">
                        <TbChartBar className="w-4 h-4" />
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-slate-800">
                            Visual Analysis
                        </div>
                        <div className="text-[10px] text-slate-500">
                            Powered by your data
                        </div>
                    </div>
                </div>
                {availableCharts.length > 1 && (
                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((o) => !o)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all duration-200 ${isMenuOpen
                                    ? "bg-slate-50 border-[var(--brand-button-primary-bg)] text-[var(--brand-button-primary-bg)]"
                                    : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                                }`}
                            style={{ "--brand-focus": brandPrimary }}
                        >
                            <span className="text-xs font-medium">{selectedChart}</span>
                            <TbChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-200 ${isMenuOpen ? "rotate-180" : ""
                                    }`}
                            />
                        </button>
                        {/* ✅ FIXED: Increased Z-Index and ensured placement handles overflow */}
                        <div
                            className={`absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50 overflow-hidden origin-top-right transition-[opacity,transform] duration-200 ease-out ${isMenuOpen
                                    ? "opacity-100 scale-100 translate-y-0"
                                    : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                                }`}
                        >
                            <div className="py-1">
                                {availableCharts.map((chartName) => (
                                    <button
                                        key={chartName}
                                        type="button"
                                        onClick={() => {
                                            setSelectedChart(chartName);
                                            setIsMenuOpen(false);
                                        }}
                                        className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors duration-150 ${selectedChart === chartName
                                                ? "bg-[var(--brand-button-bg-hover-one)] text-[var(--brand-button-primary-bg)] font-medium"
                                                : "text-gray-700 hover:bg-gray-50"
                                            }`}
                                    >
                                        {chartName}
                                        {selectedChart === chartName && (
                                            <TbCheck className="w-3.5 h-3.5" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
                {availableCharts.length === 1 && (
                    <div className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-xs font-medium text-slate-600">
                        {availableCharts[0]}
                    </div>
                )}
            </div>
            <div className="p-5 bg-white" ref={chartWrapperRef}>
                {activeOption && (
                    <ReactECharts
                        ref={reactEchartsRef}
                        option={activeOption}
                        style={{ height: "350px", width: "100%" }}
                        notMerge={true}
                        lazyUpdate={true}
                    />
                )}
            </div>
        </div>
    );
}