import { React, useState } from 'react';
import './App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import jwt_decode from 'jwt-decode';
import axios from 'axios';
import { useCookies } from "react-cookie";
import { SnackbarProvider } from 'notistack';

import Login from './Components/userLogin/Login.jsx';
import ResetPassword from './Components/userLogin/ResetPassword.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import Dashboard from './Components/dashboard/Dashboard.jsx';
import Configure from './Components/configure/Configure.jsx';
import Sidebar from './Components/sidebar/Sidebar.jsx';
import toast, { Toaster } from 'react-hot-toast';
import ManageUsers from './Components/manage-users/ManageUsers.jsx';
import EditUsers from './Components/edit-user/EditUsers.jsx';
import ManageGroups from './Components/manage-groups/ManageGroups.jsx';
import EditGroups from './Components/edit-group/EditGroups.jsx';
import DashboardTab from './Components/configure/DashboardTab.jsx';
// import ViewDashboard from './Components/view-dashboard/ViewDashboard.jsx';
import Branding from './Components/branding/Branding.jsx';
import About from './Components/about/About.jsx';
import SmtpSetup from './Components/smtpSetup/SmtpSetup.jsx';
import { ThemeProvider } from './ThemeContext.jsx'; // Import ThemeProvide
import UserDashboard from './Components/UserDashboard/UserDashboard.jsx';
import OrgsList from './Components/orgsList/OrgsList.jsx';
import OrgEdit from './Components/orgsList/OrgEdit.jsx';
import ViewAnalyticsDashboard from './Components/viewAnalytics/ViewAnalyticsDashboard.jsx';
import Interact from './Components/interact/Interact.jsx';
import UsersDashboardTab from './Components/users/UsersDashboardTab.jsx';
import PrivacyPolicy from './Components/privacyPolicy/PrivacyPolicy.jsx';
import ContactUs from './Components/contactus/ContactUs.jsx';
import DatasetDetails from './Components/dataset-details/DatasetDetails.jsx';
import SessionExpiredModal from './Components/session-modal/SessionExpiredModal.jsx';
import Assets from './Components/assets/Assets.jsx';
import ViewDashboard from './Components/viewDashboard/ViewDashboard.jsx';


