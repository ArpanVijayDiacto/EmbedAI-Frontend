import React, { useState, useMemo, useRef, useEffect } from "react";
import axios from "axios";
import Select from "react-select";
import { useSnackbar } from "notistack";
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getPaginationRowModel,
    getFilteredRowModel,
    flexRender,
} from "@tanstack/react-table";

import * as XLSX from "xlsx";

import {
    TbUsers,
    TbPlus,
    TbEdit,
    TbTrash,
    TbInfoCircle,
    TbUpload,
    RxCross2,
    TbChevronUp,
    TbChevronDown,
    TbSearch,
    TbEye,
    TbFileImport,
    TbDownload,
} from "../../icons/Icons.jsx";
import NoData from "../../utils/NoData.jsx";
import AdminUsersInformation from "./AdminUsersInformation.jsx"; // ⬅️ Imported the new component
import { baseURL } from "../../constants.js";


// ─────────────────────────────────────────────────────────────
// Dummy Data & Constants
// ─────────────────────────────────────────────────────────────

const ROLE_OPTIONS = [
    { value: "User", label: "User" },
    { value: "Admin", label: "Admin" },
];


const selectStyles = {
    control: (base, state) => ({
        ...base,
        minHeight: "35px",
        borderRadius: "0.375rem",
        borderColor: state.isFocused ? "#4f46e5" : "#d1d5db",
        boxShadow: "none",
        "&:hover": { borderColor: state.isFocused ? "#4f46e5" : "#9ca3af" },
        fontSize: "0.875rem",
    }),
    menu: (base) => ({ ...base, zIndex: 60 }),
    menuPortal: (base) => ({ ...base, zIndex: 60 }),
};

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

