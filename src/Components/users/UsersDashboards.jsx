// import React, { useEffect, useState } from 'react';

// import {
//     IoGridOutline,
//     IoSearchOutline,
//     IoShareSocialOutline,
//     IoTrashOutline,
//     IoEyeOutline,
// } from 'react-icons/io5';
// import { IoIosAdd } from 'react-icons/io';
// import { AiOutlineMinusCircle, AiOutlinePlusCircle } from 'react-icons/ai';

// import { CiBoxList } from 'react-icons/ci';

// import { FiBarChart2 } from 'react-icons/fi';

// import {
//     HiInformationCircle,
//     HiOutlineDocumentSearch,
//     HiOutlineDocumentText,
// } from 'react-icons/hi';


// import {
//     IconAdjustments,
//     IconPhoneCall,
//     IconPlus,
//     IconSearch,
//     IconSend,
//     IconTable,
//     IconShare,
//     IconEdit,
//     IconTrash,

// } from '@tabler/icons-react';

// /* ─────────────── Project modules ───────────── */
// import { useTheme } from '../../ThemeContext.jsx';
// import { baseURL } from '../../constants';

// /* ───────────────── Assets ───────────────────── */
// import domoLogo from '../../assets/domo.png';
// import powerbiLogo from '../../assets/powerbi.png';
// import tableauLogo from '../../assets/tableau.png';

// /* ───────────── Third-party hooks & utils ───── */
// import { useDebounce } from 'use-debounce';
// import axios from 'axios';
// import jwt_decode from 'jwt-decode';
// import * as XLSX from 'xlsx';

// /* ───────────────  Routing & forms ──────────── */
// import { useNavigate, useOutletContext } from 'react-router-dom';




// const UsersDashboards = () => {

//     /* ─────────────── Theme & outlet context ─────────────── */
//     const { selectedColor } = useTheme();
//     const [action, setAction, setReRenderSidebar] = useOutletContext();

//     const [primaryActiveTab, setPrimaryActiveTab] = useState('Dashboards');
//     const [activeTab, setActiveTab] = useState('dashboard');

//     const navigate = useNavigate()

//     /* ─────────────── UI controls ─────────────── */
//     const [searchText, setSearchText] = useState('');
//     const [debouncedSearchText] = useDebounce(searchText, 300);

//     /* ─────────────── Dashboard lists & editing ─────────────── */
//     const [dashboards, setDashboards] = useState([]);
//     const [dashboardList, setDashboardList] = useState([]);
//     const [filteredDashboards, setFilteredDashboards] = useState([...dashboards]);

//     const handleSearchChange = (e) => setSearchText(e.target.value);

//     const formatDate = (dateString) => {
//         if (!dateString) return '';
//         const date = new Date(dateString);
//         const day = date.getDate().toString().padStart(2, '0');
//         const month = (date.getMonth() + 1).toString().padStart(2, '0');
//         const year = date.getFullYear();
//         return `${day}-${month}-${year}`;
//     };

//     // Helper function to capitalize the first letter of each word
//     const capitalizeDashboardName = (name) => {
//         if (!name || typeof name !== 'string') return '';

//         return name
//             .split(' ')
//             .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
//             .join(' ');
//     };


//     const viewDashboard = (dashboardId, dashboardPlatform) => {
//         navigate(`/dashboard/view-dashboard/${dashboardId}/${dashboardPlatform}`);
//     };

//     return (
//         <>

//             {/* ----------------  primaryActiveTab === 'Dashboards' START ----------------*/}

//             {primaryActiveTab === 'Dashboards' && (

//                 <div className="mt-3 flex justify-between items-center border-b border-gray-200">
//                     {/* Search Bar */}
//                     <div className="flex items-center space-x-1 rounded-md text-sm transition border border-gray-200 bg-white shadow-sm mb-3">
//                         <div className="flex items-center space-x-1 pl-3 pr-2 py-2 text-gray-700">
//                             <IconSearch size={16} />
//                             <input
//                                 type="text"
//                                 value={searchText}
//                                 onChange={handleSearchChange}
//                                 placeholder="Search dashboards..."
//                                 className="text-sm focus:outline-none bg-transparent border-0 w-40"
//                             />
//                         </div>
//                         {searchText.length > 0 && (
//                             <button className={`px-3 py-2 text-gray-800 hover:text-${selectedColor}-600 border-l`}>
//                                 <IconSend className="w-4 h-4" />
//                             </button>
//                         )}
//                     </div>

