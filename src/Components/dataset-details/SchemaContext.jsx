// SchemaContext.jsx
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { baseURL } from '../../constants';
import { useSnackbar } from 'notistack';
import { DataGrid } from '@mui/x-data-grid';

import {
    TbSearch,
    TbPlus,
    TbEdit,
    TbTrash,
    TbDotsVertical,
    RxCross2,
    TbChevronLeft
} from "../../icons/Icons.jsx";
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Box } from '@mui/material';

const BRAND_PRIMARY = "var(--brand-button-primary-bg, #4f46e5)";


function normPlatform(p) {
    return String(p || "").trim().toLowerCase();
}

/** pick the current table object from the raw payload */
function getCurrentTable(assetType, raw, activeTable) {
    if (!raw?.asset) return { platform: "", table: null, item: null };

    // ---------- SINGLE ----------
    if ((assetType || "").toLowerCase() === "single") {
        const platformRaw = raw.asset.platform;
        const p = normPlatform(platformRaw);

        const section =
            p === "snowflake" ? raw.snowflake :
                p === "mysql" ? raw.mysql :
                    p === "mssql" ? raw.mssql :
                        p === "excel" ? raw.excel :
                            p === "lakehouse" ? raw.lakehouse :
                                p === "clickhouse" ? raw.clickhouse :
                                    null;

        const tList = section?.tables || [];
        const table = tList.find(t => t.tableName === activeTable) || tList[0] || null;
        return { platform: platformRaw, table, item: null };
    }

    // ---------- COMBINED ----------
    if ((assetType || "").toLowerCase() === "combined") {
        const items = Array.isArray(raw?.combined?.items) ? raw.combined.items : [];
        const item = items.find(i => i.assetId === activeTable) || items[0] || null;
        if (!item) return { platform: "", table: null, item: null };

        const platformRaw = item.platform;
        const p = normPlatform(platformRaw);

        const table =
            p === "snowflake" ? item.snowflake?.tables?.[0] :
                p === "mysql" ? item.mysql?.tables?.[0] :
                    p === "mssql" ? item.mssql?.tables?.[0] :
                        p === "excel" ? item.excel?.tables?.[0] :
                            p === "lakehouse" ? item.lakehouse?.tables?.[0] :
                                p === "clickhouse" ? item.clickhouse?.tables?.[0] :
                                    null;

        return { platform: platformRaw, table, item };
    }

    return { platform: "", table: null, item: null };
}





/** very light type guess just for the Add list */
const inferDataType = (name) => {
    const n = String(name).toUpperCase();
    if (n.includes('COUNT')) return 'Integer';
    if (n.includes('ID')) return 'String';
    if (n.includes('DATE') || n.includes('TIME') || n.includes('UPDATED')) return 'Datetime';
    if (n.includes('STATUS')) return 'String';
    if (n.includes('ERROR')) return 'String';
    return 'String';
};

