import React, { useState, useMemo, useRef } from "react";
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

import {
    TbUsers,
    TbPlus,
    TbEdit,
    TbTrash,
    TbInfoCircle,
    RxCross2,
    TbChevronUp,
    TbChevronDown,
    TbSearch,
    TbSettingsAutomation,
    TbLock,
    TbEye
} from "../../icons/Icons.jsx";
import NoData from "../../utils/NoData.jsx";
import AdminGroupsInformation from "./AdminGroupsInformation.jsx";

// ─────────────────────────────────────────────────────────────
// Constants & Dummy Data
// ─────────────────────────────────────────────────────────────

const GROUP_TYPE_OPTIONS = {
    CLOSED: "Close Group",
    DYNAMIC: "Dynamic Group",
};

const DYNAMIC_FIELDS = [
    { value: "Department", label: "Department" },
    { value: "Job Title", label: "Job Title" },
    { value: "Location", label: "Location" },
].sort((a, b) => a.label.localeCompare(b.label));

const USER_OPTIONS = [
    { value: "1", label: "Arpan Vijay" },
    { value: "2", label: "Tushar Sharma" },
    { value: "3", label: "Sarah Connor" },
    { value: "4", label: "John Doe" },
    { value: "5", label: "Karishma Arora" },
];

const BASE_GROUPS = [
    { id: "1", groupName: "Engineering Leads", owner: "Arpan Vijay", groupDescription: "Core dev team leads", type: GROUP_TYPE_OPTIONS.CLOSED },
    { id: "2", groupName: "Sales North", owner: "Tushar Sharma", groupDescription: "Regional sales representatives", type: GROUP_TYPE_OPTIONS.DYNAMIC },
    { id: "3", groupName: "Product Management", owner: "Sarah Connor", groupDescription: "Planning and roadmap", type: GROUP_TYPE_OPTIONS.CLOSED },
    { id: "4", groupName: "Designers", owner: "Arpan Vijay", groupDescription: "UI/UX specialists", type: GROUP_TYPE_OPTIONS.DYNAMIC },
    { id: "5", groupName: "Quality Assurance", owner: "John Doe", groupDescription: "Testing and automation", type: GROUP_TYPE_OPTIONS.CLOSED },
];

const selectStyles = {
    control: (base, state) => ({
        ...base,
        minHeight: "38px",
        borderRadius: "0.375rem",
        borderColor: state.isFocused ? "var(--brand-button-primary-bg, #4f46e5)" : "#d1d5db",
        boxShadow: "none",
        "&:hover": { borderColor: state.isFocused ? "var(--brand-button-primary-bg, #4f46e5)" : "#9ca3af" },
        fontSize: "0.875rem",
    }),
    menu: (base) => ({ ...base, zIndex: 60 }),
    menuPortal: (base) => ({ ...base, zIndex: 60 }),
};

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

