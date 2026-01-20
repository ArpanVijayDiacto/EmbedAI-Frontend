// // Branding.jsx
// // Central place for brand button colors + brand font configuration (hex + Google Fonts only)

// // ---------------------------------------------------------------------------
// // 1) BRAND COLORS
// // ---------------------------------------------------------------------------

// // Base brand button color (similar to Tailwind blue-600)
// // const COMPANY_BRAND_COLOR = "#2563EB"; // you can change this, the shades will follow
// const COMPANY_BRAND_COLOR = "#15803d"; // you can change this, the shades will follow
// // const COMPANY_BRAND_COLOR = "#6d28d9"; // you can change this, the shades will follow

// // ---------------------------------------------------------------------------
// // 2) FONT BRANDING
// // ---------------------------------------------------------------------------

// // USER STEP: Paste your Google Fonts CSS2 URL here.
// // Example (Google Sans Flex):
// export const COMPANY_GOOGLE_FONT_URL =
//     "https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,slnt,wdth,wght,GRAD@6..144,-10..0,25..151,1..1000,0..100&display=swap";

// /**
//  * Extract the main font family name from a Google Fonts CSS2 URL.
//  *
//  * Example:
//  *   "https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,400"
//  *   → "Google Sans Flex"
//  */
// const extractGoogleFontFamily = (url) => {
//     try {
//         const urlObj = new URL(url);
//         const familyParam = urlObj.searchParams.get("family");
//         if (!familyParam) return null;

//         // Example:
//         //   family=Google+Sans+Flex:opsz,slnt,wdth,wght@...
//         // we only want "Google+Sans+Flex"
//         const familyPart = familyParam.split(":")[0];

//         // Replace '+' with spaces and decode any URI escapes
//         const decoded = decodeURIComponent(familyPart.replace(/\+/g, " "));
//         return decoded || null;
//     } catch (e) {
//         console.warn("Invalid Google Font URL for COMPANY_GOOGLE_FONT_URL:", e);
//         return null;
//     }
// };

// // Build a nice font stack with fallback fonts
// const buildFontStack = (familyName) =>
//     `"${familyName}", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

// // Fallback name in case URL parsing fails
// const fallbackFontName = "Google Sans Flex";

// const parsedFontName =
//     extractGoogleFontFamily(COMPANY_GOOGLE_FONT_URL) || fallbackFontName;

// // This is what the app should use as the global font stack
// export const COMPANY_FONT_FAMILY = buildFontStack(parsedFontName);

// /**
//  * Injects a <link> tag for the Google Font URL into <head>,
//  * so the font actually loads without editing index.html.
//  *
//  * Usage (in index.jsx / main entry file):
//  *
//  *   import {
//  *     COMPANY_FONT_FAMILY,
//  *     ensureCompanyFontLoaded,
//  *   } from "./Branding";
//  *
//  *   ensureCompanyFontLoaded();
//  *   document.documentElement.style.setProperty("--app-font-family", COMPANY_FONT_FAMILY);
//  */
// export const ensureCompanyFontLoaded = () => {
//     if (typeof document === "undefined") return; // safety for SSR / non-DOM
//     if (!COMPANY_GOOGLE_FONT_URL) return;

//     const existing = document.getElementById("company-google-font-link");
//     if (existing) return;

//     const link = document.createElement("link");
//     link.id = "company-google-font-link";
//     link.rel = "stylesheet";
//     link.href = COMPANY_GOOGLE_FONT_URL;

//     document.head.appendChild(link);
// };

// // ---------------------------------------------------------------------------
// // 3) Small color utilities (hex <-> rgb + lighten/darken)
// // ---------------------------------------------------------------------------

// const clamp = (v) => Math.max(0, Math.min(255, v));

// // Exported so we can generate RGBA shadows
// export const hexToRgb = (hex) => {
//     const clean = hex.replace("#", "");
//     if (clean.length !== 6) {
//         // Fallback to black if invalid
//         return { r: 0, g: 0, b: 0 };
//     }
//     const r = parseInt(clean.slice(0, 2), 16);
//     const g = parseInt(clean.slice(2, 4), 16);
//     const b = parseInt(clean.slice(4, 6), 16);
//     return { r, g, b };
// };

// const rgbToHex = ({ r, g, b }) => {
//     const toHex = (v) => clamp(v).toString(16).padStart(2, "0");
//     return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
// };

// // Exported so we can create gradients
// export const lighten = (hex, amount) => {
//     const { r, g, b } = hexToRgb(hex);
//     return rgbToHex({
//         r: Math.round(r + (255 - r) * amount),
//         g: Math.round(g + (255 - g) * amount),
//         b: Math.round(b + (255 - b) * amount),
//     });
// };

// // Exported so we can create gradients
// export const darken = (hex, amount) => {
//     const { r, g, b } = hexToRgb(hex);
//     return rgbToHex({
//         r: Math.round(r * (1 - amount)),
//         g: Math.round(g * (1 - amount)),
//         b: Math.round(b * (1 - amount)),
//     });
// };

// // ---------------------------------------------------------------------------
// // 4) Exported brand tokens (all hex strings)
// // ---------------------------------------------------------------------------

// // Primary button background
// export const brand_button_primary_bg = COMPANY_BRAND_COLOR;

// // Hover background (lighter tint, like a "blue-100"-ish)
// export const brand_button_bg_hover_one = lighten(COMPANY_BRAND_COLOR, 0.75);

// // Slightly darker shade for stronger hover / pressed state
// // (example: blue-600 → blue-700 style)
// export const brand_button_bg_hover_two = darken(COMPANY_BRAND_COLOR, 0.16);

// // Text color when hovering over light background
// // (slightly darker than primary for contrast)
// export const brand_button_text_hover_one = darken(COMPANY_BRAND_COLOR, 0.2);








// // Branding.jsx
// import React, { useEffect, useMemo, useState } from "react";
// import PreviewOne from "./PreviewOne";
// import PreviewTwo from "./PreviewTwo";
// import axios from "axios";
// import jwt_decode from "jwt-decode";
// import { baseURL } from "../../constants";
// import Select from "react-select";

