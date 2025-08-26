// // DatasetContext.jsx
// import React, { useEffect, useMemo, useState } from 'react';
// import axios from 'axios';
// import { baseURL } from '../../constants';
// import { useParams } from 'react-router-dom';
// import { useSnackbar } from 'notistack';

// /** return { platform, table, childId? } so we know the platform too */
// function getCurrentEntry(assetType, raw, activeTable) {
//     if (!raw?.asset) return { platform: '', table: null, childId: null };

//     if ((assetType || '').toLowerCase() === 'single') {
//         const platform = raw.asset.platform;
//         const section =
//             platform === 'Snowflake' ? raw.snowflake :
//                 platform === 'MySQL' ? raw.mysql :
//                     platform === 'MSSQL' ? raw.mssql :
//                         platform === 'Excel' ? raw.excel : null;

//         const tList = section?.tables || [];
//         const table = tList.find(t => t.tableName === activeTable) || tList[0] || null;
//         return { platform, table, childId: null };
//     }

//     if ((assetType || '').toLowerCase() === 'combined') {
//         const items = Array.isArray(raw?.combined?.items) ? raw.combined.items : [];
//         const item = items.find(i => i.assetId === activeTable) || items[0];
//         if (!item) return { platform: '', table: null, childId: null };

//         const platform = item.platform;
//         const table =
//             platform === 'Snowflake' ? item.snowflake?.tables?.[0] :
//                 platform === 'MySQL' ? item.mysql?.tables?.[0] :
//                     platform === 'MSSQL' ? item.mssql?.tables?.[0] :
//                         platform === 'Excel' ? item.excel?.tables?.[0] : null;

//         return { platform, table, childId: item.assetId };
//     }
//     return { platform: '', table: null, childId: null };
// }

// export default function DatasetContext({ activeTable, assetType, data }) {
//     const { enqueueSnackbar } = useSnackbar();
//     const { id, assetId: assetIdParam } = useParams();
//     const parentAssetId = assetIdParam || id;

//     const { platform, table, childId } = useMemo(
//         () => getCurrentEntry(assetType, data, activeTable),
//         [assetType, data, activeTable]
//     );

//     const isCombined = (assetType || '').toLowerCase() === 'combined';

//     const [tableDescription, setTableDescription] = useState('');
//     const [summaryPrompt, setSummaryPrompt] = useState('');
//     const [queryPrompt, setQueryPrompt] = useState('');

//     // pre-fill from backend table metadata when table changes
//     useEffect(() => {
//         console.log('Table metadata changed:', {
//             tableName: table?.tableName,
//             tableDescription: table?.tableDescription,
//             summaryPrompt: table?.summaryPrompt,
//             queryPrompt: table?.queryPrompt
//         });

//         setTableDescription(table?.tableDescription || '');
//         setSummaryPrompt(table?.summaryPrompt || '');
//         setQueryPrompt(table?.queryPrompt || '');
//     }, [table?.tableName, table?.tableDescription, table?.summaryPrompt, table?.queryPrompt]);

//     const isDirty =
//         tableDescription.trim().length > 0 ||
//         summaryPrompt.trim().length > 0 ||
//         queryPrompt.trim().length > 0;

//     // API helper function
//     const withTarget = (body) => (isCombined ? { targetAssetId: childId, ...body } : body);

//     const resetAll = () => {
//         setTableDescription(table?.tableDescription || '');
//         setSummaryPrompt(table?.summaryPrompt || '');
//         setQueryPrompt(table?.queryPrompt || '');
//     };

//     const saveAll = async () => {
//         if (!table?.id || !platform) return;
//         try {
//             await axios.put(`${baseURL}/dataset/${parentAssetId}/context`, withTarget({
//                 platform,
//                 metadataId: table.id,                 // table.id = metadata id from backend
//                 tableDescription,
//                 summaryPrompt,
//                 queryPrompt,                          // alias on backend supports graphPrompt too
//             }));
//             enqueueSnackbar('Dataset context saved.', { variant: 'success' });
//         } catch (e) {
//             console.error('saveAll failed', e);
//             enqueueSnackbar('Failed to save dataset context.', { variant: 'error' });
//         }
//     };