const AdminUsers = () => {
    const { enqueueSnackbar } = useSnackbar();

    const [users, setUsers] = useState([]);
    const [sorting, setSorting] = useState([]);
    const [globalFilter, setGlobalFilter] = useState("");
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 });

    // Internal Navigation State
    const [viewingUser, setViewingUser] = useState(null);

    // Add/Edit Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [mode, setMode] = useState("create");
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [formData, setFormData] = useState({});
    const [formErrors, setFormErrors] = useState({});


    // Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [deleteAdminOption, setDeleteAdminOption] = useState("transfer"); // "transfer" | "direct"
    const [transferToAdminId, setTransferToAdminId] = useState(null);

    // Compute list of admins available for transfer (excluding the one being deleted)
    // Compute list of admins available for transfer (excluding the one being deleted)
    const adminTransferOptions = useMemo(() => {
        if (!userToDelete) return [];
        // Returning raw objects instead of {value, label} for custom UI rendering
        return users.filter(u => u.role === "Admin" && u.id !== userToDelete.id);
    }, [users, userToDelete]);


    // Bulk Import Modal State
    const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
    const [excelFile, setExcelFile] = useState(null);
    const [bulkImportError, setBulkImportError] = useState("");


    const excelFileInputRef = useRef(null);

    // ─────────────────────────────────────────────────────────────
    // Fetch Users
    // ─────────────────────────────────────────────────────────────

    const fetchUsers = async () => {
        try {
            const response = await axios.get(`${baseURL}/getAllUsersByOrgId`);

            // Map backend snake_case to frontend camelCase
            const mappedUsers = response.data.users.map(u => ({
                id: u.id,
                firstName: u.first_name,
                lastName: u.last_name,
                jobTitle: u.job_title || "", // Note: Update your backend SQL to select job_title and work_email!
                role: u.role === 1 ? "Admin" : "User",
                email: u.work_email || "",
                contactNumber: u.phone || "",
                department: u.department || "",
                location: u.location || "",
                aiEnabled: u.ai_enable === 1,
            }));

            setUsers(mappedUsers);
        } catch (error) {
            enqueueSnackbar("Failed to fetch users.", { variant: "error" });
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // ─────────────────────────────────────────────────────────────
    // Handlers: View Mode
    // ─────────────────────────────────────────────────────────────
    const handleViewUser = (user) => {
        setViewingUser(user);
    };

    const handleBackToTable = () => {
        setViewingUser(null);
    };

    // ─────────────────────────────────────────────────────────────
    // Handlers: AI Toggle
    // ─────────────────────────────────────────────────────────────
    const handleToggleAi = (id, currentStatus) => {
        setUsers((prev) => prev.map((u) => u.id === id ? { ...u, aiEnabled: !currentStatus } : u));
        enqueueSnackbar(`AI Access ${!currentStatus ? 'Enabled' : 'Disabled'}`, { variant: "success" });
    };

    // ─────────────────────────────────────────────────────────────
    // Handlers: Add / Edit
    // ─────────────────────────────────────────────────────────────
    const handleOpenModal = (user = null) => {
        if (user) {
            setMode("edit");
            setSelectedUserId(user.id);
            setFormData({
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                jobTitle: user.jobTitle || "",
                role: ROLE_OPTIONS.find((r) => r.value === user.role) || null,
                email: user.email || "",
                contactNumber: user.contactNumber || "",
                department: user.department || "",
                location: user.location || "",
            });

        } else {
            setMode("create");
            setSelectedUserId(null);
            setFormData({});

        }
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({});
        setFormErrors({});

    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: null }));
    };

    const handleRoleChange = (selectedOption) => {
        setFormData((prev) => ({ ...prev, role: selectedOption }));
        if (formErrors.role) setFormErrors((prev) => ({ ...prev, role: null }));
    };



    const handleSubmit = async (e) => {
        e.preventDefault();
        const errors = {};

        if (!formData.firstName?.trim()) errors.firstName = "First name is mandatory";
        if (!formData.lastName?.trim()) errors.lastName = "Last name is mandatory";
        if (!formData.jobTitle?.trim()) errors.jobTitle = "Job title is mandatory";
        if (!formData.email?.trim()) errors.email = "Email is mandatory";
        if (!formData.role) errors.role = "Role is mandatory";

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            enqueueSnackbar("Please fill in all mandatory fields.", { variant: "error" });
            return;
        }

        try {
            // Common payload mapping mapped exactly to your backend variables
            const payload = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                workEmail: formData.email.trim(),
                jobTitle: formData.jobTitle.trim(),
                phone: formData.contactNumber?.trim() || "",
                role: formData.role.value,
                department: formData.department?.trim() || "",
                location: formData.location?.trim() || "",
            };

            if (mode === "edit") {
                // EDIT LOGIC
                payload.id = selectedUserId;
                const response = await axios.put(`${baseURL}/updateUser`, payload);

                if (response.status === 400 || response.status === 403) {
                    enqueueSnackbar(response.data.message, { variant: "error" });
                    return;
                }

                // Log the Edit Event
                await axios.post(`${baseURL}/logAdminEvent`, {
                    eventType: "user updated",
                    info: `userName = ${payload.firstName} ${payload.lastName}, userId = ${selectedUserId}`,
                });

                enqueueSnackbar("User updated successfully", { variant: "success" });
                fetchUsers(); // Refresh grid with DB data

            } else {
                // CREATE LOGIC
                const response = await axios.post(`${baseURL}/registerUsers`, payload);

                if (response.data.message === "User already registered!") {
                    enqueueSnackbar("User already registered!", { variant: "warning" });
                    return;
                }
                if (response.status === 400 || response.status === 403) {
                    enqueueSnackbar(response.data.message, { variant: "error" });
                    return;
                }

                const insertId = response.data.insertId;

                // Log the Create Event
                await axios.post(`${baseURL}/logAdminEvent`, {
                    eventType: "user created",
                    info: `userName = ${payload.firstName} ${payload.lastName}, userId = ${insertId}`,
                });

                enqueueSnackbar("User added successfully", { variant: "success" });
                fetchUsers(); // Refresh grid with DB data
            }

            handleCloseModal();
        } catch (error) {
            enqueueSnackbar(error.response?.data?.message || error.response?.data || "An error occurred", { variant: "error" });
        }
    };

    // ─────────────────────────────────────────────────────────────
    // Handlers: Delete
    // ─────────────────────────────────────────────────────────────
    // ─────────────────────────────────────────────────────────────
    // Handlers: Delete
    // ─────────────────────────────────────────────────────────────
    const handleOpenDeleteModal = (user) => {
        setUserToDelete(user);
        setDeleteAdminOption("transfer"); // Set case 2 as default
        setTransferToAdminId(null);
        setIsDeleteModalOpen(true);
    };

    const handleCloseDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setUserToDelete(null);
        setTransferToAdminId(null);
    };

    // ─────────────────────────────────────────────────────────────
    // Handlers: Delete
    // ─────────────────────────────────────────────────────────────
    const handleConfirmDelete = async () => {
        if (!userToDelete) return;

        const isUserAdmin = userToDelete.role === "Admin";
        const roleParam = isUserAdmin ? 1 : 2; // Admin = 1, User = 2 based on your DB schema

        // Validation for transfer case
        if (isUserAdmin && deleteAdminOption === "transfer" && !transferToAdminId) {
            enqueueSnackbar("Please select an admin to transfer ownership to.", { variant: "error" });
            return;
        }

        try {
            // 1. Determine the correct API call based on role and options
            if (isUserAdmin) {
                if (deleteAdminOption === "transfer") {
                    // Case 2: Transfer and Delete Admin (POST request with body)
                    await axios.post(`${baseURL}/transferAndDeleteAdmin`, {
                        fromAdminId: userToDelete.id,
                        toAdminId: transferToAdminId
                    });
                } else {
                    // Case 1: Direct Delete Admin (DELETE request with params)
                    await axios.delete(`${baseURL}/deleteAdmin/${userToDelete.id}`);
                }
            } else {
                // Standard User Delete (DELETE request with params)
                await axios.delete(`${baseURL}/deleteUser/${userToDelete.id}/${roleParam}`);
            }

            // 2. Log the Delete Event
            await axios.post(`${baseURL}/logAdminEvent`, {
                eventType: "user deleted",
                info: `userName = ${userToDelete.firstName} ${userToDelete.lastName}, userId = ${userToDelete.id}, option = ${isUserAdmin ? deleteAdminOption : "user_delete"}`,
            });

            // 3. Update UI only after DB confirms deletion
            setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
            enqueueSnackbar(`${isUserAdmin ? 'Admin' : 'User'} deleted successfully`, { variant: "success" });
            handleCloseDeleteModal();

        } catch (error) {
            console.error("Delete error:", error);
            enqueueSnackbar(error.response?.data?.message || error.response?.data || "Failed to delete user", { variant: "error" });
        }
    };
    // ─────────────────────────────────────────────────────────────
    // Handlers: Bulk Import
    // ─────────────────────────────────────────────────────────────
    const handleOpenBulkImport = () => {
        setExcelFile(null);
        setBulkImportError("");
        setIsBulkImportOpen(true);
    };

    const handleCloseBulkImport = () => {
        setIsBulkImportOpen(false);
        setExcelFile(null);
        setBulkImportError("");
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleExcelFilesAdded(e.dataTransfer.files);
        }
    };

    const handleBrowseClick = () => {
        if (excelFileInputRef.current) excelFileInputRef.current.click();
    };

    const handleExcelFilesAdded = (files) => {
        const file = files[0];
        const validExtensions = [".xls", ".xlsx", ".csv"];
        const fileExt = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

        if (!validExtensions.includes(fileExt)) {
            setBulkImportError("Invalid file type. Please upload a .xls, .xlsx, or .csv file.");
            return;
        }

        setExcelFile(file);
        setBulkImportError("");
    };

    const handleRemoveExcelFile = () => {
        setExcelFile(null);
        if (excelFileInputRef.current) excelFileInputRef.current.value = "";
    };

    const handleExcelDownloadTemplate = (e) => {
        e.preventDefault();

        // Create dummy data that matches your backend parser exactly
        const templateData = [
            {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                jobTitle: "Software Engineer",
                contact: "9876543210",
                role: "User", // or "Admin"
                department: "Engineering",
                location: "New York"
            }
        ];

        // Generate worksheet and workbook
        const ws = XLSX.utils.json_to_sheet(templateData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Bulk Import Template");

        // Download the file
        XLSX.writeFile(wb, "BulkUserImport_Template.xlsx");
        enqueueSnackbar("Template downloaded successfully", { variant: "info" });
    };

    const handleBulkImportSubmit = async (e) => {
        e.preventDefault();

        if (!excelFile) {
            setBulkImportError("Please upload an Excel file.");
            return;
        }

        const formData = new FormData();
        formData.append("excel", excelFile);

        try {
            // Hit the backend upload endpoint
            const response = await axios.post(`${baseURL}/uploadUsersFile`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            // If backend sends a specific message (like partial success or duplicates)
            if (response.data.successCount > 0) {
                enqueueSnackbar(response.data.message || "Users imported successfully", { variant: "success" });
                fetchUsers(); // Refresh the table with the newly imported users
                handleCloseBulkImport();
            } else {
                // E.g., "All records already exist" or "User limit reached"
                enqueueSnackbar(response.data.message || "No new users were imported.", { variant: "warning" });
            }

        } catch (error) {
            console.error("Bulk import error:", error);
            setBulkImportError(error.response?.data?.message || "Failed to import users. Please check your file format.");
            enqueueSnackbar("Bulk import failed", { variant: "error" });
        }
    };

    // ─────────────────────────────────────────────────────────────
    // TanStack Table Setup
    // ─────────────────────────────────────────────────────────────
    const columns = useMemo(
        () => [
            {
                accessorFn: (row) => `${row.firstName} ${row.lastName} ${row.email}`,
                id: "profilePic",
                header: "User",
                cell: (info) => {
                    const firstName = info.row.original.firstName || "";
                    const lastName = info.row.original.lastName || "";
                    return (
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-200/80 flex items-center justify-center overflow-hidden shrink-0">
                                <span className="text-xs font-bold text-[var(--brand-button-primary-bg)] uppercase">
                                    {firstName?.[0]}{lastName?.[0]}
                                </span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-sm font-medium text-gray-900">{firstName} {lastName}</span>
                                <span className="text-xs text-gray-500">{info.row.original.email}</span>
                            </div>
                        </div>
                    );
                },
            },
            {
                accessorKey: "jobTitle",
                header: "Job Title",
                cell: (info) => (
                    <div className="flex flex-col">
                        <span className="text-sm text-gray-800">{info.row.original.jobTitle}</span>
                        <span className="text-xs text-gray-500">Dept: {info.row.original.department || "N/A"}</span>
                    </div>
                ),
            },
            {
                accessorKey: "role",
                header: "Role",
                cell: (info) => {
                    const role = info.getValue();
                    return (
                        <span className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide rounded-full ${role === "Admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                            {role}
                        </span>
                    );
                },
            },
            {
                accessorKey: "location",
                header: "Location",
                cell: (info) => <span className="text-sm text-gray-600">{info.row.original.location || "N/A"}</span>,
            },
            {
                accessorKey: "aiEnabled",
                header: "AI Enable",
                cell: (info) => {
                    const isEnabled = info.getValue();
                    const userId = info.row.original.id;
                    return (
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={isEnabled}
                                onChange={() => handleToggleAi(userId, isEnabled)}
                            />
                            <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--brand-button-primary-bg)]"></div>
                        </label>
                    );
                }
            },
            {
                id: "actions",
                header: "Actions",
                cell: (info) => (
                    <div className="flex items-center gap-3">
                        <button onClick={() => handleViewUser(info.row.original)} className="text-gray-400 hover:text-blue-600 transition-colors" title="View Details">
                            <TbEye size={18} />
                        </button>
                        <button onClick={() => handleOpenModal(info.row.original)} className="text-gray-400 hover:text-indigo-600 transition-colors" title="Edit User">
                            <TbEdit size={18} />
                        </button>
                        <button onClick={() => handleOpenDeleteModal(info.row.original)} className="text-gray-400 hover:text-red-600 transition-colors" title="Delete User">
                            <TbTrash size={18} />
                        </button>
                    </div>
                ),
            },
        ],
        [users]
    );

    const table = useReactTable({
        data: users,
        columns,
        state: { sorting, pagination, globalFilter },
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
    });

    const renderInput = (name, label, placeholder, required = false) => (
        <div className="col-span-1">
            <label className="block mb-1.5 text-sm font-medium text-gray-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <input
                name={name}
                type="text"
                value={formData[name] || ""}
                onChange={handleInputChange}
                placeholder={placeholder}
                className={`block w-full px-3 py-2 text-sm bg-white border rounded-md outline-none transition-all focus:ring-2 focus:ring-indigo-200 ${formErrors[name] ? "border-red-400 focus:border-red-500" : "border-gray-300 focus:border-indigo-400"}`}
            />
            {formErrors[name] && (
                <div className="flex items-center mt-1 text-xs text-red-600 gap-1">
                    <TbInfoCircle size={14} /> <span>{formErrors[name]}</span>
                </div>
            )}
        </div>
    );

    return (
        <div className="h-full flex flex-col bg-slate-50 overflow-hidden">

            {/* ─────────────────── Static Header (Hidden in View Mode) ─────────────────── */}
            {!viewingUser && (
                <div className="flex-none bg-white border-b border-gray-200 shadow-sm z-10">
                    <div className="px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 rounded-md flex items-center justify-center shadow-md" style={{ backgroundColor: "var(--brand-button-primary-bg, #4f46e5)" }}>
                                    <TbUsers className="w-5 h-5 text-white" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-gray-900 tracking-normal">
                                    Users
                                </h1>
                                <p className="mt-1 text-xs text-gray-500">
                                    Manage system administrators and users.
                                </p>
                            </div>
                        </div>

                        <div className="flex-shrink-0 flex items-center space-x-3">
                            <button
                                onClick={handleOpenBulkImport}
                                className="inline-flex items-center px-4 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium transition-colors duration-200"
                            >
                                <TbFileImport className="w-4 h-4 mr-2 text-gray-500" />
                                Bulk Import
                            </button>
                            <button
                                onClick={() => handleOpenModal()}
                                className="group inline-flex items-center px-4 py-2 rounded-md shadow-sm bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)] text-white text-sm font-medium transition-all duration-200"
                            >
                                <TbPlus className="w-4 h-4 mr-2" /> Add
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ─────────────────── Main Content Body ─────────────────── */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">

                {viewingUser ? (
                    // Render the external User Information component WITHOUT padding
                    <AdminUsersInformation user={viewingUser} onBack={handleBackToTable} />
                ) : (
                    // Render Main Table Wrapper WITH padding and intact Flexbox physics
                    <div className="flex-1 flex flex-col p-6 min-h-0 overflow-hidden">
                        <div className="flex-none mb-4 w-full sm:w-1/3 md:w-1/4 min-w-[250px]">
                            <div className="relative">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="text"
                                    value={globalFilter ?? ""}
                                    onChange={(e) => setGlobalFilter(e.target.value)}
                                    placeholder="Search by name or email..."
                                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400"
                                />
                            </div>
                        </div>

                        <div className="flex-1 flex flex-col bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden min-h-0">
                            <div className="flex-1 overflow-y-auto relative">
                                {table.getRowModel().rows.length === 0 ? (
                                    <div className="h-full flex items-center justify-center pt-10 overflow-hidden">
                                        <NoData message="users" />
                                    </div>
                                ) : (
                                    <table className="min-w-full text-left border-collapse">
                                        <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                                            {table.getHeaderGroups().map((headerGroup) => (
                                                <tr key={headerGroup.id}>
                                                    {headerGroup.headers.map((header) => (
                                                        <th key={header.id} onClick={header.column.getToggleSortingHandler()} className="px-6 py-3 text-xs font-semibold text-gray-900 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none bg-gray-50">
                                                            <div className="flex items-center gap-2">
                                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                                                {header.column.getCanSort() && (
                                                                    <span className="flex flex-col">
                                                                        {header.column.getIsSorted() === "asc" ? (
                                                                            <TbChevronUp size={14} className="text-[var(--brand-button-primary-bg)]" />
                                                                        ) : header.column.getIsSorted() === "desc" ? (
                                                                            <TbChevronDown size={14} className="text-[var(--brand-button-primary-bg)]" />
                                                                        ) : (
                                                                            <span className="flex flex-col opacity-60 -space-y-1">
                                                                                <TbChevronUp size={12} />
                                                                                <TbChevronDown size={12} />
                                                                            </span>
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </th>
                                                    ))}
                                                </tr>
                                            ))}
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {table.getRowModel().rows.map((row) => (
                                                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                                                    {row.getVisibleCells().map((cell) => (
                                                        <td key={cell.id} className="px-6 py-4 whitespace-nowrap">
                                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            <div className="flex-none flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
                                <div className="text-sm text-gray-500">
                                    Showing <span className="font-medium text-gray-900">{table.getRowModel().rows.length}</span> out of <span className="font-medium text-gray-900">{table.getPrePaginationRowModel().rows.length}</span> users
                                </div>
                                <div className="flex items-center space-x-4">
                                    <span className="text-sm text-gray-600">
                                        Page <span className="font-medium">{table.getState().pagination.pageIndex + 1}</span> of <span className="font-medium">{table.getPageCount() || 1}</span>
                                    </span>
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Previous</button>
                                        <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="px-3 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Next</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ─────────────────── Add / Edit Modal ─────────────────── */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-full flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50 flex-shrink-0">
                            <h2 className="text-lg font-semibold text-gray-800">{mode === "edit" ? "Edit User" : "Add New User"}</h2>
                            <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-700 transition-colors"><RxCross2 size={22} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6" noValidate>


                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {renderInput("firstName", "First Name", "e.g. John", true)}
                                {renderInput("lastName", "Last Name", "e.g. Doe", true)}
                                {renderInput("jobTitle", "Job Title", "e.g. Frontend Engineer", true)}
                                <div className="col-span-1">
                                    <label className="block mb-1.5 text-sm font-medium text-gray-700">Role <span className="text-red-500">*</span></label>
                                    <Select options={ROLE_OPTIONS} value={formData.role} onChange={handleRoleChange} placeholder="Select Role" isSearchable={false} styles={selectStyles} menuPortalTarget={document.body} />
                                    {formErrors.role && <div className="flex items-center mt-1 text-xs text-red-600 gap-1"><TbInfoCircle size={14} /> <span>{formErrors.role}</span></div>}
                                </div>
                                {renderInput("email", "Email Address", "john.doe@example.com", true)}
                                {renderInput("contactNumber", "Contact Number", "+1 234 567 890")}
                                {renderInput("department", "Department", "e.g. Engineering")}
                                {renderInput("location", "Location", "e.g. New York, USA")}
                            </div>
                        </form>

                        <div className="px-6 py-4 border-t flex justify-end gap-3 bg-gray-50 flex-shrink-0">
                            <button type="button" onClick={handleCloseModal} className="px-4 py-2 rounded-md text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors">Cancel</button>
                            <button onClick={handleSubmit} type="button" className="px-4 py-2 rounded-md text-sm font-medium text-white bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)] shadow-sm transition-colors">{mode === "edit" ? "Update User" : "Save"}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ─────────────────── Bulk Import Modal ─────────────────── */}
            {isBulkImportOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50 flex-shrink-0">
                            <h2 className="text-lg font-semibold text-gray-800">Bulk Import Users</h2>
                            <button onClick={handleCloseBulkImport} className="text-gray-400 hover:text-gray-700 transition-colors"><RxCross2 size={22} /></button>
                        </div>

                        <form onSubmit={handleBulkImportSubmit} className="p-6">
                            {/* ===== DOWNLOAD TEMPLATE ===== */}
                            <div className="flex items-start justify-between gap-4 mb-4 bg-yellow-50/50 p-4 rounded-md border border-yellow-100">
                                <p className="text-xs text-gray-700 leading-5">
                                    <span className="font-semibold text-gray-900">Note:</span> Please download the template and do not remove the first entry row in the Excel sheet. Removing it may result in incorrect data mapping.
                                </p>
                                <button type="button" onClick={handleExcelDownloadTemplate} className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md border border-gray-300 bg-white hover:bg-gray-100 transition-colors whitespace-nowrap shadow-sm text-gray-700">
                                    <TbDownload className="mr-1.5" size={14} /> Template
                                </button>
                            </div>

                            {/* ===== FILE UPLOADER ===== */}
                            <div className="space-y-4">
                                <div
                                    onDrop={handleDrop}
                                    onDragOver={handleDragOver}
                                    className="border-2 border-dashed border-gray-300 rounded-lg px-4 py-8 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors flex flex-col items-center justify-center text-center cursor-pointer"
                                    onClick={handleBrowseClick}
                                >
                                    <TbFileImport size={32} className="text-indigo-400 mb-2" />
                                    <p className="text-sm font-medium text-gray-800 mb-1">Drag and drop your Excel file here</p>
                                    <p className="text-xs text-gray-500 mb-4">or click to browse from your device (.xls, .xlsx, .csv)</p>

                                    <button type="button" className="inline-flex items-center px-4 py-2 text-xs font-medium rounded-md border border-gray-300 bg-white hover:bg-gray-100 transition-colors shadow-sm">
                                        Choose file
                                    </button>

                                    <input
                                        ref={excelFileInputRef}
                                        type="file"
                                        accept=".xls,.xlsx,.csv"
                                        className="hidden"
                                        onChange={(e) => {
                                            if (e.target.files?.length) handleExcelFilesAdded(e.target.files);
                                        }}
                                    />
                                </div>

                                {/* ===== SELECTED FILE LIST ===== */}
                                {excelFile && (
                                    <div className="bg-white border border-gray-200 rounded-md p-3">
                                        <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2">File to upload</p>
                                        <div className="flex items-center justify-between bg-indigo-50/50 border border-indigo-100 rounded-md px-3 py-2 text-sm">
                                            <span className="truncate mr-2 text-indigo-900 font-medium">{excelFile.name}</span>
                                            <button type="button" onClick={(e) => { e.stopPropagation(); handleRemoveExcelFile(); }} className="ml-2 text-indigo-400 hover:text-red-500 transition-colors p-1">
                                                <RxCross2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* ===== ERRORS ===== */}
                                {bulkImportError && <p className="text-xs text-red-600 flex items-center gap-1 mt-2"><TbInfoCircle size={14} /> {bulkImportError}</p>}
                            </div>

                            <div className="mt-8 flex justify-end gap-3">
                                <button type="button" onClick={handleCloseBulkImport} className="px-4 py-2 rounded-md text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors">Cancel</button>
                                <button type="submit" className="px-4 py-2 rounded-md text-sm font-medium text-white bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)]  shadow-sm transition-colors">Import Users</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ─────────────────── Delete Modal ─────────────────── */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col overflow-visible">
                        <div className="py-4 border-b flex flex-col gap-1 flex-shrink-0">
                            <div className="flex items-center justify-between border-b pb-2 px-6">
                                <h2 className="text-lg font-semibold text-red-600">
                                    Delete {userToDelete?.role === 'Admin' ? 'Admin' : 'User'}
                                </h2>
                                <button type="button" onClick={handleCloseDeleteModal} className="text-gray-400 hover:text-gray-600 transition-colors"><RxCross2 size={22} /></button>
                            </div>

                            {userToDelete?.role === 'Admin' ? (
                                <p className="text-sm text-gray-600 px-6 py-2 mt-2">
                                    Are you sure you want to delete this admin? If yes, choose another admin to transfer the ownership to.
                                </p>
                            ) : (
                                <p className="text-sm text-gray-600 px-6 py-2 mt-2">
                                    Review details before deleting this user. This action cannot be undone.
                                </p>
                            )}

                            {userToDelete && (
                                <div className="px-6 py-2 bg-red-50/50 border border-red-100 mx-6 rounded-md mt-2 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-white border border-red-200 flex items-center justify-center overflow-hidden shrink-0">
                                        <span className="text-sm font-bold text-red-600 uppercase">{userToDelete.firstName?.[0]}{userToDelete.lastName?.[0]}</span>
                                    </div>
                                    <p className="text-sm text-gray-800 font-medium">
                                        {userToDelete.firstName} {userToDelete.lastName} <br /><span className="text-xs text-gray-500 font-normal">{userToDelete.email}</span>
                                    </p>
                                </div>
                            )}


                            {/* Admin Transfer Options */}
                            {userToDelete?.role === "Admin" && (
                                <div className="px-6 mt-5 space-y-5">
                                    <label className="flex items-start gap-3 cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="deleteAdminOption"
                                            value="transfer"
                                            checked={deleteAdminOption === "transfer"}
                                            onChange={(e) => {
                                                setDeleteAdminOption(e.target.value);
                                                if (e.target.value !== "transfer") setTransferToAdminId(null);
                                            }}
                                            className="mt-0.5 w-4 h-4 text-[var(--brand-button-primary-bg)] focus:ring-[var(--brand-button-primary-bg)] border-gray-300 cursor-pointer"
                                        />
                                        <div className="w-full">
                                            <span className="block text-sm font-medium text-gray-800 group-hover:text-gray-900">Transfer ownership & delete</span>

                                            {/* Custom Radio List UI */}
                                            {deleteAdminOption === "transfer" && (
                                                <div className="mt-3 w-full max-h-48 overflow-y-auto pr-1 space-y-2">
                                                    {adminTransferOptions.length === 0 ? (
                                                        <p className="text-xs text-gray-500 italic py-2 px-1">No other admins available for transfer.</p>
                                                    ) : (
                                                        adminTransferOptions.map((admin) => (
                                                            <label
                                                                key={admin.id}
                                                                className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all ${transferToAdminId === admin.id ? 'border-[var(--brand-button-primary-bg)] bg-indigo-50/30' : 'border-gray-200 hover:bg-gray-50'}`}
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name="transferAdminTarget"
                                                                    value={admin.id}
                                                                    checked={transferToAdminId === admin.id}
                                                                    onChange={() => setTransferToAdminId(admin.id)}
                                                                    className="w-4 h-4 text-[var(--brand-button-primary-bg)] focus:ring-[var(--brand-button-primary-bg)] border-gray-300 cursor-pointer"
                                                                />
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-medium text-gray-900">{admin.firstName} {admin.lastName}</span>
                                                                    <span className="text-xs text-gray-500">{admin.email}</span>
                                                                </div>
                                                            </label>
                                                        ))
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <input
                                            type="radio"
                                            name="deleteAdminOption"
                                            value="direct"
                                            checked={deleteAdminOption === "direct"}
                                            onChange={(e) => {
                                                setDeleteAdminOption(e.target.value);
                                                setTransferToAdminId(null);
                                            }}
                                            className="w-4 h-4 text-[var(--brand-button-primary-bg)] focus:ring-[var(--brand-button-primary-bg)] border-gray-300 cursor-pointer"
                                        />
                                        <span className="text-sm font-medium text-gray-800 group-hover:text-gray-900">Delete admin directly</span>
                                    </label>
                                </div>
                            )}
                        </div>

                        <div className="px-6 py-4 border-t flex justify-end gap-3 bg-gray-50 mt-2 rounded-b-lg">
                            <button type="button" onClick={handleCloseDeleteModal} className="bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-md text-sm font-medium text-gray-700 transition-colors">Cancel</button>
                            <button type="button" onClick={handleConfirmDelete} className="px-4 py-2 rounded-md text-sm font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm">
                                Delete {userToDelete?.role === 'Admin' ? 'Admin' : 'User'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;