//                 </div>
//             )}

//             {/* Grid View - only visible when activeTab === 'dashboard' and viewTab === 'grid' */}
//             {primaryActiveTab === 'Dashboards' && activeTab === 'dashboard' && (
//                 <div className="flex-1 overflow-y-auto py-4 ">
//                     {/* Assets Grid */}
//                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
//                         {filteredDashboards &&
//                             filteredDashboards
//                                 .sort((a, b) => {
//                                     if (a.dashboard_name < b.dashboard_name) return -1;
//                                     if (a.dashboard_name > b.dashboard_name) return 1;
//                                     return 0;
//                                 })
//                                 .map((dashboard, index) => (
//                                     <div
//                                         key={index}
//                                         className="bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
//                                     >
//                                         {/* Header */}
//                                         <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
//                                             <div className="flex items-center space-x-3">
//                                                 <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
//                                                     <img
//                                                         src={
//                                                             dashboard.dashboard_platform_flag === 1
//                                                                 ? powerbiLogo
//                                                                 : dashboard.dashboard_platform_flag === 0
//                                                                     ? domoLogo
//                                                                     : dashboard.dashboard_platform_flag === 2
//                                                                         ? tableauLogo
//                                                                         : ""
//                                                         }
//                                                         alt={
//                                                             dashboard.dashboard_platform_flag === 1
//                                                                 ? "PowerBI"
//                                                                 : dashboard.dashboard_platform_flag === 0
//                                                                     ? "DOMO"
//                                                                     : dashboard.dashboard_platform_flag === 2
//                                                                         ? "Tableau"
//                                                                         : "Dashboard"
//                                                         }
//                                                         className="w-6 h-6 object-contain" />
//                                                 </div>
//                                                 <div>
//                                                     <h3 className="font-medium text-sm text-gray-800">
//                                                         {dashboard.dashboard_platform_flag === 1
//                                                             ? "PowerBI"
//                                                             : dashboard.dashboard_platform_flag === 0
//                                                                 ? "DOMO"
//                                                                 : dashboard.dashboard_platform_flag === 2
//                                                                     ? "Tableau"
//                                                                     : "Unknown Platform"}
//                                                     </h3>
//                                                     <p className="text-xs text-gray-500">
//                                                         Dashboard
//                                                     </p>
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         {/* Main content */}
//                                         <div className="p-4 flex-grow bg-white">
//                                             <div className="mb-4 w-11/12">
//                                                 <h4
//                                                     className={`font-bold bg-transparent text-${selectedColor}-500  mb-1 break-words whitespace-normal`}
//                                                 >
//                                                     {capitalizeDashboardName(dashboard.dashboard_name)}
//                                                 </h4>
//                                                 <div className="h-[2px] w-20 bg-gray-200 mb-3"></div>
//                                             </div>

//                                             <p className="text-sm font-semibold text-gray-700 mb-2">
//                                                 Owned by:{' '}
//                                                 <span className="text-gray-500 font-normal">
//                                                     {dashboard.first_name + " " + dashboard.last_name}
//                                                 </span>
//                                             </p>


//                                             <p className="text-sm font-semibold text-gray-700 mb-2">
//                                                 Date:{' '}
//                                                 <span className="text-gray-500 font-normal">
//                                                     {formatDate(dashboard.created_on)}
//                                                 </span>
//                                             </p>

//                                         </div>

//                                         {/* Footer */}
//                                         <div className="bg-gray-50 px-3 py-2.5 border-t mt-auto">
//                                             <div className="flex justify-between items-center">


//                                                 <div className={`p-[2px] rounded-full bg-${selectedColor}-600`}>
//                                                     <button
//                                                         className={`bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-sm transition-all duration-200 font-medium rounded-full`}
//                                                         onClick={() => viewDashboard(dashboard.id, dashboard.dashboard_platform_flag)}
//                                                     >
//                                                         <span>View</span>
//                                                     </button>