//     const clearAll = async () => {
//         if (!table?.id || !platform) return;
//         try {
//             await axios.delete(`${baseURL}/dataset/${parentAssetId}/context`, {
//                 data: withTarget({
//                     platform,
//                     metadataId: table.id,
//                     // omit fields to clear all three, or specify: fields: ['tableDescription','summaryPrompt','queryPrompt']
//                 })
//             });
//             setTableDescription('');
//             setSummaryPrompt('');
//             setQueryPrompt('');
//             enqueueSnackbar('Dataset context cleared.', { variant: 'success' });
//         } catch (e) {
//             console.error('clearAll failed', e);
//             enqueueSnackbar('Failed to clear dataset context.', { variant: 'error' });
//         }
//     };

//     return (
//         // <section>
//         //     <div className="mb-6">
//         //         <h2 className="text-2xl font-semibold text-gray-900">Dataset Context</h2>
//         //         <p className="text-gray-500 text-sm mt-1">Describe the dataset and provide prompts to help Embed AI tasks.</p>
//         //     </div>

//         //     {/* Table Description */}
//         //     <div className="mb-6">
//         //         <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
//         //             <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
//         //                 <label className="block text-sm font-medium text-white">Table Description</label>
//         //             </div>
//         //             <div className="p-3 flex-1 min-h-0">
//         //                 <textarea
//         //                     value={tableDescription}
//         //                     onChange={(e) => setTableDescription(e.target.value)}
//         //                     className="w-full h-40 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
//         //                     placeholder="Explain what this table represents, its granularity, and key fields."
//         //                 />
//         //             </div>
//         //         </div>
//         //     </div>

//         //     {/* Summary + Query */}
//         //     <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-6">
//         //         <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
//         //             <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
//         //                 <label className="block text-sm font-medium text-white">Summary Prompt</label>
//         //             </div>
//         //             <div className="p-3 flex-1 min-h-0">
//         //                 <textarea
//         //                     value={summaryPrompt}
//         //                     onChange={(e) => setSummaryPrompt(e.target.value)}
//         //                     className="w-full h-40 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
//         //                     placeholder="Prompt to summarize or profile the dataset "
//         //                 />
//         //             </div>
//         //         </div>

//         //         <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
//         //             <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
//         //                 <label className="block text-sm font-medium text-white">Query Prompt</label>
//         //             </div>
//         //             <div className="p-3 flex-1 min-h-0">
//         //                 <textarea
//         //                     value={queryPrompt}
//         //                     onChange={(e) => setQueryPrompt(e.target.value)}
//         //                     className="w-full h-40 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
//         //                     placeholder="Prompt to generate useful queries (e.g., joins, filters, groupings) for this dataset."
//         //                 />
//         //             </div>
//         //         </div>
//         //     </div>

//         //     <div className="flex items-center justify-end gap-3">
//         //         {/* <button 
//         //             onClick={resetAll} 
//         //             className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm"
//         //         >
//         //             Reset
//         //         </button> */}
//         //         <button 
//         //             onClick={clearAll} 
//         //             className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm"
//         //         >
//         //             Delete
//         //         </button>
//         //         <button 
//         //             onClick={saveAll} 
//         //             disabled={!isDirty} 
//         //             className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition shadow-sm ${isDirty ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-300 text-white cursor-not-allowed'}`}
//         //         >
//         //             Save
//         //         </button>
//         //     </div>
//         // </section>

//         <section>
//             <div className="mb-8">

//                 <div className="flex items-center justify-between mb-2">
//                     <h1 className="text-2xl font-semibold text-gray-900">Dataset Context</h1>
//                     <div className="flex items-center space-x-3">
//                         <button
//                             onClick={clearAll}
//                             className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm"
//                         >
//                             Delete
//                         </button>
//                         <button
//                             onClick={saveAll}
//                             disabled={!isDirty}
//                             className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition shadow-sm ${isDirty ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-300 text-white cursor-not-allowed'}`}
//                         >
//                             Save
//                         </button>
//                     </div>
//                 </div>
//                 <p className="text-gray-500 text-sm mt-1">Describe the dataset and provide prompts to help Embed AI tasks.</p>
//             </div>

//             <div className="2xl:grid 2xl:grid-cols-3 2xl:gap-6 2xl:mb-6">
//                 {/* Table Description */}
//                 <div className="mb-6 2xl:mb-0">
//                     <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
//                         <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
//                             <label className="block text-sm font-medium text-white">Table Description</label>
//                         </div>
//                         <div className="p-3 flex-1 min-h-0">
//                             <textarea
//                                 value={tableDescription}
//                                 onChange={(e) => setTableDescription(e.target.value)}
//                                 className="w-full h-40 2xl:h-60 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
//                                 placeholder="Explain what this table represents, its granularity, and key fields."
//                             />
//                         </div>
//                     </div>
//                 </div>

//                 {/* Summary + Query */}
//                 <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:contents mb-6 2xl:mb-0">
//                     <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
//                         <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
//                             <label className="block text-sm font-medium text-white">Summary Prompt</label>
//                         </div>
//                         <div className="p-3 flex-1 min-h-0">
//                             <textarea
//                                 value={summaryPrompt}
//                                 onChange={(e) => setSummaryPrompt(e.target.value)}
//                                 className="w-full h-40 2xl:h-60 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
//                                 placeholder="Prompt to summarize or profile the dataset "
//                             />
//                         </div>
//                     </div>

//                     <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
//                         <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
//                             <label className="block text-sm font-medium text-white">Query Prompt</label>
//                         </div>
//                         <div className="p-3 flex-1 min-h-0">
//                             <textarea
//                                 value={queryPrompt}
//                                 onChange={(e) => setQueryPrompt(e.target.value)}
//                                 className="w-full h-40 2xl:h-60 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
//                                 placeholder="Prompt to generate useful queries (e.g., joins, filters, groupings) for this dataset."
//                             />
//                         </div>
//                     </div>
//                 </div>
//             </div>

//         </section>
//     );
// }