const App = () => {

  const [cookies, setCookie, removeCookie] = useCookies(["auth"]);
  const [user, setUser] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const assignUser = (user) => {
    setUser(user);
  };


  axios.interceptors.request.use(
    (config) => {
      //  console.log("interceptor called");
      // Add configurations here
      const token = localStorage.getItem("auth");
      if (token) {
        config.headers.accessToken = token;
      }
      return config;
    },
    (err) => {
      return Promise.reject(err);
    }
  );

  axios.interceptors.response.use(function onFulfilled(response) {
    // Any status code that lie within the range of 2xx cause this function to trigger
    // Do something with response data
    return response;
  }, function onRejected(error) {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error

    if (error.response.status === 401) {
      setSessionExpired(true)
    }
    return Promise.reject(error);
  });

  

  return (
    <SnackbarProvider
      maxSnack={3}
      autoHideDuration={2000}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
    >
      <Router>
        <Toaster position="top-center" autoClose={5000} hideProgressBar={false} />
        <Routes>
          {/* Routes not wrapped with ThemeProvider */}
          <Route path="/" element={<Login assignUser={assignUser} />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/support" element={<ContactUs />} />

          {/* Routes wrapped with ThemeProvider */}
          <Route
            path="/dashboard/*"
            element={
              <ProtectedRoute user={user}>
                <ThemeProvider>
                  <Dashboard />
                </ThemeProvider>
              </ProtectedRoute>
            }
          >
            {/* Users (role===2) landing: /dashboard -> /dashboard/user-assets */}
            <Route
              index
              element={(() => {
                try {
                  const role = jwt_decode(localStorage.getItem("auth"))?.role;
                  return role === 2 ? <Navigate to="user-assets" replace /> : null;
                } catch {
                  return null;
                }
              })()}
            />

            {/* Configure - same wrapper, different section body */}
            <Route
              path="settings/configure"
              element={<Configure section="biPlatforms" />}
            />
            <Route
              path="settings/configure/biPlatforms"
              element={<Configure section="biPlatforms" />}
            />
            <Route
              path="settings/configure/databases"
              element={<Configure section="databases" />}
            />

            <Route path="settings/manage-users" element={<ManageUsers />} />
            <Route path="settings/manage-groups" element={<ManageGroups />} />
            <Route path="settings/branding" element={<Branding />} />



            <Route
              path="settings/manage-users/edit-users/:userId"
              element={<EditUsers />}
            />
            <Route
              path="settings/manage-groups/edit-groups/:groupId"
              element={<EditGroups />}
            />
            <Route path="settings/smtp-setup" element={<SmtpSetup />} />

            {/* 🔹 NEW: split Assets into Dashboards / Datasets */}
            {/* Assets - same wrapper, different section body */}
            <Route
              path="settings/dashboards"
              element={<Assets section="dashboards" />}
            />
            <Route
              path="settings/datasets"
              element={<Assets section="datasets" />}
            />


            <Route
              path="settings/add-assets"
              element={<Assets section="dashboards" />}
            />


            <Route
              path="settings/dashboards/view-dashboard/:id/:dashboardPlatform"

              element={<ViewDashboard />}
            />
            <Route path="about" element={<About />} />
            <Route path="user-assets" element={<UsersDashboardTab />} />
            <Route path="orgs" element={<OrgsList />} />
            <Route path="orgs/:orgId" element={<OrgEdit />} />
            <Route
              path="view-analytics-dashboard"
              element={<ViewAnalyticsDashboard />}
            />
            <Route
              path="settings/datasets/view/:id"
              element={<DatasetDetails />}
            />

            <Route path="interact" element={<Interact />} />
          </Route>
        </Routes>

        {sessionExpired && (
          <SessionExpiredModal setSessionExpired={setSessionExpired} />
        )}
      </Router>
    </SnackbarProvider>
  );


};

export default App;


//////////////////////////////////////////////////////
///////// Full Screen Layout Version /////////////
//////////////////////////////////////////////////////


// import { React, useState } from 'react';
// import './App.css';
// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import jwt_decode from 'jwt-decode';
// import axios from 'axios';
// import { useCookies } from "react-cookie";
// import { SnackbarProvider } from 'notistack';

// import Login from './Components/userLogin/Login.jsx';
// import ResetPassword from './Components/userLogin/ResetPassword.jsx';
// import ProtectedRoute from './ProtectedRoute.jsx';
// import Dashboard from './Components/dashboard/Dashboard.jsx';
// import Configure from './Components/configure/Configure.jsx';
// import toast, { Toaster } from 'react-hot-toast';
// import ManageUsers from './Components/manage-users/ManageUsers.jsx';
// import EditUsers from './Components/edit-user/EditUsers.jsx';
// import ManageGroups from './Components/manage-groups/ManageGroups.jsx';
// import EditGroups from './Components/edit-group/EditGroups.jsx';
// import ViewDashboard from './Components/view-dashboard/ViewDashboard.jsx';
// import About from './Components/about/About.jsx';
// import SmtpSetup from './Components/smtpSetup/SmtpSetup.jsx';
// import { ThemeProvider } from './ThemeContext.jsx';
// import OrgsList from './Components/orgsList/OrgsList.jsx';
// import OrgEdit from './Components/orgsList/OrgEdit.jsx';
// import ViewAnalyticsDashboard from './Components/viewAnalytics/ViewAnalyticsDashboard.jsx';
// import Interact from './Components/interact/Interact.jsx';
// import UsersDashboardTab from './Components/users/UsersDashboardTab.jsx';
// import PrivacyPolicy from './Components/privacyPolicy/PrivacyPolicy.jsx';
// import ContactUs from './Components/contactus/ContactUs.jsx';
// import DatasetDetails from './Components/dataset-details/DatasetDetails.jsx';
// import SessionExpiredModal from './Components/session-modal/SessionExpiredModal.jsx';
// import Assets from './Components/assets/Assets.jsx';

// // ✅ NEW fullscreen layout
// import FullscreenLayout from './Components/dashboard/FullscreenLayout.jsx';

// const App = () => {
//   const [cookies, setCookie, removeCookie] = useCookies(["auth"]);
//   const [user, setUser] = useState(null);
//   const [sessionExpired, setSessionExpired] = useState(false);

//   const assignUser = (user) => {
//     setUser(user);
//   };

//   axios.interceptors.request.use(
//     (config) => {
//       const token = localStorage.getItem("auth");
//       if (token) {
//         config.headers.accessToken = token;
//       }
//       return config;
//     },
//     (err) => Promise.reject(err)
//   );

//   axios.interceptors.response.use(
//     function onFulfilled(response) {
//       return response;
//     },
//     function onRejected(error) {
//       if (error?.response?.status === 401) {
//         setSessionExpired(true);
//       }
//       return Promise.reject(error);
//     }
//   );

//   return (
//     <SnackbarProvider
//       maxSnack={3}
//       autoHideDuration={2000}
//       anchorOrigin={{ vertical: "top", horizontal: "center" }}
//     >
//       <Router>
//         <Toaster position="top-center" autoClose={5000} hideProgressBar={false} />

//         <Routes>
//           {/* Routes not wrapped with ThemeProvider */}
//           <Route path="/" element={<Login assignUser={assignUser} />} />
//           <Route path="/reset-password" element={<ResetPassword />} />
//           <Route path="/privacy-policy" element={<PrivacyPolicy />} />
//           <Route path="/support" element={<ContactUs />} />

//           {/* ✅ FULLSCREEN ROUTE (no Sidebar/Navbar) */}
//           <Route
//             path="/dashboard/settings/dashboards/view-dashboard/:id/:dashboardPlatform"
//             element={
//               <ProtectedRoute user={user}>
//                 <ThemeProvider>
//                   <FullscreenLayout />
//                 </ThemeProvider>
//               </ProtectedRoute>
//             }
//           >
//             <Route index element={<ViewDashboard />} />
//           </Route>

//           {/* Normal dashboard layout routes */}
//           <Route
//             path="/dashboard/*"
//             element={
//               <ProtectedRoute user={user}>
//                 <ThemeProvider>
//                   <Dashboard />
//                 </ThemeProvider>
//               </ProtectedRoute>
//             }
//           >
//             {/* Users (role===2) landing: /dashboard -> /dashboard/user-assets */}
//             <Route
//               index
//               element={(() => {
//                 try {
//                   const role = jwt_decode(localStorage.getItem("auth"))?.role;
//                   return role === 2 ? <Navigate to="user-assets" replace /> : null;
//                 } catch {
//                   return null;
//                 }
//               })()}
//             />

//             {/* Configure */}
//             <Route path="settings/configure" element={<Configure section="biPlatforms" />} />
//             <Route path="settings/configure/biPlatforms" element={<Configure section="biPlatforms" />} />
//             <Route path="settings/configure/databases" element={<Configure section="databases" />} />

//             <Route path="settings/manage-users" element={<ManageUsers />} />
//             <Route path="settings/manage-groups" element={<ManageGroups />} />
//             <Route path="settings/manage-users/edit-users/:userId" element={<EditUsers />} />
//             <Route path="settings/manage-groups/edit-groups/:groupId" element={<EditGroups />} />
//             <Route path="settings/smtp-setup" element={<SmtpSetup />} />

//             {/* Assets */}
//             <Route path="settings/dashboards" element={<Assets section="dashboards" />} />
//             <Route path="settings/datasets" element={<Assets section="datasets" />} />
//             <Route path="settings/add-assets" element={<Assets section="dashboards" />} />

//             {/* ❌ REMOVED from here:
//                 path="settings/dashboards/view-dashboard/:id/:dashboardPlatform"
//                 element={<ViewDashboard />}
//             */}

//             <Route path="about" element={<About />} />
//             <Route path="user-assets" element={<UsersDashboardTab />} />
//             <Route path="orgs" element={<OrgsList />} />
//             <Route path="orgs/:orgId" element={<OrgEdit />} />
//             <Route path="view-analytics-dashboard" element={<ViewAnalyticsDashboard />} />
//             <Route path="settings/datasets/view/:id" element={<DatasetDetails />} />
//             <Route path="interact" element={<Interact />} />
//           </Route>
//         </Routes>

//         {sessionExpired && (
//           <SessionExpiredModal setSessionExpired={setSessionExpired} />
//         )}
//       </Router>
//     </SnackbarProvider>
//   );
// };

// export default App;