const AdminGroups = () => {
    const { enqueueSnackbar } = useSnackbar();

    // Table State
    const [groups, setGroups] = useState(BASE_GROUPS);
    const [sorting, setSorting] = useState([]);
    const [globalFilter, setGlobalFilter] = useState("");
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

    const [viewingGroup, setViewingGroup] = useState(null);

    const handleViewGroup = (group) => {
        setViewingGroup(group);
    };

    const handleBackToTable = () => {
        setViewingGroup(null);
    };

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [mode, setMode] = useState("create");
    const [selectedGroupId, setSelectedGroupId] = useState(null);
    const [formData, setFormData] = useState({
        groupName: "",
        groupDescription: "",
        groupType: "", // Will hold "Close Group" or "Dynamic Group"
        selectedUsers: [],
        dynamicField: null,
        dynamicValue: null
    });
    const [formErrors, setFormErrors] = useState({});

    // Delete Modal State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState(null);

    // ─────────────────────────────────────────────────────────────
    // Table Definition
    // ─────────────────────────────────────────────────────────────

    const columns = useMemo(() => [
        {
            accessorKey: "groupName",
            header: "Group Name",
            cell: (info) => (
                <div className="flex flex-col">
                    <span className="text-sm font-semibold text-gray-900">{info.getValue()}</span>
                    <span className="text-xs text-gray-500 truncate max-w-[200px]">
                        {info.row.original.groupDescription || "N/A"}
                    </span>
                </div>
            )
        },
        {
            accessorKey: "type",
            header: "Group Type",
            cell: (info) => {
                const type = info.getValue();
                const isDynamic = type === GROUP_TYPE_OPTIONS.DYNAMIC;
                return (
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${isDynamic ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                        {isDynamic ? <TbSettingsAutomation size={14} /> : <TbLock size={14} />}
                        {type}
                    </div>
                );
            }
        },
        {
            accessorKey: "owner",
            header: "Group Owner",
            cell: (info) => {
                const name = info.getValue();
                const initials = name.split(" ").map(n => n[0]).join("").toUpperCase();
                return (
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200/80 flex items-center justify-center overflow-hidden shrink-0">
                            <span className="text-xs font-bold text-[var(--brand-button-primary-bg)] uppercase">
                                {initials}
                            </span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">{name}</span>
                        </div>
                    </div>
                );
            }
        },
        {
            id: "actions",
            header: "Action",
            cell: (info) => (
                <div className="flex items-center gap-3">

                    <button onClick={() => handleViewGroup(info.row.original)} className="text-gray-400 hover:text-blue-600 transition-colors" title="View Group">
                        <TbEye size={18} />
                    </button>


                    <button onClick={() => handleOpenModal(info.row.original)} className="text-gray-400 hover:text-indigo-600 transition-colors" title="Edit Group">
                        <TbEdit size={18} />
                    </button>

                    <button onClick={() => { setGroupToDelete(info.row.original); setIsDeleteModalOpen(true); }} className="text-gray-400 hover:text-red-600 transition-colors" title="Delete Group">
                        <TbTrash size={18} />
                    </button>
                </div>
            )
        }
    ], []);

    const table = useReactTable({
        data: groups,
        columns,
        state: { sorting, globalFilter, pagination },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    // ─────────────────────────────────────────────────────────────
    // Handlers
    // ─────────────────────────────────────────────────────────────

    const handleOpenModal = (group = null) => {
        if (group) {
            setMode("edit");
            setSelectedGroupId(group.id);
            setFormData({
                groupName: group.groupName,
                groupDescription: group.groupDescription,
                groupType: group.type,
                selectedUsers: [],
                dynamicField: null,
                dynamicValue: null
            });
        } else {
            setMode("create");
            setFormData({ groupName: "", groupDescription: "", groupType: "", selectedUsers: [], dynamicField: null, dynamicValue: null });
        }
        setFormErrors({});
        setIsModalOpen(true);
    };

    const validate = () => {
        let errors = {};
        if (!formData.groupName.trim()) errors.groupName = "Group name is mandatory";
        if (!formData.groupType) errors.groupType = "Group type selection is mandatory";

        if (formData.groupType === GROUP_TYPE_OPTIONS.CLOSED && formData.selectedUsers.length === 0) {
            errors.selectedUsers = "Please select at least one user";
        }

        if (formData.groupType === GROUP_TYPE_OPTIONS.DYNAMIC) {
            if (!formData.dynamicField) errors.dynamicField = "Field selection is mandatory";
            if (!formData.dynamicValue) errors.dynamicValue = "Member selection is mandatory";
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) {
            enqueueSnackbar("Please fill in all mandatory fields.", { variant: "error" });
            return;
        }

        const payload = {
            id: mode === "edit" ? selectedGroupId : Date.now().toString(),
            groupName: formData.groupName,
            groupDescription: formData.groupDescription,
            owner: "Karishma Arora", // Mocking current user as owner
            type: formData.groupType,
        };

        if (mode === "edit") {
            setGroups(prev => prev.map(g => g.id === selectedGroupId ? payload : g));
            enqueueSnackbar("Group updated successfully", { variant: "success" });
        } else {
            setGroups(prev => [payload, ...prev]);
            enqueueSnackbar("Group created successfully", { variant: "success" });
        }
        setIsModalOpen(false);
    };

    const handleConfirmDelete = () => {
        setGroups(prev => prev.filter(g => g.id !== groupToDelete.id));
        enqueueSnackbar("Group deleted successfully", { variant: "success" });
        setIsDeleteModalOpen(false);
    };

    return (
        <div className="h-full flex flex-col bg-slate-50 overflow-hidden">

            {/* ─────────────────── Static Header (Hides actions in View Mode) ─────────────────── */}
            {!viewingGroup && (
                <div className="flex-none bg-white border-b border-gray-200 shadow-sm z-10">
                    <div className="px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-md flex items-center justify-center shadow-md" style={{ backgroundColor: "var(--brand-button-primary-bg, #4f46e5)" }}>
                                <TbUsers className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold text-gray-900 tracking-normal">Groups</h1>
                                <p className="mt-1 text-xs text-gray-500">Manage your organizational groups and dynamic rules.</p>
                            </div>
                        </div>


                        <button
                            onClick={() => handleOpenModal()}
                            className="group inline-flex items-center px-4 py-2 rounded-md shadow-sm bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)] text-white text-sm font-medium transition-all duration-200"
                        >
                            <TbPlus className="w-4 h-4 mr-2" /> Add
                        </button>

                    </div>
                </div>
            )}
            {/* ─────────────────── Main Content Body ─────────────────── */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                {viewingGroup ? (
                    // View Mode: Render Information Component without padding to preserve layout
                    <AdminGroupsInformation group={viewingGroup} onBack={handleBackToTable} />
                ) : (
                    // Table Mode: Render List with padding
                    <div className="flex-1 flex flex-col p-6 min-h-0 overflow-hidden">
                        <div className="flex-none mb-4 w-full sm:w-1/3 md:w-1/4 min-w-[250px]">
                            <div className="relative">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                <input
                                    type="text"
                                    value={globalFilter ?? ""}
                                    onChange={(e) => setGlobalFilter(e.target.value)}
                                    placeholder="Search by group name..."
                                    className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-indigo-100 focus:border-[var(--brand-button-primary-bg)]"
                                />
                            </div>
                        </div>

                        <div className="flex-1 flex flex-col bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden min-h-0">
                            <div className="flex-1 overflow-y-auto relative">
                                {table.getRowModel().rows.length === 0 ? (
                                    <div className="h-full flex items-center justify-center pt-10"><NoData /></div>
                                ) : (
                                    <table className="min-w-full text-left border-collapse">
                                        <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10">
                                            {table.getHeaderGroups().map((hg) => (
                                                <tr key={hg.id}>
                                                    {hg.headers.map((header) => (
                                                        <th key={header.id} onClick={header.column.getToggleSortingHandler()} className="px-6 py-3 text-xs font-semibold text-gray-900 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors select-none">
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

                            {/* Pagination Footer */}
                            <div className="flex-none flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
                                <div className="text-sm text-gray-500">
                                    Showing <span className="font-medium text-gray-900">{table.getRowModel().rows.length}</span> out of <span className="font-medium text-gray-900">{table.getPrePaginationRowModel().rows.length}</span> groups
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
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-xl max-h-full flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50 flex-shrink-0">
                            <h2 className="text-lg font-semibold text-gray-800">{mode === "edit" ? "Edit Group" : "Add New Group"}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-700 transition-colors"><RxCross2 size={22} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-6" noValidate>
                            {/* Group Name */}
                            <div>
                                <label className="block mb-1.5 text-sm font-medium text-gray-700">Group Name <span className="text-red-500">*</span></label>
                                <input
                                    className={`block w-full px-3 py-2 text-sm bg-white border rounded-md outline-none transition-all focus:ring-2 focus:ring-indigo-100 ${formErrors.groupName ? "border-red-400 focus:border-red-500" : "border-gray-300 focus:border-[var(--brand-button-primary-bg)]"}`}
                                    value={formData.groupName}
                                    onChange={(e) => {
                                        setFormData({ ...formData, groupName: e.target.value });
                                        if (formErrors.groupName) setFormErrors({ ...formErrors, groupName: null });
                                    }}
                                    placeholder="e.g. Frontend Developers"
                                />
                                {formErrors.groupName && (
                                    <div className="flex items-center mt-1 text-xs text-red-600 gap-1"><TbInfoCircle size={14} /> <span>{formErrors.groupName}</span></div>
                                )}
                            </div>

                            {/* Group Description */}
                            <div>
                                <label className="block mb-1.5 text-sm font-medium text-gray-700">Group Description</label>
                                <textarea
                                    className="block w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md outline-none focus:border-[var(--brand-button-primary-bg)] transition-all"
                                    rows="2"
                                    value={formData.groupDescription}
                                    onChange={(e) => setFormData({ ...formData, groupDescription: e.target.value })}
                                    placeholder="Enter a brief description..."
                                />
                            </div>

                            {/* Group Type Selector */}
                            <div className="py-2">
                                <label className="block mb-3 text-sm font-medium text-gray-700">Group Type <span className="text-red-500">*</span></label>
                                <div className="flex items-center gap-8">
                                    {[GROUP_TYPE_OPTIONS.CLOSED, GROUP_TYPE_OPTIONS.DYNAMIC].map((type) => (
                                        <label key={type} className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="radio"
                                                className="w-4 h-4 accent-[var(--brand-button-primary-bg)] cursor-pointer"
                                                checked={formData.groupType === type}
                                                onChange={() => {
                                                    setFormData({ ...formData, groupType: type });
                                                    if (formErrors.groupType) setFormErrors({ ...formErrors, groupType: null });
                                                }}
                                            />
                                            <span className="text-sm text-gray-700 group-hover:text-indigo-600 transition-colors font-medium">{type}</span>
                                        </label>
                                    ))}
                                </div>
                                {formErrors.groupType && (
                                    <div className="flex items-center mt-2 text-xs text-red-600 gap-1"><TbInfoCircle size={14} /> <span>{formErrors.groupType}</span></div>
                                )}
                            </div>

                            {/* Dynamic Conditional Inputs */}
                            {formData.groupType === GROUP_TYPE_OPTIONS.CLOSED && (
                                <div className="space-y-4 p-5 bg-slate-50 rounded-lg border border-slate-200 animate-in fade-in slide-in-from-top-1">
                                    <div className="flex justify-between items-center">
                                        <label className="text-sm font-semibold text-gray-800">Select Users <span className="text-red-500">*</span></label>
                                        <div className="flex items-center gap-4">
                                            <button type="button" onClick={() => setFormData({ ...formData, selectedUsers: USER_OPTIONS })} className="text-xs font-bold text-[var(--brand-button-primary-bg)] hover:underline">Select All</button>
                                            <button type="button" onClick={() => setFormData({ ...formData, selectedUsers: [] })} className="text-xs font-bold text-gray-500 hover:underline">Unselect All</button>
                                        </div>
                                    </div>
                                    <Select
                                        isMulti
                                        options={USER_OPTIONS}
                                        styles={selectStyles}
                                        value={formData.selectedUsers}
                                        onChange={(v) => setFormData({ ...formData, selectedUsers: v })}
                                        menuPortalTarget={document.body}
                                        placeholder="Choose members..."
                                    />
                                    {formErrors.selectedUsers && <p className="text-xs text-red-500 mt-1">{formErrors.selectedUsers}</p>}
                                </div>
                            )}

                            {formData.groupType === GROUP_TYPE_OPTIONS.DYNAMIC && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-slate-50 rounded-lg border border-slate-200 animate-in fade-in slide-in-from-top-1">
                                    <div className="col-span-1">
                                        <label className="text-sm font-semibold text-gray-800 mb-1.5 block">Field <span className="text-red-500">*</span></label>
                                        <Select
                                            options={DYNAMIC_FIELDS}
                                            styles={selectStyles}
                                            value={formData.dynamicField}
                                            onChange={(v) => setFormData({ ...formData, dynamicField: v })}
                                            menuPortalTarget={document.body}
                                            placeholder="e.g. Department"
                                        />
                                        {formErrors.dynamicField && <p className="text-xs text-red-500 mt-1">{formErrors.dynamicField}</p>}
                                    </div>
                                    <div className="col-span-1">
                                        <label className="text-sm font-semibold text-gray-800 mb-1.5 block">Select Field Members <span className="text-red-500">*</span></label>
                                        <Select
                                            options={[{ label: 'All Engineering', value: 'eng' }, { label: 'All HR', value: 'hr' }]}
                                            styles={selectStyles}
                                            value={formData.dynamicValue}
                                            onChange={(v) => setFormData({ ...formData, dynamicValue: v })}
                                            menuPortalTarget={document.body}
                                            placeholder="Select values..."
                                        />
                                        {formErrors.dynamicValue && <p className="text-xs text-red-500 mt-1">{formErrors.dynamicValue}</p>}
                                    </div>
                                </div>
                            )}
                        </form>

                        <div className="px-6 py-4 border-t flex justify-end gap-3 bg-gray-50 flex-shrink-0">
                            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-md text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 transition-colors">Cancel</button>
                            <button
                                onClick={handleSubmit}
                                type="button"
                                className="px-4 py-2 rounded-md text-sm font-medium text-white bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)] shadow-sm transition-colors">

                                {mode === "edit" ? "Update Group" : "Save"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ─────────────────── Simple Delete Modal ─────────────────── */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md flex flex-col overflow-hidden">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <TbTrash size={32} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Delete Group?</h2>
                            <p className="text-sm text-gray-500 mt-2 px-4">
                                Are you sure you want to delete <strong>{groupToDelete?.groupName}</strong>? This will remove all member associations.
                            </p>
                        </div>
                        <div className="bg-gray-50 px-6 py-4 flex gap-3">
                            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors">Cancel</button>
                            <button onClick={handleConfirmDelete} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md text-sm font-bold hover:bg-red-700 shadow-sm transition-colors">Delete Permanently</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminGroups;