// import React from 'react';

// export default function DatasetContext() {
//     const [tableDescription, setTableDescription] = React.useState('');
//     const [summaryPrompt, setSummaryPrompt] = React.useState('');
//     const [queryPrompt, setQueryPrompt] = React.useState('');

//     const isDirty =
//         tableDescription.trim().length > 0 ||
//         summaryPrompt.trim().length > 0 ||
//         queryPrompt.trim().length > 0;

//     const resetAll = () => {
//         setTableDescription('');
//         setSummaryPrompt('');
//         setQueryPrompt('');
//     };

//     const saveAll = () => {
//         // plug into your API/persistence here
//         console.log('Dataset Context saved:', { tableDescription, summaryPrompt, queryPrompt });
//     };

//     return (
//         <section>
//             <div className="mb-6">
//                 <h2 className="text-2xl font-semibold text-gray-900">Dataset Context</h2>
//                 <p className="text-gray-500 text-sm mt-1">Describe the dataset and provide prompts to help downstream AI tasks.</p>
//             </div>

//             <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
//                 {/* Table Description */}
//                 <div className="border rounded-md bg-white shadow-sm flex flex-col">
//                     <div className="px-4 py-3 border-b">
//                         <label className="block text-sm font-medium text-gray-800">Table Description</label>
//                     </div>
//                     <div className="p-3 flex-1 min-h-0">
//                         <textarea
//                             value={tableDescription}
//                             onChange={(e) => setTableDescription(e.target.value)}
//                             className="w-full h-40 border rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto"
//                             placeholder="Explain what this table represents, its granularity, and key fields."
//                         />
//                     </div>
//                 </div>

//                 {/* Summary Prompt */}
//                 <div className="border rounded-md bg-white shadow-sm flex flex-col">
//                     <div className="px-4 py-3 border-b">
//                         <label className="block text-sm font-medium text-gray-800">Summary Prompt</label>
//                     </div>
//                     <div className="p-3 flex-1 min-h-0">
//                         <textarea
//                             value={summaryPrompt}
//                             onChange={(e) => setSummaryPrompt(e.target.value)}
//                             className="w-full h-40 border rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto"
//                             placeholder="Prompt to summarize or profile the dataset "
//                         />
//                     </div>
//                 </div>

//                 {/* Query Prompt */}
//                 <div className="border rounded-md bg-white shadow-sm flex flex-col">
//                     <div className="px-4 py-3 border-b">
//                         <label className="block text-sm font-medium text-gray-800">Query Prompt</label>
//                     </div>
//                     <div className="p-3 flex-1 min-h-0">
//                         <textarea
//                             value={queryPrompt}
//                             onChange={(e) => setQueryPrompt(e.target.value)}
//                             className="w-full h-40 border rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto"
//                             placeholder="Prompt to generate useful queries (e.g., joins, filters, groupings) for this dataset."
//                         />
//                     </div>
//                 </div>
//             </div>

//             {/* Actions */}
//             <div className="mt-6 flex items-center justify-end gap-3">
//                 <button
//                     onClick={resetAll}
//                     className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm"
//                 >
//                     Reset
//                 </button>
//                 <button
//                     onClick={saveAll}
//                     disabled={!isDirty}
//                     className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition shadow-sm ${isDirty ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-300 text-white cursor-not-allowed'}`}
//                 >
//                     Save
//                 </button>
//             </div>
//         </section>
//     );
// }


import React from 'react';

export default function DatasetContext() {
    const [tableDescription, setTableDescription] = React.useState('');
    const [summaryPrompt, setSummaryPrompt] = React.useState('');
    const [queryPrompt, setQueryPrompt] = React.useState('');

    const isDirty =
        tableDescription.trim().length > 0 ||
        summaryPrompt.trim().length > 0 ||
        queryPrompt.trim().length > 0;

    const resetAll = () => {
        setTableDescription('');
        setSummaryPrompt('');
        setQueryPrompt('');
    };

    const saveAll = () => {
        // plug into your API/persistence here
        console.log('Dataset Context saved:', { tableDescription, summaryPrompt, queryPrompt });
    };

    return (
        <section>
            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">Dataset Context</h2>
                <p className="text-gray-500 text-sm mt-1">Describe the dataset and provide prompts to help Embed AI tasks.</p>
            </div>

            {/* First Row - Table Description (full width) */}
            <div className="mb-6">
                <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
                    <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
                        <label className="block text-sm font-medium text-white">Table Description</label>
                    </div>
                    <div className="p-3 flex-1 min-h-0">
                        <textarea
                            value={tableDescription}
                            onChange={(e) => setTableDescription(e.target.value)}
                            className="w-full h-40 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
                            placeholder="Explain what this table represents, its granularity, and key fields."
                        />
                    </div>
                </div>
            </div>

            {/* Second Row - Summary and Query Prompts */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-6">
                {/* Summary Prompt */}
                <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
                    <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
                        <label className="block text-sm font-medium text-white">Summary Prompt</label>
                    </div>
                    <div className="p-3 flex-1 min-h-0">
                        <textarea
                            value={summaryPrompt}
                            onChange={(e) => setSummaryPrompt(e.target.value)}
                            className="w-full h-40 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
                            placeholder="Prompt to summarize or profile the dataset "
                        />
                    </div>
                </div>

                {/* Query Prompt */}
                <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
                    <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
                        <label className="block text-sm font-medium text-white">Query Prompt</label>
                    </div>
                    <div className="p-3 flex-1 min-h-0">
                        <textarea
                            value={queryPrompt}
                            onChange={(e) => setQueryPrompt(e.target.value)}
                            className="w-full h-40 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
                            placeholder="Prompt to generate useful queries (e.g., joins, filters, groupings) for this dataset."
                        />
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3">
                <button
                    onClick={resetAll}
                    className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm"
                >
                    Reset
                </button>
                <button
                    onClick={saveAll}
                    disabled={!isDirty}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition shadow-sm ${isDirty ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-300 text-white cursor-not-allowed'}`}
                >
                    Save
                </button>
            </div>
        </section>
    );
}