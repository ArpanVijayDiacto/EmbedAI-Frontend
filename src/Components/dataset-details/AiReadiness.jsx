// import React from 'react';
// import SchemaContext from './SchemaContext';
// import DatasetContext from './DatasetContext';

// export default function AiReadiness() {
//     return (
//         <div className="bg-white p-6">
//             <SchemaContext />
//             <div className="mt-12">
//                 <DatasetContext />
//             </div>
//         </div>
//     );
// }

// AiReadiness.jsx
import React from 'react';
import SchemaContext from './SchemaContext';
import DatasetContext from './DatasetContext';

export default function AiReadiness({ activeTable, assetType, data }) {
    return (
        <div className="bg-white p-6 ">
            <div className='border-b border-gray-200'>

            <SchemaContext activeTable={activeTable} assetType={assetType} data={data}  />
            </div>
            <div className="mt-6">
                <DatasetContext activeTable={activeTable} assetType={assetType} data={data} />
            </div>
        </div>
    );
}
