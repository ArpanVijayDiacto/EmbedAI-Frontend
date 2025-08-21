
// import React, { useMemo, useState } from 'react';
// import { DataGrid } from '@mui/x-data-grid';
// import Switch from '@mui/material/Switch';
// import {
//     IconSearch,
//     IconPlus,
//     IconCopy,
//     IconEdit,
//     IconBan,
//     IconTrash,
//     IconDotsVertical,
//     IconX
// } from '@tabler/icons-react';

// import IconButton from '@mui/material/IconButton';
// import Menu from '@mui/material/Menu';
// import MenuItem from '@mui/material/MenuItem';
// import ListItemIcon from '@mui/material/ListItemIcon';
// import ListItemText from '@mui/material/ListItemText';

// const AiReadiness = () => {
//     const [searchTerm, setSearchTerm] = useState('');
//     const [filterMode, setFilterMode] = useState('all'); // 'all' | 'ai' | 'disabled'
//     const [selectAll, setSelectAll] = useState(false);
//     const [selectedRows, setSelectedRows] = useState(new Set());

//     const [rowsState, setRowsState] = useState([
//         { id: 1, columnName: 'Dataflow ID', context: 'Unique pipeline identifier.', synonyms: 'pipeline_id, flow_id', aiEnabled: true },
//         { id: 2, columnName: 'Dataflow Last Updated', context: 'UTC timestamp of the last successful run.', synonyms: 'last_run_at, updated_on', aiEnabled: true },
//         { id: 3, columnName: 'Maximum LAST_UPDATED_TIME', context: 'Maximum value observed in LAST_UPDATED_TIME.', synonyms: 'max_updated_at, latest_update', aiEnabled: true },
//         { id: 4, columnName: 'Minimum CREATED_DATE/TIME', context: 'Earliest creation timestamp in the dataset.', synonyms: 'min_created_at, first_created_on', aiEnabled: false },
//         { id: 5, columnName: 'USER_NAME', context: 'User who owns or triggered the flow.', synonyms: 'owner, user, run_by', aiEnabled: true },
//         { id: 6, columnName: 'RECORD_COUNT', context: 'Number of rows processed by the flow.', synonyms: 'row_count, total_records', aiEnabled: true },
//         { id: 7, columnName: 'ERROR_MESSAGE', context: 'Error message if the run failed.', synonyms: 'err_msg, failure_reason', aiEnabled: false },
//         { id: 8, columnName: 'STATUS', context: 'Execution status of the run.', synonyms: 'state, run_status', aiEnabled: true },
//         { id: 9, columnName: 'SOURCE_SYSTEM', context: 'Original system where data came from.', synonyms: 'source_app, origin', aiEnabled: true },
//         { id: 10, columnName: 'TARGET_TABLE', context: 'Destination table where data is written.', synonyms: 'sink_table, output_table', aiEnabled: true }
//     ]);

//     // --------------------------
//     // ADD COLUMNS MODAL (same UI)
//     // --------------------------
//     const [showAddModal, setShowAddModal] = useState(false);
//     const [addSearch, setAddSearch] = useState('');
//     const [selectedAddIds, setSelectedAddIds] = useState(new Set());
//     const [isAdding, setIsAdding] = useState(false);

//     const openAddModal = () => {
//         setShowAddModal(true);
//         setAddSearch('');
//         setSelectedAddIds(new Set());
//     };
//     const closeAddModal = () => setShowAddModal(false);

//     const inferDataType = (name) => {
//         const n = String(name).toUpperCase();
//         if (n.includes('COUNT')) return 'Integer';
//         if (n.includes('ID')) return 'String';
//         if (n.includes('DATE') || n.includes('TIME') || n.includes('UPDATED')) return 'Datetime';
//         if (n.includes('STATUS')) return 'String';
//         if (n.includes('ERROR')) return 'String';
//         return 'String';
//     };

//     // candidates come from existing rows (no preselect)
//     const addCandidates = useMemo(() => {
//         const uniq = new Map();
//         rowsState.forEach((r) => {
//             if (!uniq.has(r.id)) {
//                 uniq.set(r.id, { id: r.id, name: r.columnName, dataType: inferDataType(r.columnName) });
//             }
//         });
//         return Array.from(uniq.values());
//     }, [rowsState]);

//     const filteredAddCandidates = useMemo(() => {
//         const q = addSearch.trim().toLowerCase();
//         if (!q) return addCandidates;
//         return addCandidates.filter(
//             (c) => c.name.toLowerCase().includes(q) || c.dataType.toLowerCase().includes(q)
//         );
//     }, [addCandidates, addSearch]);

//     const toggleAddCandidate = (id, checked) => {
//         const next = new Set(selectedAddIds);
//         if (checked) next.add(id);
//         else next.delete(id);
//         setSelectedAddIds(next);
//     };

//     // --------------------------
//     // EDIT AI DICTIONARY MODAL
//     // --------------------------
//     const [showEditModal, setShowEditModal] = useState(false);
//     const [editRows, setEditRows] = useState([]); // [{id,columnName,aiEnabled,synonyms:string[],context}]
//     const [editActiveId, setEditActiveId] = useState(null);
//     const [editSearch, setEditSearch] = useState('');

//     const openEditModalWithRows = (rows) => {
//         const mapped = rows.map(r => ({
//             id: r.id,
//             columnName: r.columnName, // ✅ no "(copy)" ever
//             aiEnabled: r.aiEnabled ?? true,
//             synonyms: (r.synonyms ? String(r.synonyms) : '')
//                 .split(',')
//                 .map(s => s.trim())
//                 .filter(Boolean),
//             context: r.context || ''
//         }));
//         setEditRows(mapped);
//         setEditActiveId(mapped.length ? mapped[0].id : null);
//         setEditSearch('');
//         setShowEditModal(true);
//     };

//     const closeEditModal = () => setShowEditModal(false);

//     const saveEditModal = () => {
//         setRowsState(prev =>
//             prev.map(r => {
//                 const edited = editRows.find(e => e.id === r.id);
//                 if (!edited) return r;
//                 return { ...r, aiEnabled: edited.aiEnabled, synonyms: edited.synonyms.join(', '), context: edited.context };
//             })
//         );
//         setShowEditModal(false);
//     };

//     const activeEditRow = editRows.find(r => r.id === editActiveId);

//     const filteredEditList = useMemo(() => {
//         const q = editSearch.trim().toLowerCase();
//         if (!q) return editRows;
//         return editRows.filter(r => r.columnName.toLowerCase().includes(q));
//     }, [editRows, editSearch]);

//     const updateActiveRow = (patch) => {
//         setEditRows(prev => prev.map(r => (r.id === editActiveId ? { ...r, ...patch } : r)));
//     };

//     const handleAddSynonym = (val) => {
//         const v = val.trim();
//         if (!v || !activeEditRow) return;
//         if (activeEditRow.synonyms.includes(v)) return;
//         updateActiveRow({ synonyms: [...activeEditRow.synonyms, v] });
//     };
//     const handleRemoveSynonym = (val) => {
//         if (!activeEditRow) return;
//         updateActiveRow({ synonyms: activeEditRow.synonyms.filter(s => s !== val) });
//     };

//     // --------------------------
//     // FLOW: Add Columns → Edit modal (no copies)
//     // --------------------------
//     const handleAddColumns = () => {
//         if (selectedAddIds.size === 0 || isAdding) return;
//         setIsAdding(true);

//         // grab the selected existing rows (no duplication)
//         const toEdit = rowsState.filter(r => selectedAddIds.has(r.id));

//         // close first modal & immediately open edit with selected rows
//         setShowAddModal(false);
//         openEditModalWithRows(toEdit);

