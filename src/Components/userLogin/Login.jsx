// import React, { useEffect, useState } from 'react';
// import { HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
// import { MdOutlineErrorOutline } from "react-icons/md";
// import { Link, useNavigate } from 'react-router-dom';
// import { baseURL } from '../../constants';
// import axios from 'axios';
// import { useCookies } from 'react-cookie';
// import jwt_decode from "jwt-decode";
// import Bg from '../../assets/Diacto-Logo.jpg';
// import Robot from "../../assets/robot.png";
// import blur from "../../assets/blur.jpg";
// import blur2 from "../../assets/blur2.jpg";
// import {
//     TbEye,
//     TbEyeOff,
//     TbInfoCircle,
// } from '../../icons/Icons.jsx';

// import { applyBrandingToDocument } from "../branding/Branding.jsx";


// // Helper: determine if a category is "entirely false"
// // Works for:
// //  - cat === false (backend collapsed category)
// //  - cat is an object with all values false
// const isCategoryEntirelyFalse = (cat) => {
//     if (cat === false) return true;
//     if (cat && typeof cat === "object") {
//         const values = Object.values(cat);
//         if (values.length === 0) return true;
//         return values.every((v) => v === false);
//     }
//     return false;
// };

// const Login = () => {

//     const DEFAULT_BRAND_COLOR = "#4f46e5";
//     const THEME_LAST_KEY = "brandTheme:last";
//     const THEME_KEY_FOR_ORG = (orgId) => (orgId ? `brandTheme:${orgId}` : null);

//     const normalizeHex = (v) => {
//         const raw = String(v || "").trim();
//         if (!raw) return "";
//         return raw.startsWith("#") ? raw : `#${raw}`;
//     };

//     const isValidHex6 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());


//     const [showError, setShowError] = useState(false);
//     const [directToLanding, setDirectToLanding] = useState(false);
//     let navigate = useNavigate();
//     const [cookies, setCookie] = useCookies(["auth"]);

//     const [userName, setUsername] = useState("");
//     const [password, setPassword] = useState("");
//     const [formError, setFormError] = useState({});
//     const [passwordVisible, setPasswordVisible] = useState(false);

//     const [landingImg, setLandingImg] = useState(null);
//     const [loadingImg, setLoadingImg] = useState(true);

//     const togglePasswordVisibility = () => {
//         setPasswordVisible(!passwordVisible);
//     };

//     const handleChangeUsername = (event) => {
//         setUsername(event.target.value);
//     };

//     const handleChangePassword = (event) => {
//         setPassword(event.target.value);
//     };

//     // Auto-login if token already present
//     const handleLogin = async () => {
//         const auth = localStorage.getItem("auth");

//         if (!auth) return;

//         try {
//             const decoded = jwt_decode(auth);
//             if (!decoded) return;

//             const orgId = decoded?.organisationId || null;
//             const k = THEME_KEY_FOR_ORG(orgId);
//             const cached =
//                 (k && localStorage.getItem(k)) ||
//                 localStorage.getItem(THEME_LAST_KEY);

//             applyBrandingToDocument(cached || DEFAULT_BRAND_COLOR);


//             const redirectTimeout = 200;

//             if (decoded.role === 0) {
//                 // SUPER ADMIN
//                 setTimeout(() => navigate("/dashboard/orgs"), redirectTimeout);
//             } else if (decoded.role === 1) {
//                 // ADMIN → need to check Embed category before deciding where to go
//                 try {
//                     const featureRes = await axios.get(`${baseURL}/v1/features/user/features`);
//                     const featureData = featureRes.data || {};

//                     const embedRaw =
//                         featureData && typeof featureData === "object"
//                             ? featureData["Embed"] ?? featureData["embed"]
//                             : undefined;

//                     const embedIsFalse = isCategoryEntirelyFalse(embedRaw);

//                     const targetPath = embedIsFalse
//                         ? "/dashboard/settings/configure/databases"
//                         : "/dashboard/settings/configure/biPlatforms";

