// import React, { useEffect, useState } from "react";
// import Sidebar from "../sidebar/Sidebar";
// import { Outlet } from "react-router-dom";
// import { baseURL } from "../../constants";
// import axios from "axios";
// import { FeatureContext } from "../../context/FeatureContext";

// const Dashboard = ({ children }) => {
//   const [action, setAction] = useState(null);
//   const [reRenderSidebar, setReRenderSidebar] = useState(false);
//   const [featureContextValue, setFeatureContextValue] = useState(null);

//   useEffect(() => {
//     const fetchFeatureContext = async () => {
//       const featureContextResponse = await axios.get(
//         `${baseURL}/v1/features/user/features`
//       );

//       console.log("featureContextResponse", featureContextResponse);
//       setFeatureContextValue(featureContextResponse.data);
//     };
//     fetchFeatureContext();
//   }, []);

//   return (
//     <>
//       {featureContextValue && (
//         <FeatureContext.Provider value={featureContextValue}>

//           <div className="flex h-screen">
//             <Sidebar reRenderSidebar={reRenderSidebar} />
//             <div className="flex-1 overflow-y-auto  bg-white">
//               <Outlet context={[action, setAction, setReRenderSidebar]} />
//             </div>
//           </div>
//         </FeatureContext.Provider>
//       )}
//     </>
//   );
// };

// export default Dashboard;




import React, { useLayoutEffect, useState, useRef, useEffect } from "react";
import { Link, Outlet, useNavigate, useLocation, matchPath } from "react-router-dom";

import Sidebar from "../sidebar/Sidebar";
import axios from "axios";
import { baseURL } from "../../constants";
import { FeatureContext } from "../../context/FeatureContext";
import { useCookies } from "react-cookie";
import jwt_decode from "jwt-decode";

import {
  TbBell,
  TbSettings,
  TbLogout,
  TbUserCircle,
  TbMenu2,
  TbMenuDeep,
} from "../../icons/Icons.jsx";

/* assets */
import CompanyLogo from "../../assets/companyLogo.png";
import User from "../../assets/man.png";
import User2 from "../../assets/woman.png";
import User3 from "../../assets/orangeman.png";
import User4 from "../../assets/bussiness-man.png";

import { applyBrandingToDocument } from "../branding/Branding.jsx";