//         // reset button state
//         setSelectedAddIds(new Set());
//         setAddSearch('');
//         setIsAdding(false);
//     };

//     // --------------------------
//     // grid selection (existing)
//     // --------------------------
//     const filteredRows = useMemo(() => {
//         const bySearch = rowsState.filter(r =>
//             r.columnName.toLowerCase().includes(searchTerm.toLowerCase())
//         );
//         if (filterMode === 'ai') return bySearch.filter(r => r.aiEnabled);
//         if (filterMode === 'disabled') return bySearch.filter(r => !r.aiEnabled);
//         return bySearch;
//     }, [rowsState, searchTerm, filterMode]);

//     const handleSelectAll = () => {
//         const next = !selectAll;
//         setSelectAll(next);
//         setSelectedRows(next ? new Set(filteredRows.map(r => r.id)) : new Set());
//     };
//     const handleRowSelect = (rowId) => {
//         const next = new Set(selectedRows);
//         next.has(rowId) ? next.delete(rowId) : next.add(rowId);
//         setSelectedRows(next);
//         setSelectAll(next.size === filteredRows.length);
//     };

//     const handleToggleAiEnabled = (rowId) => {
//         setRowsState(prev => prev.map(r => (r.id === rowId ? { ...r, aiEnabled: !r.aiEnabled } : r)));
//     };

//     React.useEffect(() => {
//         setSelectAll(selectedRows.size > 0 && selectedRows.size === filteredRows.length);
//     }, [filteredRows.length, selectedRows.size]);

//     const handleRemoveRow = (id) => {
//         setRowsState(prev => prev.filter(r => r.id !== id));
//         setSelectedRows(prev => {
//             const next = new Set(prev);
//             next.delete(id);
//             return next;
//         });
//     };
//     const handleEditRow = (id) => {
//         console.log('Edit row', id);
//     };

//     const RowActionsCell = React.memo(function RowActionsCell({ id }) {
//         const [anchorEl, setAnchorEl] = React.useState(null);
//         const open = Boolean(anchorEl);
//         const handleOpen = (e) => { e.stopPropagation(); setAnchorEl(e.currentTarget); };
//         const handleClose = (e) => { e?.stopPropagation?.(); setAnchorEl(null); };

//         return (
//             <>
//                 <IconButton size="small" onClick={handleOpen} aria-label="Row actions">
//                     <IconDotsVertical className="w-5 h-5 text-gray-600" />
//                 </IconButton>
//                 <Menu
//                     anchorEl={anchorEl}
//                     open={open}
//                     onClose={handleClose}
//                     anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
//                     transformOrigin={{ vertical: 'top', horizontal: 'right' }}
//                     MenuListProps={{ dense: true }}
//                 >
//                     <MenuItem onClick={(e) => { e.stopPropagation(); handleClose(e); handleRemoveRow(id); }}>
//                         <ListItemIcon><IconTrash className="w-4 h-4" /></ListItemIcon>
//                         <ListItemText primary="Remove from list" />
//                     </MenuItem>
//                     <MenuItem onClick={(e) => { e.stopPropagation(); handleClose(e); handleEditRow(id); }}>
//                         <ListItemIcon><IconEdit className="w-4 h-4" /></ListItemIcon>
//                         <ListItemText primary="Edit" />
//                     </MenuItem>
//                 </Menu>
//             </>
//         );
//     });

