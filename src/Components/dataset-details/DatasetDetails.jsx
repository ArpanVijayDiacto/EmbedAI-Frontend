// // DatasetDetails.jsx 
// import React, { useState, useRef, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { IconArrowLeft, IconDatabase, IconDotsVertical, IconEdit, IconTrash } from '@tabler/icons-react';
// import Overview from './Overview';
// import Data from './Data';
// import AiReadiness from './AiReadiness';
// import User from '../../assets/user.png'

// import axios from 'axios';
// import jwt_decode from 'jwt-decode';
// import { useSnackbar } from 'notistack';

// /* ─────────────── Project modules ───────────── */
// import { useTheme } from '../../ThemeContext.jsx';
// import { baseURL } from '../../constants';
// import Loader from '../../loader/Loader.jsx';

// const DatasetDetails = () => {
//     const [activeTab, setActiveTab] = useState('overview');
//     const [activeTableTab, setActiveTableTab] = useState(''); // For table switching
//     const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//     const dropdownRef = useRef(null);
//     const navigate = useNavigate();
//     const { enqueueSnackbar } = useSnackbar();
//     const _theme = useTheme(); // keep hook wired if you style by theme later

//     // Support routes like /view/:id OR /dataset/:assetId
//     const { id, assetId: assetIdParam } = useParams();
//     const assetId = assetIdParam || id;

//     // Live dataset state
//     const [loading, setLoading] = useState(true);
//     const [assetData, setAssetData] = useState({
//         asset_type: 'single', // 'single' or 'combined'
//         platform: 'Snowflake',
//         name: '',
//         tables: [],
//         _raw: null, // full payload for child tabs if needed
//     });

//     /* ──────────────────────────────────────────────────────────────── *
//      *  Fetch dataset details (auto-detect platform on backend)
//      * ──────────────────────────────────────────────────────────────── */
//     useEffect(() => {
//         if (!assetId) return;
//         let cancelled = false;

//         (async () => {
//             setLoading(true);
//             try {
//                 const { data } = await axios.get(`${baseURL}/dataset/${assetId}`);
//                 if (cancelled) return;

//                 const { asset, snowflake, mysql, mssql, excel, combined } = data || {};

//                 // SINGLE asset flow
//                 if ((asset?.type || '').toLowerCase() === 'single') {
//                     const section =
//                         asset?.platform === 'Snowflake' ? snowflake :
//                             asset?.platform === 'MySQL' ? mysql :
//                                 asset?.platform === 'MSSQL' ? mssql :
//                                     asset?.platform === 'Excel' ? excel : null;

//                     const tables = (section?.tables || []).map(t => ({
//                         id: t.tableName,
//                         name: t.tableName,
//                         label: (t.tableName || '').toUpperCase(),
//                     }));

//                     setAssetData({
//                         asset_type: 'single',
//                         platform: asset?.platform || 'Snowflake',
//                         name: asset?.name || (tables[0]?.name ?? ''),
//                         tables,
//                         _raw: data,
//                     });

//                     setActiveTableTab(tables[0]?.id || '');
//                     setLoading(false);
//                     return;
//                 }

//                 // COMBINED asset flow
//                 if ((asset?.type || '').toLowerCase() === 'combined') {
//                     const items = Array.isArray(combined?.items) ? combined.items : [];

//                     // Build one tab per constituent asset/table
//                     const tabs = items.map((item) => {
//                         const plat = item.platform;
//                         let tname =
//                             plat === 'Snowflake' ? item.snowflake?.tables?.[0]?.tableName :
//                                 plat === 'MySQL' ? item.mysql?.tables?.[0]?.tableName :
//                                     plat === 'MSSQL' ? item.mssql?.tables?.[0]?.tableName :
//                                         plat === 'Excel' ? item.excel?.tables?.[0]?.tableName :
//                                             null;

//                         const labelBase = (tname || item.assetName || 'TABLE').toString();
//                         // const label = `${labelBase} • ${plat}`.toUpperCase();
//                         const label = labelBase.toUpperCase();
//                         return {
//                             id: item.assetId,   // use child assetId as stable key
//                             name: tname || item.assetName || 'Table',
//                             label,
//                         };
//                     });

//                     setAssetData({
//                         asset_type: 'combined',
//                         platform: 'Combined',
//                         name: asset?.name || 'COMBINED DATASET',
//                         tables: tabs,
//                         _raw: data,
//                     });

//                     setActiveTableTab(tabs[0]?.id || '');
//                     setLoading(false);
//                     return;
//                 }

