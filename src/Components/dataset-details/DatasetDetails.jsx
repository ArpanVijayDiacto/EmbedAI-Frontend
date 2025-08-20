

// import React, { useState, useRef, useEffect } from 'react';
// import { IconArrowLeft, IconDatabase, IconTag, IconUser, IconClock, IconDotsVertical, IconEdit, IconTrash } from '@tabler/icons-react';
// import Overview from './Overview';
// import Data from './Data';
// import AiReadiness from './AiReadiness';
// import User from '../../assets/user.png'
// /* ───────────────  Import Images ─────────────── */
// import SnowflakeIcon from '../../assets/snowflake.png';
// import MySQLIcon from '../../assets/mysqllogo3.png';
// import MssqlIcon from '../../assets/MsSql.png';
// import ExcelIcon from '../../assets/excel.png'

// const DatasetDetails = () => {
//     const [activeTab, setActiveTab] = useState('overview');
//     const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//     const dropdownRef = useRef(null);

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
//         // Add your edit logic here
//     };

//     const handleDelete = () => {
//         console.log('Delete dataset');
//         setIsDropdownOpen(false);
//         // Add your delete logic here
//     };

//     const tabs = [
//         { id: 'overview', label: 'OVERVIEW' },
//         { id: 'data', label: 'DATA' },
//         { id: 'aireadiness', label: 'AI READINESS' }
//     ];

//     const renderTabContent = () => {
//         switch (activeTab) {
//             case 'overview':
//                 return <Overview />;
//             case 'data':
//                 return <Data />;
//             case 'aireadiness':
//                 return <AiReadiness />;
//             default:
//                 return <Overview />;
//         }
//     };

//     return (
//         <div className="min-h-screen bg-gray-50">
//             {/* Top Navigation Bar */}
//             <div className="bg-white border-b border-gray-200 px-6 py-4">
//                 <div className="flex items-center justify-between">
//                     <div className="flex items-center space-x-4">
//                         <button className="flex items-center text-gray-600 hover:text-gray-800">
//                             <IconArrowLeft size={20} className="mr-1" />
//                         </button>

//                         {/* Vertical separator line */}
//                         <div className="h-7 w-px bg-gray-300"></div>

//                         <div className="flex items-center space-x-2 text-gray-600 text-sm">
//                             <IconDatabase size={16} />
//                             <span>PWW_SALESFORCE</span>
//                             {/* <span className="text-gray-400">2,181 rows</span> */}
//                         </div>
//                     </div>

//                     <div className="flex items-center space-x-4">
//                         <div className="flex items-center">
//                             <img
//                                 className="object-cover rounded-full h-7 w-7 cursor-pointer"
//                                 src={User}
//                                 alt="avatar"
//                             />
//                         </div>
//                         <div className="relative" ref={dropdownRef}>
//                             <button
//                                 className="flex items-center text-gray-600 hover:text-gray-800"
//                                 onClick={() => setIsDropdownOpen(!isDropdownOpen)}
//                             >
//                                 <IconDotsVertical size={20} />
//                             </button>

//                             {/* Dropdown menu */}
//                             <div
//                                 className={`absolute right-0 top-full mt-2 w-48 py-2 origin-top-right bg-white rounded-md shadow-xl border border-gray-200 transition-all duration-300 transform z-50 ${isDropdownOpen
//                                     ? 'opacity-100 translate-y-0'
//                                     : 'opacity-0 -translate-y-2 pointer-events-none'
//                                     }`}
//                             >
//                                 <button
//                                     onClick={handleEdit}
//                                     className="flex items-center w-full px-4 py-3 text-sm text-gray-800 capitalize transition-colors duration-300 transform hover:bg-blue-50"
//                                 >
//                                     <IconEdit className="w-5 h-5 mr-3" />
//                                     <span>Edit Dataset</span>
//                                 </button>
//                                 <button
//                                     onClick={handleDelete}
//                                     className="flex items-center w-full px-4 py-3 text-sm text-gray-800 capitalize transition-colors duration-300 transform hover:bg-red-50 hover:text-red-600"
//                                 >
//                                     <IconTrash className="w-5 h-5 mr-3" />
//                                     <span>Delete Dataset</span>
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Dataset Header */}
//             <div className="bg-white border-b border-gray-200 px-6 py-6">
//                 <div className="flex items-start space-x-4">
//                     <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
//                         <IconDatabase size={32} className="text-blue-600" />
//                     </div>

//                     <div className="flex-1">
//                         <div className="flex items-center space-x-3 mb-2">
//                             <h1 className="text-2xl font-semibold text-gray-900">
//                                 PWW_SALESFORCE
//                             </h1>
//                         </div>

//                         <div className="flex items-center space-x-4 text-sm text-gray-600">
//                             <div className="flex items-center space-x-2">
//                                 <div className="bg-gray-50 p-2 border border-gray-200 rounded-lg flex items-center justify-center w-8 h-8 shadow-sm">
//                                     <img src={SnowflakeIcon} alt='icon' className="w-5 h-5 object-contain" />
//                                 </div>
//                                 <span>Snowflake</span>
//                             </div>