//     const columns = [
//         {
//             field: 'select',
//             headerName: '',
//             width: 60,
//             sortable: false,
//             resizable: false,
//             renderHeader: () => (
//                 <input
//                     type="checkbox"
//                     checked={selectAll}
//                     onChange={handleSelectAll}
//                     className="w-4 h-4 text-blue-500 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
//                     aria-label="Select all visible rows"
//                 />
//             ),
//             renderCell: (params) => (
//                 <input
//                     type="checkbox"
//                     checked={selectedRows.has(params.row.id)}
//                     onChange={() => handleRowSelect(params.row.id)}
//                     className="w-4 h-4 text-blue-500 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
//                     aria-label={`Select ${params.row.columnName}`}
//                 />
//             )
//         },
//         { field: 'columnName', headerName: 'Column Name', flex: 1, resizable: false, renderCell: (p) => <span className="font-medium text-gray-900">{p.value}</span> },
//         { field: 'context', headerName: 'Context', flex: 1.2, resizable: false, renderCell: (p) => <span className="text-gray-700">{p.value || '—'}</span> },
//         { field: 'synonyms', headerName: 'Synonyms', flex: 1, resizable: false, renderCell: (p) => <span className="text-gray-700">{p.value || '—'}</span> },
//         {
//             field: 'aiEnabled',
//             headerName: 'AI Enabled',
//             width: 150,
//             resizable: false,
//             renderCell: (p) => (
//                 <div className="flex items-center justify-center w-full">
//                     <Switch checked={Boolean(p.value)} onChange={() => handleToggleAiEnabled(p.row.id)} inputProps={{ 'aria-label': 'AI enabled switch' }} />
//                 </div>
//             )
//         },
//         { field: 'actions', headerName: '', width: 80, sortable: false, resizable: false, renderCell: (p) => <RowActionsCell id={p.row.id} /> }
//     ];

//     const totalEnabled = rowsState.filter((r) => r.aiEnabled).length;
//     const totalDisabled = rowsState.length - totalEnabled;

//     return (
//         <div className="bg-white min-h-screen p-6">
//             {/* Header */}
//             <div className="mb-8">
//                 <div className="flex items-center justify-between mb-2">
//                     <h1 className="text-2xl font-semibold text-gray-900">Schema Context</h1>
//                     <div className="flex items-center space-x-3">
//                         <button onClick={openAddModal} className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition bg-blue-500 hover:bg-blue-600 text-white shadow-sm">
//                             <IconPlus className="w-4 h-4" /><span className="font-medium">Add Columns</span>
//                         </button>
//                         <button className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm">
//                             <IconCopy className="w-4 h-4" /><span className="font-medium">Copy Dictionary</span>
//                         </button>
//                         <button className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm">
//                             <IconEdit className="w-4 h-4" /><span className="font-medium">Edit All</span>
//                         </button>
//                     </div>
//                 </div>
//                 <p className="text-gray-500 text-sm">Please add context to your Schema</p>
//             </div>

//             {/* Search + Filters */}
//             <div className="mb-6">
//                 <div className="flex items-center justify-between">
//                     <div className="relative flex-1 max-w-md">
//                         <IconSearch className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
//                         <input type="text" placeholder="Search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md outline-none transition-colors" />
//                     </div>
//                     <div className="flex items-center space-x-4 ml-6">
//                         {selectedRows.size === 0 ? (
//                             <div className="flex items-center space-x-2">
//                                 <button onClick={() => setFilterMode('all')} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${filterMode === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>All</button>
//                                 <button onClick={() => setFilterMode('ai')} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${filterMode === 'ai' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>AI enabled columns</button>
//                                 <button onClick={() => setFilterMode('disabled')} className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${filterMode === 'disabled' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Disabled columns</button>
//                             </div>
//                         ) : (
//                             <div className="flex items-center space-x-2">
//                                 <button className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-red-100 text-red-600 hover:bg-red-100 transition-colors"><IconBan className="w-4 h-4 mr-1.5" /><span>Disable</span></button>
//                                 <button className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-blue-100 text-blue-600 hover:bg-blue-100 transition-colors"><IconEdit className="w-4 h-4 mr-1.5" /><span>Edit</span></button>
//                                 <button className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-red-100 text-red-600 hover:bg-red-100 transition-colors"><IconTrash className="w-4 h-4 mr-1.5" /><span>Delete</span></button>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             </div>