// /* icons (footer + header sections) */
// import {
//     TbChevronLeft,
//     TbChevronRight,
//     TbPalette,
//     TbTypography,
//     TbPhoto,
//     TbChartBar,
//     TbMapPin,
// } from "../../icons/Icons.jsx";

// /* ─────────────────────────────────────────────────────────────
//    BRAND TOKENS (kept from your file)
// ────────────────────────────────────────────────────────────── */
// // Fallback if backend has nothing
// export const DEFAULT_BRAND_COLOR = "#4f46e5";

// // Keep this only as a fallback for internal calculations
// export const COMPANY_BRAND_COLOR = DEFAULT_BRAND_COLOR;

// /* ─────────────────────────────────────────────────────────────
//    FONT: curated list + loader (no Google API needed)
// ────────────────────────────────────────────────────────────── */
// const BRAND_FONT_LINK_ID = "brand-google-font-link";
// const BRAND_FONT_FALLBACK = "Google Sans Flex";

// const FONT_FAMILIES = [
//     "Google Sans Flex",
//     "Inter",
//     "Lato",
//     "Merriweather",
//     "Montserrat",
//     "Nunito",
//     "Open Sans",
//     "Poppins",
//     "Raleway",
//     "Roboto",
//     "Source Sans 3",
// ].sort((a, b) => a.localeCompare(b));

// const buildFontStack = (familyName) =>
//     `"${familyName}", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

// const toGoogleFontsCss2Href = (family) => {
//     const fam = String(family || "").trim();
//     const q = encodeURIComponent(fam).replace(/%20/g, "+");
//     return `https://fonts.googleapis.com/css2?family=${q}:wght@300;400;500;600;700&display=swap`;
// };

// const ensureGoogleFontLoaded = (family) => {
//     if (typeof document === "undefined") return;
//     const fam = String(family || "").trim();
//     if (!fam) return;

//     // Your app already loads Google Sans Flex globally, so skip re-loading it
//     if (fam === BRAND_FONT_FALLBACK) return;

//     const href = toGoogleFontsCss2Href(fam);
//     let link = document.getElementById(BRAND_FONT_LINK_ID);

//     if (!link) {
//         link = document.createElement("link");
//         link.id = BRAND_FONT_LINK_ID;
//         link.rel = "stylesheet";
//         document.head.appendChild(link);
//     }

//     if (link.getAttribute("href") !== href) link.setAttribute("href", href);
// };

// /* ─────────────────────────────────────────────────────────────
//    Existing company font loader (kept from your file)
// ────────────────────────────────────────────────────────────── */
// export const COMPANY_GOOGLE_FONT_URL =
//     "https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,slnt,wdth,wght,GRAD@6..144,-10..0,25..151,1..1000,0..100&display=swap";

// const clamp01 = (v) => Math.max(0, Math.min(1, v));
// const clamp255 = (v) => Math.max(0, Math.min(255, v));

// export const hexToRgb = (hex) => {
//     const clean = String(hex || "").replace("#", "");
//     if (clean.length !== 6) return { r: 0, g: 0, b: 0 };
//     const r = parseInt(clean.slice(0, 2), 16);
//     const g = parseInt(clean.slice(2, 4), 16);
//     const b = parseInt(clean.slice(4, 6), 16);
//     return {
//         r: Number.isFinite(r) ? r : 0,
//         g: Number.isFinite(g) ? g : 0,
//         b: Number.isFinite(b) ? b : 0,
//     };
// };

// const rgbToHex = ({ r, g, b }) => {
//     const toHex = (v) => clamp255(v).toString(16).padStart(2, "0");
//     return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
// };

// export const lighten = (hex, amount) => {
//     const a = clamp01(amount);
//     const { r, g, b } = hexToRgb(hex);
//     return rgbToHex({
//         r: Math.round(r + (255 - r) * a),
//         g: Math.round(g + (255 - g) * a),
//         b: Math.round(b + (255 - b) * a),
//     });
// };

// export const darken = (hex, amount) => {
//     const a = clamp01(amount);
//     const { r, g, b } = hexToRgb(hex);
//     return rgbToHex({
//         r: Math.round(r * (1 - a)),
//         g: Math.round(g * (1 - a)),
//         b: Math.round(b * (1 - a)),
//     });
// };

// /**
//  * Defaults (unchanged exports) — these are NOT the live values.
//  * Live values are now state-based in Branding component.
//  */
// export const brand_button_primary_bg = COMPANY_BRAND_COLOR;
// export const brand_button_bg_hover_one = lighten(COMPANY_BRAND_COLOR, 0.75);
// export const brand_button_bg_hover_two = darken(COMPANY_BRAND_COLOR, 0.16);
// export const brand_button_text_hover_one = darken(COMPANY_BRAND_COLOR, 0.2);

// const extractGoogleFontFamily = (url) => {
//     try {
//         if (!url) return null;
//         const u = new URL(url);
//         const familyParam = u.searchParams.get("family");
//         if (!familyParam) return null;
//         const familyPart = familyParam.split(":")[0];
//         return decodeURIComponent(familyPart.replace(/\+/g, " ")) || null;
//     } catch {
//         return null;
//     }
// };

// const fallbackFontName = "Google Sans Flex";
// const parsedFontName =
//     extractGoogleFontFamily(COMPANY_GOOGLE_FONT_URL) || fallbackFontName;

// export const COMPANY_FONT_FAMILY = buildFontStack(parsedFontName);

// export const ensureCompanyFontLoaded = () => {
//     if (typeof document === "undefined") return;
//     if (!COMPANY_GOOGLE_FONT_URL) return;

//     const existing = document.getElementById("company-google-font-link");
//     if (existing) return;

//     const link = document.createElement("link");
//     link.id = "company-google-font-link";
//     link.rel = "stylesheet";
//     link.href = COMPANY_GOOGLE_FONT_URL;
//     document.head.appendChild(link);
// };

