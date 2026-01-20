import React from "react";
import SchemaContext from "./SchemaContext";
import DatasetContext from "./DatasetContext";



export default function AiReadiness({
    loading = false,
    activeTable,
    assetType,
    data,
    onDataUpdate,
}) {
    return (
        <div className="h-full min-h-0 min-w-0 flex flex-col overflow-hidden bg-slate-50">

            {/* Make this area scroll internally, NOT the page */}
            <div className="flex-1 min-h-0 min-w-0 overflow-y-auto p-4 ">
                <div className=" ">
                    <SchemaContext
                        loading={loading}
                        activeTable={activeTable}
                        assetType={assetType}
                        data={data}
                    />
                </div>

                <div className=" ">
                    <DatasetContext
                        loading={loading}
                        activeTable={activeTable}
                        assetType={assetType}
                        data={data}
                        onDataUpdate={onDataUpdate}
                    />
                </div>
            </div>
        </div>
    );
}