//                     setTimeout(() => navigate(targetPath), redirectTimeout);
//                 } catch (err) {
//                     console.error("Failed to fetch features on auto-login:", err);
//                     // Fallback to old default
//                     setTimeout(
//                         () => navigate("/dashboard/settings/configure/biPlatforms"),
//                         redirectTimeout
//                     );
//                 }
//             } else if (decoded.role === 2) {
//                 // NORMAL USER
//                 setTimeout(() => navigate("/dashboard/user-assets"), redirectTimeout);
//             }
//         } catch (err) {
//             console.error("Auto-login error:", err);
//         }
//     };

//     useEffect(() => {
//         handleLogin();

//         const fetchLandingImage = async () => {
//             try {
//                 const domain = window.location.hostname;
//                 const response = await axios.post(`${baseURL}/retrieveLandingPageImage`, {
//                     domain
//                 });

//                 if (response.data?.dataUrl) {
//                     setLandingImg(response.data.dataUrl);
//                 }
//             } catch (err) {
//                 console.error("Error fetching landing image:", err);
//             } finally {
//                 setLoadingImg(false);
//             }
//         };

//         fetchLandingImage();
//     }, []);

//     const logIn = (event) => {
//         event.preventDefault();
//         const err = {};

//         if (!userName) {
//             err.userName = "Username is mandatory";
//         }
//         if (!password) {
//             err.password = "Password is mandatory";
//         }

//         if (Object.keys(err).length > 0) {
//             setFormError(err);
//             return;
//         }

//         let finalDomain = window.location.hostname;

//         axios
//             .post(`${baseURL}/login`, {
//                 domain: finalDomain,
//                 workEmail: userName,
//                 password: password,
//             })
//             .then(async function (response) {
//                 if (
//                     response.data === "User not found" ||
//                     response.data === "Password not set yet" ||
//                     response.data === "Invalid Credentials"
//                 ) {
//                     const err = {};
//                     err.userNotFound = response.data;
//                     setFormError(err);
//                     setShowError(true);
//                     setDirectToLanding(false);
//                 } else {
//                     setFormError({});
//                     setShowError(false);
//                     setDirectToLanding(true);
//                     setCookie("auth", response.data, { path: "/" });

//                     const decoded = jwt_decode(response.data);
//                     localStorage.setItem("auth", response.data);

//                     // ✅ Apply theme immediately to avoid visible swap
//                     const orgId = decoded?.organisationId || null;
//                     const perOrgKey = THEME_KEY_FOR_ORG(orgId);

//                     // If you add brandColor into token, use it here:
//                     const tokenColor = normalizeHex(decoded?.brandColor || decoded?.brand_color || "");

//                     // fallback: if token doesn't have it yet, fetch from backend once
//                     let primary = isValidHex6(tokenColor) ? tokenColor : "";

//                     if (!primary) {
//                         try {
//                             const themeRes = await axios.get(`${baseURL}/getColorTheme`, {
//                                 params: { org_id: orgId },
//                             });
//                             const fromDb = normalizeHex(themeRes?.data?.colorTheme || themeRes?.data?.brand_color || "");
//                             primary = isValidHex6(fromDb) ? fromDb : "";
//                         } catch {
//                             // ignore, will fall back below
//                         }
//                     }

//                     primary = primary || DEFAULT_BRAND_COLOR;

//                     // Apply + cache (must match index.html key!)
//                     applyBrandingToDocument(primary);
//                     localStorage.setItem(THEME_LAST_KEY, primary);
//                     if (perOrgKey) localStorage.setItem(perOrgKey, primary);

//                     // (optional) cleanup old buggy key so it doesn't confuse future debugging
//                     localStorage.removeItem("brandColor:last");

//                     // Fire and forget log event
//                     axios.post(`${baseURL}/logEvent`, {
//                         eventType: "Login",
//                         dashboardId: null,
//                         userId: decoded.adminId,
//                     });

