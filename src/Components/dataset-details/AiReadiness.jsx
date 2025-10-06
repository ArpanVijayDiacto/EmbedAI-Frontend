
// import React from 'react';
// import SchemaContext from './SchemaContext';
// import DatasetContext from './DatasetContext';

// // export default function AiReadiness({ activeTable, assetType, data }) {
// export default function AiReadiness({ activeTable, assetType, data, onDataUpdate }) {
//     return (
//         <div className="bg-white p-6 ">
//             <div className='border-b border-gray-200'>

//                 {/* <SchemaContext activeTable={activeTable} assetType={assetType} data={data}  /> */}
//                 <SchemaContext activeTable={activeTable} assetType={assetType} data={data} />
//             </div>
//             <div className="mt-6">
//                 {/* <DatasetContext activeTable={activeTable} assetType={assetType} data={data} /> */}
//                 <DatasetContext
//                     activeTable={activeTable}
//                     assetType={assetType}
//                     data={data}
//                     onDataUpdate={onDataUpdate}
//                 />
//             </div>
//         </div>
//     );
// }


import React from 'react';
import SchemaContext from './SchemaContext';
import DatasetContext from './DatasetContext';

export default function AiReadiness({ loading = false, activeTable, assetType, data, onDataUpdate }) {
    return (
        <div className="bg-white p-6 ">
            <div className='border-b border-gray-200'>
                <SchemaContext
                    loading={loading}                // 👈 NEW
                    activeTable={activeTable}
                    assetType={assetType}
                    data={data}
                />
            </div>
            <div className="mt-6">
                <DatasetContext
                    loading={loading}                // 👈 NEW
                    activeTable={activeTable}
                    assetType={assetType}
                    data={data}
                    onDataUpdate={onDataUpdate}
                />
            </div>
        </div>
    );
}