//             {/* Data Grid */}
//             <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
//                 <div style={{ height: 520, width: '100%' }}>
//                     <DataGrid
//                         rows={filteredRows}
//                         columns={columns}
//                         pagination
//                         pageSizeOptions={[25, 50, 100]}
//                         initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
//                         disableSelectionOnClick
//                         disableRowSelectionOnClick
//                         rowHeight={40}
//                         columnHeaderHeight={48}
//                         sx={{
//                             border: 'none',
//                             '& .MuiDataGrid-columnHeaders': { backgroundColor: '#e5e7eb', borderBottom: '1px solid #d1d5db' },
//                             '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 700, color: '#111827' },
//                             '& .MuiDataGrid-cell': { borderBottom: '1px solid #f1f5f9', fontSize: '0.875rem' },
//                             '& .MuiDataGrid-row:hover': { backgroundColor: '#f8fafc' },
//                             '& .MuiDataGrid-columnSeparator': { display: 'none' },
//                             '& .MuiDataGrid-footerContainer': { borderTop: '1px solid #e5e7eb', backgroundColor: '#fafafa' }
//                         }}
//                     />
//                 </div>
//             </div>

//             {/* Summary */}
//             <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
//                 <span>Showing {filteredRows.length} of {rowsState.length} columns</span>
//                 <div className="flex items-center space-x-4">
//                     <span>{totalEnabled} AI enabled</span>
//                     <span>{totalDisabled} disabled</span>
//                 </div>
//             </div>

//             {/* ADD COLUMNS MODAL */}
//             {showAddModal && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
//                     <div className="bg-white rounded shadow-xl w-full max-w-3xl h-[560px] flex flex-col">
//                         {/* Header */}
//                         <div className="px-6 py-4 flex justify-between items-center border-b flex-shrink-0">
//                             <div>
//                                 <h3 className="text-lg font-semibold text-gray-800">Add columns to your AI Dictionary</h3>
//                                 <p className="text-xs text-gray-500 mt-1">Select one or more columns to add.</p>
//                             </div>
//                             <button className="text-gray-400 hover:text-gray-600" onClick={closeAddModal} aria-label="Close">
//                                 <IconX className="w-5 h-5" />
//                             </button>
//                         </div>
//                         {/* Body */}
//                         <div className="p-4 flex-1 overflow-auto">
//                             <div className="mb-3">
//                                 <div className="flex items-center gap-2 border rounded-md px-3 py-2 bg-white">
//                                     <IconSearch size={16} className="text-gray-500" />
//                                     <input
//                                         value={addSearch}
//                                         onChange={(e) => setAddSearch(e.target.value)}
//                                         placeholder="Search"
//                                         className="flex-1 text-sm focus:outline-none bg-transparent"
//                                         aria-label="Search columns"
//                                     />
//                                 </div>
//                             </div>