//                                                 </div>
//                                             </div>
//                                         </div>
//                                     </div>
//                                 ))}
//                     </div>

//                     {/* If no assets in the array */}
//                     {filteredDashboards.length === 0 && (
//                         <div className="flex flex-col items-center justify-center p-10 bg-gray-50 rounded-lg mt-4 border border-dashed border-gray-300">
//                             <div className="text-gray-400 mb-4">
//                                 <IconTable size={48} />
//                             </div>
//                             <h3 className="text-gray-600 font-medium mb-2">No assets found</h3>
//                         </div>
//                     )}
//                 </div>
//             )}






//             {/* ----------------  primaryActiveTab === 'Dashboards' END ----------------*/}


//         </>


//     )
// }

// export default UsersDashboards

import React, { useEffect, useState } from 'react';

import {
    IoGridOutline,
    IoSearchOutline,
    IoShareSocialOutline,
    IoTrashOutline,
    IoEyeOutline,
} from 'react-icons/io5';
import { IoIosAdd } from 'react-icons/io';
import { AiOutlineMinusCircle, AiOutlinePlusCircle } from 'react-icons/ai';

import { CiBoxList } from 'react-icons/ci';

import { FiBarChart2 } from 'react-icons/fi';

import {
    HiInformationCircle,
    HiOutlineDocumentSearch,
    HiOutlineDocumentText,
} from 'react-icons/hi';


import {
    IconAdjustments,
    IconPhoneCall,
    IconPlus,
    IconSearch,
    IconSend,
    IconTable,
    IconShare,
    IconEdit,
    IconTrash,

} from '@tabler/icons-react';

/* ─────────────── Project modules ───────────── */
import { useTheme } from '../../ThemeContext.jsx';
import { baseURL } from '../../constants';

/* ───────────────── Assets ───────────────────── */
import domoLogo from '../../assets/domo.png';
import powerbiLogo from '../../assets/powerbi.png';
import tableauLogo from '../../assets/tableau.png';

/* ───────────── Third-party hooks & utils ───── */
import { useDebounce } from 'use-debounce';
import axios from 'axios';
import jwt_decode from 'jwt-decode';
import * as XLSX from 'xlsx';

/* ───────────────  Routing & forms ──────────── */
import { useNavigate, useOutletContext } from 'react-router-dom';



