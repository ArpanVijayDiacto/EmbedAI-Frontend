


// Branding.jsx
import React, { useEffect, useMemo, useState } from "react";
import PreviewOne from "./PreviewOne";
import PreviewTwo from "./PreviewTwo";
import axios from "axios";
import jwt_decode from "jwt-decode";
import { baseURL } from "../../constants";
import Select from "react-select";
import { useSnackbar } from "notistack";

/* icons (footer + header sections) */
import {
    TbChevronLeft,
    TbChevronRight,
    TbPalette,
    TbTypography,
    TbPhoto,
    TbChartBar,
    TbMapPin,
} from "../../icons/Icons.jsx";

/* ─────────────────────────────────────────────────────────────
   BRAND TOKENS
────────────────────────────────────────────────────────────── */
export const DEFAULT_BRAND_COLOR = "#4f46e5";
export const COMPANY_BRAND_COLOR = DEFAULT_BRAND_COLOR;

/* ─────────────────────────────────────────────────────────────
   DEFAULT CHART COLORS (10)
────────────────────────────────────────────────────────────── */
export const DEFAULT_CHART_COLORS = [
    "#1D4ED8", // Blue
    "#10B981", // Emerald
    "#F59E0B", // Amber
    "#EF4444", // Red
    "#8B5CF6", // Violet
    "#06B6D4", // Cyan
    "#F97316", // Orange
    "#22C55E", // Green
    "#E11D48", // Rose
    "#64748B", // Slate
];

/* ─────────────────────────────────────────────────────────────
   FONT: curated list + loader (no Google API needed)
────────────────────────────────────────────────────────────── */
const BRAND_FONT_LINK_ID = "brand-google-font-link";
const BRAND_FONT_FALLBACK = "Google Sans Flex";

const FONT_FAMILIES = [
    "Google Sans Flex",
    "Inter",
    "Lato",
    "Merriweather",
    "Montserrat",
    "Nunito",
    "Open Sans",
    "Poppins",
    "Raleway",
    "Roboto",
    "Source Sans 3",
].sort((a, b) => a.localeCompare(b));


const ROLES = { SUPER: 0, ADMIN: 1, USER: 2 };

const getCurrentRole = () => {
    try {
        const token = localStorage.getItem("auth");
        if (!token) return ROLES.USER;
        const decoded = jwt_decode(token);
        return typeof decoded?.role === "number" ? decoded.role : ROLES.USER;
    } catch {
        return ROLES.USER;
    }
};

const ADMIN_LANDING_OPTIONS = [
    { value: "DEFAULT", label: "Default (Configure)" },
    { value: "/dashboard/settings/configure/biPlatforms", label: "Configure → BI Platforms" },
    { value: "/dashboard/settings/configure/databases", label: "Configure → Databases" },
    { value: "/dashboard/settings/dashboards", label: "Assets → Dashboards" },
    { value: "/dashboard/settings/datasets", label: "Assets → Datasets" },
    { value: "/dashboard/settings/manage-users", label: "Manage Users" },
    { value: "/dashboard/settings/manage-groups", label: "Manage Groups" },
    { value: "/dashboard/settings/branding", label: "Branding" },
    { value: "/dashboard/settings/smtp-setup", label: "SMTP Setup" },
    { value: "/dashboard/about", label: "About" },
];


const buildFontStack = (familyName) =>
    `"${familyName}", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

const toGoogleFontsCss2Href = (family) => {
    const fam = String(family || "").trim();
    const q = encodeURIComponent(fam).replace(/%20/g, "+");
    return `https://fonts.googleapis.com/css2?family=${q}:wght@300;400;500;600;700&display=swap`;
};

const ensureGoogleFontLoaded = (family) => {
    if (typeof document === "undefined") return;
    const fam = String(family || "").trim();
    if (!fam) return;

    if (fam === BRAND_FONT_FALLBACK) return;

    const href = toGoogleFontsCss2Href(fam);
    let link = document.getElementById(BRAND_FONT_LINK_ID);

    if (!link) {
        link = document.createElement("link");
        link.id = BRAND_FONT_LINK_ID;
        link.rel = "stylesheet";
        document.head.appendChild(link);
    }

    if (link.getAttribute("href") !== href) link.setAttribute("href", href);
};

/* ─────────────────────────────────────────────────────────────
   Existing company font loader (kept)
────────────────────────────────────────────────────────────── */
export const COMPANY_GOOGLE_FONT_URL =
    "https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,slnt,wdth,wght,GRAD@6..144,-10..0,25..151,1..1000,0..100&display=swap";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const clamp255 = (v) => Math.max(0, Math.min(255, v));

export const hexToRgb = (hex) => {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return { r: 0, g: 0, b: 0 };
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return {
        r: Number.isFinite(r) ? r : 0,
        g: Number.isFinite(g) ? g : 0,
        b: Number.isFinite(b) ? b : 0,
    };
};