// export default function SchemaContext({ activeTable, assetType, data }) {
export default function SchemaContext({ loading = false, activeTable, assetType, data }) {
    const { enqueueSnackbar } = useSnackbar();
    // parent assetId from URL (supports /dataset/:assetId or /view/:id just like DatasetDetails.jsx)
    const { id, assetId: assetIdParam } = useParams();
    const parentAssetId = assetIdParam || id;
    const isCombined = (assetType || '').toLowerCase() === 'combined';
    const targetAssetId = isCombined ? activeTable : undefined;

    // ── select table
    const { table } = useMemo(
        () => getCurrentTable(assetType, data, activeTable),
        [assetType, data, activeTable]
    );

    // ADD: stable key for the currently viewed table - MOVED INSIDE COMPONENT
    const tableKey = useMemo(() => {
        const isCombined = (assetType || '').toLowerCase() === 'combined';
        if (isCombined) return activeTable || '';      // child assetId
        return table?.tableName || '';                 // single: tableName
    }, [assetType, activeTable, table?.tableName]);

    // ADD: in-memory cache for per-table rows - MOVED INSIDE COMPONENT
    const cacheRef = useRef(new Map()); // Map<tableKey, rows[]>

    // ── current DB mappings -> grid state (id = columnName)
    const initialRows = useMemo(() => {
        const mappings = Array.isArray(table?.columnMappings) ? table.columnMappings : [];
        return mappings.map(m => ({
            id: m.columnName,
            columnName: m.columnName,
            context: m.context || '',
            // store as display string in the grid; convert back to array in the editor
            synonyms: (Array.isArray(m.synonyms) ? m.synonyms : []).join(', '),
            aiEnabled: true, // UI flag; server doesn't supply
        }));
    }, [table]);



    // ADD: compute rows from cache (fallback to initialRows)
    const computeRowsForKey = () => {
        if (!tableKey) return [];
        const cached = cacheRef.current.get(tableKey);
        return cached ? cached : initialRows;
    };

    // INIT from cache or payload
    const [rowsState, setRowsState] = useState(computeRowsForKey());

    // When table changes OR payload changes, load from cache/payload
    useEffect(() => {
        setRowsState(computeRowsForKey());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tableKey, initialRows]);

    // Whenever rows change, persist to cache for this table
    useEffect(() => {
        if (!tableKey) return;
        cacheRef.current.set(tableKey, rowsState);
    }, [tableKey, rowsState]);


    // ── available table columns (prefer table.columnNames; else sampleRows[0] keys)
    const availableColumnNames = useMemo(() => {
        if (Array.isArray(table?.columnNames) && table.columnNames.length) return table.columnNames;
        const first = (table?.sampleRows && table.sampleRows[0]) ? table.sampleRows[0] : null;
        return first ? Object.keys(first) : [];
    }, [table]);


    // map of column name -> datatype coming from backend schema (preferred source)
    const columnTypeMap = useMemo(() => {
        const pairs = (table?.columns || []).map(c => [String(c.name), String(c.dataType)]);
        return Object.fromEntries(pairs);
    }, [table]);

    // optional: normalizer to display types neatly (matches Overview's uppercase feel)
    const displayType = (t) => (t ? String(t).toUpperCase() : '');

    // ── ADD modal candidates = available - already-in-db
    const existingNames = useMemo(() => new Set(rowsState.map(r => r.columnName)), [rowsState]);
    const addCandidates = useMemo(
        () => availableColumnNames
            .filter(name => !existingNames.has(name))
            //     .map(name => ({ id: name, name, dataType: inferDataType(name) })),
            // [availableColumnNames, existingNames]
            .map(name => ({
                id: name,
                name,
                // prefer backend-provided datatype; fall back to old heuristic only if missing
                dataType: displayType(columnTypeMap[name]) || inferDataType(name)
            })),
        [availableColumnNames, existingNames, columnTypeMap]
    );

    // ── search/filter/selection
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRows, setSelectedRows] = useState(new Set());
    const [selectAll, setSelectAll] = useState(false);

    const filteredRows = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return rowsState;
        return rowsState.filter(r => r.columnName.toLowerCase().includes(q));
    }, [rowsState, searchTerm]);

    const handleSelectAll = () => {
        const next = !selectAll;
        setSelectAll(next);
        setSelectedRows(next ? new Set(filteredRows.map(r => r.id)) : new Set());
    };
    const handleRowSelect = (rowId) => {
        const next = new Set(selectedRows);
        next.has(rowId) ? next.delete(rowId) : next.add(rowId);
        setSelectedRows(next);
        setSelectAll(next.size > 0 && next.size === filteredRows.length);
    };


    useEffect(() => {
        setSelectAll(selectedRows.size > 0 && selectedRows.size === filteredRows.length);
    }, [filteredRows.length, selectedRows.size]);

    // ─────────────────────────── API helpers ───────────────────────────
    const withTarget = (body) => (isCombined ? { targetAssetId, ...body } : body);

    const apiAddColumns = async (columns) => {
        const url = `${baseURL}/dataset/${parentAssetId}/columns`;
        return axios.post(url, withTarget({ columns }));
    };

    const apiUpdateColumns = async (updates) => {
        const url = `${baseURL}/dataset/${parentAssetId}/columns`;
        return axios.put(url, withTarget({ updates }));
    };

    const apiDeleteColumns = async (columnNames) => {
        const url = `${baseURL}/dataset/${parentAssetId}/columns`;
        // axios.delete requires { data } for a body
        return axios.delete(url, { data: withTarget({ columnNames }) });
    };

    // ── Row actions (DELETE)
    const handleRemoveRow = async (id) => {
        try {
            await apiDeleteColumns([id]);
            setRowsState(prev => prev.filter(r => r.id !== id));
            setSelectedRows(prev => { const next = new Set(prev); next.delete(id); return next; });
            enqueueSnackbar(`Removed “${id}”`, { variant: 'success' });
        } catch (e) {
            console.error('Delete column failed', e);
            enqueueSnackbar('Failed to remove column.', { variant: 'error' });
        }
    };

    const RowActionsCell = React.memo(function RowActionsCell({ id }) {
        const [anchorEl, setAnchorEl] = useState(null);
        const open = Boolean(anchorEl);
        const handleOpen = (e) => { e.stopPropagation(); setAnchorEl(e.currentTarget); };
        const handleClose = (e) => { e?.stopPropagation?.(); setAnchorEl(null); };
        return (
            <>
                <IconButton size="small" onClick={handleOpen} aria-label="Row actions">
                    <TbDotsVertical className="w-5 h-5 text-gray-600" />
                </IconButton>
                <Menu
                    anchorEl={anchorEl}
                    open={open}
                    onClose={handleClose}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    MenuListProps={{ dense: true }}
                >
                    <MenuItem onClick={async (e) => {
                        e.stopPropagation(); handleClose(e);
                        await handleRemoveRow(id);
                    }}>
                        <ListItemIcon><TbTrash className="w-4 h-4" /></ListItemIcon>
                        <ListItemText primary="Remove from list" />
                    </MenuItem>
                </Menu>
            </>
        );
    });

    // ── Grid
    const columns = [
        {
            field: 'select', headerName: '', width: 60, sortable: false, resizable: false,
            renderHeader: () => (
                <input
                    type="checkbox"
                    style={{ accentColor: BRAND_PRIMARY }}

                    checked={selectAll}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-blue-500 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                    aria-label="Select all visible rows"
                />
            ),
            renderCell: (params) => (
                <input
                    type="checkbox"
                    style={{ accentColor: BRAND_PRIMARY }}

                    checked={selectedRows.has(params.row.id)}
                    onChange={() => handleRowSelect(params.row.id)}
                    className="w-4 h-4 text-blue-500 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                    aria-label={`Select ${params.row.columnName}`}
                />
            )
        },
        { field: 'columnName', headerName: 'Column Name', flex: 1, resizable: false, renderCell: (p) => <span className="font-medium text-gray-900">{p.value}</span> },
        { field: 'context', headerName: 'Context', flex: 1.2, resizable: false, renderCell: (p) => <span className="text-gray-700">{p.value || '—'}</span> },
        { field: 'synonyms', headerName: 'Synonyms', flex: 1, resizable: false, renderCell: (p) => <span className="text-gray-700">{p.value || '—'}</span> },
        { field: 'actions', headerName: '', width: 80, sortable: false, resizable: false, renderCell: (p) => <RowActionsCell id={p.row.id} /> }
    ];

    // ── Add Columns modal state
    const [showAddModal, setShowAddModal] = useState(false);
    const [addSearch, setAddSearch] = useState('');
    const [selectedAddIds, setSelectedAddIds] = useState(new Set());
    const [isAdding, setIsAdding] = useState(false);
    const addHeaderCheckboxRef = useRef(null);

    const openAddModal = () => {
        // opening fresh is fine to reset
        setShowAddModal(true);
        setAddSearch('');
        setSelectedAddIds(new Set());
    };

    const closeAddModal = () => {
        // ✅ only clear when user closes the Add modal
        setShowAddModal(false);
        setAddSearch('');
        setSelectedAddIds(new Set());
    };

    const filteredAddCandidates = useMemo(() => {
        const q = addSearch.trim().toLowerCase();
        if (!q) return addCandidates;
        return addCandidates.filter(c => c.name.toLowerCase().includes(q) || c.dataType.toLowerCase().includes(q));
    }, [addCandidates, addSearch]);

    const toggleAddCandidate = (id, checked) => {
        const next = new Set(selectedAddIds);
        if (checked) next.add(id); else next.delete(id);
        setSelectedAddIds(next);
    };

    const visibleAddIds = useMemo(() => filteredAddCandidates.map(c => c.id), [filteredAddCandidates]);
    const visibleAddSelectedCount = useMemo(
        () => visibleAddIds.reduce((acc, id) => acc + (selectedAddIds.has(id) ? 1 : 0), 0),
        [visibleAddIds, selectedAddIds]
    );
    const addHeaderChecked = visibleAddIds.length > 0 && visibleAddSelectedCount === visibleAddIds.length;

    useEffect(() => {
        if (addHeaderCheckboxRef.current) {
            addHeaderCheckboxRef.current.indeterminate =
                visibleAddSelectedCount > 0 && visibleAddSelectedCount < visibleAddIds.length;
        }
    }, [visibleAddSelectedCount, visibleAddIds.length]);

    const toggleSelectAllAddVisible = () => {
        const allSelected = visibleAddIds.length > 0 && visibleAddIds.every(id => selectedAddIds.has(id));
        const next = new Set(selectedAddIds);
        if (allSelected) visibleAddIds.forEach(id => next.delete(id));
        else visibleAddIds.forEach(id => next.add(id));
        setSelectedAddIds(next);
    };

    // ── Edit modal state/logic
    const [showEditModal, setShowEditModal] = useState(false);
    const [editRows, setEditRows] = useState([]);   // [{id, columnName, aiEnabled, synonyms: string[], context, isNew?: boolean}]
    const [editActiveId, setEditActiveId] = useState(null);
    const [editSearch, setEditSearch] = useState('');


    const [editCameFromAddFlow, setEditCameFromAddFlow] = useState(false);

    const openEditModalWithRows = (rows, opts = {}) => {
        const mapped = rows.map(r => ({
            id: r.id,
            columnName: r.columnName,
            aiEnabled: r.aiEnabled ?? true,
            synonyms: Array.isArray(r.synonyms)
                ? r.synonyms
                : String(r.synonyms || '')
                    .split(',')
                    .map(s => s.trim())
                    .filter(Boolean),
            context: r.context || '',
            isNew: r.isNew === true,
        }));

        setEditRows(mapped);
        setEditActiveId(mapped.length ? mapped[0].id : null);
        setEditSearch('');
        setEditCameFromAddFlow(Boolean(opts.fromAddFlow)); // ✅ sets correctly for each open
        setShowEditModal(true);
    };


    const closeEditModal = () => {
        setShowEditModal(false);
        setEditCameFromAddFlow(false);
    };

    // Back should ONLY go to Add modal when edit was opened from Add flow
    const handleBackToAddModal = () => {
        setShowEditModal(false);
        setEditCameFromAddFlow(false);
        setShowAddModal(true);
    };

    // SAVE (add new + update existing)
    const saveEditModal = async () => {
        const newRows = editRows.filter(r => r.isNew);
        const existingRows = editRows.filter(r => !r.isNew);

        try {
            // Add new
            if (newRows.length) {
                const payload = newRows.map(r => ({
                    columnName: r.columnName,
                    context: r.context || null,
                    synonyms: r.synonyms || [],
                }));
                await apiAddColumns(payload);

                // reflect in grid
                setRowsState(prev => {
                    const byId = new Map(prev.map(r => [r.id, r]));
                    newRows.forEach(er => {
                        byId.set(er.id, {
                            id: er.id,
                            columnName: er.columnName,
                            aiEnabled: true,
                            synonyms: er.synonyms.join(', '),
                            context: er.context,
                        });
                    });
                    return Array.from(byId.values());
                });
                enqueueSnackbar(`Added ${newRows.length} column(s).`, { variant: 'success' });
            }

            // Update existing
            if (existingRows.length) {
                const updates = existingRows.map(r => ({
                    columnName: r.columnName,
                    context: r.context || null,
                    synonyms: r.synonyms || [],
                }));
                await apiUpdateColumns(updates);

                setRowsState(prev => prev.map(r => {
                    const er = existingRows.find(x => x.id === r.id);
                    return er ? { ...r, context: er.context, synonyms: er.synonyms.join(', ') } : r;
                }));
                enqueueSnackbar(`Updated ${existingRows.length} column(s).`, { variant: 'success' });
            }

            setShowEditModal(false);
        } catch (e) {
            console.error('Save (add/update) failed', e);
            enqueueSnackbar('Failed to save changes.', { variant: 'error' });
        }
    };

    const activeEditRow = editRows.find(r => r.id === editActiveId);
    const filteredEditList = useMemo(() => {
        const q = editSearch.trim().toLowerCase();
        if (!q) return editRows;
        return editRows.filter(r => r.columnName.toLowerCase().includes(q));
    }, [editRows, editSearch]);

    const updateActiveRow = (patch) => setEditRows(prev => prev.map(r => (r.id === editActiveId ? { ...r, ...patch } : r)));
    const handleAddSynonym = (val) => {
        const v = val.trim();
        if (!v || !activeEditRow || activeEditRow.synonyms.includes(v)) return;
        updateActiveRow({ synonyms: [...activeEditRow.synonyms, v] });
    };
    const handleRemoveSynonym = (val) =>
        activeEditRow && updateActiveRow({ synonyms: activeEditRow.synonyms.filter(s => s !== val) });

    // ── Topbar actions
    const handleEditAll = () => openEditModalWithRows(rowsState);
    const handleEditSelection = () =>
        openEditModalWithRows(rowsState.filter(r => selectedRows.has(r.id)));

    // ── Add flow → open Edit modal prefilled with selected columns (mark as isNew)
    const startAddFlow = () => {
        if (selectedAddIds.size === 0 || isAdding) return;

        setIsAdding(true);

        const toEdit = Array.from(selectedAddIds).map(id => ({
            id,
            columnName: id,
            aiEnabled: true,
            synonyms: [],
            context: '',
            isNew: true,
        }));

        // hide Add modal, but DO NOT reset its state
        setShowAddModal(false);

        openEditModalWithRows(toEdit, { fromAddFlow: true });

        // ✅ keep selectedAddIds + addSearch as-is so Back restores them
        setIsAdding(false);
    };



    return (
        <section className="min-w-0">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl 2xl:text-2xl font-semibold text-gray-900">Schema Context</h1>
                    <div className="flex items-center space-x-3">
                        {/* <button onClick={() => setShowAddModal(true)} className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition bg-blue-500 hover:bg-blue-600 text-white shadow-sm"> */}
                        <button
                            disabled={loading}
                            onClick={openAddModal}
                            className="
                            group inline-flex items-center px-4 py-2
                            rounded-md shadow-md
                            bg-[var(--brand-button-primary-bg)]
                            hover:bg-[var(--brand-button-bg-hover-two)]
                            text-white font-medium
                            hover:shadow-lg
                            transition-all duration-200
                            disabled:cursor-not-allowed disabled:opacity-60
        "
                        >
                            <TbPlus className="w-4 h-4 mr-2" />
                            <span className="text-sm 2xl:text-sm">Add Columns</span>
                        </button>

                        {/* <button onClick={handleEditAll} className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm"> */}
                        <button disabled={loading} onClick={handleEditAll} className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition shadow-sm ${loading ? 'text-gray-400 bg-gray-100 cursor-not-allowed' : 'text-gray-600 bg-gray-100 hover:bg-gray-200'}`}>
                            <TbEdit className="w-4 h-4" /><span className="font-medium">Edit All</span>
                        </button>
                    </div>
                </div>
                <p className="text-gray-500 text-xs 2xl:text-sm">Please add context to your Schema</p>
            </div>

            {/* Search + (conditional) Edit Selection */}
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                        <TbSearch className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                        <input
                            disabled={loading}
                            type="text"
                            placeholder="Search"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md outline-none transition-colors"
                        />
                    </div>
                    <div className="flex items-center space-x-4 ml-6">
                        {selectedRows.size > 0 && (
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={handleEditSelection}
                                    className="inline-flex items-center px-3 py-2 rounded-md text-sm font-medium bg-[var(--brand-button-bg-hover-one)] text-[var(--brand-button-text-hover-one)] hover:bg-[var(--brand-button-bg-hover-one)] transition-colors"
                                >
                                    <TbEdit className="w-4 h-4 mr-1.5" /><span>Edit</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Grid */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm mb-8">
                {/* This box defines the height region for the grid */}
                <Box
                    sx={{
                        height: 520,                 // fixed height to prevent page growth
                        width: "100%",
                        minWidth: 0,
                        "& .MuiDataGrid-root": { height: "100%", width: "100%" },
                        "& .MuiDataGrid-main": { height: "100%" },
                        "& .MuiDataGrid-virtualScroller": { overflowY: "auto", overflowX: "auto" },
                    }}
                >
                    <DataGrid
                        loading={loading}
                        rows={filteredRows}
                        columns={columns}
                        disableSelectionOnClick
                        disableRowSelectionOnClick
                        rowHeight={40}
                        columnHeaderHeight={48}
                        // ✅ REMOVE autoHeight so the grid doesn't expand the page
                        sx={{
                            border: "none",
                            "& .MuiDataGrid-columnHeaders": {
                                backgroundColor: "#e5e7eb",
                                borderBottom: "1px solid #d1d5db",
                            },
                            "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 700, color: "#111827" },
                            "& .MuiDataGrid-cell": {
                                borderBottom: "1px solid #f1f5f9",
                                fontSize: "0.775rem",
                            },
                            "& .MuiDataGrid-row:hover": { backgroundColor: "#f8fafc" },
                            "& .MuiDataGrid-columnSeparator": { display: "none" },
                            "& .MuiDataGrid-footerContainer": {
                                borderTop: "1px solid #e5e7eb",
                                backgroundColor: "#fafafa",
                            },
                        }}
                    />
                </Box>
            </div>


            {/* ADD COLUMNS MODAL */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
                    <div className="bg-white rounded shadow-xl w-full max-w-3xl h-[560px] flex flex-col">
                        <div className="px-6 py-4 flex justify-between items-center border-b flex-shrink-0">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">Add columns to your AI Dictionary</h3>
                                <p className="text-xs text-gray-500 mt-1">Select one or more columns to add.</p>
                            </div>
                            <button
                                className="text-gray-400 hover:text-gray-600"
                                // onClick={() => setShowAddModal(false)}
                                onClick={closeAddModal}
                                aria-label="Close"
                            >
                                <RxCross2 className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-4 flex-1 overflow-auto">
                            <div className="mb-3">
                                <div className="flex items-center gap-2 border rounded-md px-3 py-2 bg-white">
                                    <TbSearch size={16} className="text-gray-500" />
                                    <input
                                        value={addSearch}
                                        onChange={(e) => setAddSearch(e.target.value)}
                                        placeholder="Search"
                                        className="flex-1 text-sm focus:outline-none bg-transparent"
                                        aria-label="Search columns"
                                    />
                                </div>
                            </div>

                            <div className="border rounded-md overflow-hidden">
                                <table className="min-w-full">
                                    <thead className="bg-gray-50 border-b">
                                        <tr>
                                            <th className="px-4 py-2 w-10">
                                                <input
                                                    ref={addHeaderCheckboxRef}
                                                    type="checkbox"
                                                    style={{ accentColor: BRAND_PRIMARY }}
                                                    checked={addHeaderChecked}
                                                    onChange={toggleSelectAllAddVisible}
                                                    className="w-3 h-3 accent-blue-600"
                                                    aria-label="Select all visible columns"
                                                />
                                            </th>
                                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                Column Name
                                            </th>
                                            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                Data Type
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {filteredAddCandidates.map((row) => {
                                            const id = row.id;
                                            const checked = selectedAddIds.has(id);
                                            return (
                                                <tr key={id} className="hover:bg-gray-50">
                                                    <td className="px-4 py-2 align-middle">
                                                        <input
                                                            type="checkbox"
                                                            style={{ accentColor: BRAND_PRIMARY }}
                                                            className="accent-blue-600 cursor-pointer"
                                                            checked={checked}
                                                            onChange={(e) => toggleAddCandidate(id, e.target.checked)}
                                                            aria-label={`Select ${row.name}`}
                                                        />
                                                    </td>
                                                    <td className="px-4 py-2 text-sm text-gray-800">{row.name}</td>
                                                    <td className="px-4 py-2 text-sm text-gray-700">{row.dataType}</td>
                                                </tr>
                                            );
                                        })}
                                        {filteredAddCandidates.length === 0 && (
                                            <tr><td colSpan={3} className="px-4 py-10 text-center text-sm text-gray-500">No columns found.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t flex justify-between items-center flex-shrink-0">
                            <div className="text-sm text-gray-600">Selected: <span className="font-medium">{selectedAddIds.size}</span></div>
                            <div className="flex gap-3">
                                <button className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm"
                                    //  onClick={() => setShowAddModal(false)}
                                    onClick={closeAddModal}
                                    disabled={isAdding}>
                                    Close
                                </button>
                                <button
                                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition shadow-sm ${selectedAddIds.size > 0
                                        ? 'bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)] text-white'
                                        : 'bg-gray-300 text-white cursor-not-allowed'
                                        }`}
                                    disabled={selectedAddIds.size === 0 || isAdding}
                                    onClick={startAddFlow}
                                >
                                    {isAdding ? 'Adding…' : 'Add Columns'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT AI DICTIONARY MODAL */}
            {showEditModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50">
                    <div className="bg-white rounded shadow-xl w-full max-w-5xl h-[550px] 2xl:h-[800px] flex flex-col">
                        <div className={`${editCameFromAddFlow ? 'pl-2 pr-6' : 'px-6'} py-4 flex justify-between items-center border-b flex-shrink-0`}>
                            <div className="flex items-center gap-3">
                                {editCameFromAddFlow && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handleBackToAddModal}
                                            className="p-1.5 rounded-md text-gray-500 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 transition"
                                            aria-label="Back"
                                        >
                                            <TbChevronLeft className="w-5 h-5" />
                                        </button>
                                        <div className="h-6 w-px bg-gray-300"></div>
                                    </>
                                )}

                                <h3 className="text-lg font-semibold text-gray-800">Edit AI Dictionary</h3>
                            </div>

                            <button
                                className="text-gray-400 hover:text-gray-600"
                                onClick={closeEditModal}
                                aria-label="Close"
                                type="button"
                            >
                                <RxCross2 className="w-5 h-5" />
                            </button>
                        </div>


                        <div className="flex-1 overflow-hidden p-4">
                            <div className="grid grid-cols-[300px,1fr] gap-4 h-full">
                                {/* Left list */}
                                <aside className="border rounded-md flex flex-col min-h-0">
                                    <div className="p-3 border-b">
                                        <div className="flex items-center gap-2 border rounded-md px-3 py-2 bg-white">
                                            <TbSearch size={16} className="text-gray-500" />
                                            <input
                                                value={editSearch}
                                                onChange={(e) => setEditSearch(e.target.value)}
                                                placeholder="Search"
                                                className="flex-1 text-sm focus:outline-none bg-transparent"
                                                aria-label="Search columns"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex-1 overflow-auto">
                                        {filteredEditList.length === 0 && <div className="p-6 text-sm text-gray-500">No columns.</div>}
                                        <ul>
                                            {filteredEditList.map((col) => {
                                                const active = col.id === editActiveId;
                                                return (
                                                    <li
                                                        key={col.id}
                                                        onClick={() => setEditActiveId(col.id)}
                                                        className={`px-3 py-2 text-sm cursor-pointer border-l-4 ${active
                                                            ? 'bg-[var(--brand-button-bg-hover-one)] text-[var(--brand-button-text-hover-one)] border-[var(--brand-button-primary-bg)]'
                                                            : 'hover:bg-gray-50 text-gray-800 border-transparent'
                                                            }`}
                                                        aria-selected={active}
                                                    >
                                                        {col.columnName}
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                </aside>

                                {/* Right panel */}
                                <section className="border rounded-md p-4 flex flex-col min-h-0 overflow-hidden">
                                    {activeEditRow ? (
                                        <>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">Column</div>
                                                    <div className="text-lg font-semibold text-gray-900">{activeEditRow.columnName}</div>
                                                </div>
                                            </div>

                                            <div className="mt-6">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Synonyms</label>
                                                <div className="border rounded-md px-2 py-2">
                                                    <div className="flex flex-wrap gap-2">
                                                        {activeEditRow.synonyms.map((s) => (
                                                            <span key={s} className="inline-flex items-center gap-1 rounded bg-gray-100 text-gray-700 px-2 py-0.5 text-xs">
                                                                {s}
                                                                <button onClick={() => updateActiveRow({ synonyms: activeEditRow.synonyms.filter(x => x !== s) })} className="hover:text-gray-900" aria-label={`Remove ${s}`}>×</button>
                                                            </span>
                                                        ))}
                                                        <SynonymInput onAdd={(v) => updateActiveRow({ synonyms: [...activeEditRow.synonyms, v] })} placeholder="Type and press Enter" />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-6 flex-1 min-h-0 flex flex-col">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Context</label>
                                                <div className="flex-1 min-h-0">
                                                    <textarea
                                                        value={activeEditRow.context}
                                                        onChange={(e) => updateActiveRow({ context: e.target.value })}
                                                        className="w-full h-full border rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-button-primary-bg)] resize-none overflow-auto"
                                                        placeholder="Describe what this column represents, assumptions, and how it's used."
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="m-auto text-sm text-gray-500">Select a column to edit.</div>
                                    )}
                                </section>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t flex justify-between items-center flex-shrink-0">
                            <div className="text-sm text-gray-600">
                                Editing <span className="font-medium">{editRows.length}</span> column{editRows.length === 1 ? '' : 's'}
                            </div>
                            <div className="flex gap-3">
                                <button className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm" onClick={closeEditModal}>
                                    Close
                                </button>
                                <button className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition bg-[var(--brand-button-primary-bg)] hover:bg-[var(--brand-button-bg-hover-two)] text-white shadow-sm" onClick={saveEditModal}>
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

/** tiny input to add synonym chips */
function SynonymInput({ onAdd, placeholder }) {
    const [val, setVal] = React.useState('');
    const commit = () => { if (val.trim()) onAdd(val.trim()); setVal(''); };
    const onKeyDown = (e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); } };
    return (
        <input
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className="flex-1 min-w-[140px] text-sm outline-none"
            aria-label="Add synonym"
        />
    );
}