//                 // Fallback (unknown type)
//                 setAssetData({
//                     asset_type: asset?.type || 'single',
//                     platform: asset?.platform || 'Snowflake',
//                     name: asset?.name || '',
//                     tables: [],
//                     _raw: data,
//                 });
//                 setActiveTableTab('');
//             } catch (err) {
//                 console.error('Failed to load dataset details:', err);
//                 enqueueSnackbar('Failed to load dataset details.', { variant: 'error' });
//             } finally {
//                 if (!cancelled) setLoading(false);
//             }
//         })();

//         return () => {
//             cancelled = true;
//         };
//     }, [assetId, enqueueSnackbar]);

//     // Close dropdown when clicking outside
//     useEffect(() => {
//         const handleClickOutside = (event) => {
//             if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//                 setIsDropdownOpen(false);
//             }
//         };

//         document.addEventListener('mousedown', handleClickOutside);
//         return () => {
//             document.removeEventListener('mousedown', handleClickOutside);
//         };
//     }, []);

//     const handleEdit = () => {
//         console.log('Edit dataset');
//         setIsDropdownOpen(false);
//     };

//     const handleDelete = () => {
//         console.log('Delete dataset');
//         setIsDropdownOpen(false);
//     };

//     const tabs = [
//         { id: 'overview', label: 'OVERVIEW' },
//         { id: 'aireadiness', label: 'AI READINESS' }
//     ];

//     const renderTabContent = () => {
//         if (loading) {
//             return (
//                 <div className="fixed inset-0 flex justify-center items-center bg-white bg-opacity-75 z-50">
//                     <Loader />
//                 </div>
//             );
//             // return <div className="p-6 text-gray-500">Loading dataset…</div>;
//         }
//         switch (activeTab) {
//             case 'overview':
//                 return <Overview activeTable={activeTableTab} assetType={assetData.asset_type} data={assetData._raw} />;
//             case 'aireadiness':
//                 return <AiReadiness activeTable={activeTableTab} assetType={assetData.asset_type} data={assetData._raw} />;
//             default:
//                 return <Overview activeTable={activeTableTab} assetType={assetData.asset_type} data={assetData._raw} />;
//         }
//     };

//     // Calculate width for each table tab based on number of tables
//     const getTableTabWidth = () => {
//         const tableCount = assetData.tables.length;
//         if (tableCount === 2) return 'w-1/2';
//         if (tableCount === 3) return 'w-1/3';
//         return 'w-full';
//     };

//     return (
//         <div className="h-screen bg-gray-50 flex flex-col">
//             {/* Fixed Top Navigation Bar */}
//             <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0 relative z-40">
//                 <div className="flex items-center justify-between">
//                     {/* Left Section */}
//                     <div className="flex items-center space-x-4">
//                         <button
//                             className="flex items-center text-gray-600 hover:text-gray-800"
//                             onClick={() => navigate(-1)}
//                             aria-label="Go back"
//                         >
//                             <IconArrowLeft size={20} className="mr-1" />
//                         </button>
//                         <div className="h-7 w-px bg-gray-300"></div>
//                         <div className="flex items-center space-x-2 text-gray-600 text-sm">
//                             <IconDatabase size={16} />
//                             <span>{assetData.name || 'DATASET'}</span>
//                         </div>
//                     </div>

//                     {/* Center Section - Main Tabs Navigation */}
//                     <div className="flex items-center">
//                         <nav className="flex space-x-8 relative">
//                             {tabs.map((tab) => (
//                                 <button
//                                     key={tab.id}
//                                     onClick={() => setActiveTab(tab.id)}
//                                     className={`py-1 px-1 font-medium text-sm transition-colors duration-200 relative ${activeTab === tab.id
//                                         ? 'text-blue-600'
//                                         : 'text-gray-500 hover:text-gray-700'
//                                         }`}
//                                 >
//                                     {tab.label}
//                                     {activeTab === tab.id && (
//                                         <div className="absolute -bottom-4 left-0 right-0 h-0.5 bg-blue-500"></div>
//                                     )}
//                                 </button>
//                             ))}
//                         </nav>
//                     </div>

//                     {/* Right Section */}
//                     <div className="flex items-center space-x-4">

//                     </div>
//                 </div>
//             </div>