//                             <div className="border rounded-md overflow-hidden">
//                                 <table className="min-w-full">
//                                     <thead className="bg-gray-50 border-b">
//                                         <tr>
//                                             <th className="px-4 py-2 w-10"></th>
//                                             <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Column Name</th>
//                                             <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Data Type</th>
//                                         </tr>
//                                     </thead>
//                                     <tbody className="divide-y divide-gray-100">
//                                         {filteredAddCandidates.map((row) => {
//                                             const id = row.id;
//                                             const checked = selectedAddIds.has(id);
//                                             return (
//                                                 <tr key={id} className="hover:bg-gray-50">
//                                                     <td className="px-4 py-2 align-middle">
//                                                         <input
//                                                             type="checkbox"
//                                                             className="accent-blue-600 cursor-pointer"
//                                                             checked={checked}
//                                                             onChange={(e) => toggleAddCandidate(id, e.target.checked)}
//                                                             aria-label={`Select ${row.name}`}
//                                                         />
//                                                     </td>
//                                                     <td className="px-4 py-2 text-sm text-gray-800">{row.name}</td>
//                                                     <td className="px-4 py-2 text-sm text-gray-700">{row.dataType}</td>
//                                                 </tr>
//                                             );
//                                         })}
//                                         {filteredAddCandidates.length === 0 && (
//                                             <tr><td colSpan={3} className="px-4 py-10 text-center text-sm text-gray-500">No columns found.</td></tr>
//                                         )}
//                                     </tbody>
//                                 </table>
//                             </div>
//                         </div>
//                         {/* Footer */}
//                         <div className="px-6 py-4 border-t flex justify-between items-center flex-shrink-0">
//                             <div className="text-sm text-gray-600">Selected: <span className="font-medium">{selectedAddIds.size}</span></div>
//                             <div className="flex gap-3">
//                                 <button className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm" onClick={closeAddModal} disabled={isAdding}>
//                                     Close
//                                 </button>
//                                 <button
//                                     className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition shadow-sm ${selectedAddIds.size > 0 ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-300 text-white cursor-not-allowed'}`}
//                                     disabled={selectedAddIds.size === 0 || isAdding}
//                                     onClick={handleAddColumns}
//                                 >
//                                     {isAdding ? 'Adding…' : 'Add Columns'}
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* EDIT AI DICTIONARY MODAL */}
//             {showEditModal && (
//                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
//                     {/* ⬇️ height: 800 default, 600 on laptops */}
//                     <div class="bg-white rounded shadow-xl w-full max-w-5xl h-[550px] 2xl:h-[800px] flex flex-col">
//                         {/* Header (fixed) */}
//                         <div className="px-6 py-4 flex justify-between items-center border-b flex-shrink-0">
//                             <h3 className="text-lg font-semibold text-gray-800">Edit AI Dictionary</h3>
//                             <button className="text-gray-400 hover:text-gray-600" onClick={closeEditModal} aria-label="Close">
//                                 <IconX className="w-5 h-5" />
//                             </button>
//                         </div>

//                         {/* Body (fixed; inner areas scroll) */}
//                         <div className="flex-1 overflow-hidden p-4">
//                             <div className="grid grid-cols-[300px,1fr] gap-4 h-full">
//                                 {/* LEFT list (scrollable) */}
//                                 <aside className="border rounded-md flex flex-col min-h-0">
//                                     <div className="p-3 border-b">
//                                         <div className="flex items-center gap-2 border rounded-md px-3 py-2 bg-white">
//                                             <IconSearch size={16} className="text-gray-500" />
//                                             <input
//                                                 value={editSearch}
//                                                 onChange={(e) => setEditSearch(e.target.value)}
//                                                 placeholder="Search"
//                                                 className="flex-1 text-sm focus:outline-none bg-transparent"
//                                                 aria-label="Search columns"
//                                             />
//                                         </div>
//                                     </div>
//                                     <div className="flex-1 overflow-auto">
//                                         {filteredEditList.length === 0 && <div className="p-6 text-sm text-gray-500">No columns.</div>}
//                                         <ul className="divide-y divide-gray-100">
//                                             {filteredEditList.map((col) => {
//                                                 const active = col.id === editActiveId;
//                                                 return (
//                                                     <li
//                                                         key={col.id}
//                                                         onClick={() => setEditActiveId(col.id)}
//                                                         className={[
//                                                             'px-3 py-2 text-sm cursor-pointer',
//                                                             active ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-500'
//                                                                 : 'hover:bg-gray-50 text-gray-800'
//                                                         ].join(' ')}
//                                                         aria-selected={active}
//                                                     >
//                                                         {col.columnName}
//                                                     </li>
//                                                 );
//                                             })}
//                                         </ul>
//                                     </div>
//                                 </aside>

