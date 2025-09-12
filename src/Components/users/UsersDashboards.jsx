import React, { useEffect, useState } from 'react';

import { IconSearch, IconSend, IconTable } from '@tabler/icons-react';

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

/* ───────────────  Routing ──────────── */
import { useNavigate } from 'react-router-dom';

const UsersDashboards = () => {
    const { selectedColor } = useTheme();

    const [users, setUsers] = useState([]);
    const [userList, setUserList] = useState([]);

    const [dashboards, setDashboards] = useState([]);
    const [dashboardList, setDashboardList] = useState([]);
    const [filteredDashboards, setFilteredDashboards] = useState([]);

    const [primaryActiveTab, setPrimaryActiveTab] = useState('Dashboards');

    // Search state (debounced)
    const [searchText, setSearchText] = useState('');
    const [debouncedSearchText] = useDebounce(searchText, 300);

    const [activeTab, setActiveTab] = useState('dashboard');

    const history = useNavigate();

    // Initial load
    useEffect(() => {
        const decodedToken = localStorage.getItem('auth')
            ? jwt_decode(localStorage.getItem('auth'))
            : null;
        // (decodedToken currently not used here, preserved call timing)

        getDashboards();
        getAllUsers();
    }, []);

    // Fetch users
    function getAllUsers() {
        axios
            .get(`${baseURL}/getAllUsersByOrgId`)
            .then(function (response) {
                const usersData = response.data.users.filter((user) => user.role === 2);
                setUsers(usersData);

                const userOptions = usersData.map((user) => ({
                    value: user.id,
                    label: user.first_name + ' ' + user.last_name,
                }));
                setUserList(userOptions);
            })
            .catch(function () {
                // Swallowing error as per existing logic
            });
    }

    // Fetch dashboards
    function getDashboards() {
        axios
            .get(`${baseURL}/getDashboardsById`)
            .then(function (response) {
                const allDashboards = response.data.dashboards;
                setDashboards(allDashboards);
                setFilteredDashboards(allDashboards); // initialize visible list

                const dashboardOptions = allDashboards.map((dashboard) => ({
                    value: dashboard.id,
                    label: dashboard.dashboard_name,
                }));
                setDashboardList(dashboardOptions);
            })
            .catch(function () {
                // Swallowing error as per existing logic
            });
    }

    // Navigate to view
    const viewDashboard = (dashboardId, dashboardPlatform) => {
        history(`/dashboard/view-dashboard/${dashboardId}/${dashboardPlatform}`);
    };

    // Search input handler
    const handleSearchChange = (e) => setSearchText(e.target.value);

    // Format date helper
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    // Capitalize dashboard name helper
    const capitalizeDashboardName = (name) => {
        if (!name || typeof name !== 'string') return '';
        return name
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    };

    // 🔎 Apply search filter (debounced) — filters by dashboard name
    useEffect(() => {
        const q = debouncedSearchText.trim().toLowerCase();
        if (!q) {
            setFilteredDashboards(dashboards);
            return;
        }
        const filtered = dashboards.filter((d) =>
            (d.dashboard_name || '').toLowerCase().includes(q)
        );
        setFilteredDashboards(filtered);
    }, [debouncedSearchText, dashboards]);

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
                            <button
                                className={`px-3 py-2 text-gray-800 hover:text-${selectedColor}-600 border-l`}
                                type="button"
                                aria-label="apply search"
                            >
                                <IconSend className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Grid View - only visible when activeTab === 'dashboard' */}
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
                                                                        : ''
                                                        }
                                                        alt={
                                                            dashboard.dashboard_platform_flag === 1
                                                                ? 'PowerBI'
                                                                : dashboard.dashboard_platform_flag === 0
                                                                    ? 'DOMO'
                                                                    : dashboard.dashboard_platform_flag === 2
                                                                        ? 'Tableau'
                                                                        : 'Dashboard'
                                                        }
                                                        className="w-6 h-6 object-contain"
                                                    />
                                                </div>
                                                <div>
                                                    <h3 className="font-medium text-sm text-gray-800">
                                                        {dashboard.dashboard_platform_flag === 1
                                                            ? 'PowerBI'
                                                            : dashboard.dashboard_platform_flag === 0
                                                                ? 'DOMO'
                                                                : dashboard.dashboard_platform_flag === 2
                                                                    ? 'Tableau'
                                                                    : 'Unknown Platform'}
                                                    </h3>
                                                    <p className="text-xs text-gray-500">Dashboard</p>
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
                                                    {dashboard.first_name + ' ' + dashboard.last_name}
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
                                                        className="bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-sm transition-all duration-200 font-medium rounded-full"
                                                        onClick={() =>
                                                            viewDashboard(
                                                                dashboard.dashboard_id,
                                                                dashboard.dashboard_platform_flag
                                                            )
                                                        }
                                                    >
                                                        <span>View</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                    </div>

                    {/* Empty state */}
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
    );
};

export default UsersDashboards;
