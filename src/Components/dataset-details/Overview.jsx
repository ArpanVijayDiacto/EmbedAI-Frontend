// Overview.jsx
import React, { useMemo } from "react";
import { Box } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

/**
 * Props:
 * - loading
 * - activeTable: for SINGLE → tableName; for COMBINED → child assetId
 * - assetType: 'single' | 'combined'
 * - data: raw payload from GET /dataset/:assetId
 */
const Overview = ({ loading = false, activeTable, assetType, data }) => {
    const pretty = (s) =>
        String(s || "")
            .replace(/_/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1));

    const buildGridFromSample = (sampleRows, typeMap = {}) => {
        const rows = Array.isArray(sampleRows) ? sampleRows : [];
        const first = rows[0] || {};
        const keys = Object.keys(first);

        const gridRows = rows.map((r, i) => ({ id: r.id ?? `${i + 1}`, ...r }));
        const columnKeys = keys.includes("id") ? keys : ["id", ...keys];

        const columns = columnKeys.map((k) => {
            const typeUpper = typeMap[k] ? String(typeMap[k]).toUpperCase() : "";
            return {
                field: k,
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

    const { gridRows, gridColumns } = useMemo(() => {
        if (loading || !data) {
            return { gridRows: [], gridColumns: [] };
        }

        const result = { gridRows: [], gridColumns: [] };
        const type = (assetType || "").toLowerCase();

        // ---------- SINGLE ----------
        if (type === "single") {
            const platform = (data?.asset?.platform || "").toString();

            const section =
                platform === "Snowflake"
                    ? data?.snowflake
                    : platform === "MySQL"
                        ? data?.mysql
                        : platform === "MSSQL"
                            ? data?.mssql
                            : platform === "Excel"
                                ? data?.excel
                                : platform === "Lakehouse"
                                    ? data?.lakehouse
                                    : platform === "Clickhouse"
                                        ? data?.clickhouse
                                        : null;

            const tList = section?.tables || [];
            const t =
                tList.find((x) => x.tableName === activeTable) || tList[0];

            if (t) {
                const typeMap = Object.fromEntries(
                    (t.columns || []).map((c) => [c.name, c.dataType])
                );
                const { gridRows, columns } = buildGridFromSample(
                    t.sampleRows || [],
                    typeMap
                );
                result.gridRows = gridRows;
                result.gridColumns = columns;
            }

            return result;
        }

        // ---------- COMBINED ----------
        if (type === "combined") {
            const items = Array.isArray(data?.combined?.items)
                ? data.combined.items
                : [];
            const selected =
                items.find((x) => x.assetId === activeTable) || items[0];
            if (!selected) return result;

            let t;
            switch (selected.platform) {
                case "Snowflake":
                    t = selected.snowflake?.tables?.[0];
                    break;
                case "MySQL":
                    t = selected.mysql?.tables?.[0];
                    break;
                case "MSSQL":
                    t = selected.mssql?.tables?.[0];
                    break;
                case "Excel":
                    t = selected.excel?.tables?.[0];
                    break;
                case "Lakehouse":
                    t = selected.lakehouse?.tables?.[0];
                    break;
                case "Clickhouse":
                    t = selected.clickhouse?.tables?.[0];
                    break;
                default:
                    t = null;
            }

            if (t) {
                const typeMap = Object.fromEntries(
                    (t.columns || []).map((c) => [c.name, c.dataType])
                );
                const { gridRows, columns } = buildGridFromSample(
                    t.sampleRows || [],
                    typeMap
                );
                result.gridRows = gridRows;
                result.gridColumns = columns;
            }

            return result;
        }

        return result;
    }, [loading, activeTable, assetType, data]);




    return (
        <div className="h-full min-h-0 min-w-0 flex flex-col overflow-hidden">
            <div className="flex-1 min-h-0 min-w-0 bg-white overflow-hidden">
                <div className="h-full min-h-0 min-w-0 p-2">
                    <Box
                        sx={{
                            height: "100%",
                            width: "100%",
                            minWidth: 0,
                            "& .MuiDataGrid-root": { height: "100%", width: "100%" },
                            "& .MuiDataGrid-main": { height: "100%" },
                            "& .MuiDataGrid-virtualScroller": {
                                overflowY: "auto",
                                overflowX: "auto",
                            },
                        }}
                    >
                        <DataGrid
                            loading={loading}
                            rows={gridRows}
                            columns={gridColumns}
                            pagination
                            pageSizeOptions={[25, 50, 100]}
                            initialState={{
                                pagination: { paginationModel: { page: 0, pageSize: 25 } },
                            }}
                            disableSelectionOnClick
                            disableRowSelectionOnClick
                            rowHeight={40}
                            columnHeaderHeight={64}
                        />
                    </Box>
                </div>
            </div>
        </div>
    );


};

export default Overview;