// /**
//  * IMPORTANT: This applies the theme to the DOCUMENT (global app).
//  * We will call this ONLY:
//  *  - after fetching saved theme initially
//  *  - after user clicks Save
//  */
// export const applyBrandingToDocument = (
//     primaryHex = DEFAULT_BRAND_COLOR,
//     fontFamilyName = BRAND_FONT_FALLBACK
// ) => {
//     if (typeof document === "undefined") return;

//     // Always ensure default company font is available
//     ensureCompanyFontLoaded();

//     // If user selected a different font, load it too
//     if (fontFamilyName && fontFamilyName !== BRAND_FONT_FALLBACK) {
//         ensureGoogleFontLoaded(fontFamilyName);
//     }

//     const primary = primaryHex || DEFAULT_BRAND_COLOR;
//     const hoverOne = lighten(primary, 0.75);
//     const hoverTwo = darken(primary, 0.16);
//     const textHoverOne = darken(primary, 0.2);

//     const root = document.documentElement;
//     root.style.setProperty("--brand-button-primary-bg", primary);
//     root.style.setProperty("--brand-button-bg-hover-one", hoverOne);
//     root.style.setProperty("--brand-button-bg-hover-two", hoverTwo);
//     root.style.setProperty("--brand-button-text-hover-one", textHoverOne);

//     const fontStack = buildFontStack(fontFamilyName || BRAND_FONT_FALLBACK);
//     root.style.setProperty("--app-font-family", fontStack);
//     document.body.style.fontFamily = "var(--app-font-family)";
// };

// /* ─────────────────────────────────────────────────────────────
//    UI helpers (unchanged)
// ────────────────────────────────────────────────────────────── */
// const SectionCard = ({ icon: Icon, title, subtitle, children }) => (
//     <div className="rounded-xl border bg-white shadow-sm">
//         <div className="px-4 py-3 border-b flex items-start gap-3">
//             <div
//                 className="w-9 h-9 rounded-md flex items-center justify-center"
//                 style={{ backgroundColor: "var(--brand-button-bg-hover-one)" }}
//             >
//                 <Icon
//                     className="w-5 h-5"
//                     style={{ color: "var(--brand-button-primary-bg)" }}
//                 />
//             </div>
//             <div className="min-w-0">
//                 <div className="text-sm font-semibold text-slate-900">{title}</div>
//                 <div className="text-xs text-slate-500 break-words">{subtitle}</div>
//             </div>
//         </div>
//         <div className="p-4">{children}</div>
//     </div>
// );

// /* ─────────────────────────────────────────────────────────────
//    NEW: helpers for draft/saved theme
// ────────────────────────────────────────────────────────────── */
// const normalizeHex = (v) => {
//     const raw = String(v || "").trim();
//     if (!raw) return "";
//     const withHash = raw.startsWith("#") ? raw : `#${raw}`;
//     return withHash;
// };

// const isValidHex6 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());

// const computeVarsFromPrimary = (primary) => {
//     const p = primary || DEFAULT_BRAND_COLOR;
//     return {
//         "--brand-button-primary-bg": p,
//         "--brand-button-bg-hover-one": lighten(p, 0.75),
//         "--brand-button-bg-hover-two": darken(p, 0.16),
//         "--brand-button-text-hover-one": darken(p, 0.2),
//     };
// };

// const getOrgIdFromAuth = () => {
//     try {
//         const token = localStorage.getItem("auth");
//         if (!token) return null;
//         const decoded = jwt_decode(token);
//         const org_id = decoded?.organisationId ?? null;
//         console.log("Decoded org ID:", org_id);
//         return org_id;
//     } catch (e) {
//         console.error("Failed to decode auth token:", e);
//         return null;
//     }
// };

// const Branding = () => {
//     // Saved theme (applied globally only after fetch/save)
//     const [savedPrimary, setSavedPrimary] = useState(DEFAULT_BRAND_COLOR);
//     const [savedFontFamily, setSavedFontFamily] = useState(BRAND_FONT_FALLBACK);

//     // Draft theme (live preview)
//     const [draftInput, setDraftInput] = useState(DEFAULT_BRAND_COLOR);
//     const [draftPrimary, setDraftPrimary] = useState(DEFAULT_BRAND_COLOR);
//     const [draftFontFamily, setDraftFontFamily] = useState(BRAND_FONT_FALLBACK);

//     const [page, setPage] = useState(1);
//     const isPage1 = page === 1;
//     const isPage2 = page === 2;

//     const [orgId, setOrgId] = useState(null);
//     const [loadingTheme, setLoadingTheme] = useState(true);
//     const [saving, setSaving] = useState(false);

//     const goPrev = () => setPage(1);
//     const goNext = () => setPage(2);

//     const draftVars = useMemo(
//         () => computeVarsFromPrimary(draftPrimary),
//         [draftPrimary]
//     );

//     // ✅ Preview should get colors + font var, but Branding page should NOT
//     const previewThemeVars = useMemo(() => {
//         return {
//             ...draftVars,
//             "--app-font-family": buildFontStack(draftFontFamily),
//         };
//     }, [draftVars, draftFontFamily]);

//     // React Select options (ASC order)
//     const fontOptions = useMemo(
//         () => FONT_FAMILIES.map((f) => ({ value: f, label: f })),
//         []
//     );

//     const selectedFontOption = useMemo(() => {
//         const found = fontOptions.find((o) => o.value === draftFontFamily);
//         return found || { value: BRAND_FONT_FALLBACK, label: BRAND_FONT_FALLBACK };
//     }, [draftFontFamily, fontOptions]);

//     // Fetch saved theme from backend (once)
//     useEffect(() => {
//         const oid = getOrgIdFromAuth();
//         setOrgId(oid);

//         const fetchTheme = async () => {
//             try {
//                 if (!oid) {
//                     // no org id → just apply defaults globally
//                     applyBrandingToDocument(COMPANY_BRAND_COLOR, BRAND_FONT_FALLBACK);

//                     setSavedPrimary(COMPANY_BRAND_COLOR);
//                     setSavedFontFamily(BRAND_FONT_FALLBACK);