//                     const redirectTimeout = 500;

//                     // Decide where to go based on role + features
//                     try {
//                         if (decoded.role === 0) {
//                             // SUPER ADMIN
//                             setTimeout(() => navigate("/dashboard/orgs"), redirectTimeout);
//                         } else if (decoded.role === 1) {
//                             // ADMIN → check features for Embed category
//                             const featureRes = await axios.get(
//                                 `${baseURL}/v1/features/user/features`
//                             );
//                             const featureData = featureRes.data || {};

//                             const embedRaw =
//                                 featureData && typeof featureData === "object"
//                                     ? featureData["Embed"] ?? featureData["embed"]
//                                     : undefined;

//                             const embedIsFalse = isCategoryEntirelyFalse(embedRaw);

//                             const targetPath = embedIsFalse
//                                 ? "/dashboard/settings/configure/databases"
//                                 : "/dashboard/settings/configure/biPlatforms";

//                             setTimeout(() => navigate(targetPath), redirectTimeout);
//                         } else if (decoded.role === 2) {
//                             // NORMAL USER
//                             setTimeout(
//                                 () => navigate("/dashboard/user-assets"),
//                                 redirectTimeout
//                             );
//                         }
//                     } catch (err) {
//                         console.error("Failed to fetch features on login redirect:", err);
//                         // Fallback to old default for admin
//                         if (decoded.role === 1) {
//                             setTimeout(
//                                 () => navigate("/dashboard/settings/configure/biPlatforms"),
//                                 redirectTimeout
//                             );
//                         }
//                     }
//                 }
//             })
//             .catch(function (error) {
//                 if (
//                     error.response?.data === "User not found" ||
//                     error.response?.data === "Password not set yet" ||
//                     error.response?.data === "Invalid Credentials"
//                 ) {
//                     const err = {};
//                     err.userNotFound = error.response.data;
//                     setFormError(err);
//                     setShowError(true);
//                     setDirectToLanding(false);
//                 }
//             });
//     };

//     return (
//         <div
//             className="min-h-screen flex items-center justify-center bg-white "
//             style={{ backgroundImage: `url(${blur2})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
//         >
//             <div
//                 className="
//           flex w-full max-w-[1100px] min-h-[550px]
//           rounded-2xl
//           bg-gray-600 bg-clip-padding backdrop-filter backdrop-blur bg-opacity-10 backdrop-saturate-100 backdrop-contrast-100 
//           overflow-hidden
//         "
//             >
//                 {/* LEFT COLUMN - Logo & Welcome */}
//                 <div className="w-1/2 flex flex-col items-center justify-center px-10 py-16">
//                     <div className="w-[250px] h-[250px] flex items-center justify-center mb-10">
//                         {loadingImg ? (
//                             <div className="w-[180px] h-[180px] bg-gray-200 rounded-xl" />
//                         ) : (
//                             <img
//                                 src={landingImg || Bg}
//                                 alt="Logo"
//                                 className="w-full h-full object-contain"
//                             />
//                         )}
//                     </div>
//                     <h1 className="text-3xl font-semibold text-gray-900 mb-3 text-center flex items-center justify-center gap-2">
//                         Welcome to EMBED AI
//                         <img
//                             src={Robot}
//                             alt="Robot icon"
//                             className="w-10 h-10 animate-bounce brightness-0"
//                         />
//                     </h1>
//                 </div>

//                 {/* Vertical Divider */}
//                 <div className="w-[2px] bg-white my-14 self-stretch" />

//                 {/* RIGHT COLUMN - Login Form */}
//                 <div className="w-1/2 px-10 py-16 flex flex-col justify-center">
//                     <div className="mb-8">
//                         <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-left">
//                             Log In
//                         </h2>
//                         <p className="text-sm text-gray-600 text-left">
//                             Enter your email and password to log in!
//                         </p>
//                     </div>