// DatasetContext.jsx
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { baseURL } from '../../constants';
import { useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';

/** return { platform, table, childId? } so we know the platform too */
function getCurrentEntry(assetType, raw, activeTable) {
    if (!raw?.asset) return { platform: '', table: null, childId: null };

    if ((assetType || '').toLowerCase() === 'single') {
        const platform = raw.asset.platform;
        const section =
            platform === 'Snowflake' ? raw.snowflake :
                platform === 'MySQL' ? raw.mysql :
                    platform === 'MSSQL' ? raw.mssql :
                        platform === 'Excel' ? raw.excel : null;

        const tList = section?.tables || [];
        const table = tList.find(t => t.tableName === activeTable) || tList[0] || null;
        return { platform, table, childId: null };
    }

    if ((assetType || '').toLowerCase() === 'combined') {
        const items = Array.isArray(raw?.combined?.items) ? raw.combined.items : [];
        const item = items.find(i => i.assetId === activeTable) || items[0];
        if (!item) return { platform: '', table: null, childId: null };

        const platform = item.platform;
        const table =
            platform === 'Snowflake' ? item.snowflake?.tables?.[0] :
                platform === 'MySQL' ? item.mysql?.tables?.[0] :
                    platform === 'MSSQL' ? item.mssql?.tables?.[0] :
                        platform === 'Excel' ? item.excel?.tables?.[0] : null;

        return { platform, table, childId: item.assetId };
    }
    return { platform: '', table: null, childId: null };
}

export default function DatasetContext({ activeTable, assetType, data }) {
    const { enqueueSnackbar } = useSnackbar();
    const { id, assetId: assetIdParam } = useParams();
    const parentAssetId = assetIdParam || id;

    const { platform, table, childId } = useMemo(
        () => getCurrentEntry(assetType, data, activeTable),
        [assetType, data, activeTable]
    );

    const isCombined = (assetType || '').toLowerCase() === 'combined';

    const [tableDescription, setTableDescription] = useState('');
    const [summaryPrompt, setSummaryPrompt] = useState('');
    const [queryPrompt, setQueryPrompt] = useState('');

    // pre-fill from backend table metadata when table changes
    useEffect(() => {
        console.log('Table metadata changed:', {
            tableName: table?.tableName,
            tableDescription: table?.tableDescription,
            summaryPrompt: table?.summaryPrompt,
            queryPrompt: table?.queryPrompt
        });

        setTableDescription(table?.tableDescription || '');
        setSummaryPrompt(table?.summaryPrompt || '');
        setQueryPrompt(table?.queryPrompt || '');
    }, [table?.tableName, table?.tableDescription, table?.summaryPrompt, table?.queryPrompt]);

    const isDirty =
        tableDescription.trim().length > 0 ||
        summaryPrompt.trim().length > 0 ||
        queryPrompt.trim().length > 0;

    // API helper function
    const withTarget = (body) => (isCombined ? { targetAssetId: childId, ...body } : body);

    const resetAll = () => {
        setTableDescription(table?.tableDescription || '');
        setSummaryPrompt(table?.summaryPrompt || '');
        setQueryPrompt(table?.queryPrompt || '');
    };

    const saveAll = async () => {
        if (!table?.id || !platform) return;
        try {
            await axios.put(`${baseURL}/dataset/${parentAssetId}/context`, withTarget({
                platform,
                metadataId: table.id,
                tableDescription,
                summaryPrompt,
                queryPrompt,
            }));
            enqueueSnackbar('Dataset context saved.', { variant: 'success' });
        } catch (e) {
            console.error('saveAll failed', e);
            enqueueSnackbar('Failed to save dataset context.', { variant: 'error' });
        }
    };

    const clearAll = async () => {
        if (!table?.id || !platform) return;
        try {
            await axios.delete(`${baseURL}/dataset/${parentAssetId}/context`, {
                data: withTarget({
                    platform,
                    metadataId: table.id,
                })
            });
            setTableDescription('');
            setSummaryPrompt('');
            setQueryPrompt('');
            enqueueSnackbar('Dataset context cleared.', { variant: 'success' });
        } catch (e) {
            console.error('clearAll failed', e);
            enqueueSnackbar('Failed to clear dataset context.', { variant: 'error' });
        }
    };

    // Enhanced textarea handler for bullet points
    const handleTextareaKeyDown = (e, setValue, value) => {
        if (e.key === 'Enter') {
            const cursorPosition = e.target.selectionStart;
            const textBeforeCursor = value.substring(0, cursorPosition);
            const textAfterCursor = value.substring(cursorPosition);
            
            // Check if current line starts with bullet point
            const lines = textBeforeCursor.split('\n');
            const currentLine = lines[lines.length - 1];
            
            if (currentLine.trim().startsWith('- ')) {
                e.preventDefault();
                const newValue = textBeforeCursor + '\n- ' + textAfterCursor;
                setValue(newValue);
                
                // Set cursor position after the bullet point
                setTimeout(() => {
                    e.target.selectionStart = e.target.selectionEnd = cursorPosition + 3;
                }, 0);
            }
        } else if (e.key === 'Backspace') {
            const cursorPosition = e.target.selectionStart;
            const textBeforeCursor = value.substring(0, cursorPosition);
            const lines = textBeforeCursor.split('\n');
            const currentLine = lines[lines.length - 1];
            
            // If we're at the beginning of a bullet point line and it's empty
            if (currentLine === '- ' && cursorPosition > 0) {
                e.preventDefault();
                const newValue = value.substring(0, cursorPosition - 2) + value.substring(cursorPosition);
                setValue(newValue);
                
                setTimeout(() => {
                    e.target.selectionStart = e.target.selectionEnd = cursorPosition - 2;
                }, 0);
            }
        }
    };

    // Handle click to add bullet point if textarea is empty or cursor is at start of empty line
    const handleTextareaClick = (setValue, value, e) => {
        const cursorPosition = e.target.selectionStart;
        const textBeforeCursor = value.substring(0, cursorPosition);
        const textAfterCursor = value.substring(cursorPosition);
        
        // If textarea is empty, add bullet point
        if (value.trim() === '') {
            setValue('- ');
            setTimeout(() => {
                e.target.selectionStart = e.target.selectionEnd = 2;
            }, 0);
            return;
        }
        
        // If cursor is at the start of an empty line, add bullet point
        const lines = textBeforeCursor.split('\n');
        const currentLine = lines[lines.length - 1];
        
        if (currentLine === '' && (cursorPosition === 0 || value[cursorPosition - 1] === '\n')) {
            const newValue = textBeforeCursor + '- ' + textAfterCursor;
            setValue(newValue);
            setTimeout(() => {
                e.target.selectionStart = e.target.selectionEnd = cursorPosition + 2;
            }, 0);
        }
    };

    return (
        <section>
            <div className="mb-8">
                <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-semibold text-gray-900">Dataset Context</h1>
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={clearAll}
                            className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-gray-600 bg-gray-100 hover:bg-gray-200 shadow-sm"
                        >
                            Delete All
                        </button>
                        <button
                            onClick={saveAll}
                            disabled={!isDirty}
                            className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition shadow-sm ${isDirty ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'bg-gray-300 text-white cursor-not-allowed'}`}
                        >
                            Save
                        </button>
                    </div>
                </div>
                <p className="text-gray-500 text-sm mt-1">Describe the dataset and provide prompts to help Embed AI tasks.</p>
            </div>

            <div className="2xl:grid 2xl:grid-cols-3 2xl:gap-6 2xl:mb-6">
                {/* Table Description */}
                <div className="mb-6 2xl:mb-0">
                    <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
                        <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
                            <label className="block text-sm font-medium text-white">Table Description</label>
                        </div>
                        <div className="p-3 flex-1 min-h-0">
                            <textarea
                                value={tableDescription}
                                onChange={(e) => setTableDescription(e.target.value)}
                                className="w-full h-40 2xl:h-60 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white"
                                placeholder="Explain what this table represents, its granularity, and key fields."
                            />
                        </div>
                    </div>
                </div>

                {/* Summary + Query */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 2xl:contents mb-6 2xl:mb-0">
                    <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
                        <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
                            <label className="block text-sm font-medium text-white">Summary Prompt</label>
                        </div>
                        <div className="p-3 flex-1 min-h-0">
                            <textarea
                                value={summaryPrompt}
                                onChange={(e) => setSummaryPrompt(e.target.value)}
                                onClick={(e) => handleTextareaClick(setSummaryPrompt, summaryPrompt, e)}
                                onKeyDown={(e) => handleTextareaKeyDown(e, setSummaryPrompt, summaryPrompt)}
                                className="w-full h-40 2xl:h-60 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white leading-relaxed"
                                placeholder="Prompt to summarize or profile the dataset"
                                style={{ lineHeight: '1.6' }}
                            />
                        </div>
                    </div>

                    <div className="border border-gray-300 rounded-md bg-gray-50 shadow-sm flex flex-col">
                        <div className="px-4 py-3 border-b border-gray-300 bg-gray-600 rounded-t-md">
                            <label className="block text-sm font-medium text-white">Query Prompt</label>
                        </div>
                        <div className="p-3 flex-1 min-h-0">
                            <textarea
                                value={queryPrompt}
                                onChange={(e) => setQueryPrompt(e.target.value)}
                                onClick={(e) => handleTextareaClick(setQueryPrompt, queryPrompt, e)}
                                onKeyDown={(e) => handleTextareaKeyDown(e, setQueryPrompt, queryPrompt)}
                                className="w-full h-40 2xl:h-60 border border-gray-300 rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-auto bg-white leading-relaxed"
                                placeholder="Prompt to generate useful queries (e.g., joins, filters, groupings) for this dataset."
                                style={{ lineHeight: '1.6' }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}