const Dashboard = () => {
  /* --- UI state (Navbar/Modal) ----------------------------------------- */
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  /* --- Context & Data Fetching State ----------------------------------- */
  const [action, setAction] = useState(null);
  const [featureContextValue, setFeatureContextValue] = useState(null);

  const [landingImg, setLandingImg] = useState(null);
  const [loadingImg, setLoadingImg] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  /* --- auth / cookies (for logout logging) ----------------------------- */
  const [cookies, , removeCookie] = useCookies(["auth"]);
  const decodedJwt = localStorage.getItem("auth")
    ? jwt_decode(localStorage.getItem("auth"))
    : null;

  const fullName = `${decodedJwt?.firstName ?? ""} ${decodedJwt?.lastName ?? ""
    }`;
  const oid = decodedJwt?.organisationId || null;



  const normalizeHex = (v) => {
    const raw = String(v || "").trim();
    if (!raw) return "";
    return raw.startsWith("#") ? raw : `#${raw}`;
  };

  const isValidHex6 = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim());

  /* sample notifications (restored) */
  const notifications = [
    { id: 1, user: "Sarah Joseph", avatar: User2, action: "shared", item: "Sales Dashboard", time: "10 min ago" },
    { id: 2, user: "Ron Weasley", avatar: User3, action: "added you to", item: "Marketing Team", time: "1 hour ago" },
    { id: 3, user: "Peter Parker", avatar: User4, action: "mentioned you", item: "Project Update", time: "2 hours ago" },
  ];

  /* --- Data Fetching Effect (from new file) ---------------------------- */
  useEffect(() => {
    const fetchFeatureContext = async () => {
      try {
        const featureContextResponse = await axios.get(`${baseURL}/v1/features/user/features`);
        setFeatureContextValue(featureContextResponse.data);
      } catch (error) {
        console.error("Failed to fetch feature context:", error);
      }
    };
    fetchFeatureContext();
  }, []);

  const DEFAULT_BRAND_COLOR = "#4f46e5";

  const THEME_LAST_KEY = "brandTheme:last";
  const THEME_KEY = oid ? `brandTheme:${oid}` : THEME_LAST_KEY;

  const readThemePrimary = (key) => {
    const raw = localStorage.getItem(key);
    if (!raw) return "";
    try {
      return JSON.parse(raw)?.primary || "";
    } catch {
      return "";
    }
  };

  useLayoutEffect(() => {
    // ✅ runs before paint (prevents visible flash)
    const cachedPrimary =
      readThemePrimary(THEME_KEY) || readThemePrimary("brandTheme:last");

    applyBrandingToDocument(cachedPrimary || DEFAULT_BRAND_COLOR);
  }, [oid]);

  useEffect(() => {
    let cancelled = false;

    const fetchAndApplyTheme = async () => {
      try {
        const res = await axios.get(`${baseURL}/getColorTheme`, {
          params: { org_id: oid },
        });

        const fromDb = normalizeHex(res?.data?.colorTheme || "");
        const primary = isValidHex6(fromDb) ? fromDb : DEFAULT_BRAND_COLOR;

        if (!cancelled) {
          applyBrandingToDocument(primary);

          // ✅ store in the SAME format index.html reads
          const payload = JSON.stringify({ primary });
          localStorage.setItem(THEME_KEY, payload);
          localStorage.setItem("brandTheme:last", payload);
        }
      } catch {
        // keep whatever is already applied (cached/default)
      }
    };

    if (oid) fetchAndApplyTheme();
    return () => { cancelled = true; };
  }, [oid]);

  useEffect(() => {


    const fetchLandingImage = async () => {
      try {
        const domain = window.location.hostname;
        const response = await axios.post(`${baseURL}/retrieveLandingPageImage`, {
          domain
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

  useEffect(() => {
    const pathname = location.pathname;

    const shouldAutoCollapse =
      !!matchPath("/dashboard/settings/datasets/view/:id", pathname) ||
      !!matchPath("/dashboard/settings/dashboards/view-dashboard/:id/:dashboardPlatform", pathname);
    !!matchPath("/dashboard/settings/branding", pathname);

    // Collapse only if it's currently open
    if (shouldAutoCollapse) {
      setIsSidebarCollapsed(true);
    }
  }, [location.pathname]);

  //   useEffect(() => {
  //   const pathname = location.pathname;

  //   const shouldAutoCollapse =
  //     !!matchPath("/dashboard/settings/datasets/view/:id", pathname);

  //   if (shouldAutoCollapse) {
  //     setIsSidebarCollapsed(true);
  //   }
  // }, [location.pathname]);



  /* --- logout & view profile logic (from old sidebar) ------------------ */
  const signOut = () => {
    axios
      .post(`${baseURL}/logEvent`, {
        eventType: "Logout",
        dashboardId: null,
        userId: decodedJwt?.adminId,
      })
      .finally(() => {
        removeCookie("auth");
        localStorage.removeItem("auth");
        navigate("/");
      });
  };

  const openLogoutModal = () => setIsLogoutModalOpen(true);

  /* clicks outside dropdowns */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setIsDropdownOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setIsNotificationOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  /* --- render ---------------------------------------------------------- */
  // return (
  //   <>
  //     {/* Context Provider and conditional render from new file */}
  //     {featureContextValue && (
  //       <FeatureContext.Provider value={featureContextValue}>
  //         {/* Layout structure from original file */}
  //         <div className="flex flex-col h-screen">
  //           {/* ─────────────────── Navbar ─────────────────── */}
  //           <nav className="bg-white border-b px-4 py-2 flex items-center justify-between h-12">
  //             {/* left: burger + logo + welcome text */}
  //             <div className="flex items-center">
  //               <button
  //                 onClick={() => setIsSidebarCollapsed((prev) => !prev)}
  //                 className="mr-4 p-2 rounded-sm hover:bg-gray-100 transition-colors"
  //               >
  //                 <TbMenu2 className="w-5 h-5" />
  //               </button>
  //               <img src={CompanyLogo} alt="Company logo" className="h-7 w-auto" />
  //               <span className="ml-3 font-medium text-gray-700 hidden sm:inline">Welcome User</span>
  //             </div>

  //             {/* right: actions */}
  //             <div className="flex items-center gap-2">
  //               {/* notifications */}
  //               <div ref={notifRef} className="relative">
  //                 <button
  //                   onClick={(e) => {
  //                     e.stopPropagation();
  //                     setIsNotificationOpen((prev) => !prev);
  //                   }}
  //                   className="p-2 rounded-full hover:bg-gray-100 relative"
  //                 >
  //                   <TbBell className="w-5 h-5" />
  //                   <span className="absolute -top-0 -right-0 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">
  //                     {notifications.length}
  //                   </span>
  //                 </button>

  //                 {/* dropdown */}
  //                 <div
  //                   className={`absolute right-0 top-full mt-2 w-72 origin-top-right bg-white rounded-md shadow-xl transition-all z-50
  //                     ${isNotificationOpen
  //                       ? "opacity-100 translate-y-0"
  //                       : "pointer-events-none opacity-0 -translate-y-2"
  //                     }`}
  //                 >
  //                   <div className="px-4 py-2 border-b">
  //                     <h3 className="text-sm font-medium">Notifications</h3>
  //                   </div>
  //                   <div className="max-h-64 overflow-y-auto">
  //                     {notifications.map((n) => (
  //                       <div key={n.id} className="flex items-start px-4 py-3 hover:bg-gray-50 border-b last:border-0">
  //                         <img src={n.avatar} alt={n.user} className="h-8 w-8 rounded-full mr-3" />
  //                         <p className="text-sm text-gray-800 flex-1">
  //                           <span className="font-medium">{n.user}</span>&nbsp;
  //                           {n.action}&nbsp;
  //                           <span className="font-medium">"{n.item}"</span>
  //                           <br />
  //                           <span className="text-xs text-gray-500">{n.time}</span>
  //                         </p>
  //                       </div>
  //                     ))}
  //                   </div>
  //                   <div className="border-t px-4 py-2">
  //                     <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
  //                       View all notifications
  //                     </button>
  //                   </div>
  //                 </div>
  //               </div>

  //               {/* settings (placeholder) */}
  //               <Link to="/settings" className="p-2 rounded-full hover:bg-gray-100">
  //                 <TbSettings className="w-5 h-5" />
  //               </Link>

  //               {/* profile */}
  //               <div ref={profileRef} className="relative flex items-center pl-2">
  //                 <button
  //                   onClick={(e) => {
  //                     e.stopPropagation();
  //                     setIsDropdownOpen((prev) => !prev);
  //                   }}
  //                   className="rounded-full hover:ring-2 hover:ring-blue-100 focus:outline-none"
  //                   aria-haspopup="menu"
  //                   aria-expanded={isDropdownOpen}
  //                 >
  //                   <img src={User} alt="avatar" className="h-8 w-8 rounded-full cursor-pointer" />
  //                 </button>

  //                 {/* FIX: open directly below the icon (top-full right-0 mt-2), keep clicks inside */}
  //                 <div
  //                   onClick={(e) => e.stopPropagation()}
  //                   className={`absolute right-0 top-full mt-2 w-48 origin-top-right bg-white rounded-md shadow-xl transition-all z-50
  //                     ${isDropdownOpen
  //                       ? "opacity-100 translate-y-0"
  //                       : "pointer-events-none opacity-0 -translate-y-2"
  //                     }`}
  //                 >
  //                   <button
  //                     onClick={() => {
  //                       setIsDropdownOpen(false);
  //                       navigate("/profile"); // or open a modal if you prefer
  //                     }}
  //                     className="flex w-full items-center px-3 py-3 text-sm text-gray-800 hover:bg-gray-100"
  //                   >
  //                     <TbUserCircle className="w-5 h-5 mr-2" /> View&nbsp;Profile
  //                   </button>
  //                   <button
  //                     onClick={() => {
  //                       setIsDropdownOpen(false);
  //                       openLogoutModal();
  //                     }}
  //                     className="flex w-full items-center px-3 py-3 text-sm text-gray-800 hover:bg-gray-100"
  //                   >
  //                     <TbLogout className="w-5 h-5 mr-2" /> Logout
  //                   </button>
  //                 </div>
  //               </div>
  //             </div>
  //           </nav>

  //           {/* ─────────────────── Main area ─────────────────── */}
  //           <div className="flex flex-1 overflow-hidden">
  //             <Sidebar
  //               isCollapsed={isSidebarCollapsed}
  //               setIsCollapsed={setIsSidebarCollapsed}
  //               onLogout={openLogoutModal}
  //             />
  //             <div className="flex-1 overflow-y-scroll bg-white">
  //               <Outlet context={[action, setAction]} />
  //             </div>
  //           </div>

  //           {/* ─────────────────── Logout modal ─────────────────── */}
  //           {isLogoutModalOpen && (
  //             <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
  //               <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
  //                 <h2 className="text-lg font-semibold mb-4">Logout Confirmation</h2>
  //                 <p className="text-sm text-gray-600 mb-6">Are you sure you want to log out?</p>
  //                 <div className="flex justify-end gap-3">
  //                   <button
  //                     onClick={signOut}
  //                     className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-md text-sm"
  //                   >
  //                     Logout
  //                   </button>
  //                   <button
  //                     onClick={() => setIsLogoutModalOpen(false)}
  //                     className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm"
  //                   >
  //                     Cancel
  //                   </button>
  //                 </div>
  //               </div>
  //             </div>
  //           )}
  //         </div>
  //       </FeatureContext.Provider>
  //     )}
  //   </>
  // );

  return (
    <>
      {featureContextValue && (
        <FeatureContext.Provider value={featureContextValue}>
          <div className="flex flex-col h-screen">
            {/* ─────────────────── Navbar (fixed) ─────────────────── */}
            <nav className="fixed top-0 inset-x-0 z-40 bg-white border-b px-4 py-2 flex items-center justify-between h-12">
              {/* left: burger + logo + welcome text */}
              <div className="flex items-center">
                <button
                  onClick={() => setIsSidebarCollapsed((prev) => !prev)}
                  className="mr-4 p-2 rounded-md hover:bg-gray-100 transition-all duration-300 ease-in-out flex items-center justify-center"
                >
                  {/* Smooth crossfade between TbMenuDeep (open) and TbMenu2 (collapsed) */}
                  <span className="relative inline-flex items-center justify-center">
                    {/* Shown when sidebar is expanded (not collapsed) */}
                    <TbMenuDeep
                      className={`w-5 h-5 transform transition-all duration-300 ease-in-out absolute
        ${isSidebarCollapsed
                          ? "opacity-0 -translate-x-1 scale-75"
                          : "opacity-100 translate-x-0 scale-100"
                        }`}
                    />
                    {/* Shown when sidebar is collapsed */}
                    <TbMenu2
                      className={`w-5 h-5 transform transition-all duration-300 ease-in-out
        ${isSidebarCollapsed
                          ? "opacity-100 translate-x-0 scale-100"
                          : "opacity-0 translate-x-1 scale-75"
                        }`}
                    />
                  </span>
                </button>

                {loadingImg ? (
                  <div className="h-7 w-7 bg-gray-200 animate-pulse rounded-md"></div>
                ) : (
                  <img src={landingImg || CompanyLogo} alt="Company logo" className="h-7 w-auto" />
                )}

                {/* Vertical divider */}
                <div className="h-6 w-px bg-gray-300 mx-4"></div>

                {/* Welcome text block */}
                <div className="hidden sm:flex flex-col">
                  <span className="flex items-center gap-1 text-sm 2xl:text-base font-medium text-gray-800 capitalize">
                    Welcome, {fullName || "User"}!
                    <span className="text-lg leading-none">👋</span>
                  </span>
                </div>
              </div>

              {/* right: actions */}
              <div className="flex items-center gap-2">
                {/* notifications */}
                <div ref={notifRef} className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsNotificationOpen((prev) => !prev);
                    }}
                    className="p-2 rounded-full hover:bg-gray-100 relative transition-colors duration-200"
                  >
                    <TbBell className="w-5 h-5" />
                    <span className="absolute -top-0 -right-0 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">
                      {notifications.length}
                    </span>
                  </button>

                  {/* dropdown */}
                  <div
                    className={`absolute right-0 top-full mt-2 w-72 origin-top-right bg-white rounded-md shadow-xl transition-all duration-200 z-50
                    ${isNotificationOpen
                        ? "opacity-100 translate-y-0"
                        : "pointer-events-none opacity-0 -translate-y-2"
                      }`}
                  >
                    <div className="px-4 py-2 border-b">
                      <h3 className="text-sm font-normal">Notifications</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className="flex items-start px-4 py-3 hover:bg-gray-50 border-b last:border-0"
                        >
                          <img src={n.avatar} alt={n.user} className="h-8 w-8 rounded-full mr-3" />
                          <p className="text-sm text-gray-800 flex-1">
                            <span className="font-normal">{n.user}</span>&nbsp;
                            {n.action}&nbsp;
                            <span className="font-normal">"{n.item}"</span>
                            <br />
                            <span className="text-xs text-gray-500">{n.time}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="border-t px-4 py-2">
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-normal">
                        View all notifications
                      </button>
                    </div>
                  </div>
                </div>

                {/* settings */}
                <Link to="/settings" className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200">
                  <TbSettings className="w-5 h-5" />
                </Link>

                {/* profile */}
                <div ref={profileRef} className="relative flex items-center pl-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsDropdownOpen((prev) => !prev);
                    }}
                    className="rounded-full hover:ring-2 hover:ring-blue-100 focus:outline-none transition-all duration-200"
                    aria-haspopup="menu"
                    aria-expanded={isDropdownOpen}
                  >
                    <img src={User} alt="avatar" className="h-8 w-8 rounded-full cursor-pointer" />
                  </button>

                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute right-0 top-full mt-2 w-48 origin-top-right bg-white rounded-md shadow-xl transition-all duration-200 z-50 
                    ${isDropdownOpen
                        ? "opacity-100 translate-y-0"
                        : "pointer-events-none opacity-0 -translate-y-2"
                      }`}
                  >
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        navigate("/profile");
                      }}
                      className="flex w-full items-center px-3 py-3 text-sm text-gray-800 hover:bg-gray-100"
                    >
                      <TbUserCircle className="w-4 h-4 mr-2" /> View Profile
                    </button>
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        openLogoutModal();
                      }}
                      className="flex w-full items-center px-3 py-3 text-sm text-gray-800 hover:bg-gray-100"
                    >
                      <TbLogout className="w-4 h-4 mr-2" /> Logout
                    </button>
                  </div>
                </div>
              </div>
            </nav>

            {/* ─────────────────── Main area (sidebar + content) ─────────────────── */}
            {/* pt-12 to sit below fixed navbar */}
            <div className="flex flex-1 pt-12 overflow-hidden ">
              {/* Sidebar stays fixed in place; only the content scrolls */}
              <Sidebar
                isCollapsed={isSidebarCollapsed}
                setIsCollapsed={setIsSidebarCollapsed}
                onLogout={openLogoutModal}
              />

              {/* Only this area scrolls vertically */}
              {/* <div className="flex-1 bg-white">
                <Outlet context={[action, setAction]} />
              </div> */}
              <div className="flex-1 min-w-0 overflow-hidden bg-white">
                <Outlet context={[action, setAction]} />
              </div>

            </div>

            {/* ─────────────────── Logout modal ─────────────────── */}
            {isLogoutModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
                  <h2 className="text-lg font-semibold mb-4">Logout Confirmation</h2>
                  <p className="text-sm text-gray-600 mb-6">Are you sure you want to log out?</p>
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={signOut}
                      className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-md text-sm"
                    >
                      Logout
                    </button>
                    <button
                      onClick={() => setIsLogoutModalOpen(false)}
                      className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-md text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </FeatureContext.Provider>
      )}
    </>
  );

};

export default Dashboard;