//             {/* Conditional Table Switch Tab - Only for Combined Assets */}
//             {assetData.asset_type === 'combined' && assetData.tables.length > 0 && (
//                 <div className="bg-white border-b border-gray-200 flex-shrink-0 relative z-30">
//                     <div className="flex w-full">
//                         {assetData.tables.map((table) => (
//                             <button
//                                 key={table.id}
//                                 onClick={() => setActiveTableTab(table.id)}
//                                 className={`${getTableTabWidth()} py-4 px-6 font-medium text-sm transition-colors duration-200 relative border-r border-gray-200 last:border-r-0 ${activeTableTab === table.id
//                                     ? 'text-blue-600 bg-blue-50'
//                                     : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
//                                     }`}
//                             >
//                                 <span className="block">{table.label}</span>
//                                 {activeTableTab === table.id && (
//                                     <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></div>
//                                 )}
//                             </button>
//                         ))}
//                     </div>
//                 </div>
//             )}

//             {/* Tab Content */}
//             <div className={`flex-1 ${activeTab === 'overview' || activeTab === 'data' ? 'overflow-hidden' : 'overflow-auto'}`}>
//                 {renderTabContent()}
//             </div>
//         </div>
//     );
// };

// export default DatasetDetails;


// DatasetDetails.jsx 
import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IconArrowLeft, IconDatabase } from '@tabler/icons-react';
import Overview from './Overview';
import AiReadiness from './AiReadiness';
import User from '../../assets/user.png'

import axios from 'axios';
import jwt_decode from 'jwt-decode';
import { useSnackbar } from 'notistack';

/* ─────────────── Project modules ───────────── */
import { useTheme } from '../../ThemeContext.jsx';
import { baseURL } from '../../constants';
import Loader from '../../loader/Loader.jsx';