//                             <span className="text-gray-800">•</span>
//                             <div className="flex items-center">
//                                 <span>5 columns</span>
//                             </div>
//                             <span className="text-gray-800">•</span>
//                             <div className="flex items-center">
//                                 <span>2,181 rows</span>
//                             </div>
//                             <span className="text-gray-800">•</span>
//                             <div className="flex items-center space-x-2">
//                                 <IconClock size={16} />
//                                 <span>Created at : 19-08-2025</span>
//                             </div>
//                             <span className="text-gray-400">•</span>
//                             <div className="flex items-center space-x-1">
//                                 <IconUser size={16} />
//                                 <span>Owned by :</span>
//                                 <span>Arpan Vijay</span>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>

//             {/* Tabs Navigation */}
//             <div className="bg-white border-b border-gray-200">
//                 <div className="px-6">
//                     <nav className="flex space-x-8">
//                         {tabs.map((tab) => (
//                             <button
//                                 key={tab.id}
//                                 onClick={() => setActiveTab(tab.id)}
//                                 className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${activeTab === tab.id
//                                     ? 'border-blue-500 text-blue-600'
//                                     : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                                     }`}
//                             >
//                                 {tab.label}
//                             </button>
//                         ))}
//                     </nav>
//                 </div>
//             </div>

//             {/* Tab Content */}
//             <div className="flex-1">
//                 {renderTabContent()}
//             </div>
//         </div>
//     );
// };

// export default DatasetDetails;


import React, { useState, useRef, useEffect } from 'react';
import { IconArrowLeft, IconDatabase, IconTag, IconUser, IconClock, IconDotsVertical, IconEdit, IconTrash } from '@tabler/icons-react';
import Overview from './Overview';
import Data from './Data';
import AiReadiness from './AiReadiness';
import User from '../../assets/user.png'
/* ───────────────  Import Images ─────────────── */
import SnowflakeIcon from '../../assets/snowflake.png';
import MySQLIcon from '../../assets/mysqllogo3.png';
import MssqlIcon from '../../assets/MsSql.png';
import ExcelIcon from '../../assets/excel.png'

const DatasetDetails = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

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
        // Add your edit logic here
    };

    const handleDelete = () => {
        console.log('Delete dataset');
        setIsDropdownOpen(false);
        // Add your delete logic here
    };

    const tabs = [
        { id: 'overview', label: 'OVERVIEW' },
        { id: 'data', label: 'DATA PREVIEW' },
        { id: 'aireadiness', label: 'AI READINESS' }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return <Overview />;
            case 'data':
                return <Data />;
            case 'aireadiness':
                return <AiReadiness />;
            default:
                return <Overview />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Navigation Bar with Tabs in Center */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 ">
                <div className="flex items-center justify-between">
                    {/* Left Section */}
                    <div className="flex items-center space-x-4">
                        <button className="flex items-center text-gray-600 hover:text-gray-800">
                            <IconArrowLeft size={20} className="mr-1" />
                        </button>

                        {/* Vertical separator line */}
                        <div className="h-7 w-px bg-gray-300"></div>

                        <div className="flex items-center space-x-2 text-gray-600 text-sm">
                            <IconDatabase size={16} />
                            <span>PWW_SALESFORCE</span>
                        </div>
                    </div>

                    {/* Center Section - Tabs Navigation */}
                    <div className="flex items-center">
                        <nav className="flex space-x-8">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    
                                    className={`py-1 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${activeTab === tab.id
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Right Section */}
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                            <img
                                className="object-cover rounded-full h-7 w-7 cursor-pointer"
                                src={User}
                                alt="avatar"
                            />
                        </div>
                        <div className="relative" ref={dropdownRef}>
                            <button
                                className="flex items-center text-gray-600 hover:text-gray-800"
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            >
                                <IconDotsVertical size={20} />
                            </button>

                            {/* Dropdown menu */}
                            <div
                                className={`absolute right-0 top-full mt-2 w-48 py-2 origin-top-right bg-white rounded-md shadow-xl border border-gray-200 transition-all duration-300 transform z-50 ${
                                    isDropdownOpen
                                        ? 'opacity-100 translate-y-0'
                                        : 'opacity-0 -translate-y-2 pointer-events-none'
                                }`}
                            >
                                <button
                                    onClick={handleEdit}
                                    className="flex items-center w-full px-4 py-3 text-sm text-gray-800 capitalize transition-colors duration-300 transform hover:bg-blue-50"
                                >
                                    <IconEdit className="w-5 h-5 mr-3" />
                                    <span>Edit Dataset</span>
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="flex items-center w-full px-4 py-3 text-sm text-gray-800 capitalize transition-colors duration-300 transform hover:bg-red-50 hover:text-red-600"
                                >
                                    <IconTrash className="w-5 h-5 mr-3" />
                                    <span>Delete Dataset</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1">
                {renderTabContent()}
            </div>
        </div>
    );
};

export default DatasetDetails;