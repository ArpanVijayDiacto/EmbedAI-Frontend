import React, { useEffect, useState, useMemo } from 'react';

/* ───────────────  Import Images ─────────────── */

import ExcelIcon from '../../assets/excel.png';
import * as XLSX from 'xlsx';


/* ───────────── Third-party hooks & utils ───── */
import { useDebounce } from 'use-debounce';
import axios from 'axios';
import jwt_decode from 'jwt-decode';
import { useSnackbar } from 'notistack';

/* ───────────────  Routing & forms ──────────── */
import { useNavigate, useOutletContext } from 'react-router-dom';
import Select from 'react-select';

/* ─────────────── Project modules ───────────── */
import { useTheme } from '../../ThemeContext.jsx';
import { baseURL } from '../../constants';

/* ───────────────────  Icons  ────────────────── */

import { IoIosAdd } from 'react-icons/io';


import {
    IconEdit,
    IconFileUpload,
    IconSearch,
    IconSend,
    IconShare,
    IconTable,
    IconTrash,
    IconX,

} from '@tabler/icons-react';
import { AiOutlineMinusCircle, AiOutlinePlusCircle } from 'react-icons/ai';

const UsersDocuments = () => {

    /* ─────────────── Theme & outlet context ─────────────── */
    const { selectedColor } = useTheme();
    const [action, setAction, setReRenderSidebar] = useOutletContext();
    const { enqueueSnackbar } = useSnackbar();

    const navigate = useNavigate();



    /* ───────────── Excel upload ────────────── */        // NEW (EXCEL)
    const [excelFile, setExcelFile] = useState(null);      // <input type=file>


    /* ─────────────── UI controls ─────────────── */
    const [searchText, setSearchText] = useState('');
    const [debouncedSearchText] = useDebounce(searchText, 300);
    const [activeTab, setActiveTab] = useState('documents');
    const [primaryActiveTab, setPrimaryActiveTab] = useState('Documents');

    /* ─────────────── Modal controls ─────────────── */
    const [showModal, setShowModal] = useState(false);
    const [show, setShow] = useState(false);
    const [isDatasetEdit, setIsDatasetEdit] = useState(false);


    // Main array of all user assets
    const [databaseAssets, setDatabaseAssets] = useState([]);
    const [datasetEditId, setDatasetEditId] = useState('');

    /* ─────────────── DB-platform choice ─────────────── */
    const [selectedDbPlatform, setSelectedDbPlatform] = useState('');
    const [isDbPlatformLocked, setIsDbPlatformLocked] = useState(false);

    /* ─────────────── Constants ─────────────── */
    const tablePlatforms = [
        { value: 'Excel', label: 'Excel' }
    ];

    /* ----------------- Share Modal States ----------------*/
    const [userDetails, setUserDetails] = useState([]);  // already-shared users
    const [groupDetails, setGroupDetails] = useState([]);  // already-shared groups
    const [shareModalShow, setShareModalShow] = useState(false);

    const [userSearch, setUserSearch] = useState("");
    const [userList, setUserList] = useState([]);
    const [selectedAsset, setSelectedAsset] = useState(null)


    // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    // Fetch user assets from the backend
    // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    useEffect(() => {
        fetchUserAssets();
    }, []);

    const fetchUserAssets = async () => {
        try {
            // The backend returns something like:
            // { snowflakeAssets: [...], excelAssets: [...], mysqlAssets: [...] }
            const response = await axios.get(`${baseURL}/getAssetsById`);

            const { excelAssets } = response.data;

            // For each type, map to a standard shape:
            // store the numeric ID on `dbId` and keep `asset_uuid` in `id`.


            const xlData = (excelAssets || []).map(xl => ({
                id: xl.asset_uuid,
                dbId: xl.id,
                platform: 'Excel',
                name: xl.table_name,
                table_name: xl.table_name,
                s3_key: xl.s3_key,
                createdAt: xl.created_at,
                icon: ExcelIcon

            }));



            const combinedAssets = [...xlData];
            setDatabaseAssets(combinedAssets);
        } catch (error) {
            console.error('Error fetching user assets:', error);
            enqueueSnackbar('Failed to fetch user assets', { variant: 'error' });
        }
    };


    /* ─────────────── Derived data ─────────────── */
    const currentAssets = useMemo(() => {
        if (!databaseAssets.length) return [];

        // what the user typed (after the 300 ms debounce)
        const q = debouncedSearchText.trim().toLowerCase();
        if (!q) return databaseAssets;               // empty box → show everything

        // 🔍 keep an asset only if its name matches the query
        return databaseAssets.filter(asset =>
            (asset.name || '').toLowerCase().includes(q)
        );
    }, [databaseAssets, debouncedSearchText]);




    /* ──────────────────────────────  SEARCH BAR  ──────────────────────────── */
    const handleSearchChange = (e) => setSearchText(e.target.value);


    /* ──────────────────────────────  Excel Save / Delete ────────────────────────────── */



    const handleDelete = (asset) => {
        if (!window.confirm('Delete this dataset?')) return;
        if (asset.platform === 'Excel') {
            deleteExcelAsset(asset.dbId);
        }
    };


    // /* ──────────────────────────────  EXCEL  ────────────────────────────── */     // NEW 

    function saveExcelDataset() {
        if (!excelFile) { enqueueSnackbar('Choose a file first', { variant: 'warning' }); return; }

        const fd = new FormData();
        fd.append('excelFile', excelFile);
        fd.append('platform', 'Excel');

        axios.post(`${baseURL}/uploadExcelFile`, fd)
            .then(() => { setShow(false); enqueueSnackbar('Excel dataset saved', { variant: 'success' }); fetchUserAssets(); })
            .catch(() => enqueueSnackbar('Failed to save', { variant: 'error' }));
    }

    function deleteExcelAsset(id) {
        axios.post(`${baseURL}/deleteExcelDataset`, { id })
            .then(() => { enqueueSnackbar('Dataset deleted', { variant: 'success' }); fetchUserAssets(); })
            .catch(() => enqueueSnackbar('Failed to delete', { variant: 'error' }));
    }



    /* ──────────────────────────────  MODAL CONTROL  ─────────────────────────── */
    const handleShow = () => setShow(true);

    const handleDashboardModalClose = () => {

        setExcelFile([])

    };




    const handleShareAssetClick = (asset) => {

        const { dbId, platform } = asset;          // ← Snowflake/MySQL info
        console.log('Asset details:', { dbId, platform });

        axios.post(`${baseURL}/getUsersAssignedToDatasets`, {
            assetId: dbId,        // Send as 'assetId' (what backend expects)
            platform: platform   // Send platform
        })


            .then((res) => {
                // open Share modal, populate user & group lists …
                setUserDetails(res.data.userDetails);

                /* groups: ensure we have a unified "filter_id" flag */
                const normGroups = (res.data.groups || []).map(g => ({
                    ...g,
                    /* shared? ⇒ truthy; not shared ⇒ null */
                    filter_id: g.asset_id || null      // current API
                }));
                setGroupDetails(normGroups);
                setSelectedAsset(asset);
                setShareModalShow(true);
            })
            .catch(console.error);
    };

    const handleShareAsset = (selectedUsers, asset) => {
        const { dbId, platform } = asset;          // ← Snowflake/MySQL info
        console.log('Asset details:', { dbId, platform });

        axios
            .post(`${baseURL}/shareAsset`, {
                assetId: dbId,
                platform: platform,
                users: [{ id: selectedUsers.id }],
            })
            .then(() => {

                fetchUserAssets();
                handleShareAssetClick(asset);
            });
    };

    const handleGroupShare = (selectedGroup, asset) => {
        if (!selectedGroup) return;
        const { dbId, platform } = asset;          // ← Snowflake/MySQL info
        console.log('Asset details:', { dbId, platform });

        axios
            .post(`${baseURL}/shareAssetToGroups`, {
                assetId: dbId,
                platform: platform,
                groupId: selectedGroup.id,
            })
            .then(() => {

                //   fetchUserAssets();
                //   handleShareAssetClick(asset);

                /* optimistic UI flip so the group moves instantly */
                setGroupDetails(prev =>
                    prev.map(g =>
                        g.id === selectedGroup.id ? { ...g, filter_id: Date.now() } : g
                    )
                );

                fetchUserAssets();          // still refresh lists from server
                handleShareAssetClick(asset);

            });
    };


    const handleUnshareUserFromAsset = (userId, asset) => {
        if (!userId) return;

        const { dbId: assetId } = asset;        // <— db primary key of the asset

        axios
            .delete(`${baseURL}/unshareAsset/${assetId}/${userId}`)
            .then(() => {
                /* ↓ optional: instant UI feedback */
                setUserDetails(prev =>
                    prev.filter(u => u.id !== userId)           // remove from list
                );

                fetchUserAssets();                            // refresh grids
                handleShareAssetClick(asset);                 // reload share modal data
            })
            .catch(console.error);
    };



    const handleUnshareGroupFromAsset = (groupObject, asset) => {
        if (!groupObject) return;

        const { dbId: assetId } = asset;
        const { id: groupId } = groupObject;

        axios
            .delete(`${baseURL}/unshareAssetFromGroup/${assetId}/${groupId}`)
            .then(() => {
                /* optimistic UI: flip the flag so it re-appears in “shareable” list */
                setGroupDetails(prev =>
                    prev.map(g =>
                        g.id === groupId ? { ...g, filter_id: null } : g
                    )
                );

                fetchUserAssets();
                handleShareAssetClick(asset);
            })
            .catch(console.error);
    };




    const handleShareCancel = () => {

        setSelectedAsset(null)
        setShareModalShow(false);

    };




    // ~~~~~~~~~~~~~~~~~~~~~
    //    OTHER HANDLERS
    // ~~~~~~~~~~~~~~~~~~~~~
    const handleToggleInteract = (asset) => {
        // Log the asset details as before
        console.log("Selected platform numeric ID:", asset.dbId);
        console.log("Asset details:", asset);

        // Navigate to /interact and pass the asset details in state
        navigate("/dashboard/interact", { state: { asset } });
    };


    const removeExtensionAndTruncate = (filename) => {
        if (!filename) return '';
        const lastDotIndex = filename.lastIndexOf('.');
        let baseName = lastDotIndex > 0 ? filename.slice(0, lastDotIndex) : filename;
        const maxLength = 50;
        if (baseName.length > maxLength) {
            return baseName.slice(0, maxLength) + '...';
        }
        return baseName;
    };

    const truncateString = (str) => {
        if (!str) return '';
        const maxLength = 20;
        if (str.length > maxLength) {
            return str.slice(0, maxLength) + '...';
        }
        return str;
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };


    return (
        <>
            {/* ----------------  primaryActiveTab === 'Documents' START ----------------*/}

            {primaryActiveTab === 'Documents' && (

                <div className="mt-3 flex justify-between items-center border-b border-gray-200">
                    {/* Search Bar */}
                    <div className="flex items-center space-x-1 rounded-md text-sm transition border border-gray-200 bg-white shadow-sm mb-3">
                        <div className="flex items-center space-x-1 pl-3 pr-2 py-2 text-gray-700">
                            <IconSearch size={16} />
                            <input
                                type="text"
                                value={searchText}
                                onChange={handleSearchChange}
                                placeholder="Search documents..."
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

            {/* Grid View - only visible when activeTab === 'dashboard' */}

            {primaryActiveTab === 'Documents' && activeTab === 'documents' && (

                <div className="flex-1 overflow-y-auto py-4">
                    {/* Assets Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 4xl:grid-cols-6 gap-5">
                        {currentAssets.map((asset) => (
                            <div
                                key={asset.id}
                                className="bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden group"
                            >
                                {/* Header */}
                                <div className="bg-gray-50 p-3 border-b flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white p-1.5 border border-gray-200 rounded-md flex items-center justify-center w-9 h-9 shadow-sm">
                                            <img src={asset.icon} alt={asset.platform} className="w-6 h-6 object-contain" />
                                        </div>
                                        <div>
                                            <h3 className="font-medium text-sm text-gray-800">
                                                {asset.platform}
                                            </h3>
                                            <p className="text-xs text-gray-500">
                                                {/* Might rename if you have something else */}
                                                Database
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
                                            {removeExtensionAndTruncate(asset.name)}
                                        </h4>
                                        <div className="h-px w-16 bg-gray-200 mb-3"></div>
                                    </div>

                                    {asset.platform === 'Excel' ? (
                                        <p className="text-sm text-gray-700 mb-2">
                                            Date: <span className="text-gray-500 font-normal">{formatDate(asset.createdAt)}</span>
                                        </p>
                                    ) : (
                                        <>
                                            {asset.database && (
                                                <p className="text-sm font-semibold text-gray-700 mb-2">
                                                    Database:{' '}
                                                    <span className="text-gray-500 font-normal">
                                                        {truncateString(asset.database)}
                                                    </span>
                                                </p>
                                            )}
                                            <p className="text-sm font-semibold text-gray-700 mb-2">
                                                Date:{' '}
                                                <span className="text-gray-500 font-normal">
                                                    {formatDate(asset.createdAt)}
                                                </span>
                                            </p>
                                        </>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="bg-gray-50 px-3 py-2.5 border-t mt-auto">
                                    <div className="flex justify-end items-center">
                            

                                        <div className={`p-[2px] rounded-full bg-${selectedColor}-600`}>
                                            <button
                                                className={`bg-white text-gray-800 flex items-center gap-1.5 px-6 py-1.5 text-md transition-all duration-200 font-medium rounded-full`}
                                                onClick={() => handleToggleInteract(asset)}
                                            >
                                                <span>Interact</span>
                                            </button>

                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* If no assets in the array */}
                    {currentAssets.length === 0 && (
                        <div className="flex flex-col items-center justify-center p-10 bg-gray-50 rounded-lg mt-4 border border-dashed border-gray-300">
                            <div className="text-gray-400 mb-4">
                                <IconTable size={48} />
                            </div>
                            <h3 className="text-gray-600 font-medium mb-2">No assets found</h3>
                        </div>
                    )}
                </div>
            )}

            {/* ----------------  primaryActiveTab === 'Documents' END ----------------*/}



            {/* ----------------  Add Documents Modal START --------------------------- */}

            {
                show && (
                    <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300 z-50">
                        <div className="bg-white rounded shadow-xl w-full max-w-xl h-[600px] flex flex-col transition-transform transform duration-300">

                            {/* Fixed Header */}
                            <div className="px-6 py-4 flex justify-between items-center border-b flex-shrink-0">
                                <h3 className="text-lg font-semibold text-gray-800">
                                    {isDatasetEdit ? 'Edit Dataset Info' : 'Save Dataset Info'}
                                </h3>
                                <button
                                    className="text-gray-400 hover:text-gray-500"
                                    onClick={() => {
                                        setShow(false);
                                        handleDashboardModalClose();
                                    }}
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path
                                            fillRule="evenodd"
                                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </button>
                            </div>

                            {/* Scrollable Body */}
                            <div className="px-3 py-3 flex-1 overflow-y-auto">
                                <form className="space-y-6">
                                    <div className="space-y-8">
                                        {/* ──────────── Snowflake Connection Section ──────────── */}
                                        <div className="bg-white">
                                            {/* ───────────── Platform picker ───────────── */}
                                            <div className="py-3 px-3">
                                                {/* ───────────── Data source & platform pickers ───────────── */}
                                                <div>
                                                    {/* Platform selector – ONLY when Documents picked */}
                                                    <div>
                                                        <label className="text-gray-700 font-medium block mb-2">
                                                            Select Platform <span className="text-red-500">*</span>
                                                        </label>
                                                        <Select
                                                            id="dbPlatformSelect"
                                                            options={tablePlatforms}
                                                            value={tablePlatforms.find(p => p.value === selectedDbPlatform) || null}
                                                            onChange={opt => setSelectedDbPlatform(opt?.value || '')}
                                                            placeholder="Choose a database platform…"
                                                            className="react-select-container w-full"
                                                            classNamePrefix="react-select"
                                                            isDisabled={isDatasetEdit}
                                                        />
                                                    </div>
                                                </div>

                                                <>

                                                    {/* ─────────────── Excel upload ─────────────── */}
                                                    {selectedDbPlatform === 'Excel' && (
                                                        <div className="mt-4">
                                                            <div className="grid grid-cols-1 space-y-2">
                                                                <label className="text-sm font-bold text-gray-500 tracking-wide mb-2">
                                                                    Upload Excel File
                                                                </label>
                                                                <div className="flex items-center justify-center w-full">
                                                                    <label className="flex flex-col rounded-lg border-4 border-dashed w-full h-40 p-6 group text-center cursor-pointer">
                                                                        <div className="h-full w-full text-center flex flex-col items-center justify-center">
                                                                            <div className="flex max-h-20 mx-auto">
                                                                                <IconFileUpload stroke={1} className="has-mask h-20 w-20 object-center text-gray-500" />
                                                                            </div>
                                                                            <p className="pointer-none text-gray-500">
                                                                                <span className="text-blue-600 hover:underline">
                                                                                    Select a file
                                                                                </span>{' '}
                                                                                from your computer
                                                                            </p>
                                                                        </div>
                                                                        <input
                                                                            type="file"
                                                                            accept=".xlsx,.xls,.csv"
                                                                            className="hidden"
                                                                            onChange={e => setExcelFile(e.target.files?.[0] || null)}
                                                                        />
                                                                    </label>
                                                                </div>
                                                                {excelFile && (
                                                                    <div className="mt-2">
                                                                        <p className="text-sm font-bold text-gray-700">Selected Files:</p>
                                                                        <div className="flex items-center justify-between bg-gray-100 p-2 rounded">
                                                                            <span className="text-sm text-gray-600">{excelFile.name}</span>
                                                                            <button
                                                                                onClick={() => setExcelFile(null)}
                                                                                className="text-gray-500 hover:text-gray-700"
                                                                            >
                                                                                <IconX size={16} />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            </div>

                            {/* Fixed Footer */}
                            <div className="flex justify-end px-6 py-4 border-t gap-4 flex-shrink-0">
                                <button
                                    className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                    onClick={() => {
                                        setShow(false);
                                        handleDashboardModalClose();
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    className={`inline-flex justify-center items-center rounded bg-${selectedColor}-500 px-8 py-2 mb-1 leading-5 text-sm font-semibold text-white shadow-sm transition duration-300 ease-in-out hover:bg-${selectedColor}-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-${selectedColor}-600`}
                                    onClick={() => {
                                        if (selectedDbPlatform === 'Excel') {
                                            saveExcelDataset();
                                        }
                                    }}
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* ----------------  Add Documents Modal END --------------------------- */}

            {/* Share Modal */}
            {
                shareModalShow && (
                    <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 transition-opacity duration-300">
                        <div className="bg-white rounded shadow-xl w-2/3 2xl:w-5/12 max-h-[80vh] transition-transform transform duration-300 flex flex-col">

                            {/* Header */}
                            <div className="px-6 py-4 flex justify-between items-center border-b sticky top-0 bg-white z-10">
                                {/* <h2 className="text-lg font-semibold text-gray-800">
                              Share {selectedAsset?.name ?? ''}
                            </h2> */}

                                <h2 className="text-lg font-semibold text-gray-800">
                                    Share Asset - {selectedAsset?.name ?? ''}
                                    <span className="text-sm font-normal text-gray-500 ml-2">
                                        ({selectedAsset?.platform ?? ''})
                                    </span>
                                </h2>
                                <button
                                    className="text-gray-400 hover:text-gray-500"
                                    onClick={() => handleShareCancel()}
                                >
                                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path
                                            fillRule="evenodd"
                                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </button>
                            </div>

                            {/* Search Input */}
                            <div className="px-6 py-4 border-b sticky top-[48px] bg-white z-10">
                                <input
                                    type="text"
                                    name="searchUsers"
                                    onChange={(e) => setUserSearch(e.target.value)}
                                    value={userSearch}
                                    className={`block w-full px-4 py-2 mt-2 text-gray-700 bg-white border border-gray-200 rounded focus:border-${selectedColor}-400 focus:ring-${selectedColor}-300 focus:ring-opacity-40 focus:outline-none focus:ring`}
                                    placeholder="Filter By Name..."
                                    id="searchUsers"
                                />
                            </div>

                            {/* Scrollable Content */}
                            <div className="p-4 overflow-y-auto max-h-[calc(80vh-144px)]">
                                <form className="space-y-4">
                                    <div>
                                        <div className="text-gray-700  mb-2">Shared with</div>
                                        <ul className="space-y-2">
                                            {userDetails
                                                .filter(
                                                    (x) =>
                                                        x.filter_id != null &&
                                                        x.first_name.toLowerCase().includes(userSearch.toLowerCase())
                                                )
                                                .map((user, index) => (
                                                    <li
                                                        key={index}
                                                        className="flex justify-between items-start p-2 border rounded"
                                                    >
                                                        <div className='mx-2'>
                                                            <p className="text-sm font-semibold mb-1">
                                                                {user.first_name + ' ' + user.last_name}
                                                            </p>
                                                            <p className="text-xs text-gray-600">{user.work_email}</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="text-red-500 hover:text-red-700 my-2 mx-2"
                                                            onClick={() => handleUnshareUserFromAsset(user.id, selectedAsset)}
                                                        >
                                                            <AiOutlineMinusCircle size={20} />
                                                        </button>
                                                    </li>
                                                ))}
                                            {groupDetails
                                                .filter(
                                                    (x) =>
                                                        // x.dashboard_info_id != null &&
                                                        x.filter_id != null &&
                                                        x.name.toLowerCase().includes(userSearch.toLowerCase())
                                                )
                                                .map((group, index) => (
                                                    <li
                                                        key={index}
                                                        className="flex justify-between items-start p-2 border rounded"
                                                    >
                                                        <div className='mx-2'>
                                                            <p className="text-sm font-semibold mb-1">{group.name}</p>
                                                            <p className="text-xs text-gray-600">Group</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="text-red-500 hover:text-red-700 my-2 mx-2"
                                                            onClick={() => handleUnshareGroupFromAsset(group, selectedAsset)}
                                                        >
                                                            <AiOutlineMinusCircle size={20} />
                                                        </button>
                                                    </li>
                                                ))}
                                            {!userDetails.filter(
                                                (x) =>
                                                    x.filter_id != null &&
                                                    x.first_name.toLowerCase().includes(userSearch.toLowerCase())
                                            ).length &&
                                                !groupDetails.filter(
                                                    (g) =>
                                                        // g.dashboard_info_id != null &&
                                                        g.filter_id == null &&
                                                        g.name.toLowerCase().includes(userSearch.toLowerCase())
                                                ).length && (
                                                    <li className="p-2 border rounded text-gray-600">No users found</li>
                                                )}
                                        </ul>
                                    </div>

                                    <div>
                                        <div className="text-gray-700  mb-2">
                                            Share with Additional People/Groups
                                        </div>
                                        <ul className="space-y-2">
                                            {userDetails
                                                .filter(
                                                    (x) =>
                                                        x.filter_id == null &&
                                                        x.first_name.toLowerCase().includes(userSearch.toLowerCase())
                                                )
                                                .map((user, index) => (
                                                    <li
                                                        key={index}
                                                        className="flex justify-between items-start p-2 border rounded"
                                                    >
                                                        <div className='mx-2'>
                                                            <p className="text-sm font-semibold mb-1">
                                                                {user.first_name + ' ' + user.last_name}
                                                            </p>
                                                            <p className="text-xs text-gray-600">{user.work_email}</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="text-blue-500 hover:text-blue-700 my-2 mx-2"
                                                            onClick={() => handleShareAsset(user, selectedAsset)}
                                                        >
                                                            <AiOutlinePlusCircle size={20} />
                                                        </button>
                                                    </li>
                                                ))}
                                            {groupDetails
                                                .filter(
                                                    (g) =>
                                                        // g.dashboard_info_id == null &&
                                                        g.filter_id == null &&
                                                        g.name.toLowerCase().includes(userSearch.toLowerCase())
                                                )
                                                .map((group, index) => (
                                                    <li
                                                        key={index}
                                                        className="flex justify-between items-start p-2 border rounded"
                                                    >
                                                        <div className='mx-2'>
                                                            <p className="text-sm font-semibold mb-1">{group.name}</p>
                                                            <p className="text-xs text-gray-600">Group</p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            className="text-blue-500 hover:text-blue-700 my-2 mx-2"
                                                            onClick={() => handleGroupShare(group, selectedAsset)}
                                                        >
                                                            <AiOutlinePlusCircle size={20} />
                                                        </button>
                                                    </li>
                                                ))}
                                            {!userDetails.filter(
                                                (x) =>
                                                    x.filter_id == null &&
                                                    x.first_name.toLowerCase().includes(userSearch.toLowerCase())
                                            ).length &&
                                                !groupDetails.filter(
                                                    (g) =>
                                                        // g.dashboard_info_id == null &&
                                                        g.filter_id == null &&
                                                        g.name.toLowerCase().includes(userSearch.toLowerCase())
                                                ).length && (
                                                    <li className="p-2 border rounded text-gray-600">No users found</li>
                                                )}
                                        </ul>
                                    </div>
                                </form>
                            </div>

                            {/* Footer */}
                            <div className="flex justify-end border-t border-gray-200 p-4 sticky bottom-0 bg-white z-10">
                                <button
                                    className="inline-flex justify-center items-center px-8 py-2 mb-1 leading-5 text-sm transition duration-300 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600 cursor-pointer bg-white hover:bg-gray-100 text-gray-800 font-semibold border border-gray-400 rounded shadow"
                                    onClick={() => handleShareCancel()}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }


        </>
    )
}

export default UsersDocuments