//                                 {/* RIGHT editor panel */}
//                                 {/* ⬇️ ensure contents never escape the panel */}
//                                 <section className="border rounded-md p-4 flex flex-col min-h-0 overflow-hidden">
//                                     {activeEditRow ? (
//                                         <>
//                                             <div className="flex items-center justify-between">
//                                                 <div>
//                                                     <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">Column</div>
//                                                     <div className="text-lg font-semibold text-gray-900">{activeEditRow.columnName}</div>
//                                                 </div>
//                                                 <div className="flex items-center gap-2">
//                                                     <span className="text-sm text-gray-600">AI Enabled</span>
//                                                     <Switch
//                                                         checked={activeEditRow.aiEnabled}
//                                                         onChange={(e) => updateActiveRow({ aiEnabled: e.target.checked })}
//                                                         inputProps={{ 'aria-label': 'Toggle AI Enabled' }}
//                                                     />
//                                                 </div>
//                                             </div>

//                                             {/* Synonyms */}
//                                             <div className="mt-6">
//                                                 <label className="block text-sm font-medium text-gray-700 mb-1">Synonyms</label>
//                                                 <div className="border rounded-md px-2 py-2">
//                                                     <div className="flex flex-wrap gap-2">
//                                                         {activeEditRow.synonyms.map((s) => (
//                                                             <span key={s} className="inline-flex items-center gap-1 rounded bg-gray-100 text-gray-700 px-2 py-0.5 text-xs">
//                                                                 {s}
//                                                                 <button onClick={() => handleRemoveSynonym(s)} className="hover:text-gray-900" aria-label={`Remove ${s}`}>×</button>
//                                                             </span>
//                                                         ))}
//                                                         <SynonymInput onAdd={handleAddSynonym} placeholder="Type and press Enter" />
//                                                     </div>
//                                                 </div>
//                                             </div>

//                                             {/* Context (scrolls inside) */}
//                                             <div className="mt-6 flex-1 min-h-0 flex flex-col">
//                                                 <label className="block text-sm font-medium text-gray-700 mb-1">Context</label>
//                                                 <div className="flex-1 min-h-0">
//                                                     <textarea
//                                                         value={activeEditRow.context}
//                                                         onChange={(e) => updateActiveRow({ context: e.target.value })}
//                                                         className="w-full h-full border rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto"
//                                                         placeholder="Describe what this column represents, assumptions, and how it’s used."
//                                                     />
//                                                 </div>
//                                             </div>
//                                         </>
//                                     ) : (
//                                         <div className="m-auto text-sm text-gray-500">Select a column to edit.</div>
//                                     )}
//                                 </section>
//                             </div>
//                         </div>

//                         {/* Footer (fixed) */}
//                         <div className="px-6 py-4 border-t flex justify-between items-center flex-shrink-0">
//                             <div className="text-sm text-gray-600">
//                                 Editing <span className="font-medium">{editRows.length}</span> column{editRows.length === 1 ? '' : 's'}
//                             </div>
//                             <div className="flex gap-3">
//                                 <button className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm" onClick={closeEditModal}>
//                                     Close
//                                 </button>
//                                 <button className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition bg-blue-500 hover:bg-blue-600 text-white shadow-sm" onClick={saveEditModal}>
//                                     Save
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// };

// /** tiny input to add synonym chips */
// function SynonymInput({ onAdd, placeholder }) {
//     const [val, setVal] = React.useState('');
//     const commit = () => { if (val.trim()) onAdd(val); setVal(''); };
//     const onKeyDown = (e) => {
//         if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); }
//     };
//     return (
//         <input
//             value={val}
//             onChange={(e) => setVal(e.target.value)}
//             onKeyDown={onKeyDown}
//             placeholder={placeholder}
//             className="flex-1 min-w-[140px] text-sm outline-none"
//             aria-label="Add synonym"
//         />
//     );
// }

// export default AiReadiness;


import React from 'react';
import SchemaContext from './SchemaContext';
import DatasetContext from './DatasetContext';

export default function AiReadiness() {
    return (
        <div className="bg-white min-h-screen p-6">
            <SchemaContext />
            <div className="mt-12">
                <DatasetContext />
            </div>
        </div>
    );
}