//                     setDraftInput(COMPANY_BRAND_COLOR);
//                     setDraftPrimary(COMPANY_BRAND_COLOR);
//                     setDraftFontFamily(BRAND_FONT_FALLBACK);
//                     return;
//                 }

//                 const res = await axios.get(`${baseURL}/getColorTheme`, {
//                     params: { org_id: oid },
//                 });

//                 const fromDb = normalizeHex(res?.data?.colorTheme || "");
//                 const primary = isValidHex6(fromDb) ? fromDb : COMPANY_BRAND_COLOR;

//                 const fontFromDbRaw = res?.data?.brandFontFamily;
//                 const fontFromDb =
//                     typeof fontFromDbRaw === "string" && fontFromDbRaw.trim() !== ""
//                         ? fontFromDbRaw.trim()
//                         : BRAND_FONT_FALLBACK;

//                 // apply globally (saved theme)
//                 setSavedPrimary(primary);
//                 setSavedFontFamily(fontFromDb);
//                 applyBrandingToDocument(primary, fontFromDb);

//                 // draft starts as saved
//                 setDraftInput(primary);
//                 setDraftPrimary(primary);
//                 setDraftFontFamily(fontFromDb);
//             } catch (err) {
//                 applyBrandingToDocument(COMPANY_BRAND_COLOR, BRAND_FONT_FALLBACK);

//                 setSavedPrimary(COMPANY_BRAND_COLOR);
//                 setSavedFontFamily(BRAND_FONT_FALLBACK);

//                 setDraftInput(COMPANY_BRAND_COLOR);
//                 setDraftPrimary(COMPANY_BRAND_COLOR);
//                 setDraftFontFamily(BRAND_FONT_FALLBACK);
//             } finally {
//                 setLoadingTheme(false);
//             }
//         };

//         fetchTheme();
//     }, []);

//     // Ensure selected preview font is loaded
//     useEffect(() => {
//         ensureGoogleFontLoaded(draftFontFamily);
//     }, [draftFontFamily]);

//     // On typing: update input always; update draftPrimary only if valid hex
//     const handleDraftChange = (e) => {
//         const nextRaw = e.target.value;
//         setDraftInput(nextRaw);

//         const normalized = normalizeHex(nextRaw);
//         if (isValidHex6(normalized)) {
//             setDraftPrimary(normalized);
//         }
//     };

//     // Save draft to backend, then apply globally (color + font)
//     const handleSaveTheme = async () => {
//         const normalizedColor = normalizeHex(draftPrimary);
//         const colorToSave = isValidHex6(normalizedColor) ? normalizedColor : null;

//         const fontToSave =
//             typeof draftFontFamily === "string" && draftFontFamily.trim() !== ""
//                 ? draftFontFamily.trim()
//                 : null;

//         const org_id = getOrgIdFromAuth();
//         if (!org_id) {
//             console.error("No organization ID found");
//             return;
//         }

//         // If somehow both are null, do nothing
//         if (!colorToSave && !fontToSave) return;

//         setSaving(true);
//         try {
//             await axios.post(`${baseURL}/saveColorTheme`, {
//                 org_id: org_id,
//                 colors: colorToSave, // may be null (backend will ignore)
//                 brand_font_family: fontToSave, // may be null (backend will ignore)
//             });

//             const nextPrimary = colorToSave || savedPrimary;
//             const nextFont = fontToSave || savedFontFamily;

//             // update saved state
//             if (colorToSave) setSavedPrimary(colorToSave);
//             if (fontToSave) setSavedFontFamily(fontToSave);

//             // apply globally
//             applyBrandingToDocument(nextPrimary, nextFont);
//         } catch (err) {
//             console.error("Failed to save branding:", err);
//         } finally {
//             setSaving(false);
//         }
//     };

//     return (
//         <div
//             className="h-full min-h-0 w-full bg-slate-50 flex flex-col overflow-y-auto"
//             // ✅ Only colors affect Branding screen wrapper (NOT font)
//             style={draftVars}
//         >
//             {/* Content row (wraps to avoid horizontal scrollbar) */}
//             <div className="flex flex-row flex-wrap w-full min-w-0">
//                 {/* LEFT SIDE (30% always) */}
//                 <section className="w-[30%] min-w-[320px] border-r bg-white">
//                     <div className="h-full flex flex-col bg-white">
//                         <div className="flex flex-col h-full">
//                             {/* Header */}
//                             <div className="sticky top-0 z-20 bg-white border-b border-gray-200">
//                                 <div className="px-4 py-3">
//                                     <div className="flex items-center justify-between gap-3">
//                                         <div className="flex items-center space-x-3 min-w-0">
//                                             <div
//                                                 className="w-10 h-10 rounded-md flex items-center justify-center shadow-lg shrink-0"
//                                                 style={{
//                                                     backgroundColor: "var(--brand-button-primary-bg)",
//                                                 }}
//                                             >
//                                                 <TbPalette className="w-5 h-5 text-white" />
//                                             </div>

//                                             <div className="min-w-0">
//                                                 <h1 className="text-lg 2xl:text-xl font-semibold text-gray-900">
//                                                     Branding
//                                                 </h1>
//                                                 <p className="mt-1 text-xs 2xl:text-sm text-gray-500">
//                                                     Customize your app&apos;s look and feel.
//                                                 </p>
//                                             </div>
//                                         </div>

//                                         <div className="text-xs font-medium text-slate-500 whitespace-nowrap">
//                                             Page {page} / 2
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Body */}
//                             <div className="flex-1 overflow-y-auto px-4 py-4 bg-slate-50">
//                                 {/* PAGE 1 */}
//                                 {isPage1 && (
//                                     <div className="space-y-4">
//                                         <SectionCard
//                                             icon={TbPalette}
//                                             title="Palette Visualizer"
//                                             subtitle="Preview your core brand palette and interaction states."
//                                         >
//                                             <div className="mb-6">
//                                                 <label className="block text-sm font-medium text-slate-700 mb-2">
//                                                     Enter Company&apos;s Primary Color
//                                                 </label>
//                                                 <div className="flex gap-3">
//                                                     <input
//                                                         type="text"
//                                                         value={draftInput}
//                                                         onChange={handleDraftChange}
//                                                         placeholder="#3b82f6"
//                                                         className="flex-1 px-3 py-2 rounded-md border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
//                                                     />
//                                                 </div>

