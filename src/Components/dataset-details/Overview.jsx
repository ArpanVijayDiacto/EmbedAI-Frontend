


// Overview.jsx
import React, { useMemo } from 'react';
import { IconDatabase, IconClock } from '@tabler/icons-react';

import { Box } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import SnowflakeIcon from '../../assets/snowflake.png';
import MySQLIcon from '../../assets/mysqllogo3.png';
import MssqlIcon from '../../assets/MsSql.png';
import ExcelIcon from '../../assets/excel.png'
import DatabaseIcon from '../../assets/database-icon.jpg'
import Skeleton from '@mui/material/Skeleton';

/**
 * Props:
 * - activeTable: for SINGLE → tableName; for COMBINED → child assetId
 * - assetType: 'single' | 'combined'
 * - data: raw payload from GET /dataset/:assetId
 */
// const Overview = ({ activeTable, assetType, data }) => {
const Overview = ({ loading = false, activeTable, assetType, data }) => {
    const pretty = (s) =>
        String(s || '')
            .replace(/_/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1));

    // const buildGridFromSample = (sampleRows) => {
    //     const rows = Array.isArray(sampleRows) ? sampleRows : [];
    //     const first = rows[0] || {};
    //     const keys = Object.keys(first);

    //     const gridRows = rows.map((r, i) => ({ id: r.id ?? `${i + 1}`, ...r }));
    //     const columnKeys = keys.includes('id') ? keys : ['id', ...keys];

    //     const columns = columnKeys.map((k) => ({
    //         field: k,
    //         headerName: pretty(k),
    //         flex: 1,
    //         minWidth: 120,
    //         renderCell: (params) => {
    //             if (params.value === null) return "null";
    //             if (params.value === undefined || params.value === "") return " - ";
    //             return params.value;
    //         },
    //     }));      return { gridRows, columns };
    // };

    // replace existing buildGridFromSample with this
    const buildGridFromSample = (sampleRows, typeMap = {}) => {
        const rows = Array.isArray(sampleRows) ? sampleRows : [];
        const first = rows[0] || {};
        const keys = Object.keys(first);

        const gridRows = rows.map((r, i) => ({ id: r.id ?? `${i + 1}`, ...r }));
        const columnKeys = keys.includes('id') ? keys : ['id', ...keys];

        const columns = columnKeys.map((k) => {
            const typeUpper = typeMap[k] ? String(typeMap[k]).toUpperCase() : '';
            return {
                field: k,
                // keep headerName for a11y/sorting/tooltips; visual header comes from renderHeader
                headerName: pretty(k),
                flex: 1,
                minWidth: 140,
                renderHeader: () => (
                    <div className="flex flex-col items-start leading-tight">
                        <div className="font-semibold text-gray-900">{pretty(k)}</div>
                        {typeUpper ? (
                            <div className="text-xs text-gray-500">{typeUpper}</div>
                        ) : null}
                    </div>
                ),
                renderCell: (params) => {
                    if (params.value === null) return "null";
                    if (params.value === undefined || params.value === "") return " - ";
                    return params.value;
                },
            };
        });

        return { gridRows, columns };
    };



    const platformIcon = (plat) => {
        switch (plat) {
            case 'Snowflake':
                return <img src={SnowflakeIcon} alt="Snowflake icon" className="w-6 h-6 object-contain" />;
            case 'MySQL':
                return <img src={MySQLIcon} alt="MySQL icon" className="w-6 h-6 object-contain" />;
            case 'MSSQL':
                return <img src={MssqlIcon} alt="MSSQL icon" className="w-6 h-6 object-contain" />;
            case 'Excel':
                return <img src={ExcelIcon} alt="Excel icon" className="w-6 h-6 object-contain" />;
            case 'Lakehouse':
                // use generic DB icon; no new assets introduced
                return <img src={DatabaseIcon} alt="Lakehouse icon" className="w-6 h-6 object-contain" />;
            default:
                return <img src={DatabaseIcon} alt="Database icon" className="w-6 h-6 object-contain" />;
        }
    };

    const {
        datasetName,
        platformLabel,
        createdAtDisplay,
        tableName,
        rowsCount,
        columnsCount,
        gridRows,
        gridColumns,
    } = useMemo(() => {
        // While loading, return placeholders so the grid/header can show skeletons
        if (loading || !data) {
            return {
                datasetName: '',
                platformLabel: '',
                createdAtDisplay: '',
                tableName: '',
                rowsCount: 0,
                columnsCount: 0,
                gridRows: [],
                gridColumns: [],
            };
        }
        const result = {
            datasetName: data?.asset?.name || 'DATASET',
            platformLabel: data?.asset?.platform || '',
            createdAtDisplay: data?.asset?.createdAt ? new Date(data.asset.createdAt).toLocaleDateString() : '—',
            tableName: '',
            rowsCount: 0,
            columnsCount: 0,
            gridRows: [],
            gridColumns: [],
        };
       



        // ---------- SINGLE ----------
        if ((assetType || '').toLowerCase() === 'single') {
            const platform = (data?.asset?.platform || '').toString();
            result.platformLabel = platform || '—';

            // pick section + find current table block
            const section =
                platform === 'Snowflake' ? data?.snowflake :
                    platform === 'MySQL' ? data?.mysql :
                        platform === 'MSSQL' ? data?.mssql :
                            platform === 'Excel' ? data?.excel :
                                platform === 'Lakehouse' ? data?.lakehouse :
                                    null;

            const tList = section?.tables || [];
            // for single, activeTable is tableName (we set that in DatasetDetails)
            const t = tList.find((x) => x.tableName === activeTable) || tList[0];

            if (t) {
                result.tableName = t.tableName || '';
                // const { gridRows, columns } = buildGridFromSample(t.sampleRows || []);
                const typeMap = Object.fromEntries((t.columns || []).map(c => [c.name, c.dataType]));
                const { gridRows, columns } = buildGridFromSample(t.sampleRows || [], typeMap);

                result.gridRows = gridRows;
                result.gridColumns = columns;
                result.rowsCount = Number(t.rowCount ?? 0) || (t.sampleRows?.length || 0);
                result.columnsCount =
                    Number(t.columnCount ?? 0) || (t.sampleRows?.[0] ? Object.keys(t.sampleRows[0]).length : 0);
            }

            return result;
        }

        // ---------- COMBINED ----------
        if ((assetType || '').toLowerCase() === 'combined') {
            const items = Array.isArray(data?.combined?.items) ? data.combined.items : [];
            // activeTable is child assetId (set in DatasetDetails)
            const selected = items.find((x) => x.assetId === activeTable) || items[0];
            if (!selected) return result;

            result.platformLabel = selected.platform || '—';

            // normalize selected child → table block
            let t;
            switch (selected.platform) {
                case 'Snowflake': t = selected.snowflake?.tables?.[0]; break;
                case 'MySQL': t = selected.mysql?.tables?.[0]; break;
                case 'MSSQL': t = selected.mssql?.tables?.[0]; break;
                case 'Excel': t = selected.excel?.tables?.[0]; break;
                case 'Lakehouse': t = selected.lakehouse?.tables?.[0]; break;
                default: t = null;
            }

            if (t) {
                result.tableName = t.tableName || '';
                // const { gridRows, columns } = buildGridFromSample(t.sampleRows || []);
                // COMBINED
                const typeMap = Object.fromEntries((t.columns || []).map(c => [c.name, c.dataType]));
                const { gridRows, columns } = buildGridFromSample(t.sampleRows || [], typeMap);

                result.gridRows = gridRows;
                result.gridColumns = columns;
                result.rowsCount = Number(t.rowCount ?? 0) || (t.sampleRows?.length || 0);
                result.columnsCount =
                    Number(t.columnCount ?? 0) || (t.sampleRows?.[0] ? Object.keys(t.sampleRows[0]).length : 0);
            }

            return result;
        }

        // fallback
        return result;
    }, [activeTable, assetType, data]);

     const SText = ({ w = 120 }) => <Skeleton variant="text" width={w} height={20} />;

    return (
        <div className="h-full bg-gray-50 flex flex-col overflow-hidden">
            {/* Fixed Dataset Header */}
            {/* <div className="bg-white border-b border-gray-200 px-6 py-6 flex-shrink-0">
                <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                        <IconDatabase size={32} className="text-blue-600" />
                    </div>

                    <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                            <h1 className="text-2xl font-semibold text-gray-900">
                                {datasetName}
                            </h1>
                            {tableName ? (
                                <span className="text-sm text-gray-500">/ {tableName}</span>
                            ) : null}
                        </div>

                        <div className="flex items-center flex-wrap gap-3 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                                <div className="bg-gray-50 p-2 border border-gray-200 rounded-lg flex items-center justify-center w-8 h-8 shadow-sm">
                                    {platformIcon(platformLabel)}
                                </div>
                                <span>{platformLabel || '—'}</span>
                            </div>

                            <span className="text-gray-400">•</span>
                            <div className="flex items-center">
                                <span>{columnsCount} columns</span>
                            </div>

                            <span className="text-gray-400">•</span>
                            <div className="flex items-center">
                                <span>{rowsCount.toLocaleString()} rows</span>
                            </div>

                            <span className="text-gray-400">•</span>
                            <div className="flex items-center space-x-2">
                                <IconClock size={16} />
                                <span>Created at : {createdAtDisplay}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div> */}

            <div className="bg-white border-b border-gray-200 px-6 py-6 flex-shrink-0">
                <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                        <IconDatabase size={32} className="text-blue-600" />
                    </div>

                    <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                            <h1 className="text-2xl font-semibold text-gray-900">
                                {loading ? <Skeleton variant="text" width={260} height={28} /> : datasetName}
                            </h1>
                            {loading ? (
                                <SText w={120} />
                            ) : tableName ? (
                                <span className="text-sm text-gray-500">/ {tableName}</span>
                            ) : null}
                        </div>

                        <div className="flex items-center flex-wrap gap-3 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                                <div className="bg-gray-50 p-2 border border-gray-200 rounded-lg flex items-center justify-center w-8 h-8 shadow-sm">
                                    {loading ? <Skeleton variant="circular" width={24} height={24} /> : platformIcon(platformLabel)}
                                </div>
                                <span>{loading ? <SText w={80} /> : (platformLabel || '—')}</span>
                            </div>

                            <span className="text-gray-400">•</span>

                            <div className="flex items-center">
                                {loading ? <SText w={90} /> : <span>{columnsCount} columns</span>}
                            </div>

                            <span className="text-gray-400">•</span>

                            <div className="flex items-center">
                                {loading ? <SText w={80} /> : <span>{rowsCount.toLocaleString()} rows</span>}
                            </div>

                            <span className="text-gray-400">•</span>

                            <div className="flex items-center space-x-2">
                                <IconClock size={16} />
                                <span>{loading ? <SText w={140} /> : <>Created at : {createdAtDisplay}</>}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* DataGrid */}
            <div className="flex-1 bg-white overflow-hidden">
                <div className="h-full p-2">

                    <Box
                        sx={{
                            border: 'none',
                            height: '100%',
                            '& .MuiDataGrid-main': { height: '100%' },
                            '& .MuiDataGrid-virtualScroller': { overflowY: 'auto', overflowX: 'auto' },
                            // header styling
                            '& .MuiDataGrid-columnHeaders': {
                                backgroundColor: '#e5e7eb',
                                borderBottom: '1px solid #d1d5db'
                            },
                            // make header cells allow multiline and align content to top-left
                            '& .MuiDataGrid-columnHeader': {
                                alignItems: 'flex-start',
                                py: 1 // a little vertical padding
                            },
                            '& .MuiDataGrid-columnHeaderTitleContainer': {
                                alignItems: 'flex-start',
                                whiteSpace: 'normal'
                            },
                            '& .MuiDataGrid-cell': { borderBottom: '1px solid #f1f5f9', fontSize: '0.775rem' },
                            '& .MuiDataGrid-row:hover': { backgroundColor: '#f8fafc' },
                            '& .MuiDataGrid-columnSeparator': { display: 'none' },
                            '& .MuiDataGrid-footerContainer': { borderTop: '1px solid #e5e7eb', backgroundColor: '#fafafa' },
                        }}
                    >
                        <DataGrid
                            loading={loading}
                            rows={gridRows}
                            columns={gridColumns}
                            pagination
                            pageSizeOptions={[25, 50, 100]}
                            initialState={{ pagination: { paginationModel: { page: 0, pageSize: 25 } } }}
                            disableSelectionOnClick
                            disableRowSelectionOnClick
                            rowHeight={40}
                            columnHeaderHeight={64}  // ← was 48; give the second line room
                        />
                    </Box>

                </div>
            </div>
        </div>
    );
};

export default Overview;