const DatasetDetails = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [activeTableTab, setActiveTableTab] = useState(''); // For table switching
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const _theme = useTheme(); // keep hook wired if you style by theme later

    // Support routes like /view/:id OR /dataset/:assetId
    const { id, assetId: assetIdParam } = useParams();
    const assetId = assetIdParam || id;

    // Live dataset state
    const [loading, setLoading] = useState(true);
    const [assetData, setAssetData] = useState({
        asset_type: 'single', // 'single' or 'combined'
        platform: 'Snowflake',
        name: '',
        tables: [],
        _raw: null, // full payload for child tabs if needed
    });

    /* ──────────────────────────────────────────────────────────────── *
     *  Fetch dataset details (auto-detect platform on backend)
     * ──────────────────────────────────────────────────────────────── */
    useEffect(() => {
        if (!assetId) return;
        let cancelled = false;

        (async () => {
            setLoading(true);
            try {
                const { data } = await axios.get(`${baseURL}/dataset/${assetId}`);
                if (cancelled) return;

                // include 'lakehouse' here
                const { asset, snowflake, mysql, mssql, excel, lakehouse, combined } = data || {};

                // SINGLE asset flow
                if ((asset?.type || '').toLowerCase() === 'single') {
                    const section =
                        asset?.platform === 'Snowflake' ? snowflake :
                            asset?.platform === 'MySQL' ? mysql :
                                asset?.platform === 'MSSQL' ? mssql :
                                    asset?.platform === 'Excel' ? excel :
                                        asset?.platform === 'Lakehouse' ? lakehouse :
                                            null;

                    const tables = (section?.tables || []).map(t => ({
                        id: t.tableName,
                        name: t.tableName,
                        label: (t.tableName || '').toUpperCase(),
                    }));

                    setAssetData({
                        asset_type: 'single',
                        platform: asset?.platform || 'Snowflake',
                        name: asset?.name || (tables[0]?.name ?? ''),
                        tables,
                        _raw: data,
                    });

                    setActiveTableTab(tables[0]?.id || '');
                    setLoading(false);
                    return;
                }

                // COMBINED asset flow
                if ((asset?.type || '').toLowerCase() === 'combined') {
                    const items = Array.isArray(combined?.items) ? combined.items : [];

                    // Build one tab per constituent asset/table
                    const tabs = items.map((item) => {
                        const plat = item.platform;
                        let tname =
                            plat === 'Snowflake' ? item.snowflake?.tables?.[0]?.tableName :
                                plat === 'MySQL' ? item.mysql?.tables?.[0]?.tableName :
                                    plat === 'MSSQL' ? item.mssql?.tables?.[0]?.tableName :
                                        plat === 'Excel' ? item.excel?.tables?.[0]?.tableName :
                                            plat === 'Lakehouse' ? item.lakehouse?.tables?.[0]?.tableName :
                                                null;

                        const labelBase = (tname || item.assetName || 'TABLE').toString();
                        const label = labelBase.toUpperCase();
                        return {
                            id: item.assetId,   // use child assetId as stable key
                            name: tname || item.assetName || 'Table',
                            label,
                        };
                    });

                    setAssetData({
                        asset_type: 'combined',
                        platform: 'Combined',
                        name: asset?.name || 'COMBINED DATASET',
                        tables: tabs,
                        _raw: data,
                    });

                    setActiveTableTab(tabs[0]?.id || '');
                    setLoading(false);
                    return;
                }

                // Fallback (unknown type)
                setAssetData({
                    asset_type: asset?.type || 'single',
                    platform: asset?.platform || 'Snowflake',
                    name: asset?.name || '',
                    tables: [],
                    _raw: data,
                });
                setActiveTableTab('');
            } catch (err) {
                console.error('Failed to load dataset details:', err);
                enqueueSnackbar('Failed to load dataset details.', { variant: 'error' });
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [assetId, enqueueSnackbar]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleEdit = () => {
        console.log('Edit dataset');
        setIsDropdownOpen(false);
    };

    const handleDelete = () => {
        console.log('Delete dataset');
        setIsDropdownOpen(false);
    };

    const tabs = [
        { id: 'overview', label: 'OVERVIEW' },
        { id: 'aireadiness', label: 'AI READINESS' }
    ];

    const renderTabContent = () => {
        if (loading) {
            return (
                <div className="fixed inset-0 flex justify-center items-center bg-white bg-opacity-75 z-50">
                    <Loader />
                </div>
            );
        }
        switch (activeTab) {
            case 'overview':
                return <Overview activeTable={activeTableTab} assetType={assetData.asset_type} data={assetData._raw} />;
            case 'aireadiness':
                return <AiReadiness activeTable={activeTableTab} assetType={assetData.asset_type} data={assetData._raw} />;
            default:
                return <Overview activeTable={activeTableTab} assetType={assetData.asset_type} data={assetData._raw} />;
        }
    };

    // Calculate width for each table tab based on number of tables
    const getTableTabWidth = () => {
        const tableCount = assetData.tables.length;
        if (tableCount === 2) return 'w-1/2';
        if (tableCount === 3) return 'w-1/3';
        return 'w-full';
    };

    const handleBackButton = () => {
        navigate('/dashboard/settings/add-assets', { state: { primaryTab: 'Datasets' } });
    }

    return (
        <div className="h-screen bg-gray-50 flex flex-col">
            {/* Fixed Top Navigation Bar */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0 relative z-40">
                <div className="flex items-center justify-between">
                    {/* Left Section */}
                    <div className="flex items-center space-x-4">
                        <button
                            className="flex items-center text-gray-600 hover:text-gray-800"
                            onClick={handleBackButton}
                            aria-label="Go back"
                        >
                            <IconArrowLeft size={20} className="mr-1" />
                        </button>
                        <div className="h-7 w-px bg-gray-300"></div>
                        <div className="flex items-center space-x-2 text-gray-600 text-sm">
                            <IconDatabase size={16} />
                            <span>{assetData.name || 'DATASET'}</span>
                        </div>
                    </div>

                    {/* Center Section - Main Tabs Navigation */}
                    <div className="flex items-center">
                        <nav className="flex space-x-8 relative">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`py-1 px-1 font-medium text-sm transition-colors duration-200 relative ${activeTab === tab.id
                                        ? 'text-blue-600'
                                        : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    {tab.label}
                                    {activeTab === tab.id && (
                                        <div className="absolute -bottom-4 left-0 right-0 h-0.5 bg-blue-500"></div>
                                    )}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Right Section */}
                    <div className="flex items-center space-x-4">
                        {/* reserved */}
                    </div>
                </div>
            </div>

            {/* Conditional Table Switch Tab - Only for Combined Assets */}
            {assetData.asset_type === 'combined' && assetData.tables.length > 0 && (
                <div className="bg-white border-b border-gray-200 flex-shrink-0 relative z-30">
                    <div className="flex w-full">
                        {assetData.tables.map((table) => (
                            <button
                                key={table.id}
                                onClick={() => setActiveTableTab(table.id)}
                                className={`${getTableTabWidth()} py-4 px-6 font-medium text-sm transition-colors duration-200 relative border-r border-gray-200 last:border-r-0 ${activeTableTab === table.id
                                    ? 'text-blue-600 bg-blue-50'
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                <span className="block">{table.label}</span>
                                {activeTableTab === table.id && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Tab Content */}
            <div className={`flex-1 ${activeTab === 'overview' || activeTab === 'data' ? 'overflow-hidden' : 'overflow-auto'}`}>
                {renderTabContent()}
            </div>
        </div>
    );
};

export default DatasetDetails;