//                                                 {!isValidHex6(normalizeHex(draftInput)) ? (
//                                                     <p className="mt-2 text-xs text-slate-500">
//                                                         Enter a valid hex color like{" "}
//                                                         <span className="font-mono">#15803d</span>
//                                                     </p>
//                                                 ) : null}
//                                             </div>

//                                             <div style={draftVars}>
//                                                 <div className="grid grid-cols-2 gap-3">
//                                                     <div className="rounded-lg border p-3">
//                                                         <div className="text-xs text-slate-500 mb-2">
//                                                             Primary
//                                                         </div>
//                                                         <div
//                                                             className="h-10 rounded-md"
//                                                             style={{
//                                                                 backgroundColor:
//                                                                     "var(--brand-button-primary-bg)",
//                                                             }}
//                                                         />
//                                                     </div>

//                                                     <div className="rounded-lg border p-3">
//                                                         <div className="text-xs text-slate-500 mb-2">
//                                                             Hover
//                                                         </div>
//                                                         <div
//                                                             className="h-10 rounded-md"
//                                                             style={{
//                                                                 backgroundColor:
//                                                                     "var(--brand-button-bg-hover-one)",
//                                                             }}
//                                                         />
//                                                     </div>

//                                                     <div className="rounded-lg border p-3 col-span-2">
//                                                         <div className="text-xs text-slate-500 mb-2">
//                                                             Buttons
//                                                         </div>
//                                                         <div className="flex flex-wrap gap-2">
//                                                             <button
//                                                                 type="button"
//                                                                 className="px-3 py-2 rounded-md text-sm font-medium text-white"
//                                                                 style={{
//                                                                     backgroundColor:
//                                                                         "var(--brand-button-primary-bg)",
//                                                                 }}
//                                                             >
//                                                                 Primary
//                                                             </button>

//                                                             <button
//                                                                 type="button"
//                                                                 className="px-3 py-2 rounded-md text-sm font-medium border bg-white
//                                 hover:bg-[var(--brand-button-bg-hover-one)]
//                                 hover:text-[var(--brand-button-text-hover-one)]"
//                                                             >
//                                                                 Secondary
//                                                             </button>
//                                                         </div>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </SectionCard>

//                                         <SectionCard
//                                             icon={TbPhoto}
//                                             title="Company Logo"
//                                             subtitle="Upload and preview how your logo looks across the app."
//                                         >
//                                             <div className="rounded-lg border bg-white p-4 flex items-center justify-between gap-3">
//                                                 <div className="min-w-0">
//                                                     <div className="text-sm font-medium text-slate-900">
//                                                         Logo preview
//                                                     </div>
//                                                 </div>
//                                                 <div className="shrink-0">
//                                                     <div className="w-14 h-14 rounded-lg border bg-slate-50 flex items-center justify-center">
//                                                         <span className="text-xs text-slate-400">LOGO</span>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </SectionCard>

//                                         <SectionCard
//                                             icon={TbTypography}
//                                             title="Typography"
//                                             subtitle="Choose fonts and verify headings/body readability."
//                                         >
//                                             <div className="space-y-3">
//                                                 <div>
//                                                     <label className="block text-sm font-medium text-slate-700 mb-2">
//                                                         Font family
//                                                     </label>

//                                                     <Select
//                                                         value={selectedFontOption}
//                                                         options={fontOptions}
//                                                         isSearchable
//                                                         menuPlacement="auto"
//                                                         onChange={(opt) => {
//                                                             const family = opt?.value || BRAND_FONT_FALLBACK;
//                                                             setDraftFontFamily(family);
//                                                             ensureGoogleFontLoaded(family);
//                                                         }}
//                                                         styles={{
//                                                             control: (base, state) => ({
//                                                                 ...base,
//                                                                 minHeight: 40,
//                                                                 borderColor: state.isFocused
//                                                                     ? "var(--brand-button-primary-bg)"
//                                                                     : base.borderColor,
//                                                                 boxShadow: state.isFocused
//                                                                     ? `0 0 0 2px ${lighten(draftPrimary, 0.75)}`
//                                                                     : "none",
//                                                                 "&:hover": {
//                                                                     borderColor:
//                                                                         "var(--brand-button-primary-bg)",
//                                                                 },
//                                                             }),
//                                                             option: (base, state) => ({
//                                                                 ...base,
//                                                                 fontFamily: buildFontStack(state.data.value),
//                                                             }),
//                                                             singleValue: (base, state) => ({
//                                                                 ...base,
//                                                                 fontFamily: buildFontStack(state.data.value),
//                                                             }),
//                                                             menuPortal: (base) => ({
//                                                                 ...base,
//                                                                 zIndex: 9999,
//                                                             }),
//                                                         }}
//                                                         menuPortalTarget={
//                                                             typeof document !== "undefined"
//                                                                 ? document.body
//                                                                 : null
//                                                         }
//                                                     />

//                                                     <p className="mt-2 text-xs text-slate-500">
//                                                         Current selection:{" "}
//                                                         <span className="font-mono">{draftFontFamily}</span>
//                                                     </p>
//                                                 </div>

//                                                 {/* ✅ Only these samples change font */}
//                                                 <div
//                                                     className="rounded-lg border bg-white p-4"
//                                                     style={{ "--app-font-family": buildFontStack(draftFontFamily) }}
//                                                 >
//                                                     <div className="text-xs text-slate-500 mb-1">
//                                                         Heading
//                                                     </div>
//                                                     <div className="text-xl font-semibold text-slate-900">
//                                                         The quick brown fox jumps over the lazy dog
//                                                     </div>
//                                                 </div>