//                     {formError.userNotFound && (
//                         <div className="w-full p-3 mb-5 text-sm bg-red-50 border border-red-200 text-red-700 rounded-md flex items-center justify-center">
//                             <TbInfoCircle className="mr-2" size={18} />
//                             <span>{formError.userNotFound}</span>
//                         </div>
//                     )}

//                     <form onSubmit={logIn}>
//                         <div className="mb-5">
//                             <label
//                                 htmlFor="email"
//                                 className="block mb-2 text-sm font-medium text-gray-700"
//                             >
//                                 Email <span className="text-red-600">*</span>
//                             </label>
//                             <input
//                                 type="email"
//                                 name="email"
//                                 id="email"
//                                 value={userName}
//                                 onChange={handleChangeUsername}
//                                 placeholder="Enter email"
//                                 className="block w-full px-4 py-3 text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
//                             />
//                             {formError.userName && (
//                                 <div className="flex items-center mt-2 text-red-600 text-xs">
//                                     <TbInfoCircle className="mr-1" size={16} />
//                                     <span>{formError.userName}</span>
//                                 </div>
//                             )}
//                         </div>

//                         <div className="mb-4">
//                             <label
//                                 htmlFor="password"
//                                 className="block mb-2 text-sm font-medium text-gray-700"
//                             >
//                                 Password <span className="text-red-600">*</span>
//                             </label>
//                             <div className="relative">
//                                 <input
//                                     type={passwordVisible ? 'text' : 'password'}
//                                     name="password"
//                                     id="password"
//                                     value={password}
//                                     onChange={handleChangePassword}
//                                     placeholder="Enter password"
//                                     className="block w-full px-4 pr-12 py-3 text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
//                                 />
//                                 <button
//                                     type="button"
//                                     onClick={togglePasswordVisibility}
//                                     className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//                                 >
//                                     {passwordVisible ? (
//                                         <TbEyeOff size={20} />
//                                     ) : (
//                                         <TbEye size={20} />
//                                     )}
//                                 </button>
//                             </div>
//                             {formError.password && (
//                                 <div className="flex items-center mt-2 text-red-600 text-xs">
//                                     <TbInfoCircle className="mr-1" size={16} />
//                                     <span>{formError.password}</span>
//                                 </div>
//                             )}
//                         </div>

//                         <div className="flex justify-end mb-6">
//                             <Link
//                                 to="/reset-password"
//                                 className="text-xs text-gray-600 hover:text-blue-500 transition-colors"
//                             >
//                                 Forgot password?
//                             </Link>
//                         </div>

//                         <div className="mb-6">
//                             <button
//                                 type="submit"
//                                 className="w-full py-3 px-4 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-all shadow-md hover:shadow-lg"
//                             >
//                                 Log in
//                             </button>
//                         </div>
//                     </form>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default Login;




// Login.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCookies } from "react-cookie";
import jwt_decode from "jwt-decode";

import { baseURL } from "../../constants";

import Bg from "../../assets/Diacto-Logo.jpg";
import Robot from "../../assets/robot.png";
import blur2 from "../../assets/blur2.jpg";

import { TbEye, TbEyeOff, TbInfoCircle } from "../../icons/Icons.jsx";

import { applyBrandingToDocument } from "../branding/Branding.jsx";

// Helper: determine if a category is "entirely false"
// Works for:
//  - cat === false (backend collapsed category)
//  - cat is an object with all values false
const isCategoryEntirelyFalse = (cat) => {
    if (cat === false) return true;
    if (cat && typeof cat === "object") {
        const values = Object.values(cat);
        if (values.length === 0) return true;
        return values.every((v) => v === false);
    }
    return false;
};

const DEFAULT_BRAND_COLOR = "#4f46e5";
const BRAND_FONT_FALLBACK = "Google Sans Flex";

// These must match index.html preload script keys
const THEME_LAST_KEY = "brandTheme:last";
const THEME_KEY_FOR_ORG = (orgId) => (orgId ? `brandTheme:${orgId}` : null);

