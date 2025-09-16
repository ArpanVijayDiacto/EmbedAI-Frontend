  import React, { useState, useRef, useEffect } from "react";
  import CompanyLogo from "../../assets/companyLogo.png";
  import tableauLogo from "../../assets/tableau.png";
  import powerbiLogo from "../../assets/powerbi.png";
  import domoLogo from "../../assets/domo.png";
  import axios from "axios";
  import { useCookies } from "react-cookie";
  import jwt_decode from "jwt-decode";
  import toast from "react-hot-toast";

  import userIcon from "../../assets/user.png";
  import { baseURL } from "../../constants.js";

  import {
    LuLayoutDashboard,
    LuChevronsLeft,
    LuChevronsRight,
    LuUser,
  } from "react-icons/lu";
  import {
    IoAnalytics,
    IoSettingsOutline,
    IoTicketOutline,
    IoSearchOutline,
    IoInformationCircleOutline,
    IoClose,
  } from "react-icons/io5";
  import { PiPaintBucket, PiWrench } from "react-icons/pi";
  import { HiOutlineUsers } from "react-icons/hi2";
  import {
    MdOutlineDashboardCustomize,
    MdOutlineAttachEmail,
  } from "react-icons/md";
  import { FiEdit } from "react-icons/fi";
  import { BsPersonCircle } from "react-icons/bs";
  import { TbLogout2 } from "react-icons/tb";

  import { Tooltip } from "react-tooltip";
  import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
  import { useDebounce } from "use-debounce";

  import { useTheme } from "../../ThemeContext.jsx";

  //───────────────────────────────────────────────────────────────
  //  Helpers / constants
  //───────────────────────────────────────────────────────────────
  const ROLES = { SUPER: 0, ADMIN: 1, USER: 2 };

  //───────────────────────────────────────────────────────────────
  const Sidebar = ({ reRenderSidebar }) => {
    const navigate = useNavigate();
    const locationName = useLocation();
    const { userId, groupId, dashboardPlatform, id } = useParams();
    const [cookies, , removeCookie] = useCookies(["auth"]);
    const { selectedColor, setSelectedColor, previewColor, setPreviewColor } =
      useTheme();

    //── Auth & role (LOCKED on first render) ─────────────────────
    const decodedJwt = localStorage.getItem("auth")
      ? jwt_decode(localStorage.getItem("auth"))
      : null;
    const [currentRole] = useState(decodedJwt?.role ?? ROLES.USER); // 0 |1 |2  (frozen)
    const fullName = `${decodedJwt?.firstName ?? ""} ${decodedJwt?.lastName ?? ""
      }`;
    const workEmail = decodedJwt?.workEmail;

    //──────────────────────── top-level UI state ─────────────────
    const [isSecondarySidebarOpen, setIsSecondarySidebarOpen] = useState(true);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [activeSubTab, setActiveSubTab] = useState("");
    const [searchText, setSearchText] = useState("");
    const [debouncedSearchText] = useDebounce(searchText, 300);
    const [profileImage, setProfileImage] = useState(userIcon);

    //── Profile dropdown / modal / logout ───────────────────────
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const openProfileModal = () => setIsProfileModalOpen(true);
    const closeProfileModal = () => setIsProfileModalOpen(false);

    //────────────────────── User Profile states ─────────────────
    const [profileTab, setProfileTab] = useState("userProfile"); // or 'assignedDashboardsAndGroups'
    const [editMode, setEditMode] = useState(false);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [jobTitle, setJobTitle] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [department, setDepartment] = useState("");
    const [location, setLocation] = useState("");
    const [formError, setFormError] = useState({});

    const [dashboardList, setDashboardList] = useState([]);
    const [groups, setGroups] = useState([]);
    const [logo, setLogo] = useState("");

    // snapshot for requests
    const userDetails = {
      adminId: decodedJwt?.adminId,
      organisationId: decodedJwt?.organisationId,
      role: decodedJwt?.role,
    };

    const token = localStorage.getItem("auth");
    const decoded = jwt_decode(token);
    const orgId = decoded.organisationId;

    useEffect(() => {
      setSearchText("");
    }, [activeTab]);

    //──────────────────────── Menus ──────────────────────────────
    const primaryMenu = [
      {
        id: "dashboard",
        icon: LuLayoutDashboard,
        label: "Dashboard",
        roles: [ ROLES.ADMIN, ROLES.USER],
      },
      {
        id: "settings",
        icon: IoSettingsOutline,
        label: "Settings",
        roles: [ ROLES.ADMIN],
      },
      // {
      //     id: 'about', icon: IoInformationCircleOutline, label: 'About',
      //     roles: [ROLES.SUPER, ROLES.ADMIN, ROLES.USER]
      // },
      {
        id: "manage",
        icon: IoSettingsOutline,
        label: "Manage",
        roles: [ROLES.SUPER],
      },
    ];

    const SETTINGS_BASE = [
      {
        label: "Branding",
        icon: PiPaintBucket,
        description: "Customize your brand.",
        roles: [ROLES.SUPER, ROLES.ADMIN],
      },
      {
        label: "Configure",
        icon: PiWrench,
        description: "Adjust app settings.",
        roles: [ROLES.SUPER, ROLES.ADMIN],
      },
      {
        label: "Manage Users",
        icon: LuUser,
        description: "User management.",
        roles: [ROLES.SUPER, ROLES.ADMIN],
      },
      {
        label: "Manage Groups",
        icon: HiOutlineUsers,
        description: "Group management.",
        roles: [ROLES.SUPER, ROLES.ADMIN],
      },
      {
        label: "Add Assets",
        icon: MdOutlineDashboardCustomize,
        description: "Add dashboards.",
        roles: [ROLES.SUPER, ROLES.ADMIN],
      },
      {
        label: "SMTP Setup",
        icon: MdOutlineAttachEmail,
        description: "Email server.",
        roles: [ROLES.SUPER, ROLES.ADMIN],
      },
    ];

    const [secondarySidebarContent, setSecondarySidebarContent] = useState({
      dashboard: [],
      analytics: [
        {
          label: "Reports",
          icon: IoAnalytics,
          description: "Analytics reports.",
        },
        {
          label: "Performance",
          icon: IoAnalytics,
          description: "Performance insights.",
        },
      ],
      settings: SETTINGS_BASE.filter((i) => i.roles.includes(currentRole)),
      about: [
        {
          label: "About",
          icon: IoInformationCircleOutline,
          description: "Application info.",
        },
      ],
      ...(currentRole === ROLES.SUPER && {
        manage: [
          {
            label: "Manage Organisations",
            icon: HiOutlineUsers,
            description: "Organisation admin.",
          },
        ],
      }),
    });

    const fetchLogo = async () => {
      try {
        const response = await axios.get(`${baseURL}/retrieveOrgIcon/${orgId}`);
        setLogo(response.data.dataUrl);
      } catch (error) {
        console.error("Error retrieving logo:", error);
        toast.error("Error retrieving logo. Please try again.");
      }
    };

    useEffect(() => {
      fetchLogo();
    }, []);




    const loadDashboards = () => {
  axios
    .get(`${baseURL}/getDashboardsById`)
    .then((res) => {
      const opts = res.data.dashboards.map((d) => ({
        label: d.dashboard_name,
        icon:
          d.dashboard_platform_flag === 1
            ? powerbiLogo
            : d.dashboard_platform_flag === 0
              ? domoLogo
              : d.dashboard_platform_flag === 2
                ? tableauLogo
                : LuLayoutDashboard,
        dashboardOwner: `${d.first_name} ${d.last_name}`,
        // Use dashboard_id for users (role 2), otherwise use id
        value: currentRole === ROLES.USER ? d.dashboard_id : (d.id ?? d.dashboard_id),
        key: d.dashboard_platform_flag,
      }));
      setSecondarySidebarContent((prev) => ({ ...prev, dashboard: opts }));
    })
    .catch(() => {
      /* ignore */
    });
};

    //───────────────────── Profile helpers ──────────────────────
    const checkImageExists = (url) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });

    const getUserImage = () => {
      axios.get(`${baseURL}/retrieveProfileImage`).then((res) => {
        const url = res.data.dataUrl;
        checkImageExists(url)
          .then(() => setProfileImage(url))
          .catch(() => setProfileImage(userIcon));
      });
    };

    const getUserInfo = () => {
      axios
        .get(`${baseURL}/getUserInfoById/${userDetails.adminId}`)
        .then((res) => {
          const u = res.data.user[0];
          setFirstName(u.first_name);
          setLastName(u.last_name);
          setJobTitle(u.job_title);
          setEmail(u.work_email);
          setPhone(u.phone);
          setDepartment(u.department);
          setLocation(u.location);
        });
    };

    const getDashboardsForProfile = () => {
      axios.get(`${baseURL}/getDashboardsById`).then((res) => {
        setDashboardList(
          res.data.dashboards.map((d) => ({
            label: d.dashboard_name,
            value: d.id,
          }))
        );
      });
    };

    const getGroupsForProfile = () => {
      const endpoint =
        userDetails.role === ROLES.ADMIN
          ? "/getAllGroupsByOrgId"
          : "/getAllUserGroups";
      axios.get(baseURL + endpoint).then((res) => setGroups(res.data.groups));
    };

    //────────────────────── profile form handlers ───────────────
    const handleFullNameChange = (e) => {
      const [f = "", l = ""] = e.target.value.split(" ");
      setFirstName(f.charAt(0).toUpperCase() + f.slice(1));
      setLastName(l.charAt(0).toUpperCase() + l.slice(1));
    };
    const handleJobTitleChange = (e) => setJobTitle(e.target.value);
    const handleEmailChange = (e) => setEmail(e.target.value);
    const handlePhoneChange = (e) => setPhone(e.target.value);
    const handleDepartmentChange = (e) => setDepartment(e.target.value);
    const handleLocationChange = (e) => setLocation(e.target.value);

    const handleImageUpload = (e) => {
      const file = e.target.files[0];
      if (!file) return toast.error("No file selected");
      const fd = new FormData();
      fd.append("image", file);
      axios
        .post(`${baseURL}/uploadProfileImage`, fd)
        .then(() => {
          toast.success("Profile image updated");
          getUserImage();
        })
        .catch(() => toast.error("Upload failed"));
    };

    const submitProfile = (e) => {
      e.preventDefault();
      if (
        !(
          firstName &&
          lastName &&
          email &&
          phone &&
          jobTitle &&
          department &&
          location
        )
      ) {
        const err = {};
        if (!firstName) err.firstName = "First name required";
        if (!lastName) err.lastName = "Last name required";
        if (!email) err.email = "Email required";
        if (!phone) err.phone = "Phone required";
        if (!jobTitle) err.jobTitle = "Job title required";
        if (!department) err.department = "Department required";
        if (!location) err.location = "Location required";
        return setFormError(err);
      }
      axios
        .put(`${baseURL}/updateUsers/${userDetails.adminId}`, {
          firstName,
          lastName,
          workEmail: email,
          jobTitle,
          phone,
          department,
          location,
        })
        .then(() => {
          toast.success("Profile updated");
          setEditMode(false);
          getUserInfo();
        })
        .catch(() => toast.error("Update failed"));
    };

    //───────────────────── Effects ──────────────────────────────
    useEffect(() => {
      loadDashboards();
    }, [reRenderSidebar]);

    useEffect(() => {
      getUserInfo();
      getDashboardsForProfile();
      getGroupsForProfile();
      getUserImage();
    }, []);

    // useEffect(() => {
    //   const path = locationName.pathname.toLowerCase();
    //   if (path.startsWith("/dashboard/settings")) {
    //     setActiveTab("settings");
    //     const map = {
    //       "/dashboard/settings/branding": "Branding",
    //       "/dashboard/settings/configure": "Configure",
    //       "/dashboard/settings/manage-users": "Manage Users",
    //       "/dashboard/settings/manage-groups": "Manage Groups",
    //       "/dashboard/settings/add-assets": "Add Assets",
    //       "/dashboard/settings/smtp-setup": "SMTP Setup",
    //     };
    //     const match = Object.entries(map).find(([route]) =>
    //       path.startsWith(route)
    //     );
    //     setActiveSubTab(match ? match[1] : "");
    //   }
    //   // else if (path.startsWith("/dashboard/view-dashboard")) {
    //   else if (path === "/dashboard/user-assets") {
    //     // Users landing page: show 'Assets' as the selected secondary item
    //     setActiveTab("dashboard");
    //     setActiveSubTab("Assets");
    //   } else if (path.startsWith("/dashboard/view-dashboard")) {
    //     setActiveTab("dashboard");
    //     setActiveSubTab(path.split("/").slice(2, 5).join("/"));
    //   } else if (path === "/dashboard/about") {
    //     setActiveTab("about");
    //     setActiveSubTab("About");
    //   } else if (path === "/dashboard/orgs") {
    //     setActiveTab("manage");
    //     setActiveSubTab("Manage Organisations");
    //   } else if (path === "/dashboard/view-analytics-dashboard") {
    //     setActiveTab("analytics");
    //     setActiveSubTab("Analytics Dashboard");
    //   } else if (path.startsWith("/dashboard/interact")) {
    //     setActiveTab("settings");
    //     setActiveSubTab("");
    //     setIsSecondarySidebarOpen(false);
    //   } else {
    //     setActiveTab("dashboard");
    //     setActiveSubTab("");
    //   }
    // }, [locationName.pathname, userId, groupId, id, dashboardPlatform]);

    //───────────────────── Logout helpers ───────────────────────

  useEffect(() => {
  const path = locationName.pathname.toLowerCase();
  if (path.startsWith("/dashboard/settings")) {
    setActiveTab("settings");
    const map = {
      "/dashboard/settings/branding": "Branding",
      "/dashboard/settings/configure": "Configure",
      "/dashboard/settings/manage-users": "Manage Users",
      "/dashboard/settings/manage-groups": "Manage Groups",
      "/dashboard/settings/add-assets": "Add Assets",
      "/dashboard/settings/smtp-setup": "SMTP Setup",
    };
    const match = Object.entries(map).find(([route]) =>
      path.startsWith(route)
    );
    setActiveSubTab(match ? match[1] : "");
  } else if (path === "/dashboard/user-assets") {
    // Users landing page: show 'Assets' as the selected secondary item
    setActiveTab("dashboard");
    setActiveSubTab("Assets");
  } else if (path.startsWith("/dashboard/view-dashboard")) {
    setActiveTab("dashboard");
    setActiveSubTab(path.split("/").slice(2, 5).join("/"));
  } else if (path === "/dashboard/about") {
    setActiveTab("about");
    setActiveSubTab("About");
  } else if (path === "/dashboard/orgs") {
    setActiveTab("manage");
    setActiveSubTab("Manage Organisations");
  } else if (path === "/dashboard/view-analytics-dashboard") {
    setActiveTab("analytics");
    setActiveSubTab("Analytics Dashboard");
  } else if (path.startsWith("/dashboard/interact")) {
    // For users on interact route, show dashboard tab with Assets active
    if (currentRole === ROLES.USER) {
      setActiveTab("dashboard");
      setActiveSubTab("Assets");
      setIsSecondarySidebarOpen(true); // Keep sidebar open instead of closing it
    } else {
      // For non-users, keep the original behavior
      setActiveTab("settings");
      setActiveSubTab("");
      setIsSecondarySidebarOpen(false);
    }
  } else {
    setActiveTab("dashboard");
    setActiveSubTab("");
  }
}, [locationName.pathname, userId, groupId, id, dashboardPlatform, currentRole]); // Added currentRole to dependencies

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

    const handleSignOut = () => setIsLogoutModalOpen(true);
    const confirmSignOut = () => {
      signOut();
      setIsLogoutModalOpen(false);
    };

    // global idle-timer listeners
    let logoutTimer;
    const startLogoutTimer = () => {
      logoutTimer = setTimeout(signOut, 60 * 60 * 1000);
    };
    const resetLogoutTimer = () => {
      clearTimeout(logoutTimer);
      startLogoutTimer();
    };
    document.addEventListener("mousemove", resetLogoutTimer);
    document.addEventListener("keydown", resetLogoutTimer);
    document.addEventListener("click", resetLogoutTimer);

    //───────────────────── Render ───────────────────────────────
    return (
      <div className="flex h-screen">
        {/* ── Primary sidebar ──────────────────────────────────── */}
        <aside className="flex flex-col items-center w-16 h-screen py-8 bg-white relative">
          <nav className="flex flex-col items-center flex-1 space-y-8">
            <div className="relative rounded p-2">
              {/* <img
                src={CompanyLogo}
                alt="Logo"
                className="w-full h-full object-contain"
              /> */}
              {logo ? (
                <img src={logo} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                <img src={CompanyLogo} alt="Logo" className="w-full h-full object-contain" />
              )}
            </div>

            {primaryMenu
              .filter((item) => item.roles.includes(currentRole))
              .map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    // if (item.id === "analytics")
                    //   navigate("/dashboard/view-analytics-dashboard");

                    // For USERS (role 2), Dashboard icon should land on user-assets
                    if (item.id === "dashboard" && currentRole === ROLES.USER) {
                      navigate("/dashboard/user-assets");
                    } else if (item.id === "analytics") {
                      // (kept for completeness even though analytics isn't in primaryMenu)
                      navigate("/dashboard/view-analytics-dashboard");
                    }


                    if (!isSecondarySidebarOpen) setIsSecondarySidebarOpen(true);
                  }}
                  className={`p-1.5 inline-block rounded-lg transition-colors
                    ${activeTab === item.id
                      ? `text-white bg-${selectedColor}-500`
                      : "text-gray-900 hover:bg-gray-100"
                    }`}
                >
                  <item.icon className="w-6 h-6" />
                </button>
              ))}
          </nav>

          {/* ── Profile avatar & dropdown ──────────────────────── */}
          <ProfileSection
            fullName={fullName}
            role={currentRole}
            profileImage={profileImage}
            isOpen={isProfileDropdownOpen}
            setIsOpen={setIsProfileDropdownOpen}
            openLogout={handleSignOut}
            openProfileModal={openProfileModal}
            selectedColor={selectedColor}
          />
        </aside>

        {/* ── Toggle button when secondary closed ─────────────── */}
        {!isSecondarySidebarOpen && (
          <button
            onClick={() => setIsSecondarySidebarOpen(true)}
            className={`fixed top-8 left-16 z-20 p-2 bg-${selectedColor}-500 text-white rounded-r-md hover:bg-${selectedColor}-600`}
          >
            <LuChevronsRight className="w-5 h-5" />
          </button>
        )}

        {/* ── Secondary sidebar ───────────────────────────────── */}
        <div
          className={`h-screen overflow-y-auto bg-${selectedColor}-50 border-l border-r transition-all duration-300
            ${isSecondarySidebarOpen ? "sm:w-64 w-60 px-5 py-8" : "w-0"}`}
        >
          {isSecondarySidebarOpen && (
            <>
              <div className="flex justify-between items-center px-3 mb-5">
                <span className="text-2xl font-medium capitalize text-gray-900">
                  {activeTab}
                </span>
                <button
                  onClick={() => setIsSecondarySidebarOpen(false)}
                  className={`rounded-sm p-1 bg-${selectedColor}-500 text-white hover:bg-${selectedColor}-600`}
                >
                  <LuChevronsLeft className="w-5 h-5" />
                </button>
              </div>

              {(activeTab === "settings" ||
                activeTab === "dashboard" ||
                activeTab === "about" ||
                activeTab === "manage") && (
                  <div className="relative mb-5">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <IoSearchOutline className="w-5 h-5 text-gray-400" />
                    </span>
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Search"
                      className={`w-full py-1.5 pl-10 pr-4 text-gray-700 bg-${selectedColor}-100 border rounded-md
                      focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none`}
                    />
                  </div>
                )}

              {/* <nav className="mt-5 -mx-3 space-y-3">
                {secondarySidebarContent[activeTab] */}
              {/* <nav className="mt-5 -mx-3 space-y-3">
                {(
                  // For users on /dashboard/user-assets, show a single 'Assets' item
                  activeTab === "dashboard" &&
                    currentRole === ROLES.USER &&
                    locationName.pathname.toLowerCase() === "/dashboard/user-assets"
                    ? [{ label: "Assets", icon: MdOutlineDashboardCustomize, description: "Your assigned assets." }]
                    : secondarySidebarContent[activeTab]
                )
                  .filter(
                    (item) =>
                      item.label
                        ?.toLowerCase()
                        .includes(debouncedSearchText.toLowerCase()) ||
                      item.description
                        ?.toLowerCase()
                        .includes(debouncedSearchText.toLowerCase())
                  )
                  .map((item, idx) => (
                    <SidebarItem
                      key={idx}
                      activeTab={activeTab}
                      activeSubTab={activeSubTab}
                      item={item}
                      selectedColor={selectedColor}
                    />
                  ))}
              </nav> */}

              <nav className="mt-5 -mx-3 space-y-3">
  {(
    // For users on /dashboard/user-assets OR /dashboard/interact, show a single 'Assets' item
    activeTab === "dashboard" &&
      currentRole === ROLES.USER &&
      (locationName.pathname.toLowerCase() === "/dashboard/user-assets" ||
       locationName.pathname.toLowerCase().startsWith("/dashboard/interact"))
      ? [{ label: "Assets", icon: MdOutlineDashboardCustomize, description: "Your assigned assets." }]
      : secondarySidebarContent[activeTab]
  )
    .filter(
      (item) =>
        item.label
          ?.toLowerCase()
          .includes(debouncedSearchText.toLowerCase()) ||
        item.description
          ?.toLowerCase()
          .includes(debouncedSearchText.toLowerCase())
    )
    .map((item, idx) => (
      <SidebarItem
        key={idx}
        activeTab={activeTab}
        activeSubTab={activeSubTab}
        item={item}
        selectedColor={selectedColor}
      />
    ))}
</nav>
            </>
          )}
        </div>

        {/* ── Logout modal ─────────────────────────────────────── */}
        {isLogoutModalOpen && (
          <div className="fixed z-50 inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
            <div className="bg-white rounded shadow-xl w-1/3">
              <div className="px-6 py-4 flex justify-between items-center border-b">
                <h3 className="text-lg font-semibold">Logout Confirmation</h3>
                <button
                  className="text-gray-400 hover:text-gray-500"
                  onClick={() => setIsLogoutModalOpen(false)}
                >
                  ✕
                </button>
              </div>
              <div className="px-6 py-4">Are you sure you want to log out?</div>
              <div className="px-6 py-4 border-t flex justify-end space-x-5">
                <button
                  className="px-8 py-2 bg-white border rounded shadow"
                  onClick={() => setIsLogoutModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="px-8 py-2 bg-red-500 text-white rounded shadow"
                  onClick={confirmSignOut}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Profile modal ────────────────────────────────────── */}
        {isProfileModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg p-6 pb-0 w-full max-w-4xl max-h-[85vh] overflow-y-auto">
              {/* header */}
              <div className="flex justify-between items-center border-b pb-2">
                <h2 className="text-xl font-semibold">User Profile</h2>
                <button
                  className="text-gray-400 hover:text-gray-500"
                  onClick={closeProfileModal}
                >
                  <IoClose />
                </button>
              </div>

              {/* tabs */}
              <div className="mt-8 flex justify-between items-center border-b">
                <div className="flex whitespace-nowrap">
                  <button
                    className={`h-10 px-4 -mb-px flex items-center ${profileTab === "userProfile"
                      ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                      : "text-gray-700 border-b-2 border-transparent"
                      }`}
                    onClick={() => setProfileTab("userProfile")}
                  >
                    <LuUser className="w-4 h-4 mr-1" /> User Information
                  </button>
                  <button
                    className={`h-10 px-4 -mb-px flex items-center ${profileTab === "assignedDashboardsAndGroups"
                      ? `text-${selectedColor}-600 border-b-2 border-${selectedColor}-500`
                      : "text-gray-700 border-b-2 border-transparent"
                      }`}
                    onClick={() => setProfileTab("assignedDashboardsAndGroups")}
                  >
                    <LuLayoutDashboard className="w-4 h-4 mr-1" /> Assigned
                    Dashboards
                  </button>
                </div>
                {profileTab === "userProfile" && (
                  <button
                    className={`flex items-center bg-${selectedColor}-500 text-white px-2 py-2 rounded`}
                    onClick={() => setEditMode(true)}
                  >
                    <FiEdit className="mr-1" /> Edit
                  </button>
                )}
              </div>

              {/* tab panels */}
              {profileTab === "userProfile" && (
                <form className="my-6 space-y-6" onSubmit={submitProfile}>
                  {/* avatar */}
                  <div className="relative mx-auto w-36">
                    <img
                      src={profileImage}
                      alt="avatar"
                      className="w-32 h-32 rounded-full object-cover"
                    />
                    <label
                      htmlFor="profilePic"
                      className="absolute bottom-0 right-0 bg-gray-100 p-2 rounded-full cursor-pointer"
                    >
                      <FiEdit />
                    </label>
                    <input
                      id="profilePic"
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                  </div>

                  {/* form fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* name */}
                    <div>
                      <label className="text-gray-700">Full name</label>
                      <input
                        readOnly={!editMode}
                        value={`${firstName} ${lastName}`.trim()}
                        onChange={handleFullNameChange}
                        className={`w-full mt-1 px-4 py-2 border rounded focus:ring-${selectedColor}-300 focus:border-${selectedColor}-400`}
                      />
                      <p className="text-xs text-red-500">
                        {formError.firstName || formError.lastName}
                      </p>
                    </div>
                    {/* job title */}
                    <div>
                      <label className="text-gray-700">Job title</label>
                      <input
                        readOnly={!editMode}
                        value={jobTitle}
                        onChange={handleJobTitleChange}
                        className={`w-full mt-1 px-4 py-2 border rounded focus:ring-${selectedColor}-300 focus:border-${selectedColor}-400`}
                      />
                      <p className="text-xs text-red-500">{formError.jobTitle}</p>
                    </div>
                    {/* email */}
                    <div>
                      <label className="text-gray-700">Email</label>
                      <input
                        readOnly={!editMode}
                        value={email}
                        onChange={handleEmailChange}
                        className={`w-full mt-1 px-4 py-2 border rounded focus:ring-${selectedColor}-300 focus:border-${selectedColor}-400`}
                      />
                      <p className="text-xs text-red-500">{formError.email}</p>
                    </div>
                    {/* phone */}
                    <div>
                      <label className="text-gray-700">Phone</label>
                      <input
                        readOnly={!editMode}
                        value={phone}
                        onChange={handlePhoneChange}
                        className={`w-full mt-1 px-4 py-2 border rounded focus:ring-${selectedColor}-300 focus:border-${selectedColor}-400`}
                      />
                      <p className="text-xs text-red-500">{formError.phone}</p>
                    </div>
                    {/* department */}
                    <div>
                      <label className="text-gray-700">Department</label>
                      <input
                        readOnly={!editMode}
                        value={department}
                        onChange={handleDepartmentChange}
                        className={`w-full mt-1 px-4 py-2 border rounded focus:ring-${selectedColor}-300 focus:border-${selectedColor}-400`}
                      />
                      <p className="text-xs text-red-500">
                        {formError.department}
                      </p>
                    </div>
                    {/* location */}
                    <div>
                      <label className="text-gray-700">Location</label>
                      <input
                        readOnly={!editMode}
                        value={location}
                        onChange={handleLocationChange}
                        className={`w-full mt-1 px-4 py-2 border rounded focus:ring-${selectedColor}-300 focus:border-${selectedColor}-400`}
                      />
                      <p className="text-xs text-red-500">{formError.location}</p>
                    </div>
                  </div>

                  {/* buttons */}
                  {editMode && (
                    <div className="flex justify-end space-x-4">
                      <button
                        type="button"
                        onClick={() => setEditMode(false)}
                        className="px-6 py-2 bg-white border rounded shadow"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className={`px-6 py-2 bg-${selectedColor}-500 text-white rounded shadow`}
                      >
                        Save
                      </button>
                    </div>
                  )}
                </form>
              )}

              {profileTab === "assignedDashboardsAndGroups" && (
                <div className="my-6 flex">
                  <div className="w-1/2 pr-6">
                    <h3 className="font-semibold border-b pb-2 mb-4">
                      Assigned Dashboards
                    </h3>
                    <ul className="divide-y">
                      {dashboardList.map((d, i) => (
                        <li key={i} className="py-3 text-sm">
                          {d.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-r mx-4"></div>
                  <div className="w-1/2 pl-6">
                    <h3 className="font-semibold border-b pb-2 mb-4">
                      Assigned Groups
                    </h3>
                    <ul className="divide-y">
                      {groups.map((g, i) => (
                        <li key={i} className="py-3 text-sm">
                          {g.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <Tooltip id="sidebar-tooltip" />
      </div>
    );
  };

  //──────────────────────── Helper sub-components ───────────────
  const ProfileSection = ({
    fullName,
    role,
    profileImage,
    isOpen,
    setIsOpen,
    openLogout,
    openProfileModal,
    selectedColor,
  }) => {
    const roleText = role === 0 ? "Super Admin" : role === 1 ? "Admin" : "User";
    const dropdownRef = useRef(null);

    useEffect(() => {
      const outside = (e) => {
        if (dropdownRef.current && !dropdownRef.current.contains(e.target))
          setIsOpen(false);
      };
      if (isOpen) document.addEventListener("mousedown", outside);
      return () => document.removeEventListener("mousedown", outside);
    }, [isOpen]);

    return (
      <div className="flex flex-col items-center mt-4 relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`focus:outline-none rounded-full transition-all
            ${isOpen ? `ring-2 ring-offset-2 ring-${selectedColor}-500` : ""}`}
        >
          <img
            src={profileImage}
            alt="avatar"
            className="w-8 h-8 rounded-full object-cover"
          />
        </button>

        {isOpen && (
          <div
            ref={dropdownRef}
            className="absolute z-50 left-full ml-2 p-1 bottom-0 bg-white border rounded-md shadow-md w-56"
          >
            <div className="flex items-center px-2 py-2 text-sm hover:bg-gray-100 rounded-sm">
              <img
                src={profileImage}
                alt="avatar"
                className="w-9 h-9 rounded-full object-cover"
              />
              <div className="flex flex-col ml-1">
                <span className="text-sm font-medium text-gray-900">
                  {fullName}
                </span>
                <span className="text-xs text-gray-400">{roleText}</span>
              </div>
            </div>
            <hr className="border-gray-200" />
            <button
              className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100"
              onClick={() => {
                setIsOpen(false);
                openProfileModal();
              }}
            >
              <BsPersonCircle className="mr-2" /> View profile
            </button>
            <button
              className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100"
              onClick={() => {
                setIsOpen(false);
                openLogout();
              }}
            >
              <TbLogout2 className="mr-2" /> Logout
            </button>
          </div>
        )}
      </div>
    );
  };

  const SidebarItem = ({ activeTab, activeSubTab, item, selectedColor }) => {
    const isDash = activeTab === "dashboard";
    // const linkTo = isDash
    //   ? `/dashboard/view-dashboard/${item.value}/${item.key}`
    const linkTo = isDash
      ? // 'Assets' stub routes back to /dashboard/user-assets
      (item.label === "Assets" || item.value == null || item.key == null)
        ? "/dashboard/user-assets"
        : `/dashboard/view-dashboard/${item.value}/${item.key}`
      : activeTab === "settings"
        ? `/dashboard/settings/${item.label.toLowerCase().replace(/ /g, "-")}`
        : activeTab === "about"
          ? "/dashboard/about"
          : activeTab === "manage"
            ? "/dashboard/orgs"
            : "/dashboard/view-analytics-dashboard";

    // const active = isDash
    //   ? activeSubTab === `view-dashboard/${item.value}/${item.key}`
    const active = isDash
      ? (item.label === "Assets"
        ? activeSubTab === "Assets"
        : activeSubTab === `view-dashboard/${item.value}/${item.key}`)
      : activeSubTab === item.label ||
      (activeTab === "about" && activeSubTab === "About");

    return (
      <Link
        to={linkTo}
        className={`group flex flex-col items-start px-3 py-2 rounded-lg transition-colors
          ${active
            ? `bg-${selectedColor}-500 text-white`
            : `hover:bg-${selectedColor}-400 hover:text-white`
          }`}
      >
        <div className="flex flex-col">
          <div className="flex items-center gap-1">
            {typeof item.icon === "function" ? (
              <item.icon
                className={`w-5 h-5 ${active ? "text-white" : "text-gray-900"
                  } group-hover:text-white`}
              />
            ) : (
              <img src={item.icon} alt="" className="w-5 h-5" />
            )}
            <span className="mx-2 text-sm font-medium">{item.label}</span>
          </div>
          {item.description && (
            <p
              className={`text-xs mt-3 leading-5 ${active ? "text-white" : "text-gray-400"
                } group-hover:text-white`}
            >
              {item.description}
            </p>
          )}
        </div>
      </Link>
    );
  };

  export default Sidebar;