//                                                 <div
//                                                     className="rounded-lg border bg-white p-4"
//                                                     style={{ "--app-font-family": buildFontStack(draftFontFamily) }}
//                                                 >
//                                                     <div className="text-xs text-slate-500 mb-1">Body</div>
//                                                     <div className="text-sm text-slate-700 leading-6">
//                                                         Lorem ipsum dolor sit amet, consectetur adipiscing
//                                                         elit. Pellentesque et metus vel nunc aliquet
//                                                         posuere.
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </SectionCard>
//                                     </div>
//                                 )}

//                                 {/* PAGE 2 */}
//                                 {isPage2 && (
//                                     <div className="space-y-4">
//                                         <SectionCard
//                                             icon={TbChartBar}
//                                             title="Charts Visualizer"
//                                             subtitle="Preview chart colors for lines, bars, and highlights."
//                                         >
//                                             <div className="grid grid-cols-3 gap-3">
//                                                 <div className="rounded-lg border p-3">
//                                                     <div className="text-xs text-slate-500 mb-2">
//                                                         Series A
//                                                     </div>
//                                                     <div
//                                                         className="h-10 rounded-md"
//                                                         style={{
//                                                             backgroundColor: "var(--brand-button-primary-bg)",
//                                                         }}
//                                                     />
//                                                 </div>
//                                                 <div className="rounded-lg border p-3">
//                                                     <div className="text-xs text-slate-500 mb-2">
//                                                         Series B
//                                                     </div>
//                                                     <div
//                                                         className="h-10 rounded-md"
//                                                         style={{
//                                                             backgroundColor:
//                                                                 "var(--brand-button-bg-hover-two)",
//                                                         }}
//                                                     />
//                                                 </div>
//                                                 <div className="rounded-lg border p-3">
//                                                     <div className="text-xs text-slate-500 mb-2">
//                                                         Accent
//                                                     </div>
//                                                     <div
//                                                         className="h-10 rounded-md"
//                                                         style={{
//                                                             backgroundColor:
//                                                                 "var(--brand-button-bg-hover-one)",
//                                                         }}
//                                                     />
//                                                 </div>


//                                             </div>
//                                         </SectionCard>

//                                         <SectionCard
//                                             icon={TbMapPin}
//                                             title="Destination"
//                                             subtitle="Where should branding apply? Choose app surfaces."
//                                         >
//                                             <div className="space-y-2">
//                                                 <label className="flex items-center gap-2 rounded-lg border bg-white p-3">
//                                                     <input
//                                                         type="checkbox"
//                                                         className="accent-[var(--brand-button-primary-bg)]"
//                                                     />
//                                                     <span className="text-sm text-slate-700">
//                                                         Dashboard UI
//                                                     </span>
//                                                 </label>
//                                                 <label className="flex items-center gap-2 rounded-lg border bg-white p-3">
//                                                     <input
//                                                         type="checkbox"
//                                                         className="accent-[var(--brand-button-primary-bg)]"
//                                                     />
//                                                     <span className="text-sm text-slate-700">
//                                                         Embedded apps
//                                                     </span>
//                                                 </label>
//                                                 <label className="flex items-center gap-2 rounded-lg border bg-white p-3">
//                                                     <input
//                                                         type="checkbox"
//                                                         className="accent-[var(--brand-button-primary-bg)]"
//                                                     />
//                                                     <span className="text-sm text-slate-700">
//                                                         Emails / SMTP templates
//                                                     </span>
//                                                 </label>
//                                             </div>
//                                         </SectionCard>
//                                     </div>
//                                 )}

//                                 <div className="h-24" />
//                             </div>
//                         </div>
//                     </div>
//                 </section>

//                 {/* RIGHT SIDE (70% always) */}
//                 <section className="w-[70%] min-w-0 bg-white border-l">
//                     {/* ✅ Preview gets font var + colors */}
//                     {isPage1 ? (
//                         <PreviewOne themeVars={previewThemeVars} />
//                     ) : (
//                         <PreviewTwo themeVars={previewThemeVars} />
//                     )}
//                 </section>
//             </div>

//             {/* Sticky Footer */}
//             <footer className="sticky bottom-0 z-20 w-full bg-white border-t border-gray-200">
//                 <div className="px-4 py-3 flex items-center justify-between">
//                     <button
//                         type="button"
//                         onClick={goPrev}
//                         disabled={isPage1}
//                         className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium
//               ${isPage1
//                                 ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
//                                 : "border-gray-300 bg-white text-gray-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)]"
//                             }`}
//                     >
//                         <TbChevronLeft className="w-4 h-4" />
//                         Previous
//                     </button>

//                     <div className="flex items-center gap-2">
//                         <button
//                             type="button"
//                             onClick={goNext}
//                             disabled={isPage2}
//                             className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium
//                 ${isPage2
//                                     ? "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed"
//                                     : "border-gray-300 bg-white text-gray-700 hover:bg-[var(--brand-button-bg-hover-one)] hover:text-[var(--brand-button-text-hover-one)]"
//                                 }`}
//                         >
//                             Next
//                             <TbChevronRight className="w-4 h-4" />
//                         </button>

//                         <button
//                             type="button"
//                             onClick={handleSaveTheme}
//                             disabled={saving}
//                             className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium text-white
//                 ${saving ? "opacity-60 cursor-not-allowed" : ""}`}
//                             style={{ backgroundColor: "var(--brand-button-primary-bg)" }}
//                         >
//                             {saving ? "Saving..." : "Save"}
//                         </button>
//                     </div>
//                 </div>
//             </footer>
//         </div>
//     );
// };

// export default Branding;