const rgbToHex = ({ r, g, b }) => {
    const toHex = (v) => clamp255(v).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

export const lighten = (hex, amount) => {
    const a = clamp01(amount);
    const { r, g, b } = hexToRgb(hex);
    return rgbToHex({
        r: Math.round(r + (255 - r) * a),
        g: Math.round(g + (255 - g) * a),
        b: Math.round(b + (255 - b) * a),
    });
};

export const darken = (hex, amount) => {
    const a = clamp01(amount);
    const { r, g, b } = hexToRgb(hex);
    return rgbToHex({
        r: Math.round(r * (1 - a)),
        g: Math.round(g * (1 - a)),
        b: Math.round(b * (1 - a)),
    });
};

/**
 * Defaults exports (fallback)
 */
export const brand_button_primary_bg = COMPANY_BRAND_COLOR;
export const brand_button_bg_hover_one = lighten(COMPANY_BRAND_COLOR, 0.75);
export const brand_button_bg_hover_two = darken(COMPANY_BRAND_COLOR, 0.16);
export const brand_button_text_hover_one = darken(COMPANY_BRAND_COLOR, 0.2);

const extractGoogleFontFamily = (url) => {
    try {
        if (!url) return null;
        const u = new URL(url);
        const familyParam = u.searchParams.get("family");
        if (!familyParam) return null;
        const familyPart = familyParam.split(":")[0];
        return decodeURIComponent(familyPart.replace(/\+/g, " ")) || null;
    } catch {
        return null;
    }
};

const fallbackFontName = "Google Sans Flex";
const parsedFontName =
    extractGoogleFontFamily(COMPANY_GOOGLE_FONT_URL) || fallbackFontName;

export const COMPANY_FONT_FAMILY = buildFontStack(parsedFontName);

export const ensureCompanyFontLoaded = () => {
    if (typeof document === "undefined") return;
    if (!COMPANY_GOOGLE_FONT_URL) return;

    const existing = document.getElementById("company-google-font-link");
    if (existing) return;

    const link = document.createElement("link");
    link.id = "company-google-font-link";
    link.rel = "stylesheet";
    link.href = COMPANY_GOOGLE_FONT_URL;
    document.head.appendChild(link);
};

/**
 * Applies globally (colors + font). (Chart colors can be handled later globally if needed)
 */
export const applyBrandingToDocument = (
    primaryHex = DEFAULT_BRAND_COLOR,
    fontFamilyName = BRAND_FONT_FALLBACK
) => {
    if (typeof document === "undefined") return;

    ensureCompanyFontLoaded();

    if (fontFamilyName && fontFamilyName !== BRAND_FONT_FALLBACK) {
        ensureGoogleFontLoaded(fontFamilyName);
    }

    const primary = primaryHex || DEFAULT_BRAND_COLOR;
    const hoverOne = lighten(primary, 0.75);
    const hoverTwo = darken(primary, 0.16);
    const textHoverOne = darken(primary, 0.2);

    const root = document.documentElement;
    root.style.setProperty("--brand-button-primary-bg", primary);
    root.style.setProperty("--brand-button-bg-hover-one", hoverOne);
    root.style.setProperty("--brand-button-bg-hover-two", hoverTwo);
    root.style.setProperty("--brand-button-text-hover-one", textHoverOne);

    const fontStack = buildFontStack(fontFamilyName || BRAND_FONT_FALLBACK);
    root.style.setProperty("--app-font-family", fontStack);
    document.body.style.fontFamily = "var(--app-font-family)";
};

/* ─────────────────────────────────────────────────────────────
   UI helpers
────────────────────────────────────────────────────────────── */
const SectionCard = ({ icon: Icon, title, subtitle, children }) => (
    <div className="rounded-xl border bg-white shadow-sm">
        <div className="px-4 py-3 border-b flex items-start gap-3">
            <div
                className="w-9 h-9 rounded-md flex items-center justify-center"
                style={{ backgroundColor: "var(--brand-button-bg-hover-one)" }}
            >
                <Icon className="w-5 h-5" style={{ color: "var(--brand-button-primary-bg)" }} />
            </div>
            <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900">{title}</div>
                <div className="text-xs text-slate-500 break-words">{subtitle}</div>
            </div>
        </div>
        <div className="p-4">{children}</div>
    </div>
);

/* ─────────────────────────────────────────────────────────────
   Helpers
────────────────────────────────────────────────────────────── */
const normalizeHex = (v) => {
    const raw = String(v || "").trim();
    if (!raw) return "";
    const withHash = raw.startsWith("#") ? raw : `#${raw}`;
    return withHash;
};

const isValidHex6 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());

const computeVarsFromPrimary = (primary) => {
    const p = primary || DEFAULT_BRAND_COLOR;
    return {
        "--brand-button-primary-bg": p,
        "--brand-button-bg-hover-one": lighten(p, 0.75),
        "--brand-button-bg-hover-two": darken(p, 0.16),
        "--brand-button-text-hover-one": darken(p, 0.2),
    };
};

// ✅ chart derivation (Accent slightly darker than before)
const computeChartColorsFromBase = (baseHex) => {
    const base = baseHex || DEFAULT_BRAND_COLOR;
    return {
        seriesA: base,
        seriesB: darken(base, 0.16),
        // Accent was hover-one (lighten 0.75). Now slightly darker => lighten 0.60
        accent: lighten(base, 0.6),
    };
};

const getOrgIdFromAuth = () => {
    try {
        const token = localStorage.getItem("auth");
        if (!token) return null;
        const decoded = jwt_decode(token);
        const org_id = decoded?.organisationId ?? null;
        console.log("Decoded org ID:", org_id);
        return org_id;
    } catch (e) {
        console.error("Failed to decode auth token:", e);
        return null;
    }
};

