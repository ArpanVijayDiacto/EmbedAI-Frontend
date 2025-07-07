// import { useEffect, useState } from "react";
// import { Outlet, useOutletContext, Link, useLocation } from "react-router-dom";

// const Settings = () => {
//   const [selectedTab, setSelectedTab] = useState("configureTab");
//   const [action, setAction] = useOutletContext();
//   const location = useLocation();

//   useEffect(() => {
//     setAction("Settings loaded");
//     switch (location.pathname) {
//       case "/dashboard/settings/configure":
//         setSelectedTab('configureTab');
//         navLogic(0);
//         break;
//       case "/dashboard/settings/manage-user":
//         setSelectedTab('manageUsersTab');
//         navLogic(100);
//         break;
//       case "/dashboard/settings/manage-group":
//         setSelectedTab('manageGroupsTab');
//         navLogic(200);
//         break;
//       case "/dashboard/settings/manage-dashboard":
//         setSelectedTab('dashboardsTab');
//         navLogic(300);
//         break;
//       default:
//         navLogic(0);
//         break;
//     }
//   }, [location.pathname]);

//   const navLogic = (d) => {
//     // const nav = document.querySelector(".js-nav");
//     // const slideRect = nav.querySelector(".nav__slider-rect");
//     // slideRect.style.transform = `translateX(${d}%)`;
//   };

//   return (
//     <div className="w-full px-4 pt-3 mb-3">
//       <div className="mb-3 pb-1">
//         <div className="flex items-center mb-2">
//           <label className="text-lg font-bold flex-1">Settings</label>
//         </div>

//         <div className="mb-2">
//           <nav className="relative">
//             <ul className="flex border-b border-gray-300">
//               <li className={`relative ${selectedTab === "configureTab" ? "border-b-2 border-blue-500" : ""}`}>
//                 <Link
//                   className={`block px-4 py-2 text-gray-700 hover:text-blue-500 ${selectedTab === "configureTab" ? "text-blue-500" : ""}`}
//                   onClick={() => setSelectedTab('configureTab')}
//                   to="/dashboard/settings/configure"
//                 >
//                   Configure
//                 </Link>
//               </li>

//               <li className={`relative ${selectedTab === "manageUsersTab" ? "border-b-2 border-blue-500" : ""}`}>
//                 <Link
//                   className={`block px-4 py-2 text-gray-700 hover:text-blue-500 ${selectedTab === "manageUsersTab" ? "text-blue-500" : ""}`}
//                   onClick={() => setSelectedTab('manageUsersTab')}
//                   to="/dashboard/settings/manage-user"
//                 >
//                   Manage Users
//                 </Link>
//               </li>

//               <li className={`relative ${selectedTab === "manageGroupsTab" ? "border-b-2 border-blue-500" : ""}`}>
//                 <Link
//                   className={`block px-4 py-2 text-gray-700 hover:text-blue-500 ${selectedTab === "manageGroupsTab" ? "text-blue-500" : ""}`}
//                   onClick={() => setSelectedTab('manageGroupsTab')}
//                   to="/dashboard/settings/manage-group"
//                 >
//                   Manage Groups
//                 </Link>
//               </li>

//               <li className={`relative ${selectedTab === "dashboardsTab" ? "border-b-2 border-blue-500" : ""}`}>
//                 <Link
//                   className={`block px-4 py-2 text-gray-700 hover:text-blue-500 ${selectedTab === "dashboardsTab" ? "text-blue-500" : ""}`}
//                   onClick={() => setSelectedTab('dashboardsTab')}
//                   to="/dashboard/settings/manage-dashboard"
//                 >
//                   Dashboards
//                 </Link>
//               </li>
//             </ul>
//             <div className="absolute bottom-0 left-0 w-full h-1 bg-blue-500 transform transition-transform duration-300" style={{ transform: `translateX(${selectedTab === 'configureTab' ? '0%' : selectedTab === 'manageUsersTab' ? '100%' : selectedTab === 'manageGroupsTab' ? '200%' : '300%'})` }}></div>
//           </nav>
//         </div>
//       </div>
//       <div className="border px-3 py-2 bg-white">
//         <Outlet context={[action, setAction]} />
//       </div>
//     </div>
//   );
// };

// export default Settings;