const normalizeHex = (v) => {
    const raw = String(v || "").trim();
    if (!raw) return "";
    return raw.startsWith("#") ? raw : `#${raw}`;
};

const isValidHex6 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());

const safeParseJson = (raw) => {
    try {
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
};

const loadCachedTheme = (orgId) => {
    const perOrgKey = THEME_KEY_FOR_ORG(orgId);
    const raw =
        (perOrgKey && localStorage.getItem(perOrgKey)) ||
        localStorage.getItem(THEME_LAST_KEY);

    if (!raw) return null;

    // New format (object)
    const parsed = safeParseJson(raw);
    if (parsed && typeof parsed === "object") {
        const primary = normalizeHex(parsed.primary || "");
        const fontFamily =
            typeof parsed.fontFamily === "string" && parsed.fontFamily.trim() !== ""
                ? parsed.fontFamily.trim()
                : BRAND_FONT_FALLBACK;

        return {
            primary: isValidHex6(primary) ? primary : "",
            fontFamily,
        };
    }

    // Old format (plain color string)
    const maybeColor = normalizeHex(raw);
    if (isValidHex6(maybeColor)) {
        return { primary: maybeColor, fontFamily: BRAND_FONT_FALLBACK };
    }

    return null;
};

const cacheTheme = ({ orgId, primary, fontFamily }) => {
    const perOrgKey = THEME_KEY_FOR_ORG(orgId);

    const payload = {
        primary: primary || DEFAULT_BRAND_COLOR,
        fontFamily: fontFamily || BRAND_FONT_FALLBACK,
        // index.html preload script can use vars if present; optional here.
        // vars: { "--brand-button-primary-bg": primary || DEFAULT_BRAND_COLOR }
    };

    const raw = JSON.stringify(payload);
    localStorage.setItem(THEME_LAST_KEY, raw);
    if (perOrgKey) localStorage.setItem(perOrgKey, raw);

    // (optional) cleanup old buggy key
    localStorage.removeItem("brandColor:last");
};

const buildAllowedAdminLandingPaths = (featureData) => {
    const embedRaw =
        featureData && typeof featureData === "object"
            ? featureData["Embed"] ?? featureData["embed"]
            : undefined;

    const aiChatRaw =
        featureData && typeof featureData === "object"
            ? featureData["AI Chat"] ?? featureData["AIChat"] ?? featureData["aiChat"]
            : undefined;

    const embedIsFalse = isCategoryEntirelyFalse(embedRaw);
    const aiChatIsFalse = isCategoryEntirelyFalse(aiChatRaw);

    const allowed = new Set([
        "DEFAULT",
        "/dashboard/settings/manage-users",
        "/dashboard/settings/manage-groups",
        "/dashboard/settings/branding",
        "/dashboard/settings/smtp-setup",
        "/dashboard/about",
    ]);

    if (!embedIsFalse) {
        allowed.add("/dashboard/settings/configure/biPlatforms");
        allowed.add("/dashboard/settings/dashboards");
    }

    if (!aiChatIsFalse) {
        allowed.add("/dashboard/settings/configure/databases");
        allowed.add("/dashboard/settings/datasets");
    }

    return allowed;
};

const resolveAdminLanding = async ({ orgId }) => {
    // Fetch both in parallel
    const [featureRes, brandingRes] = await Promise.all([
        axios.get(`${baseURL}/v1/features/user/features`),
        axios.get(`${baseURL}/getColorTheme`, { params: { org_id: orgId } }),
    ]);

    const featureData = featureRes.data || {};
    const savedNav = String(brandingRes?.data?.brandNavigation || "DEFAULT").trim();

    const allowed = buildAllowedAdminLandingPaths(featureData);

    // Use saved nav if valid
    if (savedNav && savedNav !== "DEFAULT" && allowed.has(savedNav)) {
        return savedNav;
    }

    // Otherwise default behavior (Configure)
    const embedRaw =
        featureData && typeof featureData === "object"
            ? featureData["Embed"] ?? featureData["embed"]
            : undefined;

    const embedIsFalse = isCategoryEntirelyFalse(embedRaw);

    const fallback = embedIsFalse
        ? "/dashboard/settings/configure/databases"
        : "/dashboard/settings/configure/biPlatforms";

    // Safety if fallback is not allowed due to features
    if (allowed.has(fallback)) return fallback;

    return "/dashboard/settings/manage-users";
};

const Login = () => {
    const [showError, setShowError] = useState(false);
    const [directToLanding, setDirectToLanding] = useState(false);
    const navigate = useNavigate();
    const [, setCookie] = useCookies(["auth"]);

    const [userName, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [formError, setFormError] = useState({});
    const [passwordVisible, setPasswordVisible] = useState(false);

    const [landingImg, setLandingImg] = useState(null);
    const [loadingImg, setLoadingImg] = useState(true);

    const togglePasswordVisibility = () => {
        setPasswordVisible(!passwordVisible);
    };

    const handleChangeUsername = (event) => {
        setUsername(event.target.value);
    };

    const handleChangePassword = (event) => {
        setPassword(event.target.value);
    };

    // Auto-login if token already present
    const handleLogin = async () => {
        const auth = localStorage.getItem("auth");
        if (!auth) return;

        try {
            const decoded = jwt_decode(auth);
            if (!decoded) return;

            const orgId = decoded?.organisationId || null;

            // ✅ Apply cached theme immediately (prevents flash)
            const cachedTheme = loadCachedTheme(orgId);
            if (cachedTheme?.primary) {
                applyBrandingToDocument(
                    cachedTheme.primary,
                    cachedTheme.fontFamily || BRAND_FONT_FALLBACK
                );
            } else {
                // If no cache, fetch once
                try {
                    const themeRes = await axios.get(`${baseURL}/getColorTheme`, {
                        params: { org_id: orgId },
                    });

                    const fromDb = normalizeHex(themeRes?.data?.colorTheme || "");
                    const primary = isValidHex6(fromDb) ? fromDb : DEFAULT_BRAND_COLOR;

                    const fontFromDbRaw = themeRes?.data?.brandFontFamily;
                    const fontFamily =
                        typeof fontFromDbRaw === "string" && fontFromDbRaw.trim() !== ""
                            ? fontFromDbRaw.trim()
                            : BRAND_FONT_FALLBACK;

                    applyBrandingToDocument(primary, fontFamily);
                    cacheTheme({ orgId, primary, fontFamily });
                } catch {
                    applyBrandingToDocument(DEFAULT_BRAND_COLOR, BRAND_FONT_FALLBACK);
                    cacheTheme({
                        orgId,
                        primary: DEFAULT_BRAND_COLOR,
                        fontFamily: BRAND_FONT_FALLBACK,
                    });
                }
            }

            const redirectTimeout = 200;

            if (decoded.role === 0) {
                // SUPER ADMIN
                setTimeout(() => navigate("/dashboard/orgs"), redirectTimeout);
            } else if (decoded.role === 1) {
                // ADMIN → respect saved brandNavigation if valid, else default behavior
                try {
                    const targetPath = await resolveAdminLanding({ orgId });
                    setTimeout(() => navigate(targetPath), redirectTimeout);
                } catch (err) {
                    console.error("Admin landing resolve failed (auto-login):", err);
                    setTimeout(
                        () => navigate("/dashboard/settings/configure/biPlatforms"),
                        redirectTimeout
                    );
                }
            } else if (decoded.role === 2) {
                // NORMAL USER
                setTimeout(() => navigate("/dashboard/user-assets"), redirectTimeout);
            }
        } catch (err) {
            console.error("Auto-login error:", err);
        }
    };

    useEffect(() => {
        handleLogin();

        const fetchLandingImage = async () => {
            try {
                const domain = window.location.hostname;
                const response = await axios.post(`${baseURL}/retrieveLandingPageImage`, {
                    domain,
                });

                if (response.data?.dataUrl) {
                    setLandingImg(response.data.dataUrl);
                }
            } catch (err) {
                console.error("Error fetching landing image:", err);
            } finally {
                setLoadingImg(false);
            }
        };

        fetchLandingImage();
    }, []);

    const logIn = (event) => {
        event.preventDefault();
        const err = {};

        if (!userName) err.userName = "Username is mandatory";
        if (!password) err.password = "Password is mandatory";

        if (Object.keys(err).length > 0) {
            setFormError(err);
            return;
        }

        const finalDomain = window.location.hostname;

        axios
            .post(`${baseURL}/login`, {
                domain: finalDomain,
                workEmail: userName,
                password: password,
            })
            .then(async function (response) {
                if (
                    response.data === "User not found" ||
                    response.data === "Password not set yet" ||
                    response.data === "Invalid Credentials"
                ) {
                    const e = {};
                    e.userNotFound = response.data;
                    setFormError(e);
                    setShowError(true);
                    setDirectToLanding(false);
                    return;
                }

                // ✅ success
                setFormError({});
                setShowError(false);
                setDirectToLanding(true);
                setCookie("auth", response.data, { path: "/" });

                const decoded = jwt_decode(response.data);
                localStorage.setItem("auth", response.data);

                const orgId = decoded?.organisationId || null;

                // ✅ Fetch branding once to apply immediately (color + font)
                let primary = DEFAULT_BRAND_COLOR;
                let fontFamily = BRAND_FONT_FALLBACK;

                try {
                    const themeRes = await axios.get(`${baseURL}/getColorTheme`, {
                        params: { org_id: orgId },
                    });

                    const fromDb = normalizeHex(themeRes?.data?.colorTheme || "");
                    primary = isValidHex6(fromDb) ? fromDb : DEFAULT_BRAND_COLOR;

                    const fontFromDbRaw = themeRes?.data?.brandFontFamily;
                    fontFamily =
                        typeof fontFromDbRaw === "string" && fontFromDbRaw.trim() !== ""
                            ? fontFromDbRaw.trim()
                            : BRAND_FONT_FALLBACK;
                } catch {
                    // ignore — keep defaults
                }

                applyBrandingToDocument(primary, fontFamily);
                cacheTheme({ orgId, primary, fontFamily });

                // Fire and forget log event
                axios.post(`${baseURL}/logEvent`, {
                    eventType: "Login",
                    dashboardId: null,
                    userId: decoded.adminId,
                });

                const redirectTimeout = 500;

                // ✅ Role-based redirect
                if (decoded.role === 0) {
                    // SUPER ADMIN
                    setTimeout(() => navigate("/dashboard/orgs"), redirectTimeout);
                } else if (decoded.role === 1) {
                    // ADMIN → respect saved brandNavigation if valid, else default behavior
                    try {
                        const targetPath = await resolveAdminLanding({ orgId });
                        setTimeout(() => navigate(targetPath), redirectTimeout);
                    } catch (err2) {
                        console.error("Admin landing resolve failed (login):", err2);
                        setTimeout(
                            () => navigate("/dashboard/settings/configure/biPlatforms"),
                            redirectTimeout
                        );
                    }
                } else if (decoded.role === 2) {
                    // NORMAL USER
                    setTimeout(() => navigate("/dashboard/user-assets"), redirectTimeout);
                }
            })
            .catch(function (error) {
                if (
                    error.response?.data === "User not found" ||
                    error.response?.data === "Password not set yet" ||
                    error.response?.data === "Invalid Credentials"
                ) {
                    const e = {};
                    e.userNotFound = error.response.data;
                    setFormError(e);
                    setShowError(true);
                    setDirectToLanding(false);
                } else {
                    console.error("Login error:", error);
                }
            });
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center bg-white"
            style={{
                backgroundImage: `url(${blur2})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            <div
                className="
          flex w-full max-w-[1100px] min-h-[550px]
          rounded-2xl
          bg-gray-600 bg-clip-padding backdrop-filter backdrop-blur bg-opacity-10 backdrop-saturate-100 backdrop-contrast-100 
          overflow-hidden
        "
            >
                {/* LEFT COLUMN - Logo & Welcome */}
                <div className="w-1/2 flex flex-col items-center justify-center px-10 py-16">
                    <div className="w-[250px] h-[250px] flex items-center justify-center mb-10">
                        {loadingImg ? (
                            <div className="w-[180px] h-[180px] bg-gray-200 rounded-xl" />
                        ) : (
                            <img
                                src={landingImg || Bg}
                                alt="Logo"
                                className="w-full h-full object-contain"
                            />
                        )}
                    </div>

                    <h1 className="text-3xl font-semibold text-gray-900 mb-3 text-center flex items-center justify-center gap-2">
                        Welcome to EMBED AI
                        <img
                            src={Robot}
                            alt="Robot icon"
                            className="w-10 h-10 animate-bounce brightness-0"
                        />
                    </h1>
                </div>

                {/* Vertical Divider */}
                <div className="w-[2px] bg-white my-14 self-stretch" />

                {/* RIGHT COLUMN - Login Form */}
                <div className="w-1/2 px-10 py-16 flex flex-col justify-center">
                    <div className="mb-8">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-left">
                            Log In
                        </h2>
                        <p className="text-sm text-gray-600 text-left">
                            Enter your email and password to log in!
                        </p>
                    </div>

                    {formError.userNotFound && (
                        <div className="w-full p-3 mb-5 text-sm bg-red-50 border border-red-200 text-red-700 rounded-md flex items-center justify-center">
                            <TbInfoCircle className="mr-2" size={18} />
                            <span>{formError.userNotFound}</span>
                        </div>
                    )}

                    <form onSubmit={logIn}>
                        <div className="mb-5">
                            <label
                                htmlFor="email"
                                className="block mb-2 text-sm font-medium text-gray-700"
                            >
                                Email <span className="text-red-600">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                id="email"
                                value={userName}
                                onChange={handleChangeUsername}
                                placeholder="Enter email"
                                className="block w-full px-4 py-3 text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
                            />
                            {formError.userName && (
                                <div className="flex items-center mt-2 text-red-600 text-xs">
                                    <TbInfoCircle className="mr-1" size={16} />
                                    <span>{formError.userName}</span>
                                </div>
                            )}
                        </div>

                        <div className="mb-4">
                            <label
                                htmlFor="password"
                                className="block mb-2 text-sm font-medium text-gray-700"
                            >
                                Password <span className="text-red-600">*</span>
                            </label>
                            <div className="relative">
                                <input
                                    type={passwordVisible ? "text" : "password"}
                                    name="password"
                                    id="password"
                                    value={password}
                                    onChange={handleChangePassword}
                                    placeholder="Enter password"
                                    className="block w-full px-4 pr-12 py-3 text-sm bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 outline-none transition-all focus:border-blue-400 focus:ring-2 focus:ring-blue-200"
                                />
                                <button
                                    type="button"
                                    onClick={togglePasswordVisibility}
                                    className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {passwordVisible ? <TbEyeOff size={20} /> : <TbEye size={20} />}
                                </button>
                            </div>
                            {formError.password && (
                                <div className="flex items-center mt-2 text-red-600 text-xs">
                                    <TbInfoCircle className="mr-1" size={16} />
                                    <span>{formError.password}</span>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end mb-6">
                            <Link
                                to="/reset-password"
                                className="text-xs text-gray-600 hover:text-blue-500 transition-colors"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <div className="mb-6">
                            <button
                                type="submit"
                                className="w-full py-3 px-4 text-base font-medium text-white bg-blue-500 rounded-md hover:bg-blue-600 transition-all shadow-md hover:shadow-lg"
                            >
                                Log in
                            </button>
                        </div>
                    </form>

                    {showError && !directToLanding ? null : null}
                </div>
            </div>
        </div>
    );
};

export default Login;