const UsersDashboards = () => {
    const { selectedColor } = useTheme();

    const [show, setShow] = useState(false);
    const [users, setUsers] = useState([]);
    const [userList, setUserList] = useState([]);

    const [dashboards, setDashboards] = useState([]);
    const [dashboardList, setDashboardList] = useState([]);
    const [filteredDashboards, setFilteredDashboards] = useState([...dashboards]);
     const [primaryActiveTab, setPrimaryActiveTab] = useState('Dashboards');

    useState("");

    const [selectedPlatform, setSelectedPlatform] = useState('');

    const [importedData, setImportedData] = useState([]);
    const [excel, setExcel] = useState("");
    const decoded = jwt_decode(localStorage.getItem("auth"));

    const [hasDomo, setHasDomo] = useState(false);
    const [hasPowerBI, setHasPowerBI] = useState(false);
    const [hasTableau, setHasTableau] = useState(false);
    // const [flag, setFlag] = useState(null);
    const [selectedDashboard, setSelectedDashboard] = useState({
        label: "Select a Dashboard",
        value: "",
    });
    const rolesMapping = [
        {
            Roles: "",
            Email: "",
        },
    ];
    let flag = 0;

    let history = useNavigate();
    const colourStylesRow = {
        control: (styles) => ({
            ...styles,
            borderRadius: "6px",
        }),
        dropdownIndicator: (styles) => ({
            ...styles,
            color: "black",
            fontSize: "0px",
        }),
        indicatorSeparator: (styles) => ({
            ...styles,
            width: "0px",
        }),
    };

    //updated - calling getAllUsers function
    useEffect(() => {
        const decodedToken = localStorage.getItem("auth")
            ? jwt_decode(localStorage.getItem("auth"))
            : null;
        flag = decodedToken.platformFlag;
        // platformVisibility(flag);

        getDashboards();
        getAllUsers();
    }, []);

    //updated - added function to get list of users
    function getAllUsers() {
        axios
            .get(`${baseURL}/getAllUsersByOrgId`)
            .then(function (response) {
                // console.log("response.data.users", response.data.users);
                const usersData = response.data.users.filter((user) => {
                    return user.role === 2;
                });
                // setUsers(response.data.users);
                setUsers(usersData);
                // const userOptions = response.data?.users.map((user) => ({
                //   value: user.id,
                //   label: user.first_name + " " + user.last_name,
                // }));
                const userOptions = usersData.map((user) => ({
                    value: user.id,
                    label: user.first_name + " " + user.last_name,
                }));
                setUserList(userOptions);
            })
            .catch(function (error) {
                // console.log(error);
            });
    }

    // ==================== Get all Dashboard =============

    function getDashboards() {
        axios
            .get(`${baseURL}/getDashboardsById`)
            .then(function (response) {
                const dashboards = response.data.dashboards;
                // console.log("dashboards", dashboards);
                setDashboards(dashboards);
                setFilteredDashboards(dashboards);
                const dashboardOptions = dashboards.map((dashboard) => ({
                    value: dashboard.id,
                    label: dashboard.dashboard_name,
                }));
                setDashboardList(dashboardOptions);
            })
            .catch(function (error) {
                // console.log(error);
            });
    }


    const viewDashboard = (dashboardId, dashboardPlatform) => {
        console.log("dashboardPlatform",dashboardPlatform)
        history(
            "/dashboard/view-dashboard/" + dashboardId + "/" + dashboardPlatform
        );
    };

    const handleSearchChange = (e) => setSearchText(e.target.value);

        const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    // Helper function to capitalize the first letter of each word
    const capitalizeDashboardName = (name) => {
        if (!name || typeof name !== 'string') return '';

        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    };

    
    // function platformVisibility(platformFlag) {
    //     if (platformFlag === 1) {
    //         setHasDomo(true);
    //         setHasPowerBI(false);
    //         setHasTableau(false);
    //         setSelectedPlatform("DOMO");
    //         // setActiveTab("Domo");
    //         // getClientInfoById();
    //     } else if (platformFlag === 2) {
    //         setHasPowerBI(true);
    //         setHasDomo(false);
    //         setHasTableau(false);
    //         setSelectedPlatform("PowerBi");
    //         // setActiveTab("PowerBi");
    //         // getPowerBiClientInfoById();
    //     } else if (platformFlag === 3) {
    //         setHasPowerBI(false);
    //         setHasDomo(false);
    //         setHasTableau(true);
    //         setSelectedPlatform("Tableau");
    //         // setActiveTab("Tableau");
    //         // getTableauClientInfoById();
    //     } else if (platformFlag === 4) {
    //         setHasPowerBI(true);
    //         setHasDomo(true);
    //         setHasTableau(false);
    //         setSelectedPlatform("DOMO");
    //         // setActiveTab("Domo");
    //         // getClientInfoById();
    //         // getPowerBiClientInfoById();
    //     } else if (platformFlag === 5) {
    //         setHasPowerBI(false);
    //         setHasDomo(true);
    //         setHasTableau(true);
    //         setSelectedPlatform("DOMO");
    //         // setActiveTab("Domo");
    //         // getClientInfoById();
    //         // getTableauClientInfoById();
    //     } else if (platformFlag === 6) {
    //         setHasPowerBI(true);
    //         setHasDomo(false);
    //         setHasTableau(true);
    //         setSelectedPlatform("PowerBi");
    //         // setActiveTab("PowerBi");
    //         // getPowerBiClientInfoById();
    //         // getTableauClientInfoById();
    //     } else if (platformFlag === 7) {
    //         setHasPowerBI(true);
    //         setHasDomo(true);
    //         setHasTableau(true);
    //         setSelectedPlatform("DOMO");
    //         // setActiveTab("Domo");
    //         // getClientInfoById();
    //         // getPowerBiClientInfoById();
    //         // getTableauClientInfoById();
    //     }
    // }

    // function modalPlatformSet(platformFlag) {
    //     if (
    //         platformFlag === 1 ||
    //         platformFlag === 4 ||
    //         platformFlag === 5 ||
    //         platformFlag === 7
    //     ) {
    //         setSelectedPlatform("DOMO");
    //     } else if (platformFlag === 2 || platformFlag === 6) {
    //         setSelectedPlatform("PowerBi");
    //     } else if (platformFlag === 3) {
    //         setSelectedPlatform("Tableau");
    //     }
    // }


    // ================= NEW STATES ==================================
    const [searchText, setSearchText] = useState('');
    const [debouncedSearchText] = useDebounce(searchText, 300); // Reduced debounce time for responsiveness

    const [activeTab, setActiveTab] = useState('dashboard');
    const [viewTab, setViewTab] = useState('grid');


    const handleViewClick = (tabName) => {
        setViewTab(tabName);
        // console.log(tabName);
    };



    // const dashboardColumns = [
    //     { field: 'number', headerName: 'ID', width: 70, align: 'center', headerAlign: 'center', resizable: false },
    //     { field: 'dashboard_name', headerName: 'Dashboard Name', flex: 1, minWidth: 200, resizable: false },
    //     { field: 'dashboardOwner', headerName: 'Assined By', flex: 1, minWidth: 100, resizable: false },
    //     {
    //         field: 'date',
    //         headerName: 'Assigned On',
    //         width: 150,
    //         align: 'center',
    //         headerAlign: 'center'
    //         , resizable: false
    //     },
    //     {
    //         field: 'actions',
    //         headerName: 'Actions',
    //         width: 200,
    //         align: 'center',
    //         headerAlign: 'center',
    //         sortable: false,
    //         renderCell: (params) => (
    //             <>
    //                 <Button
    //                     onClick={() => viewDashboard(params.row.id, params.row.dashboard_platform_flag)}
    //                     size="small"
    //                     variant="outlined" startIcon={<VisibilityIcon />}
    //                     className='lowercase'
    //                 >
    //                     View
    //                 </Button>
    //             </>
    //         )
    //         , resizable: false
    //     },

    // ];

    // const dashboardRows = filteredDashboards && filteredDashboards
    //     .sort((a, b) => {
    //         if (a.dashboard_name < b.dashboard_name) {
    //             return -1;
    //         }
    //         if (a.dashboard_name > b.dashboard_name) {
    //             return 1;
    //         }
    //         return 0;
    //     })
    //     .map((dashboard, index) => ({
    //         id: dashboard.dashboard_id,
    //         number: index + 1,
    //         dashboard_name: dashboard.dashboard_name,
    //         dashboardOwner: `${dashboard.first_name} ${dashboard.last_name}`,
    //         dashboard_platform_flag: dashboard.dashboard_platform_flag,
    //         date: `${dashboard.created_on.split("T")[0] || 'N/A'}`,
    //         users: dashboard.count == null ? 0 : dashboard.count,
    //         dashboard_embed_id: dashboard.dashboard_embed_id,
    //         workspace_id: dashboard.workspace_id,
    //         single_role: dashboard.single_role,
    //         trusted_attribute: dashboard.trusted_attribute,
    //         admin_id: dashboard.admin_id,

    //         // Additional fields needed for actions
    //         // dashboardId: dashboard.id,
    //         // dashboardPlatformFlag: dashboard.dashboard_platform_flag
    //     }));

    return (
        <>

            {/* ----------------  primaryActiveTab === 'Dashboards' START ----------------*/}

            {primaryActiveTab === 'Dashboards' && (

                <div className="mt-3 flex justify-between items-center border-b border-gray-200">
                    {/* Search Bar */}
                    <div className="flex items-center space-x-1 rounded-md text-sm transition border border-gray-200 bg-white shadow-sm mb-3">
                        <div className="flex items-center space-x-1 pl-3 pr-2 py-2 text-gray-700">
                            <IconSearch size={16} />
                            <input
                                type="text"
                                value={searchText}
                                onChange={handleSearchChange}
                                placeholder="Search dashboards..."
                                className="text-sm focus:outline-none bg-transparent border-0 w-40"
                            />
                        </div>
                        {searchText.length > 0 && (
                            <button className={`px-3 py-2 text-gray-800 hover:text-${selectedColor}-600 border-l`}>
                                <IconSend className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                </div>
            )}

            {/* Grid View - only visible when activeTab === 'dashboard' and viewTab === 'grid' */}
            {primaryActiveTab === 'Dashboards' && activeTab === 'dashboard' && (
                <div className="flex-1 overflow-y-auto py-4 ">
                    {/* Assets Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
                        {filteredDashboards &&
                            filteredDashboards
                                .sort((a, b) => {
                                    if (a.dashboard_name < b.dashboard_name) return -1;
                                    if (a.dashboard_name > b.dashboard_name) return 1;
                                    return 0;
                                })
                                .map((dashboard, index) => (
                                    <div
                                        key={index}
                                        className="bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
                                    >
                                        {/* Header */}
                                        <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
                                            <div className="flex items-center space-x-3">
                                                <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
                                                    <img
                                                        src={
                                                            dashboard.dashboard_platform_flag === 1
                                                                ? powerbiLogo
                                                                : dashboard.dashboard_platform_flag === 0
                                                                    ? domoLogo
                                                                    : dashboard.dashboard_platform_flag === 2
                                                                        ? tableauLogo
                                                                        : ""
                                                        }
                                                        alt={
                                                            dashboard.dashboard_platform_flag === 1
                                                                ? "PowerBI"
                                                                : dashboard.dashboard_platform_flag === 0
                                                                    ? "DOMO"
                                                                    : dashboard.dashboard_platform_flag === 2
                                                                        ? "Tableau"
                                                                        : "Dashboard"
                                                        }
                                                        className="w-6 h-6 object-contain" />
                                                </div>
                                                <div>
                                                    <h3 className="font-medium text-sm text-gray-800">
                                                        {dashboard.dashboard_platform_flag === 1
                                                            ? "PowerBI"
                                                            : dashboard.dashboard_platform_flag === 0
                                                                ? "DOMO"
                                                                : dashboard.dashboard_platform_flag === 2
                                                                    ? "Tableau"
                                                                    : "Unknown Platform"}
                                                    </h3>
                                                    <p className="text-xs text-gray-500">
                                                        Dashboard
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Main content */}
                                        <div className="p-4 flex-grow bg-white">
                                            <div className="mb-4 w-11/12">
                                                <h4
                                                    className={`font-bold bg-transparent text-${selectedColor}-500  mb-1 break-words whitespace-normal`}
                                                >
                                                    {capitalizeDashboardName(dashboard.dashboard_name)}
                                                </h4>
                                                <div className="h-[2px] w-20 bg-gray-200 mb-3"></div>
                                            </div>

                                            <p className="text-sm font-semibold text-gray-700 mb-2">
                                                Owned by:{' '}
                                                <span className="text-gray-500 font-normal">
                                                    {dashboard.first_name + " " + dashboard.last_name}
                                                </span>
                                            </p>


                                            <p className="text-sm font-semibold text-gray-700 mb-2">
                                                Date:{' '}
                                                <span className="text-gray-500 font-normal">
                                                    {formatDate(dashboard.created_on)}
                                                </span>
                                            </p>

                                        </div>

                                        {/* Footer */}
                                        <div className="bg-gray-50 px-3 py-2.5 border-t mt-auto">
                                            <div className="flex justify-end items-center">


                                                <div className={`p-[2px] rounded-full bg-${selectedColor}-600`}>
                                                    <button
                                                        className={`bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-sm transition-all duration-200 font-medium rounded-full`}
                                                       onClick={() => viewDashboard(dashboard.dashboard_id, dashboard.dashboard_platform_flag)}
                                                    >
                                                        <span>View</span>
                                                    </button>

                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                    </div>

                    {/* If no assets in the array */}
                    {filteredDashboards.length === 0 && (
                        <div className="flex flex-col items-center justify-center p-10 bg-gray-50 rounded-lg mt-4 border border-dashed border-gray-300">
                            <div className="text-gray-400 mb-4">
                                <IconTable size={48} />
                            </div>
                            <h3 className="text-gray-600 font-medium mb-2">No assets found</h3>
                        </div>
                    )}
                </div>
            )}






            {/* ----------------  primaryActiveTab === 'Dashboards' END ----------------*/}


        </>


    )
}

export default UsersDashboards