const Branding = () => {
    const { enqueueSnackbar } = useSnackbar();
    // Saved theme (applied globally only after fetch/save)
    const [savedPrimary, setSavedPrimary] = useState(DEFAULT_BRAND_COLOR);
    const [savedFontFamily, setSavedFontFamily] = useState(BRAND_FONT_FALLBACK);
    const [savedChartColor, setSavedChartColor] = useState("DEFAULT"); // "DEFAULT" | "#RRGGBB"

    // Draft theme (live preview)
    const [draftInput, setDraftInput] = useState(DEFAULT_BRAND_COLOR);
    const [draftPrimary, setDraftPrimary] = useState(DEFAULT_BRAND_COLOR);
    const [draftFontFamily, setDraftFontFamily] = useState(BRAND_FONT_FALLBACK);

    // Charts draft
    const [useDefaultChartColors, setUseDefaultChartColors] = useState(true);
    const [draftChartInput, setDraftChartInput] = useState(""); // optional input
    const [draftChartBase, setDraftChartBase] = useState(""); // normalized valid hex or ""

    const [page, setPage] = useState(1);
    const isPage1 = page === 1;
    const isPage2 = page === 2;

    const [savedLogoUrl, setSavedLogoUrl] = useState("");      // signed URL from backend
    const [draftLogoFile, setDraftLogoFile] = useState(null);  // File object
    const [draftLogoPreviewUrl, setDraftLogoPreviewUrl] = useState(""); // object URL
    const [logoAction, setLogoAction] = useState("NONE");      // NONE | UPLOAD | DELETE

    const [logoLoading, setLogoLoading] = useState(false);
    const [logoUploading, setLogoUploading] = useState(false);
    const [logoDeleting, setLogoDeleting] = useState(false);

    const [orgId, setOrgId] = useState(null);
    const [loadingTheme, setLoadingTheme] = useState(true);
    const [saving, setSaving] = useState(false);

    const goPrev = () => setPage(1);
    const goNext = () => setPage(2);

    const draftVars = useMemo(() => computeVarsFromPrimary(draftPrimary), [draftPrimary]);

    const savedVars = useMemo(
        () => computeVarsFromPrimary(savedPrimary),
        [savedPrimary]
    );

    // ✅ Preview gets colors + font var
    const previewThemeVars = useMemo(() => {
        return {
            ...draftVars,
            "--app-font-family": buildFontStack(draftFontFamily),
        };
    }, [draftVars, draftFontFamily]);

    const role = getCurrentRole();
    const isAdmin = role === ROLES.ADMIN;

    const [savedNavigation, setSavedNavigation] = useState("DEFAULT");
    const [draftNavigation, setDraftNavigation] = useState("DEFAULT");


    // ✅ chart base selection:
    // - if user provided valid chart base -> use it
    // - else fall back to brand primary
    const effectiveChartBase = useMemo(() => {
        const normalized = normalizeHex(draftChartBase);
        if (isValidHex6(normalized)) return normalized;
        return normalizeHex(draftPrimary);
    }, [draftChartBase, draftPrimary]);

    const derivedChart = useMemo(() => {
        return computeChartColorsFromBase(effectiveChartBase);
    }, [effectiveChartBase]);

    const chartPalette = useMemo(() => {
        if (useDefaultChartColors) return DEFAULT_CHART_COLORS;
        return [derivedChart.seriesA, derivedChart.seriesB, derivedChart.accent];
    }, [useDefaultChartColors, derivedChart]);

    // React Select options
    const fontOptions = useMemo(() => FONT_FAMILIES.map((f) => ({ value: f, label: f })), []);
    const selectedFontOption = useMemo(() => {
        const found = fontOptions.find((o) => o.value === draftFontFamily);
        return found || { value: BRAND_FONT_FALLBACK, label: BRAND_FONT_FALLBACK };
    }, [draftFontFamily, fontOptions]);

    // Fetch saved theme from backend (once)
    // Fetch saved theme + logo from backend (once)
    useEffect(() => {
        const oid = getOrgIdFromAuth();
        setOrgId(oid);

        const fetchLogo = async (orgId) => {
            if (!orgId) {
                setSavedLogoUrl("");
                return;
            }

            setLogoLoading(true);
            try {
                const r = await axios.post(`${baseURL}/retrieveLandingPageImage`);
                setSavedLogoUrl(r?.data?.dataUrl || "");
            } catch (e) {
                // 404 is normal (no logo uploaded yet)
                setSavedLogoUrl("");
            } finally {
                setLogoLoading(false);
            }
        };

        const resetToCompanyDefaults = () => {
            applyBrandingToDocument(COMPANY_BRAND_COLOR, BRAND_FONT_FALLBACK);

            setSavedPrimary(COMPANY_BRAND_COLOR);
            setSavedFontFamily(BRAND_FONT_FALLBACK);
            setSavedChartColor("DEFAULT");
            setSavedNavigation("DEFAULT");

            setDraftInput(COMPANY_BRAND_COLOR);
            setDraftPrimary(COMPANY_BRAND_COLOR);
            setDraftFontFamily(BRAND_FONT_FALLBACK);
            setDraftNavigation("DEFAULT");

            setUseDefaultChartColors(true);
            setDraftChartInput("");
            setDraftChartBase("");

            // logo
            setSavedLogoUrl("");
        };

        const fetchTheme = async () => {
            try {
                if (!oid) {
                    resetToCompanyDefaults();
                    return;
                }

                const res = await axios.get(`${baseURL}/getColorTheme`, {
                    params: { org_id: oid },
                });

                const fromDb = normalizeHex(res?.data?.colorTheme || "");
                const primary = isValidHex6(fromDb) ? fromDb : COMPANY_BRAND_COLOR;

                const fontFromDbRaw = res?.data?.brandFontFamily;
                const fontFromDb =
                    typeof fontFromDbRaw === "string" && fontFromDbRaw.trim() !== ""
                        ? fontFromDbRaw.trim()
                        : BRAND_FONT_FALLBACK;

                const chartFromDbRaw = res?.data?.brandChartColor;
                const chartFromDb =
                    typeof chartFromDbRaw === "string" && chartFromDbRaw.trim() !== ""
                        ? chartFromDbRaw.trim()
                        : "DEFAULT";

                const navFromDbRaw = res?.data?.brandNavigation;
                const navFromDb =
                    typeof navFromDbRaw === "string" && navFromDbRaw.trim() !== ""
                        ? navFromDbRaw.trim()
                        : "DEFAULT";

                // saved
                setSavedPrimary(primary);
                setSavedFontFamily(fontFromDb);
                setSavedChartColor(chartFromDb);
                setSavedNavigation(navFromDb);

                // apply global saved theme
                applyBrandingToDocument(primary, fontFromDb);

                // draft starts as saved
                setDraftInput(primary);
                setDraftPrimary(primary);
                setDraftFontFamily(fontFromDb);
                setDraftNavigation(navFromDb);

                // charts draft from db
                if (chartFromDb === "DEFAULT") {
                    setUseDefaultChartColors(true);
                    setDraftChartInput("");
                    setDraftChartBase("");
                } else {
                    const normalizedChart = normalizeHex(chartFromDb);
                    if (isValidHex6(normalizedChart)) {
                        setUseDefaultChartColors(false);
                        setDraftChartInput(normalizedChart);
                        setDraftChartBase(normalizedChart);
                    } else {
                        setUseDefaultChartColors(true);
                        setDraftChartInput("");
                        setDraftChartBase("");
                    }
                }

                // logo fetch (saved)
                fetchLogo(oid);
            } catch (err) {
                console.error("Failed to fetch branding:", err);
                resetToCompanyDefaults();
            } finally {
                setLoadingTheme(false);
            }
        };

        fetchTheme();
    }, []);

    // Ensure selected preview font is loaded
    useEffect(() => {
        ensureGoogleFontLoaded(draftFontFamily);
    }, [draftFontFamily]);

    const handleDraftChange = (e) => {
        const nextRaw = e.target.value;
        setDraftInput(nextRaw);

        const normalized = normalizeHex(nextRaw);
        if (isValidHex6(normalized)) setDraftPrimary(normalized);
    };

    // ✅ Charts input change
    const handleChartDraftChange = (e) => {
        const nextRaw = e.target.value;
        setDraftChartInput(nextRaw);

        const normalized = normalizeHex(nextRaw);
        if (isValidHex6(normalized)) {
            setDraftChartBase(normalized);
        } else {
            setDraftChartBase(""); // invalid => fallback to brand primary
        }
    };

    const onSelectLogoFile = (file) => {
        if (!file) return;

        // optional: basic type guard
        if (!file.type?.startsWith("image/")) {
            console.error("Please select an image file");
            return;
        }

        // cleanup old object URL
        if (draftLogoPreviewUrl) URL.revokeObjectURL(draftLogoPreviewUrl);

        const localUrl = URL.createObjectURL(file);
        setDraftLogoFile(file);
        setDraftLogoPreviewUrl(localUrl);
        setLogoAction("UPLOAD");
    };

    useEffect(() => {
        return () => {
            if (draftLogoPreviewUrl) URL.revokeObjectURL(draftLogoPreviewUrl);
        };
    }, [draftLogoPreviewUrl]);

    const logoFileInputRef = React.useRef(null);

    const handleLogoBrowseClick = () => {
        logoFileInputRef.current?.click();
    };

    const handleLogoFilesAdded = (fileList) => {
        const file = fileList?.[0];
        if (!file) return;

        if (!file.type?.startsWith("image/")) {
            console.error("Please select an image file");
            return;
        }

        // cleanup old object URL
        if (draftLogoPreviewUrl) URL.revokeObjectURL(draftLogoPreviewUrl);

        const localUrl = URL.createObjectURL(file);

        setDraftLogoFile(file);
        setDraftLogoPreviewUrl(localUrl);
        setLogoAction("UPLOAD");
    };

    const handleLogoRemoveSelected = () => {
        setDraftLogoFile(null);
        if (draftLogoPreviewUrl) URL.revokeObjectURL(draftLogoPreviewUrl);
        setDraftLogoPreviewUrl("");

        // If a saved logo exists, user probably wants to delete it. Mark it as pending DELETE.
        // If no saved logo exists, just clear pending action.
        setLogoAction(savedLogoUrl ? "DELETE" : "NONE");
    };

    const handleLogoDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleLogoDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer?.files?.length) {
            handleLogoFilesAdded(e.dataTransfer.files);
        }
    };


    const effectiveLogoSrc = draftLogoPreviewUrl || savedLogoUrl || "";

    // Save draft to backend, then apply globally (color + font + chart)
    // const handleSaveTheme = async () => {
    //     const normalizedColor = normalizeHex(draftPrimary);
    //     const colorToSave = isValidHex6(normalizedColor) ? normalizedColor : null;

    //     const fontToSave =
    //         typeof draftFontFamily === "string" && draftFontFamily.trim() !== ""
    //             ? draftFontFamily.trim()
    //             : null;

    //     const navToSave =
    //         isAdmin && typeof draftNavigation === "string" && draftNavigation.trim() !== ""
    //             ? draftNavigation.trim()
    //             : null;

    //     // chart: either DEFAULT or valid hex
    //     let chartToSave = null;
    //     if (useDefaultChartColors) {
    //         chartToSave = "DEFAULT";
    //     } else {
    //         const normalizedChart = normalizeHex(draftChartBase);
    //         if (isValidHex6(normalizedChart)) {
    //             chartToSave = normalizedChart;
    //         } else {
    //             // fallback: brand primary or savedPrimary
    //             chartToSave = colorToSave || savedPrimary;
    //         }
    //     }

    //     const org_id = getOrgIdFromAuth();
    //     if (!org_id) {
    //         console.error("No organization ID found");
    //         return;
    //     }

    //     const shouldSaveTheme = !!(colorToSave || fontToSave || chartToSave || navToSave);
    //     const shouldUploadLogo = logoAction === "UPLOAD" && !!draftLogoFile;
    //     const shouldDeleteLogo = logoAction === "DELETE";

    //     // If nothing to do, exit
    //     if (!shouldSaveTheme && !shouldUploadLogo && !shouldDeleteLogo) return;

    //     setSaving(true);

    //     try {
    //         // 1) Save theme first (existing behavior)
    //         if (shouldSaveTheme) {
    //             await axios.post(`${baseURL}/saveColorTheme`, {
    //                 org_id: org_id,
    //                 colors: colorToSave,
    //                 brand_font_family: fontToSave,
    //                 brand_chart_color: chartToSave, // "DEFAULT" or "#RRGGBB"
    //                 brand_navigation: navToSave,
    //             });

    //             // Update saved state
    //             if (colorToSave) setSavedPrimary(colorToSave);
    //             if (fontToSave) setSavedFontFamily(fontToSave);
    //             if (chartToSave) setSavedChartColor(chartToSave);
    //             if (navToSave) setSavedNavigation(navToSave);

    //             // Apply globally using next values
    //             const nextPrimary = colorToSave || savedPrimary;
    //             const nextFont = fontToSave || savedFontFamily;
    //             applyBrandingToDocument(nextPrimary, nextFont);
    //         }

    //         // 2) Logo actions (part of the same Save button)
    //         if (shouldDeleteLogo) {
    //             setLogoDeleting(true);
    //             await axios.post(`${baseURL}/deleteLandingPageImage`);

    //             // clear saved + draft
    //             setSavedLogoUrl("");
    //             setDraftLogoFile(null);

    //             if (draftLogoPreviewUrl) URL.revokeObjectURL(draftLogoPreviewUrl);
    //             setDraftLogoPreviewUrl("");

    //             setLogoAction("NONE");
    //         }

    //         if (shouldUploadLogo) {
    //             setLogoUploading(true);

    //             const fd = new FormData();
    //             fd.append("image", draftLogoFile);
    //             fd.append("orgId", org_id);

    //             await axios.post(`${baseURL}/uploadLandingPageImage`, fd, {
    //                 headers: { "Content-Type": "multipart/form-data" },
    //             });

    //             // refresh signed URL
    //             try {
    //                 const r = await axios.post(`${baseURL}/retrieveLandingPageImage`, {
    //                     orgId: org_id,
    //                 });
    //                 setSavedLogoUrl(r?.data?.dataUrl || "");
    //             } catch (e) {
    //                 setSavedLogoUrl("");
    //             }

    //             // clear draft
    //             setDraftLogoFile(null);
    //             if (draftLogoPreviewUrl) URL.revokeObjectURL(draftLogoPreviewUrl);
    //             setDraftLogoPreviewUrl("");

    //             setLogoAction("NONE");
    //         }
    //     } catch (err) {
    //         console.error("Failed to save branding/logo:", err);
    //     } finally {
    //         setSaving(false);
    //         setLogoUploading(false);
    //         setLogoDeleting(false);
    //     }
    // };

    const handleSaveTheme = async () => {
    const normalizedColor = normalizeHex(draftPrimary);
    const colorToSave = isValidHex6(normalizedColor) ? normalizedColor : null;

    const fontToSave =
        typeof draftFontFamily === "string" && draftFontFamily.trim() !== ""
            ? draftFontFamily.trim()
            : null;

    const navToSave =
        isAdmin && typeof draftNavigation === "string" && draftNavigation.trim() !== ""
            ? draftNavigation.trim()
            : null;

    let chartToSave = null;
    if (useDefaultChartColors) {
        chartToSave = "DEFAULT";
    } else {
        const normalizedChart = normalizeHex(draftChartBase);
        if (isValidHex6(normalizedChart)) {
            chartToSave = normalizedChart;
        } else {
            chartToSave = colorToSave || savedPrimary;
        }
    }

    const org_id = getOrgIdFromAuth();
    if (!org_id) {
        console.error("No organization ID found");
        return;
    }

    const shouldSaveTheme = !!(colorToSave || fontToSave || chartToSave || navToSave);
    const shouldUploadLogo = logoAction === "UPLOAD" && !!draftLogoFile;
    const shouldDeleteLogo = logoAction === "DELETE";

    if (!shouldSaveTheme && !shouldUploadLogo && !shouldDeleteLogo) return;

    setSaving(true);

    try {
        if (shouldSaveTheme) {
            await axios.post(`${baseURL}/saveColorTheme`, {
                org_id: org_id,
                colors: colorToSave,
                brand_font_family: fontToSave,
                brand_chart_color: chartToSave,
                brand_navigation: navToSave,
            });

            if (colorToSave) setSavedPrimary(colorToSave);
            if (fontToSave) setSavedFontFamily(fontToSave);
            if (chartToSave) setSavedChartColor(chartToSave);
            if (navToSave) setSavedNavigation(navToSave);

            const nextPrimary = colorToSave || savedPrimary;
            const nextFont = fontToSave || savedFontFamily;
            applyBrandingToDocument(nextPrimary, nextFont);
        }

        if (shouldDeleteLogo) {
            setLogoDeleting(true);
            await axios.post(`${baseURL}/deleteLandingPageImage`);

            setSavedLogoUrl("");
            setDraftLogoFile(null);

            if (draftLogoPreviewUrl) URL.revokeObjectURL(draftLogoPreviewUrl);
            setDraftLogoPreviewUrl("");

            setLogoAction("NONE");
        }

        if (shouldUploadLogo) {
            setLogoUploading(true);

            const fd = new FormData();
            fd.append("image", draftLogoFile);
            fd.append("orgId", org_id);

            await axios.post(`${baseURL}/uploadLandingPageImage`, fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            try {
                const r = await axios.post(`${baseURL}/retrieveLandingPageImage`, {
                    orgId: org_id,
                });
                setSavedLogoUrl(r?.data?.dataUrl || "");
            } catch (e) {
                setSavedLogoUrl("");
            }

            setDraftLogoFile(null);
            if (draftLogoPreviewUrl) URL.revokeObjectURL(draftLogoPreviewUrl);
            setDraftLogoPreviewUrl("");

            setLogoAction("NONE");
        }

        // ✅ Success toast
        enqueueSnackbar("Saved.", { variant: "success" });

    } catch (err) {
        console.error("Failed to save branding/logo:", err);

        // ❌ Error toast
        enqueueSnackbar("Something went wrong. Please try again later.", { variant: "error" });
    } finally {
        setSaving(false);
        setLogoUploading(false);
        setLogoDeleting(false);
    }
};

    return (
        <div className="h-full min-h-0 w-full bg-slate-50 flex flex-col overflow-y-auto" style={savedVars}>
            <div className="flex flex-row flex-wrap w-full min-w-0">
                {/* LEFT */}
                <section className="w-[30%] min-w-[320px] border-r bg-white">
                    <div className="h-full flex flex-col bg-white">
                        <div className="flex flex-col h-full">
                            {/* Header */}
                            <div className="sticky top-0 z-20 bg-white border-b border-gray-200">
                                <div className="px-4 py-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center space-x-3 min-w-0">
                                            <div
                                                className="w-10 h-10 rounded-md flex items-center justify-center shadow-lg shrink-0"
                                                style={{ backgroundColor: "var(--brand-button-primary-bg)" }}
                                            >
                                                <TbPalette className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="min-w-0">
                                                <h1 className="text-lg 2xl:text-xl font-semibold text-gray-900">Branding</h1>
                                                <p className="mt-1 text-xs 2xl:text-sm text-gray-500">
                                                    Customize your app&apos;s look and feel.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-xs font-medium text-slate-500 whitespace-nowrap">
                                            Page {page} / 2
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="flex-1 overflow-y-auto px-4 py-4 bg-slate-50">
                                {/* PAGE 1 */}
                                {isPage1 && (
                                    <div className="space-y-4">
                                        <SectionCard
                                            icon={TbPalette}
                                            title="Palette Visualizer"
                                            subtitle="Preview your core brand palette and interaction states."
                                        >
                                            <div className="mb-6">
                                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                                    Enter Company&apos;s Primary Color
                                                </label>
                                                <div className="flex gap-3">
                                                    <input
                                                        type="text"
                                                        value={draftInput}
                                                        onChange={handleDraftChange}
                                                        placeholder="#3b82f6"
                                                        className="flex-1 px-3 py-2 rounded-md border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                </div>

                                                {!isValidHex6(normalizeHex(draftInput)) ? (
                                                    <p className="mt-2 text-xs text-slate-500">
                                                        Enter a valid hex color like <span className="font-mono">#15803d</span>
                                                    </p>
                                                ) : null}
                                            </div>

                                            <div style={draftVars}>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="rounded-lg border p-3">
                                                        <div className="text-xs text-slate-500 mb-2">Primary</div>
                                                        <div className="h-10 rounded-md" style={{ backgroundColor: "var(--brand-button-primary-bg)" }} />
                                                    </div>

                                                    <div className="rounded-lg border p-3">
                                                        <div className="text-xs text-slate-500 mb-2">Hover</div>
                                                        <div className="h-10 rounded-md" style={{ backgroundColor: "var(--brand-button-bg-hover-one)" }} />
                                                    </div>

                                                    <div className="rounded-lg border p-3 col-span-2">
                                                        <div className="text-xs text-slate-500 mb-2">Buttons</div>
                                                        <div className="flex flex-wrap gap-2">
                                                            <button
                                                                type="button"
                                                                className="px-3 py-2 rounded-md text-sm font-medium text-white"
                                                                style={{ backgroundColor: "var(--brand-button-primary-bg)" }}
                                                            >
                                                                Primary
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="px-3 py-2 rounded-md text-sm font-medium border bg-white
                                hover:bg-[var(--brand-button-bg-hover-one)]
                                hover:text-[var(--brand-button-text-hover-one)]"
                                                            >
                                                                Secondary
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </SectionCard>

                                        <SectionCard
                                            icon={TbPhoto}
                                            title="Company Logo"
                                            subtitle="Upload and preview how your logo looks across the app."
                                        >
                                            <div className="space-y-4 mt-2">
                                                <div
                                                    onDrop={handleLogoDrop}
                                                    onDragOver={handleLogoDragOver}
                                                    className="
      border-2 border-dashed border-gray-300 rounded-lg
      px-4 py-6
      bg-gray-50
      hover:border-blue-400 hover:bg-blue-50/40
      transition-colors
      flex flex-col items-center justify-center text-center
    "
                                                >
                                                    <p className="text-sm font-medium text-gray-800 mb-1">
                                                        Drag and drop a logo image here
                                                    </p>
                                                    <p className="text-xs text-gray-500 mb-3">
                                                        or click below to browse from your device
                                                    </p>

                                                    <button
                                                        type="button"
                                                        onClick={handleLogoBrowseClick}
                                                        className="
        inline-flex items-center px-3 py-1.5 text-xs 2xl:text-sm
        rounded-md border border-gray-300 bg-white
        hover:bg-gray-100
        transition-colors
      "
                                                    >
                                                        Choose image
                                                    </button>

                                                    <input
                                                        ref={logoFileInputRef}
                                                        type="file"
                                                        accept="image/*"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            if (e.target.files?.length) {
                                                                handleLogoFilesAdded(e.target.files);
                                                                // allow selecting same file again later
                                                                e.target.value = "";
                                                            }
                                                        }}
                                                    />
                                                </div>

                                                {/* Selected file (single) */}
                                                {(draftLogoFile || logoAction === "DELETE") && (
                                                    <div>
                                                        <p className="text-xs font-medium text-gray-700 mb-2">
                                                            Pending change
                                                        </p>

                                                        <div className="flex items-center justify-between px-3 py-1.5 bg-white border border-gray-200 rounded-md text-xs 2xl:text-sm">
                                                            <span className="truncate mr-2 text-gray-800">
                                                                {logoAction === "DELETE"
                                                                    ? "Logo will be removed on Save"
                                                                    : draftLogoFile?.name || "New logo selected"}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={handleLogoRemoveSelected}
                                                                className="ml-2 text-gray-400 hover:text-red-500"
                                                                title="Remove selection"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Optional mini status text */}
                                                <p className="text-xs text-slate-500">
                                                    {savedLogoUrl ? "A logo is currently saved." : "No logo saved yet."}{" "}
                                                    {logoAction !== "NONE" ? (
                                                        <span className="font-mono">Pending: {logoAction}</span>
                                                    ) : null}
                                                </p>
                                            </div>
                                        </SectionCard>

                                        <SectionCard
                                            icon={TbTypography}
                                            title="Typography"
                                            subtitle="Choose fonts and verify headings/body readability."
                                        >
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-sm font-medium text-slate-700 mb-2">Font family</label>

                                                    <Select
                                                        value={selectedFontOption}
                                                        options={fontOptions}
                                                        isSearchable
                                                        menuPlacement="auto"
                                                        onChange={(opt) => {
                                                            const family = opt?.value || BRAND_FONT_FALLBACK;
                                                            setDraftFontFamily(family);
                                                            ensureGoogleFontLoaded(family);
                                                        }}
                                                        styles={{
                                                            control: (base, state) => ({
                                                                ...base,
                                                                minHeight: 40,
                                                                borderColor: state.isFocused ? "var(--brand-button-primary-bg)" : base.borderColor,
                                                                boxShadow: state.isFocused ? `0 0 0 2px ${lighten(draftPrimary, 0.75)}` : "none",
                                                                "&:hover": { borderColor: "var(--brand-button-primary-bg)" },
                                                            }),
                                                            option: (base, state) => ({ ...base, fontFamily: buildFontStack(state.data.value) }),
                                                            singleValue: (base, state) => ({ ...base, fontFamily: buildFontStack(state.data.value) }),
                                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                                        }}
                                                        menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                                                    />

                                                    <p className="mt-2 text-xs text-slate-500">
                                                        Current selection: <span className="font-mono">{draftFontFamily}</span>
                                                    </p>
                                                </div>

                                                {/* Only these samples change font */}
                                                <div className="rounded-lg border bg-white p-4" style={{ "--app-font-family": buildFontStack(draftFontFamily) }}>
                                                    <div className="text-xs text-slate-500 mb-1">Heading</div>
                                                    <div className="text-xl font-semibold text-slate-900">
                                                        The quick brown fox jumps over the lazy dog
                                                    </div>
                                                </div>

                                                <div className="rounded-lg border bg-white p-4" style={{ "--app-font-family": buildFontStack(draftFontFamily) }}>
                                                    <div className="text-xs text-slate-500 mb-1">Body</div>
                                                    <div className="text-sm text-slate-700 leading-6">
                                                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque et metus vel nunc aliquet posuere.
                                                    </div>
                                                </div>
                                            </div>
                                        </SectionCard>
                                    </div>
                                )}

                                {/* PAGE 2 */}
                                {isPage2 && (
                                    <div className="space-y-4">
                                        <SectionCard
                                            icon={TbChartBar}
                                            title="Charts Visualizer"
                                            subtitle="Choose default palette or generate chart colors from a single hex."
                                        >
                                            <div className="space-y-4">
                                                {/* Checkbox */}
                                                <label className="flex items-center gap-2 rounded-lg border bg-white p-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={useDefaultChartColors}
                                                        onChange={(e) => setUseDefaultChartColors(e.target.checked)}
                                                        className="accent-[var(--brand-button-primary-bg)]"
                                                    />
                                                    <span className="text-sm text-slate-700">
                                                        Use default chart colors (10-color palette)
                                                    </span>
                                                </label>

                                                {/* Input for chart base (disabled when default palette) */}
                                                <div className={`rounded-lg border bg-white p-4 ${useDefaultChartColors ? "opacity-60" : ""}`}>
                                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                                        Chart base color (optional)
                                                    </label>

                                                    <input
                                                        type="text"
                                                        value={draftChartInput}
                                                        onChange={handleChartDraftChange}
                                                        placeholder="#3b82f6"
                                                        disabled={useDefaultChartColors}
                                                        className="w-full px-3 py-2 rounded-md border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
                                                    />

                                                    {!useDefaultChartColors && draftChartInput && !isValidHex6(normalizeHex(draftChartInput)) ? (
                                                        <p className="mt-2 text-xs text-slate-500">
                                                            Enter a valid hex like <span className="font-mono">#22c55e</span> (or leave empty to use brand color)
                                                        </p>
                                                    ) : (
                                                        <p className="mt-2 text-xs text-slate-500">
                                                            Leaving it empty will use the brand primary color.
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Display swatches */}
                                                {useDefaultChartColors ? (
                                                    <div className="rounded-lg border bg-white p-4">
                                                        <div className="text-xs text-slate-500 mb-2">Default chart colors</div>
                                                        <div className="grid grid-cols-5 gap-2">
                                                            {DEFAULT_CHART_COLORS.map((c) => (
                                                                <div key={c} className="h-9 rounded-md border" style={{ backgroundColor: c }} title={c} />
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="grid grid-cols-3 gap-3">
                                                        <div className="rounded-lg border p-3 bg-white">
                                                            <div className="text-xs text-slate-500 mb-2">Series A</div>
                                                            <div className="h-10 rounded-md" style={{ backgroundColor: derivedChart.seriesA }} />
                                                        </div>
                                                        <div className="rounded-lg border p-3 bg-white">
                                                            <div className="text-xs text-slate-500 mb-2">Series B</div>
                                                            <div className="h-10 rounded-md" style={{ backgroundColor: derivedChart.seriesB }} />
                                                        </div>
                                                        <div className="rounded-lg border p-3 bg-white">
                                                            <div className="text-xs text-slate-500 mb-2">Accent</div>
                                                            <div className="h-10 rounded-md" style={{ backgroundColor: derivedChart.accent }} />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </SectionCard>

                                        <SectionCard
                                            icon={TbMapPin}
                                            title="Destination"
                                            subtitle="Where do you want to land straight after login?"
                                        >
                                            {!isAdmin ? (
                                                <div className="text-sm text-slate-600">
                                                    This setting is available for <span className="font-semibold">Admin</span> only.
                                                </div>
                                            ) : (
                                                <div className="space-y-3">
                                                    <label className="block text-sm font-medium text-slate-700">
                                                        Admin landing page
                                                    </label>

                                                    <Select
                                                        value={ADMIN_LANDING_OPTIONS.find((o) => o.value === draftNavigation) || ADMIN_LANDING_OPTIONS[0]}
                                                        options={ADMIN_LANDING_OPTIONS}
                                                        isSearchable
                                                        menuPlacement="auto"
                                                        onChange={(opt) => setDraftNavigation(opt?.value || "DEFAULT")}
                                                        styles={{
                                                            control: (base, state) => ({
                                                                ...base,
                                                                minHeight: 40,
                                                                borderColor: state.isFocused
                                                                    ? "var(--brand-button-primary-bg)"
                                                                    : base.borderColor,
                                                                boxShadow: state.isFocused
                                                                    ? `0 0 0 2px ${lighten(draftPrimary, 0.75)}`
                                                                    : "none",
                                                                "&:hover": { borderColor: "var(--brand-button-primary-bg)" },
                                                            }),
                                                            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                                        }}
                                                        menuPortalTarget={typeof document !== "undefined" ? document.body : null}
                                                    />

                                                    <p className="text-xs text-slate-500">
                                                        Saved: <span className="font-mono">{savedNavigation}</span>
                                                    </p>
                                                </div>
                                            )}
                                        </SectionCard>

                                    </div>
                                )}

                                <div className="h-24" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* RIGHT */}
                <section className="w-[70%] min-w-0 bg-white border-l">
                    {isPage1 ? (
                        <PreviewOne themeVars={previewThemeVars} logoSrc={effectiveLogoSrc} />
                    ) : (
                        <PreviewTwo themeVars={previewThemeVars} chartPalette={chartPalette} />
                    )}
                </section>
            </div>

            {/* Footer */}
            <footer className="sticky bottom-0 z-20 w-full bg-white border-t border-gray-200">
                <div className="px-4 py-3 flex items-center justify-end">

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={goPrev}
                            disabled={isPage1}
                            className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium
              ${isPage1
                                    ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
                                    : "border-gray-300 bg-white text-gray-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)]"
                                }`}
                        >
                            <TbChevronLeft className="w-4 h-4" />
                            Previous
                        </button>
                        <button
                            type="button"
                            onClick={goNext}
                            disabled={isPage2}
                            className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium
                ${isPage2
                                    ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
                                    : "border-gray-300 bg-white text-gray-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)]"
                                }`}
                        >
                            Next
                            <TbChevronRight className="w-4 h-4" />
                        </button>

                        <button
                            type="button"
                            onClick={handleSaveTheme}
                            disabled={saving}
                            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white ${saving ? "opacity-60 cursor-not-allowed" : ""
                                }`}
                            style={{ backgroundColor: "var(--brand-button-primary-bg)" }}
                        >
                            {saving ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Branding;