// Branding.jsx
import React, { useEffect, useMemo, useState } from "react";
import PreviewOne from "./PreviewOne";
import PreviewTwo from "./PreviewTwo";
import axios from "axios";
import jwt_decode from "jwt-decode";
import { baseURL } from "../../constants";
import Select from "react-select";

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
    useEffect(() => {
        const oid = getOrgIdFromAuth();
        setOrgId(oid);

        const fetchTheme = async () => {
            try {
                if (!oid) {
                    applyBrandingToDocument(COMPANY_BRAND_COLOR, BRAND_FONT_FALLBACK);

                    setSavedPrimary(COMPANY_BRAND_COLOR);
                    setSavedFontFamily(BRAND_FONT_FALLBACK);
                    setSavedChartColor("DEFAULT");

                    setDraftInput(COMPANY_BRAND_COLOR);
                    setDraftPrimary(COMPANY_BRAND_COLOR);
                    setDraftFontFamily(BRAND_FONT_FALLBACK);

                    setUseDefaultChartColors(true);
                    setDraftChartInput("");
                    setDraftChartBase("");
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

                setSavedNavigation(navFromDb);
                setDraftNavigation(navFromDb);


                // apply globally (saved theme)
                setSavedPrimary(primary);
                setSavedFontFamily(fontFromDb);
                setSavedChartColor(chartFromDb);

                applyBrandingToDocument(primary, fontFromDb);

                // draft starts as saved
                setDraftInput(primary);
                setDraftPrimary(primary);
                setDraftFontFamily(fontFromDb);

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
            } catch (err) {
                applyBrandingToDocument(COMPANY_BRAND_COLOR, BRAND_FONT_FALLBACK);

                setSavedPrimary(COMPANY_BRAND_COLOR);
                setSavedFontFamily(BRAND_FONT_FALLBACK);
                setSavedChartColor("DEFAULT");

                setDraftInput(COMPANY_BRAND_COLOR);
                setDraftPrimary(COMPANY_BRAND_COLOR);
                setDraftFontFamily(BRAND_FONT_FALLBACK);

                setUseDefaultChartColors(true);
                setDraftChartInput("");
                setDraftChartBase("");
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

    // Save draft to backend, then apply globally (color + font + chart)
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

        // chart: either DEFAULT or valid hex
        let chartToSave = null;
        if (useDefaultChartColors) {
            chartToSave = "DEFAULT";
        } else {
            const normalizedChart = normalizeHex(draftChartBase);
            chartToSave = isValidHex6(normalizedChart) ? normalizedChart : null;
        }

        const org_id = getOrgIdFromAuth();
        if (!org_id) {
            console.error("No organization ID found");
            return;
        }

        // If all null (should not happen), do nothing
        if (!colorToSave && !fontToSave && !chartToSave) return;

        setSaving(true);
        try {
            await axios.post(`${baseURL}/saveColorTheme`, {
                org_id: org_id,
                colors: colorToSave,
                brand_font_family: fontToSave,
                brand_chart_color: chartToSave, // "DEFAULT" or "#RRGGBB"
                brand_navigation: navToSave,
            });

            // update saved state (only if provided)
            if (colorToSave) setSavedPrimary(colorToSave);
            if (fontToSave) setSavedFontFamily(fontToSave);
            if (chartToSave) setSavedChartColor(chartToSave);
            if (navToSave) setSavedNavigation(navToSave);

            // apply globally (color + font)
            const nextPrimary = colorToSave || savedPrimary;
            const nextFont = fontToSave || savedFontFamily;
            applyBrandingToDocument(nextPrimary, nextFont);
        } catch (err) {
            console.error("Failed to save branding:", err);
        } finally {
            setSaving(false);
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
                                            <div className="rounded-lg border bg-white p-4 flex items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="text-sm font-medium text-slate-900">Logo preview</div>
                                                </div>
                                                <div className="shrink-0">
                                                    <div className="w-14 h-14 rounded-lg border bg-slate-50 flex items-center justify-center">
                                                        <span className="text-xs text-slate-400">LOGO</span>
                                                    </div>
                                                </div>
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
                        <PreviewOne themeVars={previewThemeVars} />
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




/*
========================================================================
HOW THIS BRANDING SYSTEM WORKS (READ ME)
========================================================================

PART A – COLOR SYSTEM
=====================

1. Start from ONE base color
----------------------------
First thing we do:

    const COMPANY_BRAND_COLOR = "#2563EB"; // like Tailwind blue-600

This is the single source of truth for the brand button color.

Everything else (hover, darker, text hover) is derived from this color.
That means if you ever change this hex, the whole theme adjusts automatically.

2. Why we need hex ↔ RGB conversion
-----------------------------------
Browsers like hex colors:

    "#2563EB"

But doing math directly on hex is awkward.
It’s much easier to manipulate colors when they’re in RGB:

    R = red (0–255)
    G = green (0–255)
    B = blue (0–255)

So we need:

    - hexToRgb – convert "#2563EB" → { r: 37, g: 99, b: 235 }
    - rgbToHex – convert { r, g, b } → "#RRGGBB"

3. hexToRgb – breaking down the hex
-----------------------------------
    const hexToRgb = (hex) => {
        const clean = hex.replace("#", "");
        if (clean.length !== 6) {
            throw new Error(`hexToRgb expected 6-digit hex, got "${hex}"`);
        }
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        return { r, g, b };
    };

What it does:

    "#2563EB" → "2563EB"

Split into:

    "25" → red
    "63" → green
    "EB" → blue

parseInt("25", 16) treats "25" as hexadecimal and converts it to decimal:

    "25" (hex) = 2×16 + 5  = 37 → r
    "63" (hex) = 6×16 + 3  = 99 → g
    "EB" (hex) = 14×16 + 11 = 235 → b

So "#2563EB" becomes:

    { r: 37, g: 99, b: 235 }

4. rgbToHex – going back to hex
-------------------------------
    const clamp = (v) => Math.max(0, Math.min(255, v));

    const rgbToHex = ({ r, g, b }) => {
        const toHex = (v) => clamp(v).toString(16).padStart(2, "0");
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    };

What it does:

    - clamp(v) ensures we never go below 0 or above 255 (valid RGB range).
    - v.toString(16) converts a decimal number to hex.
        e.g. 37 → "25"
    - .padStart(2, "0") ensures each channel has exactly 2 digits ("0A", "F0", etc.).

Then we build the string: "#"+RR+GG+BB.

So { r: 37, g: 99, b: 235 } becomes:

    "#2563EB"

5. Lighten: moving color towards white
--------------------------------------
Conceptually, “lightening” a color means moving it closer to white (rgb(255, 255, 255)).

    const lighten = (hex, amount) => {
        const { r, g, b } = hexToRgb(hex);
        return rgbToHex({
            r: Math.round(r + (255 - r) * amount),
            g: Math.round(g + (255 - g) * amount),
            b: Math.round(b + (255 - b) * amount),
        });
    };

- amount is a value between 0 and 1:
        0 → no change (original color)
        1 → full white

For each channel:

    newValue = oldValue + (255 - oldValue) * amount

Example for r = 37, amount = 0.75:

    newR = 37 + (255 - 37) * 0.75
        = 37 + 218 * 0.75
        = 37 + 163.5
        ≈ 200

We do similar math for g and b, convert back to hex → lighter blue.

This is how we create:

    export const brand_button_bg_hover_one = lighten(COMPANY_BRAND_COLOR, 0.75);

It becomes a very light tint of your main blue, perfect for hover backgrounds.

6. Darken: moving color towards black
-------------------------------------
Darkening is the opposite: move towards black (rgb(0, 0, 0)).

    const darken = (hex, amount) => {
        const { r, g, b } = hexToRgb(hex);
        return rgbToHex({
            r: Math.round(r * (1 - amount)),
            g: Math.round(g * (1 - amount)),
            b: Math.round(b * (1 - amount)),
        });
    };

- amount is between 0 and 1:
        0 → same color
        1 → black (0, 0, 0)

For each channel:

    newValue = oldValue * (1 - amount)

So:

    export const brand_button_bg_hover_two = darken(COMPANY_BRAND_COLOR, 0.16);

This is like going from blue-600 → blue-700 (slightly darker).

And:

    export const brand_button_text_hover_one = darken(COMPANY_BRAND_COLOR, 0.20);

Slightly darker text = better contrast over a light blue hover background.

7. Big picture: what you actually get
-------------------------------------
From a single base:

    const COMPANY_BRAND_COLOR = "#2563EB";

You get:

    - brand_button_primary_bg
        Main button/sidebar active background.

    - brand_button_bg_hover_one
        Lighter tint used as hover background.

    - brand_button_bg_hover_two
        Darker shade for pressed / strong hover state.

    - brand_button_text_hover_one
        Slightly darker text color to sit on top of light blue backgrounds.

If you change only this line:

    const COMPANY_BRAND_COLOR = "#F97316"; // a nice orange

The entire sidebar / button theme (active + hover) shifts to orange automatically,
because all the hover shades are derived from that one base value.

PART B – FONT BRANDING SYSTEM
=============================

8. Goal: change app font by editing ONE place
---------------------------------------------
We want a non-technical “branding user” to be able to:

    - Pick a font from Google Fonts
    - Copy the CSS link URL
    - Paste that URL in this file
    - Have the whole app use that font (without editing index.html)

No UI, no backend, just manual configuration for the prototype.

9. COMPANY_GOOGLE_FONT_URL – where the user pastes
--------------------------------------------------
At the top of this file:

    export const COMPANY_GOOGLE_FONT_URL =
        "https://fonts.googleapis.com/css2?family=Google+Sans+Flex:...";

The user replaces that string with ANY valid Google Fonts v2 URL,
for example:

    "https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap"

10. How we extract the font name
-------------------------------
We use the browser's URL API:

    const urlObj = new URL(COMPANY_GOOGLE_FONT_URL);
    const familyParam = urlObj.searchParams.get("family");

For a URL like:

    ...?family=Google+Sans+Flex:opsz,slnt,wdth,wght@...

`familyParam` becomes:

    "Google+Sans+Flex:opsz,slnt,wdth,wght@..."

We then:

    - Split on ':' and take the first part → "Google+Sans+Flex"
    - Replace '+' with spaces → "Google Sans Flex"
    - decodeURIComponent (in case of encoded characters)

If anything goes wrong, we fall back to:

    fallbackFontName = "Google Sans Flex";

11. COMPANY_FONT_FAMILY – full font stack for the app
-----------------------------------------------------
Once we have the font name, we build a full stack:

    const buildFontStack = (familyName) =>
        `"${familyName}", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

And export:

    export const COMPANY_FONT_FAMILY = buildFontStack(parsedFontName);

So for "Roboto" we get:

    "Roboto", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif

This is what the rest of the app should use as the global font.

12. Loading the Google Font without touching index.html
------------------------------------------------------
We can't edit index.html in this prototype, so we inject the <link> at runtime:

    export const ensureCompanyFontLoaded = () => {
        const link = document.createElement("link");
        link.id = "company-google-font-link";
        link.rel = "stylesheet";
        link.href = COMPANY_GOOGLE_FONT_URL;
        document.head.appendChild(link);
    };

We call this once from index.jsx (or the main entry).

13. Wiring it up with CSS (index.css / app.css)
-----------------------------------------------
In the global CSS we define a variable:

    :root {
        --app-font-family: "Google Sans Flex", system-ui, -apple-system,
            BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    * {
        font-family: var(--app-font-family);
        font-optical-sizing: auto;
        font-style: normal;
    }

Then in index.jsx:

    import {
        COMPANY_FONT_FAMILY,
        ensureCompanyFontLoaded,
    } from "./Branding";

    ensureCompanyFontLoaded();
    document.documentElement.style.setProperty(
        "--app-font-family",
        COMPANY_FONT_FAMILY
    );

Now the actual font family used everywhere comes from COMPANY_GOOGLE_FONT_URL.

14. Branding user flow (summary)
-------------------------------
1) Go to Google Fonts, pick a font, copy the CSS2 link URL (the href).
2) Open Branding.jsx and replace COMPANY_GOOGLE_FONT_URL with that URL.
3) Save and reload the app.

Result:

    - The new font is loaded via <link> injected at runtime.
    - The font name is automatically extracted from the URL.
    - COMPANY_FONT_FAMILY is updated.
    - The CSS variable --app-font-family is updated.
    - Every element that uses font-family: var(--app-font-family) will now use this font.

Both the color system and font system now behave similarly:
change ONE value here, and the whole app's look updates.
*/
