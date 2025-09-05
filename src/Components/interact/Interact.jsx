// import React, { useState, useEffect, useRef } from 'react';
// import {
//     IconSend,
//     IconInfoCircle,
//     IconChevronDown,
//     IconMessages,
//     IconMicrophone,
//     IconMicrophoneOff,
//     IconX
// } from '@tabler/icons-react';

// import {
//     FiRefreshCw,
//     FiEdit2,
//     FiCheck,
//     FiX
// } from "react-icons/fi";

// import Select from 'react-select';
// import { useLocation } from 'react-router-dom';
// import { useSnackbar } from 'notistack';
// import axios from 'axios';

// import { baseURL } from '../../constants.js';
// import VisualizationComponent from '../view-dashboard/VisualizationComponent.jsx';
// import Profile from "../../assets/man.png";
// import Robot from "../../assets/robot.png";

// import { TbCornerRightDown, TbCornerRightUp } from 'react-icons/tb';

// const ErrorBubble = ({ msg, sendMessage }) => {
//     const [isEditing, setIsEditing] = React.useState(false);
//     const [draft, setDraft] = React.useState(msg.question);
//     const textareaRef = React.useRef(null);

//     const fakeEvt = { preventDefault() { } };          // keeps sendMessage happy

//     const retry = () => sendMessage(fakeEvt, msg.question);
//     const runEdited = () => {
//         if (!draft.trim()) return;
//         sendMessage(fakeEvt, draft);                    // goes as queryInput
//         setIsEditing(false);
//     };

//     React.useEffect(() => {
//         if (isEditing) textareaRef.current?.focus();
//     }, [isEditing]);

//     return (
//         <div className="text-sm text-red-700 flex flex-col space-y-2">
//             <div className="flex items-start">
//                 <span className="mr-1.5">⚠️</span>
//                 <p className="leading-snug">{msg.errorMsg}</p>
//             </div>

//             <div className="flex items-start bg-red-50 rounded px-3 py-2">
//                 {!isEditing ? (
//                     <>
//                         <p className="flex-1 whitespace-pre-wrap break-words mr-3">
//                             {msg.question}
//                         </p>

//                         <button title="Retry" onClick={retry}
//                             className="p-1 hover:bg-red-100 rounded-full mr-1">
//                             <FiRefreshCw className="w-4 h-4" />
//                         </button>

//                         <button title="Edit" onClick={() => setIsEditing(true)}
//                             className="p-1 hover:bg-red-100 rounded-full">
//                             <FiEdit2 className="w-4 h-4" />
//                         </button>
//                     </>
//                 ) : (
//                     <>
//                         <textarea
//                             ref={textareaRef}
//                             value={draft}
//                             onChange={(e) => setDraft(e.target.value)}
//                             rows={4}
//                             className="flex-1 min-h-[250px] max-h-[350px] resize-y bg-white border border-red-300 rounded px-2 py-1 mr-3 text-gray-800 text-sm leading-snug"
//                         />

//                         <button title="Run" onClick={runEdited}
//                             className="p-1 hover:bg-green-100 rounded-full mr-1">
//                             <FiCheck className="w-5 h-5 text-green-700" />
//                         </button>

//                         <button title="Cancel" onClick={() => setIsEditing(false)}
//                             className="p-1 hover:bg-red-100 rounded-full">
//                             <FiX className="w-5 h-5" />
//                         </button>
//                     </>
//                 )}
//             </div>
//         </div>
//     );
// };

// const Interact = () => {
//     const { enqueueSnackbar } = useSnackbar();
//     const location = useLocation();
//     const [message, setMessage] = useState('');
//     const [isListening, setIsListening] = useState(false);

//     // Use a ref to store the baseline text so that voice recognition always appends
//     const baselineTextRef = useRef('');
//     const recognitionRef = useRef(null);
//     const silenceTimerRef = useRef(null);

//     const [isCollapsed, setIsCollapsed] = useState(true);
//     const toggleCollapse = () => setIsCollapsed(!isCollapsed);

//     /* ───── suggested-footer controls ───── */
//     const [suggestionsCollapsed, setSuggestionsCollapsed] = useState(true);
//     const toggleSuggestions = () => setSuggestionsCollapsed(p => !p);


//     // Platform & Table States
//     const [platforms, setPlatforms] = useState([]);
//     const [tableAssets, setTableAssets] = useState([]);
//     const [selectedPlatform, setSelectedPlatform] = useState(null);
//     const [selectedAsset, setSelectedAsset] = useState(null);

//     // For recommended questions
//     const [recommendedQuestions, setRecommendedQuestions] = useState([]);
//     const [tableInfo, setTableInfo] = useState([]);
//     const [dataSample, setDataSample] = useState([]);
//     const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);

//     // For table info modal
//     const [tableInfoModalOpen, setTableInfoModalOpen] = useState(false);

//     // For chat messages
//     const [chatMessages, setChatMessages] = useState([]);
//     const [isLoadingResponse, setIsLoadingResponse] = useState(false);
//     const [showRecommendedQuestions, setShowRecommendedQuestions] = useState(true);

//     const [activeTable, setActiveTable] = useState(null);
//     const [allDataSamples, setAllDataSamples] = useState({}); // Store all table data


//     /* ───────── confirmation modal ───────── */
//     const [switchModal, setSwitchModal] = useState(
//         /** null | { type:'platform'|'table', option:Object } */
//         null
//     );

//     /* helper that really performs the change + reset */
//     const applySwitch = React.useCallback(({ type, option }) => {
//         /* wipe conversation & prompts */
//         setChatMessages([]);
//         setRecommendedQuestions([]);
//         setShowRecommendedQuestions(true);

//         if (type === 'platform') {
//             setSelectedPlatform(option);
//             setSelectedAsset(null);
//             fetchTableAssets(option.value);          // load new tables
//         } else { // table
//             setSelectedAsset(option);
//         }
//     }, []);


//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  Fetch Platforms
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     const fetchPlatforms = async () => {
//         try {
//             const response = await axios.post(`${baseURL}/getUserPlatforms`);
//             if (Array.isArray(response.data)) {
//                 const platformOptions = response.data.map((p) => ({
//                     value: p.platform,
//                     label: p.platform
//                 }));
//                 setPlatforms(platformOptions);
//             } else {
//                 enqueueSnackbar('Failed to load platforms', { variant: 'error' });
//             }
//         } catch (error) {
//             console.error('Error fetching platforms:', error);
//             enqueueSnackbar('Failed to load platforms', { variant: 'error' });
//         }
//     };

//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  Fetch Table Assets for the chosen platform
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     const fetchTableAssets = async (platform) => {
//         try {
//             const response = await axios.post(`${baseURL}/getAllTableAssets`, { platform });
//             if (Array.isArray(response.data)) {
//                 setTableAssets(response.data);
//                 setSelectedAsset(null);
//                 return response.data;
//             } else {
//                 enqueueSnackbar('Failed to load table configurations', { variant: 'error' });
//                 return [];
//             }
//         } catch (error) {
//             console.error('Error fetching table assets:', error);
//             enqueueSnackbar('Failed to load table configurations', { variant: 'error' });
//             return [];
//         }
//     };

//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  Platform & Table Handlers
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

//     const handlePlatformChange = (option) => {
//         /* if nothing on screen yet, change immediately */
//         if (!chatMessages.length) {
//             applySwitch({ type: 'platform', option });
//         } else {
//             /* otherwise ask for confirmation */
//             setSwitchModal({ type: 'platform', option });
//         }
//     };

//     const handleTableChange = (option) => {
//         if (!chatMessages.length) {
//             applySwitch({ type: 'table', option });
//         } else {
//             setSwitchModal({ type: 'table', option });
//         }
//     };

//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  On Mount: fetch platforms
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     useEffect(() => {
//         fetchPlatforms();
//     }, []);

//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  If navigated with an asset, prepopulate
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     useEffect(() => {
//         if (location.state && location.state.asset) {
//             const asset = location.state.asset;
//             const platformOption = { value: asset.platform, label: asset.platform };
//             setSelectedPlatform(platformOption);

//             (async () => {
//                 const tables = await fetchTableAssets(asset.platform);
//                 const matchingTable = tables.find((t) => t.asset_id === asset.dbId);
//                 if (matchingTable) {
//                     setSelectedAsset({
//                         value: matchingTable.asset_id,
//                         label: asset.name,         // this one is always there
//                         s3_key: asset.s3_key ?? '', // guard in case it was missing
//                     });
//                 } else {
//                     setSelectedAsset({
//                         value: asset.dbId,
//                         label: asset.name,
//                         s3_key: asset.s3_key
//                     });
//                 }
//             })();
//         }
//     }, [location.state]);

//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  Recommended Questions
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     // const fetchRecommendedQuestions = async () => {
//     //     if (!selectedPlatform || !selectedAsset) return;
//     //     setRecommendedQuestions([]);
//     //     setIsLoadingPrompts(true);

//     //     let endpoint = '';
//     //     let payload = {};

//     //     if (selectedPlatform.value === 'MySQL') {
//     //         endpoint = `${baseURL}/api/get-recommended-questions-mysql`;
//     //         payload = { assetId: selectedAsset.value, table: selectedAsset.label };
//     //     }

//     //     else if (selectedPlatform.value === 'Snowflake') {
//     //         // Only do this if you have a Snowflake recommended-questions endpoint:
//     //         endpoint = `${baseURL}/api/get-recommended-questions-snowflake`;
//     //         payload = {
//     //             assetId: selectedAsset.value,
//     //             table: selectedAsset.label
//     //         };
//     //     }
//     //     else if (selectedPlatform.value === 'Excel') {
//     //         // Only do this if you have a Excel recommended-questions endpoint:
//     //         endpoint = `${baseURL}/api/recommended-questions-excel`;
//     //         payload = {
//     //             assetId: selectedAsset.value,
//     //             table: selectedAsset.label
//     //         };
//     //     }
//     //     else {
//     //         setRecommendedQuestions([]);
//     //         setIsLoadingPrompts(false);
//     //         return;
//     //     }

//     //     try {
//     //         const response = await axios.post(endpoint, payload);
//     //         // setRecommendedQuestions(response.data.suggestedQuestions || []);
//     //         // setTableInfo(response.data.table_info || []);
//     //         // setDataSample(response.data.data_sample || []);
//     //         setRecommendedQuestions(response.data.suggestedQuestions || []);
//     //         setTableInfo(response.data.table_info || []);

//     //         let sample = response.data.data_sample || [];

//     //         /* ──────── 🔧  normalise data_sample ──────── */
//     //         if (sample && !Array.isArray(sample)) {
//     //             // backend is sending { TABLE_NAME: [...] }
//     //             const tblName = selectedAsset?.label;
//     //             if (tblName && sample[tblName]) {
//     //                 sample = sample[tblName];             // use the rows of the selected table
//     //             } else {
//     //                 sample = Object.values(sample)[0] || []; // fallback: first table in object
//     //             }
//     //         }
//     //         /* ─────────────────────────────────────────── */

//     //         setDataSample(sample);
//     //     } catch (error) {
//     //         console.error('Error fetching recommended questions:', error);
//     //         enqueueSnackbar('Error fetching recommended questions', { variant: 'error' });
//     //     } finally {
//     //         setIsLoadingPrompts(false);
//     //     }
//     // };

//     const fetchRecommendedQuestions = async () => {
//         if (!selectedPlatform || !selectedAsset) return;

//         setRecommendedQuestions([]);
//         setIsLoadingPrompts(true);

//         /* -------- choose the right endpoint & payload -------- */
//         let endpoint = '';
//         let payload = {};

//         switch (selectedPlatform.value) {
//             case 'MySQL':
//                 endpoint = `${baseURL}/api/get-recommended-questions-mysql`;
//                 break;
//             case 'MSSQL':
//                 endpoint = `${baseURL}/api/get-recommended-questions-mssql`;
//                 break;
//             case 'Snowflake':
//                 endpoint = `${baseURL}/api/get-recommended-questions-snowflake`;
//                 break;
//             case 'Excel':
//                 endpoint = `${baseURL}/api/recommended-questions-excel`;
//                 break;
//             default:
//                 setIsLoadingPrompts(false);
//                 return;
//         }
//         payload = { assetId: selectedAsset.value, table: selectedAsset.label };

//         try {
//             const { data } = await axios.post(endpoint, payload);

//             /* -------- prompts & column metadata -------- */
//             setRecommendedQuestions(data.suggestedQuestions || []);
//             setTableInfo(data.table_info || []);

//             /* -------- ALL table samples (object or array) -------- */
//             const rawSamples = data.data_sample || {};      // could be {} or []
//             setAllDataSamples(rawSamples);

//             /* -------- pick a table to display right now -------- */
//             let initialTable = '';
//             let initialRows = [];

//             if (rawSamples && typeof rawSamples === 'object' && !Array.isArray(rawSamples)) {
//                 // backend sent { TABLE_A:[…], TABLE_B:[…] }
//                 const preferred = selectedAsset?.label;
//                 initialTable = preferred && rawSamples[preferred]
//                     ? preferred
//                     : Object.keys(rawSamples)[0] || '';
//                 initialRows = rawSamples[initialTable] || [];
//             } else if (Array.isArray(rawSamples)) {
//                 // backend sent plain array → single table
//                 initialRows = rawSamples;
//             }

//             setActiveTable(initialTable);
//             setDataSample(initialRows);
//         } catch (err) {
//             console.error('Error fetching recommended questions:', err);
//             enqueueSnackbar('Error fetching recommended questions', { variant: 'error' });
//         } finally {
//             setIsLoadingPrompts(false);
//         }
//     };
//     useEffect(() => {
//         if (tableInfoModalOpen && dataSample && !Array.isArray(dataSample)) {
//             const first = Object.values(dataSample)[0] || [];
//             setDataSample(first);
//         }
//     }, [tableInfoModalOpen]);


//     useEffect(() => {
//         if (selectedPlatform && selectedAsset) {
//             fetchRecommendedQuestions();
//         }
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [selectedPlatform, selectedAsset]);

//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  Ask Question => API call (MySQL, Excel, Snowflake)
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~



//     /** Convert rows-of-objects to {columns,rows} */
//     const toDomoResult = (rows = []) => {
//         if (!rows.length) return { columns: [], rows: [] };
//         const columns = Object.keys(rows[0]).map(name => ({ name }));
//         return {
//             columns,
//             rows: rows.map(r => columns.map(c => r[c.name]))
//         };
//     };





//     /* ---------------------------------------------------------------
//    sendMessage – unified handler for
//    • normal NL questions (typed or recommended)
//    • SQL drill-downs from VisualizationComponent
//   --------------------------------------------------------------- */
//     const sendMessage = async (e, queryInput = false, title = '') => {
//         /* allow both <form onSubmit> and plain button clicks */
//         if (e?.preventDefault) e.preventDefault();

//         /* guards */
//         if (!selectedPlatform || !selectedAsset) {
//             enqueueSnackbar('Please select a platform and table first.', { variant: 'warning' });
//             return;
//         }
//         // if (!queryInput && !message.trim()) return;          // nothing to ask
//         if (!queryInput && !title && !message.trim()) return;
//         /* work out what the user will *see* in the chat bubble */
//         const questionContent = title || message || queryInput;

//         /* ───── add USER bubble ───── */
//         const userMsg = {
//             id: `user-${Date.now()}`,
//             type: 'user',
//             text: questionContent,
//             timestamp: new Date()
//         };
//         setChatMessages(prev => [...prev, userMsg]);

//         /* ───── placeholder AI bubble ───── */
//         const thinkingId = `ai-${Date.now()}`;
//         setChatMessages(prev => [...prev, {
//             id: thinkingId,
//             type: 'ai',
//             thinking: true,
//             text: 'AI is thinking...',
//             timestamp: new Date()
//         }]);

//         /* UI resets */
//         setMessage('');
//         setShowRecommendedQuestions(false);
//         setIsLoadingResponse(true);

//         /* ───── route to the right /ask endpoint ───── */
//         let endpoint = '', payload = {};
//         switch (selectedPlatform.value) {
//             case 'MySQL':
//                 endpoint = `${baseURL}/api/ask-question-mysql`;
//                 break;
//             case 'MSSQL':
//                 endpoint = `${baseURL}/api/ask-question-mssql`;
//                 break;
//             case 'Excel':
//                 endpoint = `${baseURL}/api/ask-question-excel`;
//                 break;
//             case 'Snowflake':
//                 endpoint = `${baseURL}/api/ask-question-snowflake`;
//                 break;
//             default:
//                 enqueueSnackbar('Unsupported platform.', { variant: 'error' });
//                 setIsLoadingResponse(false);
//                 return;
//         }
//         // payload = {
//         //     assetId: selectedAsset.value,
//         //     table: selectedAsset.label,
//         //     question: questionContent,
//         //     queryInput                              // *** NEW – for edited SQL ***
//         // };

//         payload = {
//             assetId: selectedAsset.value,
//             table: selectedAsset.label,
//         };

//         /* exactly ONE of these keys must be present */
//         if (typeof queryInput === 'string' && queryInput.trim() !== '') {
//             payload.queryInput = queryInput;            // SQL / edited run
//         } else {
//             payload.question = questionContent;         // normal NL question
//         }

//         try {
//             /* ❶  SQL + table rows */
//             const { data: ask } = await axios.post(endpoint, payload);
//             const tableData = ask.result?.columns
//                 ? ask.result
//                 : toDomoResult(ask.results);
//             if (ask.error && /dataset is too large/i.test(ask.error)) {
//                 throw new Error(ask.error);
//             }

//             /* swap spinner → table */
//             setChatMessages(prev => prev.map(m =>
//                 m.id === thinkingId
//                     ? {
//                         ...m,
//                         thinking: false,
//                         data: {
//                             domoResult: tableData,
//                             query: ask.query || queryInput || '',
//                             question: questionContent
//                         }
//                     }
//                     : m
//             ));

//             /* ❷  insights + charts (run in parallel) */
//             const insightsP = axios.post(`${baseURL}/getInsights`, {
//                 question: questionContent,
//                 responseData: tableData,
//                 assetId: selectedAsset.value,
//                 platform: selectedPlatform.value
//             });
//             const chartsP = axios.post(`${baseURL}/getCharts`, {
//                 question: questionContent,
//                 responseData: tableData,
//                 assetId: selectedAsset.value,
//                 platform: selectedPlatform.value
//             });

//             insightsP.then(({ data }) => {
//                 setChatMessages(prev => prev.map(m =>
//                     m.id === thinkingId ? { ...m, data: { ...m.data, insights: data.insights } } : m
//                 ));
//             });
//             chartsP.then(({ data }) => {
//                 setChatMessages(prev => prev.map(m =>
//                     m.id === thinkingId ? {
//                         ...m,
//                         data: {
//                             ...m.data,
//                             chart_types: data.chart_types,
//                             chart_type_mappings: data.chart_type_mappings
//                         }
//                     } : m
//                 ));
//             });

//             /* wait only to clear the spinner flag */
//             await Promise.allSettled([insightsP, chartsP]);
//             fetchRecommendedQuestions();

//         } catch (err) {
//             console.error(err);
//             setChatMessages(prev => prev.map(m =>
//                 m.id === thinkingId
//                     ? {
//                         ...m,
//                         thinking: false,
//                         type: 'error',
//                         errorMsg: err.message || 'Something went wrong.',
//                         question: questionContent
//                     }
//                     : m
//             ));
//         } finally {
//             setIsLoadingResponse(false);
//         }
//     };

//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  Speech-to-Text Functionality with Auto-Pause & Cumulative Input
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~


//     const handleVoiceInput = () => {
//         if (!('SpeechRecognition' in window) && !('webkitSpeechRecognition' in window)) {
//             enqueueSnackbar("Speech recognition is not supported in your browser.", { variant: 'error' });
//             return;
//         }
//         const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
//         const recognition = new SpeechRecognition();
//         recognition.continuous = true; // keep recognition running
//         recognition.interimResults = true; // show interim results
//         recognition.lang = 'en-US';
//         recognitionRef.current = recognition;

//         // Save the existing message so we can append new text
//         baselineTextRef.current = message;
//         setIsListening(true);
//         recognition.start();

//         // Clear any existing timer
//         if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

//         recognition.onresult = (event) => {
//             let newFinal = '';
//             let newInterim = '';
//             for (let i = event.resultIndex; i < event.results.length; i++) {
//                 if (event.results[i].isFinal) {
//                     newFinal += event.results[i][0].transcript;
//                 } else {
//                     newInterim += event.results[i][0].transcript;
//                 }
//             }
//             // Update baseline with final results
//             if (newFinal) {
//                 baselineTextRef.current += newFinal;
//             }
//             // Set the input to the cumulative baseline plus any interim text
//             setMessage(baselineTextRef.current + newInterim);

//             // Reset timer on every result
//             if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
//             silenceTimerRef.current = setTimeout(() => {
//                 if (recognitionRef.current) {
//                     recognitionRef.current.stop();
//                 }
//             }, 3000); // 3 seconds of silence stops recognition
//         };

//         recognition.onerror = (event) => {
//             console.error("Speech recognition error", event);
//             enqueueSnackbar("Speech recognition error: " + event.error, { variant: 'error' });
//         };

//         recognition.onend = () => {
//             setIsListening(false);
//             recognitionRef.current = null;
//             if (silenceTimerRef.current) {
//                 clearTimeout(silenceTimerRef.current);
//                 silenceTimerRef.current = null;
//             }
//         };
//     };

//     const handleStopVoiceInput = () => {
//         if (recognitionRef.current) {
//             recognitionRef.current.stop();
//             if (silenceTimerRef.current) {
//                 clearTimeout(silenceTimerRef.current);
//                 silenceTimerRef.current = null;
//             }
//         }
//     };

//     useEffect(() => {
//         if (!activeTable && tableInfo && Object.keys(tableInfo).length) {
//             const firstTable = Object.keys(tableInfo)[0];
//             handleTabClick(firstTable);
//         }
//     }, [tableInfo]);        // eslint-disable-line react-hooks/exhaustive-deps

//     /* ------------------------------------------------------------------ *
//      * ② This is the ONE function you asked for. It updates the active    *
//      *   tab **and** (if you want) swaps the sample rows shown below it.  *
//      * ------------------------------------------------------------------ */
//     const handleTabClick = (tableName) => {
//         setActiveTable(tableName);
//         const sample = allDataSamples[tableName] || [];   // 🆕 pull from the stash
//         setDataSample(sample);                            // now the body swaps rows
//     };



//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  Form submission for question input
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     // const handleSubmit = (e) => {
//     //     e.preventDefault();
//     //     if (message.trim()) {
//     //         handleAskQuestion(message);
//     //     }
//     // };

//     const handleSubmit = (e) => sendMessage(e);

//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  On recommended question click
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     // const handleRecommendedQuestionClick = (question) => {
//     //     handleAskQuestion(question);
//     // };
//     const handleRecommendedQuestionClick = (q) =>
//         sendMessage({}, false, q);   // fake event, no SQL, title = q
//     //  sendMessage({}, q); 
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     //  Render
//     // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
//     return (
//         <div className="flex w-full h-full px-2 pt-4 pb-2  ">

//             {/* Main Section */}
//             <div className="flex-1 flex flex-col h-[99.9%]">
//                 {/* Header */}
//                 <div className="bg-gray-100 p-4 mb-2 mx-4 rounded-md flex items-center justify-end mt-2">
//                     <div className="flex space-x-4 items-center justify-end w-full">
//                         <div className="w-64 cursor-pointer">
//                             <Select
//                                 options={platforms}
//                                 placeholder="Platform"
//                                 value={selectedPlatform}
//                                 onChange={handlePlatformChange}
//                                 styles={{
//                                     control: (base) => ({
//                                         ...base,
//                                         minHeight: '36px',
//                                         fontSize: '0.875rem'
//                                     })
//                                 }}
//                                 isLoading={platforms.length === 0}
//                                 components={{
//                                     DropdownIndicator: () => <IconChevronDown size={16} className="text-gray-500 mx-2" />
//                                 }}
//                             />
//                         </div>
//                         <div className="w-64 cursor-pointer">
//                             <Select
//                                 options={tableAssets.map((asset) => ({
//                                     value: asset.asset_id,
//                                     label: asset.table_name,
//                                     s3_key: asset.s3_key
//                                 }))}
//                                 placeholder="Table"
//                                 value={selectedAsset}
//                                 onChange={handleTableChange}
//                                 styles={{
//                                     control: (base) => ({
//                                         ...base,
//                                         minHeight: '36px',
//                                         fontSize: '0.875rem'
//                                     })
//                                 }}
//                                 isLoading={selectedPlatform && tableAssets.length === 0}
//                                 components={{
//                                     DropdownIndicator: () => <IconChevronDown size={16} className="text-gray-500 mx-2" />
//                                 }}
//                             />
//                         </div>
//                         <button
//                             onClick={() => setTableInfoModalOpen(true)}
//                             className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-white bg-gradient-app btn-with-hover-effect shadow-sm"
//                         >
//                             <IconInfoCircle size={16} />
//                             <span>Data Preview</span>
//                         </button>
//                     </div>
//                 </div>

//                 {/* Chat / Recommended Prompts */}
//                 <div className="flex-1 overflow-y-auto bg-white my-4 flex flex-col">
//                     {showRecommendedQuestions && chatMessages.length === 0 ? (
//                         <div className="flex-1 p-4 flex flex-col items-center justify-center">
//                             <div className="text-center mb-8">
//                                 <p className="font-bold text-gray-500 text-lg">
//                                     What specific data do you need from the AI bot today?
//                                 </p>
//                             </div>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl w-full">
//                                 {isLoadingPrompts ? (
//                                     <div className="col-span-full flex items-center justify-center">
//                                         <p className="text-gray-500 animate-pulse">Fetching prompts, please wait...</p>
//                                     </div>
//                                 ) : recommendedQuestions.length > 0 ? (
//                                     recommendedQuestions.map((question, idx) => (
//                                         <button
//                                             key={idx}
//                                             onClick={() => handleRecommendedQuestionClick(question)}
//                                             className="flex items-center p-4 bg-gray-50 rounded-lg shadow hover:bg-gray-100 transition"
//                                         >
//                                             <IconMessages className="h-5 w-5  text-gray-600 mr-4 flex-shrink-0" />
//                                             <span className="text-gray-700 text-sm flex-1 text-left">{question}</span>
//                                         </button>
//                                     ))
//                                 ) : (
//                                     <div className="col-span-full flex items-center justify-center">
//                                         <p className="text-gray-500">
//                                             {selectedPlatform && !selectedAsset
//                                                 ? 'Please select a table to fetch prompts.'
//                                                 : 'No recommended questions available.'}
//                                         </p>
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     ) : (
//                         <div className="flex flex-col gap-4 p-4">
//                             {chatMessages.map((msg, idx) => {
//                                 const isUser = msg.type === 'user';
//                                 const isViz = !!msg.data;
//                                 const isThinking = msg.thinking;

//                                 // Compute width classes similar to original logic
//                                 let widthClasses;
//                                 if (isUser) {
//                                     widthClasses = "max-w-[80%]";
//                                 } else if (isViz) {
//                                     widthClasses = "min-w-[85%] max-w-[95%]";
//                                 } else {
//                                     widthClasses = "max-w-[95%]";
//                                 }

//                                 return (
//                                     <div
//                                         key={msg.id}
//                                         className={`mb-4 flex ${isUser ? "justify-end" : "justify-start"}`}
//                                     >
//                                         {/* AI avatar */}
//                                         {!isUser && (
//                                             <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center mr-2">
//                                                 <img src={Robot} alt="avatar" className="w-6 h-6 rounded-full" />
//                                             </div>
//                                         )}

//                                         {/* Message bubble */}
//                                         <div
//                                             className={`
//               p-3 rounded-lg text-sm
//               ${isUser ? "bg-blue-500 text-white" : msg.error ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-800"}
//               ${widthClasses}
//             `}
//                                         >
//                                             {/* AI visualisation bubble — ONLY render VC when data exists */}
//                                             {/* {isViz ? (
//                                                 <VisualizationComponent
//                                                     data={msg.data}
//                                                     messageIndex={idx}
//                                                     sendMessage={sendMessage}
//                                                     chartsLoading={msg.data && !msg.data.chart_types?.length}

//                                                 />
//                                             ) : msg.error ? (

//                                                 <p>{msg.error}</p>
//                                             ) : isThinking ? (
//                                                 <div className="flex items-center gap-2 text-sm text-gray-600 italic">
//                                                     <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
//                                                     AI is thinking...
//                                                 </div>
//                                             ) : (

//                                                 <p>{msg.text}</p>
//                                             )} */}

//                                             {/* ---------- bubble content ---------- */}
//                                             {isViz ? (
//                                                 /* ------------ 1. Visualization ------------- */
//                                                 <VisualizationComponent
//                                                     data={msg.data}
//                                                     messageIndex={idx}
//                                                     sendMessage={sendMessage}
//                                                     chartsLoading={msg.data && !msg.data.chart_types?.length}
//                                                 />
//                                             ) : msg.type === 'error' ? (
//                                                 /* ------------ 2. Error with Retry / Edit --- */
//                                                 <ErrorBubble msg={msg} sendMessage={sendMessage} />
//                                             ) : isThinking ? (
//                                                 /* ------------ 3. AI is thinking ------------- */
//                                                 <div className="flex items-center gap-2 text-sm text-gray-600 italic">
//                                                     <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
//                                                     AI is thinking...
//                                                 </div>
//                                             ) : (
//                                                 /* ------------ 4. Plain text message --------- */
//                                                 <p>{msg.text}</p>
//                                             )}

//                                         </div>

//                                         {/* User avatar */}
//                                         {isUser && (
//                                             <img src={Profile} alt="User" className="w-8 h-8 rounded-full ml-2" />
//                                         )}
//                                     </div>
//                                 );
//                             })}
//                         </div>
//                     )}
//                 </div>

//                 {/* Footer: question input */}
//                 {/* ───── Suggested-questions footer (shows after first answer) ───── */}
//                 {chatMessages.length > 0 && !isLoadingResponse && recommendedQuestions.length > 0 && (
//                     <div className="px-4 py-3 transition-all duration-500 ease-in-out relative mx-4 mb-2 bg-gray-50 rounded-md">
//                         {/* decorative bg */}
//                         <div className="absolute inset-0 opacity-90 z-0">
//                             <div
//                                 className="absolute inset-0 opacity-5"
//                                 style={{
//                                     backgroundImage:
//                                         "url('data:image/svg+xml,%3Csvg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"%236366f1\" fill-opacity=\"0.2\" fill-rule=\"evenodd\"%3E%3Ccircle cx=\"3\" cy=\"3\" r=\"1.5\"/%3E%3Ccircle cx=\"13\" cy=\"13\" r=\"1.5\"/%3E%3C/g%3E%3C/svg%3E')",
//                                     backgroundSize: '20px 20px'
//                                 }}
//                             />
//                         </div>

//                         {/* content */}
//                         <div className="relative z-10">
//                             <div className="flex items-center gap-2">
//                                 <div className="w-1 h-5 bg-indigo-500 rounded-full mr-1" />
//                                 <h3 className="text-sm font-medium text-gray-800">Suggested questions</h3>
//                                 <button
//                                     onClick={toggleSuggestions}
//                                     className="p-1 hover:bg-white/50 rounded-full transition"
//                                     aria-label={suggestionsCollapsed ? 'Expand suggestions' : 'Collapse suggestions'}
//                                 >
//                                     {suggestionsCollapsed ? (
//                                         <TbCornerRightUp className="w-4 h-4 text-indigo-600" />
//                                     ) : (
//                                         <TbCornerRightDown className="w-4 h-4 text-indigo-600" />
//                                     )}
//                                 </button>
//                             </div>

//                             {isLoadingPrompts ? (
//                                 <div className={`mt-3 flex items-center gap-2 text-xs text-gray-600 italic bg-white/80 rounded-lg p-3 backdrop-blur-sm transition-all duration-500 ease-in-out ${suggestionsCollapsed ? 'max-h-0 opacity-0 overflow-hidden' : 'max-h-16 opacity-100'
//                                     }`}>
//                                     <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
//                                     Thinking of questions...
//                                 </div>
//                             ) : (
//                                 !suggestionsCollapsed && (
//                                     <div className={`flex flex-col gap-2.5 mt-2 transition-all duration-500 ease-in-out overflow-hidden ${suggestionsCollapsed ? 'max-h-0 opacity-0' : 'max-h-96 opacity-100'
//                                         }`}>
//                                         {recommendedQuestions.map((q, idx) => (
//                                             <div
//                                                 key={idx}
//                                                 onClick={() => handleRecommendedQuestionClick(q)}
//                                                 className="flex items-center bg-white/80 hover:bg-white backdrop-blur-sm rounded-lg px-3.5 py-2.5 cursor-pointer transition-all duration-200 border border-indigo-100 hover:border-indigo-200 hover:shadow-md w-full"
//                                             >
//                                                 <span className="text-xs text-gray-700 break-words flex-1 leading-relaxed">{q}</span>
//                                             </div>
//                                         ))}

//                                         {!isLoadingPrompts && recommendedQuestions.length === 0 && !suggestionsCollapsed && (
//                                             <div className="mt-2 flex items-center justify-center p-4 text-sm text-gray-600 italic backdrop-blur-sm rounded-lg border border-indigo-100 transition-all duration-500 ease-in-out">
//                                                 No suggestions available right now
//                                             </div>
//                                         )}
//                                     </div>
//                                 )
//                             )}
//                         </div>
//                     </div>
//                 )}

//                 <div className="bg-gray-100 p-4 mb-2 mx-4 rounded-md">
//                     <form onSubmit={handleSubmit} className="w-full mx-auto">
//                         <div className="bg-white rounded-md shadow-sm border border-gray-200 flex items-center px-3 py-2">
//                             <input
//                                 type="text"
//                                 value={message}
//                                 onChange={(e) => setMessage(e.target.value)}
//                                 placeholder={isListening ? "Speak now" : "Type your prompt"}
//                                 className="flex-1 outline-none px-2 text-sm"
//                                 disabled={isLoadingResponse}
//                             />
//                             {/* Conditionally show the recorder or stop button */}
//                             {isListening ? (
//                                 <button
//                                     type="button"
//                                     onClick={handleStopVoiceInput}
//                                     className="mx-1 p-2 bg-red-500 text-white rounded-full animate-pulse"
//                                     disabled={isLoadingResponse}
//                                 >
//                                     <IconMicrophoneOff size={18} />
//                                 </button>
//                             ) : (
//                                 <button
//                                     type="button"
//                                     onClick={handleVoiceInput}
//                                     className="text-gray-500 mx-1 p-2 rounded-full hover:bg-gray-200 transition-colors duration-200"
//                                     disabled={isLoadingResponse}
//                                 >
//                                     <IconMicrophone size={18} />
//                                 </button>
//                             )}
//                             <button
//                                 type="submit"
//                                 disabled={!message.trim() || isLoadingResponse}
//                                 className={`p-2 rounded-full text-white ml-1 ${!message.trim() || isLoadingResponse
//                                     ? 'bg-gray-300 cursor-not-allowed'
//                                     : 'bg-gradient-app btn-with-hover-effect'
//                                     }`}
//                             >
//                                 <IconSend size={16} />
//                             </button>
//                         </div>
//                     </form>
//                 </div>
//             </div>

//             {/* Table Info Modal */}
//             {tableInfoModalOpen && (
//                 <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
//                     <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" aria-hidden="true" />
//                     <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
//                         <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
//                             <div
//                                 className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-4xl flex flex-col"
//                                 style={{ height: '650px' }}
//                             >

//                                 {/* Header */}
//                                 <div className="bg-white border-b border-gray-200 z-10 sticky top-0">
//                                     {/* Top section with title and close button */}
//                                     <div className="px-6 py-4 flex items-center justify-between">
//                                         <h3 className="text-lg font-semibold text-gray-900" id="modal-title">
//                                             Preview
//                                         </h3>
//                                         <button
//                                             onClick={() => setTableInfoModalOpen(false)}
//                                             className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
//                                         >
//                                             <IconX size={20} strokeWidth={2} />
//                                         </button>
//                                     </div>

//                                     {/* Tabs section - Dynamic table names */}
//                                     <div className="flex overflow-x-auto overflow-y-hidden border-b border-gray-200 whitespace-nowrap dark:border-gray-700">
//                                         {tableInfo && Object.keys(tableInfo).map((tableName) => (
//                                             <button
//                                                 key={tableName}
//                                                 className={`inline-flex items-center h-10 px-4 -mb-px text-sm text-center ${activeTable === tableName
//                                                     ? 'text-blue-600 bg-transparent border-b-2 border-blue-500 dark:border-blue-400 dark:text-blue-300'
//                                                     : 'text-gray-700 bg-transparent border-b-2 border-transparent dark:text-white hover:border-gray-400'
//                                                     } sm:text-base whitespace-nowrap cursor-pointer focus:outline-none transition-colors`}
//                                                 onClick={() => handleTabClick(tableName)}      // ← wired

//                                             >
//                                                 {tableName}
//                                             </button>
//                                         ))}
//                                     </div>
//                                 </div>

//                                 {/* Body */}
//                                 <div className="flex-1 overflow-y-auto bg-gray-50">
//                                     {isLoadingPrompts ? (
//                                         <div className="flex flex-col items-center justify-center h-full p-12">
//                                             <svg
//                                                 className="animate-spin h-12 w-12 text-gray-400 mb-4"
//                                                 xmlns="http://www.w3.org/2000/svg"
//                                                 fill="none"
//                                                 viewBox="0 0 24 24"
//                                             >
//                                                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                                                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
//                                             </svg>
//                                             <p className="text-gray-500 text-center">Please wait, table content is loading...</p>
//                                         </div>
//                                     ) : dataSample && dataSample.length > 0 ? (
//                                         <div className="overflow-x-auto">
//                                             <table className="min-w-full divide-y divide-gray-200">
//                                                 <thead className="bg-gray-100 sticky top-0 z-5">
//                                                     <tr>
//                                                         {Object.keys(dataSample[0]).map((key, index) => (
//                                                             <th
//                                                                 key={index}
//                                                                 className="px-6 py-3 text-xs font-medium text-gray-600 uppercase tracking-wider border-b border-gray-200 text-left"
//                                                             >
//                                                                 {key}
//                                                             </th>
//                                                         ))}
//                                                     </tr>
//                                                 </thead>
//                                                 <tbody className="bg-white divide-y divide-gray-100">
//                                                     {dataSample.map((row, rowIndex) => (
//                                                         <tr key={rowIndex} className="hover:bg-blue-50 transition-colors">
//                                                             {Object.keys(row).map((key, colIndex) => (
//                                                                 <td
//                                                                     key={colIndex}
//                                                                     className={`px-6 py-4 whitespace-nowrap text-sm ${colIndex === 0 ? 'font-medium text-gray-900' : 'text-gray-700'
//                                                                         }`}
//                                                                 >
//                                                                     {row[key] === null ? (
//                                                                         <span className="text-gray-400 italic">null</span>
//                                                                     ) : (
//                                                                         String(row[key])
//                                                                     )}
//                                                                 </td>
//                                                             ))}
//                                                         </tr>
//                                                     ))}
//                                                 </tbody>
//                                             </table>
//                                         </div>
//                                     ) : (
//                                         <div className="flex flex-col items-center justify-center h-full p-12">
//                                             <svg
//                                                 xmlns="http://www.w3.org/2000/svg"
//                                                 className="h-12 w-12 text-gray-300 mb-4"
//                                                 viewBox="0 0 24 24"
//                                                 fill="none"
//                                                 stroke="currentColor"
//                                                 strokeWidth="1"
//                                                 strokeLinecap="round"
//                                                 strokeLinejoin="round"
//                                             >
//                                                 <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
//                                                 <line x1="3" y1="9" x2="21" y2="9"></line>
//                                                 <line x1="9" y1="21" x2="9" y2="9"></line>
//                                             </svg>
//                                             <p className="text-gray-500 text-center">No data available in this table</p>
//                                         </div>
//                                     )}
//                                 </div>

//                                 {/* Footer */}
//                                 <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex items-center justify-between mt-auto sticky bottom-0">
//                                     <p className="text-sm text-gray-600">
//                                         Total number of rows showing:{' '}
//                                         <span className="font-medium">{dataSample ? dataSample.length : 0}</span>
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* ───────────────── Switch-confirmation modal ───────────────── */}
//             {switchModal && (
//                 <div className="relative z-20" role="dialog" aria-modal="true">
//                     <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
//                     <div className="fixed inset-0 flex items-center justify-center p-4">
//                         <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
//                             {/* header */}
//                             <div className="px-6 py-4 border-b flex items-center justify-between">
//                                 <h3 className="text-lg font-semibold text-gray-900">
//                                     Confirm change
//                                 </h3>
//                                 <button
//                                     onClick={() => setSwitchModal(null)}
//                                     className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
//                                 >
//                                     <IconX size={20} strokeWidth={2} />
//                                 </button>
//                             </div>

//                             {/* body */}
//                             <div className="px-6 py-6 text-sm text-gray-700">
//                                 {switchModal.type === 'platform' ? (
//                                     <>
//                                         You’re about to switch to the&nbsp;
//                                         <span className="font-medium">{switchModal.option.label}</span>
//                                         &nbsp;platform. This will clear the chat window.
//                                         <br />
//                                         Continue?
//                                     </>
//                                 ) : (
//                                     <>
//                                         You’re about to switch to table&nbsp;
//                                         <span className="font-medium">{switchModal.option.label}</span>.
//                                         This will clear the chat window.
//                                         <br />
//                                         Continue?
//                                     </>
//                                 )}
//                             </div>

//                             {/* footer */}
//                             <div className="px-6 py-4 bg-gray-50 border-t flex justify-end space-x-3">
//                                 <button
//                                     className="px-4 py-2 rounded-md text-sm bg-gray-100 hover:bg-gray-200"
//                                     onClick={() => setSwitchModal(null)}
//                                 >
//                                     Cancel
//                                 </button>
//                                 <button
//                                     className="px-4 py-2 rounded-md text-sm text-white bg-red-600 hover:bg-red-700"
//                                     onClick={() => {
//                                         applySwitch(switchModal);
//                                         setSwitchModal(null);
//                                     }}
//                                 >
//                                     Yes, switch
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             )}

//         </div>
//     );
// };

// export default Interact;


import React, { useState, useEffect, useRef } from 'react';
import {
    IconSend,
    IconInfoCircle,
    IconChevronDown,
    IconMessages,
    IconMicrophone,
    IconMicrophoneOff,
    IconX,
    IconPlayerPause
} from '@tabler/icons-react';

import {
    FiRefreshCw,
    FiEdit2,
    FiCheck,
    FiX
} from "react-icons/fi";

import Select from 'react-select';
import { useLocation } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import axios from 'axios';

import { baseURL } from '../../constants.js';
import VisualizationComponent from '../view-dashboard/VisualizationComponent.jsx';
import Profile from "../../assets/man.png";
import Robot from "../../assets/robot.png";

import jwt_decode from "jwt-decode";
import { MdOutlineHistory } from "react-icons/md";
import { FiChevronLeft, FiSearch, FiTrash2 } from "react-icons/fi";

import { TbCornerRightDown, TbCornerRightUp } from 'react-icons/tb';

/* ───────────────── Error bubble ───────────────── */
const ErrorBubble = ({ msg, sendMessage }) => {
    const [isEditing, setIsEditing] = React.useState(false);
    const [draft, setDraft] = React.useState(msg.question);
    const textareaRef = React.useRef(null);

    const fakeEvt = { preventDefault() { } };


    const retry = () => sendMessage(fakeEvt, msg.question);
    const runEdited = () => {
        if (!draft.trim()) return;
        sendMessage(fakeEvt, draft);
        setIsEditing(false);
    };

    React.useEffect(() => {
        if (isEditing) textareaRef.current?.focus();
    }, [isEditing]);

    return (
        <div className="text-sm text-red-700 flex flex-col space-y-2">
            <div className="flex items-start">
                <span className="mr-1.5">⚠️</span>
                <p className="leading-snug">{msg.errorMsg}</p>
            </div>

            <div className="flex items-start bg-red-50 rounded px-3 py-2">
                {!isEditing ? (
                    <>
                        <p className="flex-1 whitespace-pre-wrap break-words mr-3">
                            {msg.question}
                        </p>

                        <button title="Retry" onClick={retry}
                            className="p-1 hover:bg-red-100 rounded-full mr-1">
                            <FiRefreshCw className="w-4 h-4" />
                        </button>

                        <button title="Edit" onClick={() => setIsEditing(true)}
                            className="p-1 hover:bg-red-100 rounded-full">
                            <FiEdit2 className="w-4 h-4" />
                        </button>
                    </>
                ) : (
                    <>
                        <textarea
                            ref={textareaRef}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            rows={4}
                            className="flex-1 min-h-[250px] max-h-[350px] resize-y bg-white border border-red-300 rounded px-2 py-1 mr-3 text-gray-800 text-sm leading-snug"
                        />

                        <button title="Run" onClick={runEdited}
                            className="p-1 hover:bg-green-100 rounded-full mr-1">
                            <FiCheck className="w-5 h-5 text-green-700" />
                        </button>

                        <button title="Cancel" onClick={() => setIsEditing(false)}
                            className="p-1 hover:bg-red-100 rounded-full">
                            <FiX className="w-5 h-5" />
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

/* ───────────────── Component ───────────────── */
const Interact = () => {
    const { enqueueSnackbar } = useSnackbar();
    const location = useLocation();
    const [message, setMessage] = useState('');
    const [isListening, setIsListening] = useState(false);

    // Speech refs
    const baselineTextRef = useRef('');
    const recognitionRef = useRef(null);
    const silenceTimerRef = useRef(null);

    const [isCollapsed, setIsCollapsed] = useState(true);
    const toggleCollapse = () => setIsCollapsed(!isCollapsed);

    /* suggested footer */
    const [suggestionsCollapsed, setSuggestionsCollapsed] = useState(true);
    const toggleSuggestions = () => setSuggestionsCollapsed(p => !p);

    // Platform & Table States
    const [platforms, setPlatforms] = useState([]);
    const [tableAssets, setTableAssets] = useState([]);
    const [selectedPlatform, setSelectedPlatform] = useState(null);
    const [selectedAsset, setSelectedAsset] = useState(null);

    // Recommended questions + table info
    const [recommendedQuestions, setRecommendedQuestions] = useState([]);
    const [tableInfo, setTableInfo] = useState([]);
    const [dataSample, setDataSample] = useState([]);
    const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);
    const [tableInfoModalOpen, setTableInfoModalOpen] = useState(false);

    // Chat
    const [chatMessages, setChatMessages] = useState([]);
    const [isLoadingResponse, setIsLoadingResponse] = useState(false);
    const [showRecommendedQuestions, setShowRecommendedQuestions] = useState(true);

    const [activeTable, setActiveTable] = useState(null);
    const [allDataSamples, setAllDataSamples] = useState({});

    /* Switch confirmation modal */
    const [switchModal, setSwitchModal] = useState(null);

    // Per-bubble charts loading (for VC)
    const [chartLoadingId, setChartLoadingId] = useState(null);

    // ⬇️ Add these (same pattern used in ViewDashboard)
    const token = localStorage.getItem("auth");
    const decoded = token ? jwt_decode(token) : null;

    // ⬇️ History UI toggle
    const [showHistory, setShowHistory] = useState(false);

    // ⬇️ Stored history items
    const [chatHistory, setChatHistory] = useState([]);

    // ⬇️ Search box state
    const [historySearch, setHistorySearch] = useState("");

    // ⬇️ Compute “already saved” set for VC’s initialSaved flag
    const savedQueriesSet = React.useMemo(
        () => new Set(chatHistory.map((h) => h.query)),
        [chatHistory]
    );

    const [savingMsgId, setSavingMsgId] = useState(null);

    // ⬇️ Function VC will call after a successful “Save”
    const addHistoryItem = React.useCallback(
        (item) => setChatHistory((prev) => [item, ...prev]),
        []
    );

    // ⬇️ Derived, filtered list by title
    const filteredHistory = React.useMemo(
        () =>
            chatHistory.filter((h) =>
                h.title?.toLowerCase().includes(historySearch.toLowerCase())
            ),
        [chatHistory, historySearch]
    );


    /* ───── AbortController plumbing (pause) ───── */
    const askControllersRef = useRef([]);          // track all in-flight requests
    const currentThinkingIdRef = useRef(null);     // the current spinner bubble id
    const wasTerminatedRef = useRef(false);



    const registerController = (ctrl) => {
        askControllersRef.current.push(ctrl);
    };
    const clearControllers = () => {
        askControllersRef.current.forEach(c => { try { c.abort(); } catch { } });
        askControllersRef.current = [];
    };

    const handlePauseThinking = () => {
        clearControllers();
        setIsLoadingResponse(false);

        const thinkingId = currentThinkingIdRef.current;
        if (!thinkingId) return;

        setChatMessages(prev =>
            prev.map(m =>
                m.id === thinkingId
                    ? { ...m, thinking: false, text: wasTerminatedRef.current ? "Command terminated" : "⏸ Paused" }
                    : m
            )
        );
        currentThinkingIdRef.current = null;
    };

    /* ───── Sticky horizontal scrollbar refs for modal ───── */
    const tableScrollRef = useRef(null);     // real scroll container around table
    const hProxyRef = useRef(null);          // sticky proxy scroller
    const hProxyInnerRef = useRef(null);     // inner width mirror

    useEffect(() => {
        if (!tableInfoModalOpen) return;
        const tableEl = tableScrollRef.current;
        const proxyEl = hProxyRef.current;
        const innerEl = hProxyInnerRef.current;
        if (!tableEl || !proxyEl || !innerEl) return;

        const syncWidth = () => { innerEl.style.width = tableEl.scrollWidth + 'px'; };
        syncWidth();

        const ro = new ResizeObserver(syncWidth);
        ro.observe(tableEl);

        const onProxyScroll = () => { tableEl.scrollLeft = proxyEl.scrollLeft; };
        const onTableScroll = () => { proxyEl.scrollLeft = tableEl.scrollLeft; };

        proxyEl.addEventListener('scroll', onProxyScroll, { passive: true });
        tableEl.addEventListener('scroll', onTableScroll, { passive: true });

        return () => {
            ro.disconnect();
            proxyEl.removeEventListener('scroll', onProxyScroll);
            tableEl.removeEventListener('scroll', onTableScroll);
        };
    }, [tableInfoModalOpen, dataSample]);

    /* Switch helper */
    const applySwitch = React.useCallback(({ type, option }) => {
        setChatMessages([]);
        setRecommendedQuestions([]);
        setShowRecommendedQuestions(true);

        if (type === 'platform') {
            setSelectedPlatform(option);
            setSelectedAsset(null);
            fetchTableAssets(option.value);
        } else {
            setSelectedAsset(option);
        }
    }, []);

    /* Fetch platforms */
    const fetchPlatforms = async () => {
        try {
            const response = await axios.post(`${baseURL}/getUserPlatforms`);
            if (Array.isArray(response.data)) {
                const platformOptions = response.data.map((p) => ({
                    value: p.platform,
                    label: p.platform
                }));
                setPlatforms(platformOptions);
            } else {
                enqueueSnackbar('Failed to load platforms', { variant: 'error' });
            }
        } catch (error) {
            console.error('Error fetching platforms:', error);
            enqueueSnackbar('Failed to load platforms', { variant: 'error' });
        }
    };

    /* Fetch tables for platform */
    const fetchTableAssets = async (platform) => {
        try {
            const response = await axios.post(`${baseURL}/getAllTableAssets`, { platform });
            if (Array.isArray(response.data)) {
                setTableAssets(response.data);
                setSelectedAsset(null);
                return response.data;
            } else {
                enqueueSnackbar('Failed to load table configurations', { variant: 'error' });
                return [];
            }
        } catch (error) {
            console.error('Error fetching table assets:', error);
            enqueueSnackbar('Failed to load table configurations', { variant: 'error' });
            return [];
        }
    };

    const handlePlatformChange = (option) => {
        if (!chatMessages.length) {
            applySwitch({ type: 'platform', option });
        } else {
            setSwitchModal({ type: 'platform', option });
        }
    };
    // const handleTableChange = (option) => {
    //     if (!chatMessages.length) {
    //         applySwitch({ type: 'table', option });
    //         getChatHistory()
    //     } else {
    //         setSwitchModal({ type: 'table', option });
    //         getChatHistory()
    //     }
    // };

    const handleTableChange = (option) => {
        // turn [50,51,52] into "50,51,52"; for single/primitive just pass it through
        const assetIdParam = Array.isArray(option)
            ? option.join(',')
            : (option && option.value !== undefined ? option.value : option);

        if (!chatMessages.length) {
            applySwitch({ type: 'table', option });
        } else {
            setSwitchModal({ type: 'table', option });
        }

        getChatHistory({ assetId: assetIdParam });
    };


    /* mount */
    useEffect(() => { fetchPlatforms(); }, []);

    /* prepopulate from route */
    useEffect(() => {
        if (location.state && location.state.asset) {
            const asset = location.state.asset;
            console.log("assert " , asset)
            const platformOption = { value: asset.platform, label: asset.platform };
            setSelectedPlatform(platformOption);

            (async () => {
                const tables = await fetchTableAssets(asset.platform);
                const matchingTable = tables.find((t) => t.asset_id === asset.dbId);
                if (matchingTable) {
                    setSelectedAsset({
                        value: matchingTable.asset_id,
                        label: asset.name,
                        s3_key: asset.s3_key ?? '',
                    });
                } else {
                    console.log("no match found, setting asset directly")
                    setSelectedAsset({
                        value: asset.dbId,
                        label: asset.name,
                        s3_key: asset.s3_key
                    });
                }
            })();
        }
    }, [location.state]);

    /* Recommended questions + samples */
    const fetchRecommendedQuestions = async () => {
        if (!selectedPlatform || !selectedAsset) return;

        setRecommendedQuestions([]);
        setIsLoadingPrompts(true);

        let endpoint = '';
        switch (selectedPlatform.value) {
            case 'MySQL':
                endpoint = `${baseURL}/v1/ai/api/recommended-questions/${selectedAsset.value}`;
                break;
            case 'MSSQL':
                endpoint = `${baseURL}/v1/ai/api/recommended-questions/${selectedAsset.value}`;
                break;
            case 'Snowflake':
                endpoint = `${baseURL}/v1/ai/api/recommended-questions/${selectedAsset.value}`;
                break;
            case 'Lakehouse':
                endpoint = `${baseURL}/v1/ai/api/recommended-questions/${selectedAsset.value}`;
                break;
            case 'Excel':
                endpoint = `${baseURL}/api/recommended-questions-excel`;
                break;
            default:
                setIsLoadingPrompts(false);
                return;
        }
        const payload = { assetId: selectedAsset.value, table: selectedAsset.label };

        try {
            const { data } = await axios.get(endpoint, payload);

            setRecommendedQuestions(data.suggestedQuestions || []);
            setTableInfo(data.table_info || []);

            const rawSamples = data.data_sample || {};
            setAllDataSamples(rawSamples);

            let initialTable = '';
            let initialRows = [];

            if (rawSamples && typeof rawSamples === 'object' && !Array.isArray(rawSamples)) {
                const preferred = selectedAsset?.label;
                initialTable = preferred && rawSamples[preferred]
                    ? preferred
                    : Object.keys(rawSamples)[0] || '';
                initialRows = rawSamples[initialTable] || [];
            } else if (Array.isArray(rawSamples)) {
                initialRows = rawSamples;
            }

            setActiveTable(initialTable);
            setDataSample(initialRows);
        } catch (err) {
            console.error('Error fetching recommended questions:', err);
            enqueueSnackbar('Error fetching recommended questions', { variant: 'error' });
        } finally {
            setIsLoadingPrompts(false);
        }
    };

    useEffect(() => {
        if (tableInfoModalOpen && dataSample && !Array.isArray(dataSample)) {
            const first = Object.values(dataSample)[0] || [];
            setDataSample(first);
        }
    }, [tableInfoModalOpen]);

    useEffect(() => {
        if (selectedPlatform && selectedAsset) {
            fetchRecommendedQuestions();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedPlatform, selectedAsset]);

    /** Convert rows-of-objects to {columns,rows} for VisualizationComponent */
    const toDomoResult = (rows = []) => {
        if (!rows.length) return { columns: [], rows: [] };
        const columns = Object.keys(rows[0]).map(name => ({ name }));
        return {
            columns,
            rows: rows.map(r => columns.map(c => r[c.name]))
        };
    };

    /* pick tab + swap sample */
    const handleTabClick = (tableName) => {
        setActiveTable(tableName);
        const sample = allDataSamples[tableName] || [];
        setDataSample(sample);
    };

    /* ---------------------------------------------------------------
       sendMessage — with Pause support + empty/single-cell guards
    --------------------------------------------------------------- */

    const sendMessage = async (e, queryInput = false, title = '') => {
        if (e?.preventDefault) e.preventDefault();

        if (!selectedPlatform || !selectedAsset) {
            enqueueSnackbar('Please select a platform and table first.', { variant: 'warning' });
            return;
        }
        if (!queryInput && !title && !message.trim()) return;

        const questionContent = title || message || queryInput;

        // user bubble
        const userMsg = {
            id: `user-${Date.now()}`,
            type: 'user',
            text: questionContent,
            timestamp: new Date()
        };
        setChatMessages(prev => [...prev, userMsg]);

        // ai thinking bubble
        const thinkingId = `ai-${Date.now()}`;
        setChatMessages(prev => [...prev, {
            id: thinkingId,
            type: 'ai',
            thinking: true,
            text: 'AI is thinking...',
            timestamp: new Date()
        }]);

        setMessage('');
        setShowRecommendedQuestions(false);
        setIsLoadingResponse(true);

        // --- choose endpoint & payload (keep your existing switch) ---
        let endpoint = '';
        switch (selectedPlatform.value) {
            case 'MySQL': endpoint = `${baseURL}/v1/ai/api/ask-question/${selectedAsset.value}`; break;
            case 'MSSQL': endpoint = `${baseURL}/v1/ai/api/ask-question/${selectedAsset.value}`; break;
            case 'Excel': endpoint = `${baseURL}/api/ask-question-excel`; break;
            case 'Snowflake': endpoint = `${baseURL}/v1/ai/api/ask-question/${selectedAsset.value}`; break;
            case 'Lakehouse': endpoint = `${baseURL}/v1/ai/api/ask-question/${selectedAsset.value}`; break;
            default:
                enqueueSnackbar('Unsupported platform.', { variant: 'error' });
                setIsLoadingResponse(false);
                return;
        }

        const payload = { assetId: selectedAsset.value, table: selectedAsset.label };
        if (typeof queryInput === 'string' && queryInput.trim() !== '') {
            payload.queryInput = queryInput;  // edited SQL run
        } else {
            payload.question = questionContent; // NL question
        }

        try {
            const { data: ask } = await axios.post(endpoint, payload);

            const tableData = ask.result?.columns
                ? ask.result
                : toDomoResult(ask.results);

            if (ask.error && /dataset is too large/i.test(ask.error)) {
                throw new Error(ask.error);
            }

            // swap spinner → base data (and mark this bubble as loading charts)
            setChartLoadingId(thinkingId);
            setChatMessages(prev => prev.map(m =>
                m.id === thinkingId
                    ? {
                        ...m,
                        thinking: false,
                        data: {
                            domoResult: tableData,
                            query: ask.query || queryInput || '',
                            question: questionContent
                        }
                    }
                    : m
            ));

            // fire insights + charts in parallel (leave as you already had)
            const insightsP = axios.post(`${baseURL}/getInsights`, {
                question: questionContent,
                responseData: tableData,
                assetId: selectedAsset.value,
                platform: selectedPlatform.value
            });
            const chartsP = axios.post(`${baseURL}/getCharts`, {
                question: questionContent,
                responseData: tableData,
                assetId: selectedAsset.value,
                platform: selectedPlatform.value
            });

            insightsP.then(({ data }) => {
                setChatMessages(prev => prev.map(m =>
                    m.id === thinkingId
                        ? { ...m, data: { ...m.data, insights: data.insights || [] } }
                        : m
                ));
            }).catch(() => { });

            chartsP.then(({ data }) => {
                setChatMessages(prev => prev.map(m =>
                    m.id === thinkingId
                        ? {
                            ...m,
                            data: {
                                ...m.data,
                                chart_types: data.chart_types || [],
                                chart_type_mappings: data.chart_type_mappings || []
                            }
                        }
                        : m
                ));
            }).catch(() => { });

            await Promise.allSettled([insightsP, chartsP]);
            setChartLoadingId(null);
            fetchRecommendedQuestions();
        } catch (err) {
            console.error(err);
            setChatMessages(prev => prev.map(m =>
                m.id === thinkingId
                    ? {
                        ...m,
                        thinking: false,
                        type: 'error',
                        errorMsg: err.message || 'Something went wrong.',
                        question: questionContent
                    }
                    : m
            ));
        } finally {
            setIsLoadingResponse(false);
        }
    };

    // Run edited SQL and update the SAME bubble
    const refreshMessageWithSQL = async (messageId, sql) => {
        if (!sql?.trim()) return;
        if (!selectedPlatform || !selectedAsset) {
            enqueueSnackbar('Please select a platform and table first.', { variant: 'warning' });
            return;
        }

        // helpers
        const isEmptyResult = (domoResult) => {
            if (!domoResult) return true;
            const { columns, rows } = domoResult;
            return !Array.isArray(columns) || !Array.isArray(rows) || columns.length === 0 || rows.length === 0;
        };
        const isSingleCell = (domoResult) => {
            if (!domoResult) return false;
            const { columns, rows } = domoResult;
            return Array.isArray(columns) && Array.isArray(rows) && columns.length === 1 && rows.length <= 1;
        };

        // preserve original label
        const target = chatMessages.find(m => m.id === messageId);
        if (!target || !target.data) return;
        const questionLabel = target.data.question || '';

        // put this card into loading, clear old payload bits
        setChartLoadingId(messageId);
        setChatMessages(prev => prev.map(m =>
            m.id === messageId
                ? {
                    ...m,
                    thinking: false,
                    data: {
                        ...m.data,
                        domoResult: null,
                        insights: [],
                        chart_types: [],
                        chart_type_mappings: [],
                        question: questionLabel
                    }
                }
                : m
        ));

        // endpoint
        let endpoint = '';
        switch (selectedPlatform.value) {
            case 'MySQL': endpoint = `${baseURL}/api/ask-question-mysql`; break;
            case 'MSSQL': endpoint = `${baseURL}/api/ask-question-mssql`; break;
            case 'Excel': endpoint = `${baseURL}/api/ask-question-excel`; break;
            case 'Snowflake': endpoint = `${baseURL}/api/ask-question-snowflake`; break;
            default:
                enqueueSnackbar('Unsupported platform.', { variant: 'error' });
                setChartLoadingId(null);
                return;
        }

        const payload = {
            assetId: selectedAsset.value,
            table: selectedAsset.label,
            queryInput: sql
        };

        try {
            const { data: ask } = await axios.post(endpoint, payload);
            const tableData = ask.result?.columns
                ? ask.result
                : toDomoResult(ask.results);

            // update base data for THIS bubble
            setChatMessages(prev => prev.map(m =>
                m.id === messageId
                    ? {
                        ...m,
                        data: {
                            ...m.data,
                            domoResult: tableData,
                            query: ask.query || sql,
                            question: questionLabel
                        }
                    }
                    : m
            ));

            // guards
            const empty = isEmptyResult(tableData);
            const singleCell = !empty && isSingleCell(tableData);

            if (empty) {
                setChatMessages(prev => prev.map(m =>
                    m.id === messageId
                        ? { ...m, data: { ...m.data, insights: [], chart_types: [], chart_type_mappings: [] } }
                        : m
                ));
                setChartLoadingId(null);
                return;
            }

            // insights always
            const insightsP = axios.post(`${baseURL}/getInsights`, {
                question: questionLabel,
                responseData: tableData,
                assetId: selectedAsset.value,
                platform: selectedPlatform.value
            });

            // charts only if not single-cell
            const chartsP = singleCell
                ? Promise.resolve({ data: { chart_types: [], chart_type_mappings: [], noVisual: true } })
                : axios.post(`${baseURL}/getCharts`, {
                    question: questionLabel,
                    responseData: tableData,
                    assetId: selectedAsset.value,
                    platform: selectedPlatform.value
                });

            insightsP.then(({ data }) => {
                setChatMessages(prev => prev.map(m =>
                    m.id === messageId
                        ? { ...m, data: { ...m.data, insights: data.insights || [] } }
                        : m
                ));
            }).catch(() => { });

            chartsP.then(({ data }) => {
                setChatMessages(prev => prev.map(m =>
                    m.id === messageId
                        ? {
                            ...m,
                            data: {
                                ...m.data,
                                chart_types: data.noVisual ? [] : (data.chart_types || []),
                                chart_type_mappings: data.noVisual ? [] : (data.chart_type_mappings || [])
                            }
                        }
                        : m
                ));
            }).catch(() => { });

            await Promise.allSettled([insightsP, chartsP]);
        } catch (err) {
            console.error(err);
            setChatMessages(prev => prev.map(m =>
                m.id === messageId
                    ? {
                        ...m,
                        type: 'error',
                        errorMsg: err.message || 'Something went wrong.',
                        question: questionLabel
                    }
                    : m
            ));
        } finally {
            setChartLoadingId(null);
            fetchRecommendedQuestions();
        }
    };


    const handleSaveQuery = async (msg) => {
        // guard rails
        if (!decoded?.adminId) return;
        if (!selectedAsset?.value) return; // we need assetId
        const question = msg?.data?.question || '';
        const query = msg?.data?.query || '';
        if (!query.trim()) return;
        if (savedQueriesSet.has(query)) return; // already saved

        try {
            setSavingMsgId(msg.id);
            const resp = await axios.post(`${baseURL}/saveQuery`, {
                userDetails: { adminId: decoded.adminId },
                assetId: selectedAsset.value,        // ← IMPORTANT: send assetId
                question,
                query,
            });

            // update local history list so UI highlights as saved
            if (resp.data?.historyItem) {
                addHistoryItem(resp.data.historyItem);
            } else {
                addHistoryItem({
                    id: Date.now(),
                    title: question,
                    query,
                    timestamp: Date.now(),
                });
            }
        } catch (err) {
            console.error('Error saving query:', err);
        } finally {
            setSavingMsgId(null);
        }
    };

    // // ⬇️ Fetch saved queries/history
    // const getChatHistory = async () => {
    //     try {
    //         const { data } = await axios.get(`${baseURL}/getChatHistory`, {
    //             params: { userId: decoded?.adminId, assetId: selectedAsset.value }    // same as ViewDashboard
    //         });
    //         setChatHistory(data.history || []);
    //     } catch (err) {
    //         console.error("Error fetching chat history:", err);
    //     }
    // };

    // keeps your existing call style; now can accept assetId or dashboardId
    const getChatHistory = async ({ assetId, dashboardId } = {}) => {
        try {
            const params = { userId: decoded?.adminId };
            if (assetId != null && assetId !== '') params.assetId = assetId;
            if (dashboardId != null && dashboardId !== '') params.dashboardId = dashboardId;

            const { data } = await axios.get(`${baseURL}/getChatHistory`, { params });
            setChatHistory(data.history || []);
        } catch (err) {
            console.error("Error fetching chat history:", err);
        }
    };


    // ⬇️ Delete a single saved query
    const deleteChat = async (historyId) => {
        try {
            await axios.delete(`${baseURL}/chatHistory/${historyId}`, {
                data: { userId: decoded?.adminId }
            });
            setChatHistory((prev) => prev.filter((h) => h.id !== historyId));
        } catch (err) {
            console.error("Error deleting chat:", err);
        }
    };

    // ⬇️ Clicking a saved query should run it
    const handleHistoryClick = (e, item) => {
        setShowHistory(false);                         // close drawer
        // execute saved SQL with a friendly title (matches ViewDashboard behavior)
        sendMessage(e, item.query, item.title);
    };

    // ⬇️ When the drawer first opens, load once
    useEffect(() => {
        if (showHistory && chatHistory.length === 0) {
            getChatHistory();
        }
    }, [showHistory]); // eslint-disable-line react-hooks/exhaustive-deps



    /* Speech-to-Text (unchanged, slight tidy) */
    const handleVoiceInput = () => {
        if (!('SpeechRecognition' in window) && !('webkitSpeechRecognition' in window)) {
            enqueueSnackbar("Speech recognition is not supported in your browser.", { variant: 'error' });
            return;
        }
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognitionRef.current = recognition;

        baselineTextRef.current = message;
        setIsListening(true);
        recognition.start();

        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        recognition.onresult = (event) => {
            let newFinal = '';
            let newInterim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) newFinal += event.results[i][0].transcript;
                else newInterim += event.results[i][0].transcript;
            }
            if (newFinal) baselineTextRef.current += newFinal;
            setMessage(baselineTextRef.current + newInterim);

            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
                if (recognitionRef.current) recognitionRef.current.stop();
            }, 3000);
        };

        recognition.onerror = (event) => {
            console.error("Speech recognition error", event);
            enqueueSnackbar("Speech recognition error: " + event.error, { variant: 'error' });
        };

        recognition.onend = () => {
            setIsListening(false);
            recognitionRef.current = null;
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
                silenceTimerRef.current = null;
            }
        };
    };

    const handleStopVoiceInput = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            if (silenceTimerRef.current) {
                clearTimeout(silenceTimerRef.current);
                silenceTimerRef.current = null;
            }
        }
    };

    useEffect(() => {
        if (!activeTable && tableInfo && Object.keys(tableInfo).length) {
            const firstTable = Object.keys(tableInfo)[0];
            handleTabClick(firstTable);
        }
    }, [tableInfo]); // eslint-disable-line

    const handleSubmit = (e) => sendMessage(e);
    const handleRecommendedQuestionClick = (q) => sendMessage({}, false, q);

    /* ─────────────────────────── Render ─────────────────────────── */
    return (
        <div className="flex w-full h-full px-2 pt-4 pb-2">
            {/* Main Section */}
            <div className="flex-1 flex flex-col h-[99.9%]">
                {/* Header */}
                <div className="bg-gray-100 p-4 mb-2 mx-4 rounded-md flex items-center justify-end mt-2">
                    <div className="flex space-x-4 items-center justify-end w-full">
                        <div className="w-64 cursor-pointer">
                            <Select
                                options={platforms}
                                placeholder="Platform"
                                value={selectedPlatform}
                                onChange={handlePlatformChange}
                                styles={{ control: (base) => ({ ...base, minHeight: '36px', fontSize: '0.875rem' }) }}
                                isLoading={platforms.length === 0}
                                components={{ DropdownIndicator: () => <IconChevronDown size={16} className="text-gray-500 mx-2" /> }}
                            />
                        </div>
                        <div className="w-64 cursor-pointer">
                            <Select
                                options={tableAssets.map((asset) => ({
                                    value: asset.asset_id,
                                    label: asset.table_name,
                                    s3_key: asset.s3_key
                                }))}
                                placeholder="Table"
                                value={selectedAsset}
                                onChange={handleTableChange}
                                styles={{ control: (base) => ({ ...base, minHeight: '36px', fontSize: '0.875rem' }) }}
                                isLoading={selectedPlatform && tableAssets.length === 0}
                                components={{ DropdownIndicator: () => <IconChevronDown size={16} className="text-gray-500 mx-2" /> }}
                            />
                        </div>
                        <button
                            onClick={() => setTableInfoModalOpen(true)}
                            className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-white bg-gradient-app btn-with-hover-effect shadow-sm"
                        >
                            <IconInfoCircle size={16} />
                            <span>Data Preview</span>
                        </button>
                        <button
                            onClick={() => setShowHistory((v) => !v)}
                            className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm transition text-white bg-gradient-app btn-with-hover-effect shadow-sm"
                        >
                            <MdOutlineHistory className="w-5 h-5" />
                            <span>{showHistory ? "Hide History" : "History"}</span>
                        </button>
                    </div>
                </div>

                {/* Chat / Recommended Prompts */}
                <div className="flex-1 overflow-y-auto bg-white my-4 flex flex-col">
                    {showRecommendedQuestions && chatMessages.length === 0 ? (
                        <div className="flex-1 p-4 flex flex-col items-center justify-center">
                            <div className="text-center mb-8">
                                <p className="font-bold text-gray-500 text-lg">
                                    What specific data do you need from the AI bot today?
                                </p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl w-full">
                                {isLoadingPrompts ? (
                                    <div className="col-span-full flex items-center justify-center">
                                        <p className="text-gray-500 animate-pulse">Fetching prompts, please wait...</p>
                                    </div>
                                ) : recommendedQuestions.length > 0 ? (
                                    recommendedQuestions.map((question, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleRecommendedQuestionClick(question)}
                                            className="flex items-center p-4 bg-gray-50 rounded-lg shadow hover:bg-gray-100 transition"
                                        >
                                            <IconMessages className="h-5 w-5  text-gray-600 mr-4 flex-shrink-0" />
                                            <span className="text-gray-700 text-sm flex-1 text-left">{question}</span>
                                        </button>
                                    ))
                                ) : (
                                    <div className="col-span-full flex items-center justify-center">
                                        <p className="text-gray-500">
                                            {selectedPlatform && !selectedAsset
                                                ? 'Please select a table to fetch prompts.'
                                                : 'No recommended questions available.'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4 p-4">
                            {chatMessages.map((msg, idx) => {
                                const isUser = msg.type === 'user';
                                const isViz = !!msg.data;
                                const isThinking = msg.thinking;
                                const isPaused = msg.text === "⏸ Paused" || msg.text === "Command terminated";

                                // width classes — preserve your original vibe; special-case paused text
                                let widthClasses;
                                if (isUser) {
                                    widthClasses = "max-w-[80%]";
                                } else if (isPaused) {
                                    widthClasses = "w-auto max-w-max";
                                } else if (isViz) {
                                    widthClasses = "min-w-[85%] max-w-[95%]";
                                } else {
                                    widthClasses = "max-w-[95%]";
                                }

                                return (
                                    <div
                                        key={msg.id}
                                        className={`mb-4 flex ${isUser ? "justify-end" : "justify-start"}`}
                                    >
                                        {/* AI avatar */}
                                        {!isUser && (
                                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center mr-2">
                                                <img src={Robot} alt="avatar" className="w-6 h-6 rounded-full" />
                                            </div>
                                        )}

                                        {/* Bubble */}
                                        <div
                                            className={`
                        p-3 rounded-lg text-sm
                        ${isUser ? "bg-blue-500 text-white" : msg.type === 'error' ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-800"}
                        ${widthClasses}
                      `}
                                        >
                                            {isViz ? (
                                                <VisualizationComponent
                                                    data={msg.data}
                                                    messageIndex={idx}
                                                    messageId={msg.id}                 // ← needed for Edit Query
                                                    sendMessage={sendMessage}
                                                    chartsLoading={chartLoadingId === msg.id}   // per-bubble spinner
                                                    onRefreshWithSQL={refreshMessageWithSQL}
                                                    // onHistoryAdd={addHistoryItem}
                                                    // initialSaved={msg.data ? savedQueriesSet.has(msg.data.query) : false}
                                                    onSaveQuery={() => handleSaveQuery(msg)}
                                                    isSaved={msg.data ? savedQueriesSet.has(msg.data.query) : false}
                                                    isSaving={savingMsgId === msg.id}
                                                />
                                            ) : msg.type === 'error' ? (
                                                <ErrorBubble msg={msg} sendMessage={sendMessage} />
                                            ) : isThinking ? (
                                                <div className="flex items-center gap-2 text-sm text-gray-600 italic">
                                                    <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
                                                    AI is thinking...
                                                </div>
                                            ) : (
                                                <p>{msg.text}</p>
                                            )}
                                        </div>

                                        {/* Standalone pause button (only while thinking) */}
                                        {isThinking && (
                                            <button
                                                type="button"
                                                onClick={handlePauseThinking}
                                                className="self-center p-1.5 rounded-full hover:bg-gray-200 text-gray-700 ml-4"
                                                title="Pause"
                                            >
                                                <IconPlayerPause size={18} />
                                            </button>
                                        )}

                                        {/* User avatar */}
                                        {isUser && (
                                            <img src={Profile} alt="User" className="w-8 h-8 rounded-full ml-2" />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Suggested footer */}
                {chatMessages.length > 0 && !isLoadingResponse && recommendedQuestions.length > 0 && (
                    <div className="px-4 py-3 transition-all duration-500 ease-in-out relative mx-4 mb-2 bg-gray-50 rounded-md">
                        <div className="absolute inset-0 opacity-90 z-0">
                            <div
                                className="absolute inset-0 opacity-5"
                                style={{
                                    backgroundImage:
                                        "url('data:image/svg+xml,%3Csvg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"%236366f1\" fill-opacity=\"0.2\" fill-rule=\"evenodd\"%3E%3Ccircle cx=\"3\" cy=\"3\" r=\"1.5\"/%3E%3Ccircle cx=\"13\" cy=\"13\" r=\"1.5\"/%3E%3C/g%3E%3C/svg%3E')",
                                    backgroundSize: '20px 20px'
                                }}
                            />
                        </div>

                        <div className="relative z-10">
                            <div className="flex items-center gap-2">
                                <div className="w-1 h-5 bg-indigo-500 rounded-full mr-1" />
                                <h3 className="text-sm font-medium text-gray-800">Suggested questions</h3>
                                <button
                                    onClick={toggleSuggestions}
                                    className="p-1 hover:bg-white/50 rounded-full transition"
                                    aria-label={suggestionsCollapsed ? 'Expand suggestions' : 'Collapse suggestions'}
                                >
                                    {suggestionsCollapsed ? (
                                        <TbCornerRightUp className="w-4 h-4 text-indigo-600" />
                                    ) : (
                                        <TbCornerRightDown className="w-4 h-4 text-indigo-600" />
                                    )}
                                </button>
                            </div>

                            {isLoadingPrompts ? (
                                <div className={`mt-3 flex items-center gap-2 text-xs text-gray-600 italic bg-white/80 rounded-lg p-3 backdrop-blur-sm transition-all duration-500 ease-in-out ${suggestionsCollapsed ? 'max-h-0 opacity-0 overflow-hidden' : 'max-h-16 opacity-100'
                                    }`}>
                                    <div className="w-4 h-4 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
                                    Thinking of questions...
                                </div>
                            ) : (
                                !suggestionsCollapsed && (
                                    <div className={`flex flex-col gap-2.5 mt-2 transition-all duration-500 ease-in-out overflow-hidden ${suggestionsCollapsed ? 'max-h-0 opacity-0' : 'max-h-96 opacity-100'
                                        }`}>
                                        {recommendedQuestions.map((q, idx) => (
                                            <div
                                                key={idx}
                                                onClick={() => handleRecommendedQuestionClick(q)}
                                                className="flex items-center bg-white/80 hover:bg-white backdrop-blur-sm rounded-lg px-3.5 py-2.5 cursor-pointer transition-all duration-200 border border-indigo-100 hover:border-indigo-200 hover:shadow-md w-full"
                                            >
                                                <span className="text-xs text-gray-700 break-words flex-1 leading-relaxed">{q}</span>
                                            </div>
                                        ))}

                                        {!isLoadingPrompts && recommendedQuestions.length === 0 && !suggestionsCollapsed && (
                                            <div className="mt-2 flex items-center justify-center p-4 text-sm text-gray-600 italic backdrop-blur-sm rounded-lg border border-indigo-100 transition-all duration-500 ease-in-out">
                                                No suggestions available right now
                                            </div>
                                        )}
                                    </div>
                                )
                            )}
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="bg-gray-100 p-4 mb-2 mx-4 rounded-md">
                    <form onSubmit={handleSubmit} className="w-full mx-auto">
                        <div className="bg-white rounded-md shadow-sm border border-gray-200 flex items-center px-3 py-2">
                            <input
                                type="text"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder={isListening ? "Speak now" : "Type your prompt"}
                                className="flex-1 outline-none px-2 text-sm"
                                disabled={isLoadingResponse}
                            />
                            {isListening ? (
                                <button
                                    type="button"
                                    onClick={handleStopVoiceInput}
                                    className="mx-1 p-2 bg-red-500 text-white rounded-full animate-pulse"
                                    disabled={isLoadingResponse}
                                >
                                    <IconMicrophoneOff size={18} />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleVoiceInput}
                                    className="text-gray-500 mx-1 p-2 rounded-full hover:bg-gray-200 transition-colors duration-200"
                                    disabled={isLoadingResponse}
                                >
                                    <IconMicrophone size={18} />
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={!message.trim() || isLoadingResponse}
                                className={`p-2 rounded-full text-white ml-1 ${!message.trim() || isLoadingResponse
                                    ? 'bg-gray-300 cursor-not-allowed'
                                    : 'bg-gradient-app btn-with-hover-effect'
                                    }`}
                            >
                                <IconSend size={16} />
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* ───────────────── Table Info Modal ───────────────── */}
            {tableInfoModalOpen && (
                <div className="relative z-10" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" aria-hidden="true" />
                    <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                        <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
                            <div
                                className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-4xl flex flex-col"
                                style={{ height: '650px' }}
                            >
                                {/* Header */}
                                <div className="bg-white border-b border-gray-200 z-10 sticky top-0">
                                    <div className="px-6 py-4 flex items-center justify-between">
                                        <h3 className="text-lg font-semibold text-gray-900" id="modal-title">
                                            Preview
                                        </h3>
                                        <button
                                            onClick={() => setTableInfoModalOpen(false)}
                                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                                        >
                                            <IconX size={20} strokeWidth={2} />
                                        </button>
                                    </div>

                                    {/* Tabs */}
                                    <div className="flex overflow-x-auto overflow-y-hidden border-b border-gray-200 whitespace-nowrap dark:border-gray-700">
                                        {tableInfo && Object.keys(tableInfo).map((tableName) => (
                                            <button
                                                key={tableName}
                                                className={`inline-flex items-center h-10 px-4 -mb-px text-sm text-center ${activeTable === tableName
                                                    ? 'text-blue-600 bg-transparent border-b-2 border-blue-500 dark:border-blue-400 dark:text-blue-300'
                                                    : 'text-gray-700 bg-transparent border-b-2 border-transparent dark:text-white hover:border-gray-400'
                                                    } sm:text-base whitespace-nowrap cursor-pointer focus:outline-none transition-colors`}
                                                onClick={() => handleTabClick(tableName)}
                                            >
                                                {tableName}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Body */}
                                <div className="flex-1 overflow-y-auto bg-gray-50 relative">
                                    {isLoadingPrompts ? (
                                        <div className="flex flex-col items-center justify-center h-full p-12">
                                            <svg
                                                className="animate-spin h-12 w-12 text-gray-400 mb-4"
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                            >
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                                            </svg>
                                            <p className="text-gray-500 text-center">Please wait, table content is loading...</p>
                                        </div>
                                    ) : dataSample && dataSample.length > 0 ? (
                                        <>
                                            {/* Real horizontal scroller */}
                                            <div ref={tableScrollRef} className="overflow-x-auto">
                                                <table className="min-w-full divide-y divide-gray-200">
                                                    <thead className="bg-gray-100 sticky top-0 z-[5]">
                                                        <tr>
                                                            {Object.keys(dataSample[0]).map((key, index) => {
                                                                const colInfo = tableInfo[activeTable]?.columns?.find(c => c.column_name === key);
                                                                const dataType = colInfo ? colInfo.data_type : "";
                                                                return (
                                                                    <th
                                                                        key={index}
                                                                        className="px-6 py-3 text-xs font-medium text-gray-800 uppercase tracking-wider border-b border-gray-200 text-left"
                                                                    >
                                                                        <div className="flex flex-col">
                                                                            <span>{key}</span>
                                                                            {dataType && (
                                                                                <span className="text-[10px] font-normal text-gray-600 normal-case">
                                                                                    ({dataType})
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    </th>
                                                                );
                                                            })}
                                                        </tr>
                                                    </thead>
                                                    <tbody className="bg-white divide-y divide-gray-100">
                                                        {dataSample.map((row, rowIndex) => (
                                                            <tr key={rowIndex} className="hover:bg-blue-50 transition-colors">
                                                                {Object.keys(row).map((key, colIndex) => (
                                                                    <td
                                                                        key={colIndex}
                                                                        className={`px-6 py-4 whitespace-nowrap text-sm ${colIndex === 0 ? 'font-medium text-gray-900' : 'text-gray-700'}`}
                                                                    >
                                                                        {row[key] === null ? (
                                                                            <span className="text-gray-400 italic">null</span>
                                                                        ) : (
                                                                            String(row[key])
                                                                        )}
                                                                    </td>
                                                                ))}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>

                                            {/* Sticky proxy scrollbar */}
                                            <div className="sticky bottom-0 left-0 right-0 bg-gray-50 border-t">
                                                <div
                                                    ref={hProxyRef}
                                                    className="overflow-x-auto"
                                                    style={{ height: 14 }}
                                                    aria-hidden="true"
                                                >
                                                    <div ref={hProxyInnerRef} className="h-3" />
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-full p-12">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-12 w-12 text-gray-300 mb-4"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                                <line x1="3" y1="9" x2="21" y2="9"></line>
                                                <line x1="9" y1="21" x2="9" y2="9"></line>
                                            </svg>
                                            <p className="text-gray-500 text-center">No data available in this table</p>
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex items-center justify-between mt-auto sticky bottom-0">
                                    <p className="text-sm text-gray-600">
                                        Total number of rows showing:{' '}
                                        <span className="font-medium">{dataSample ? dataSample.length : 0}</span>
                                    </p>
                                    {activeTable && (
                                        <p className="text-sm text-gray-600">
                                            Current table: <span className="font-medium">{activeTable}</span>
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ───────────────── Switch-confirmation modal ───────────────── */}
            {switchModal && (
                <div className="relative z-20" role="dialog" aria-modal="true">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
                            {/* header */}
                            <div className="px-6 py-4 border-b flex items-center justify-between">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    Confirm change
                                </h3>
                                <button
                                    onClick={() => setSwitchModal(null)}
                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
                                >
                                    <IconX size={20} strokeWidth={2} />
                                </button>
                            </div>

                            {/* body */}
                            <div className="px-6 py-6 text-sm text-gray-700">
                                {switchModal.type === 'platform' ? (
                                    <>
                                        You’re about to switch to the&nbsp;
                                        <span className="font-medium">{switchModal.option.label}</span>
                                        &nbsp;platform. This will clear the chat window.
                                        <br />
                                        Continue?
                                    </>
                                ) : (
                                    <>
                                        You’re about to switch to table&nbsp;
                                        <span className="font-medium">{switchModal.option.label}</span>.
                                        This will clear the chat window.
                                        <br />
                                        Continue?
                                    </>
                                )}
                            </div>

                            {/* footer */}
                            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end space-x-3">
                                <button
                                    className="px-4 py-2 rounded-md text-sm bg-gray-100 hover:bg-gray-200"
                                    onClick={() => setSwitchModal(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="px-4 py-2 rounded-md text-sm text-white bg-red-600 hover:bg-red-700"
                                    onClick={() => {
                                        applySwitch(switchModal);
                                        setSwitchModal(null);
                                    }}
                                >
                                    Yes, switch
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showHistory && (
                <div className="fixed inset-0 z-40">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={() => setShowHistory(false)}
                    />

                    {/* Drawer */}
                    <aside
                        className="
        absolute right-0 top-0 h-full w-full sm:w-[420px]
        bg-white shadow-2xl border-l
        flex flex-col
      "
                    >
                        {/* Header */}
                        <div className="sticky top-0 bg-gray-100 border-b flex items-center px-3 py-2">
                            <button
                                onClick={() => setShowHistory(false)}
                                className="p-1 rounded hover:bg-gray-200"
                                title="Close"
                            >
                                <FiChevronLeft className="w-5 h-5 text-gray-600" />
                            </button>
                            <h3 className="flex-1 text-center text-sm font-semibold">
                                Chat history
                            </h3>
                            <div className="w-6" /> {/* spacer */}
                        </div>

                        {/* Search */}
                        <div className="sticky top-[42px] bg-white border-b px-3 py-2">
                            <div className="flex items-center bg-gray-100 rounded-md px-3 py-2">
                                <FiSearch className="w-4 h-4 text-gray-500 mr-2" />
                                <input
                                    type="text"
                                    className="flex-1 bg-transparent text-sm focus:outline-none"
                                    placeholder="Search saved queries"
                                    value={historySearch}
                                    onChange={(e) => setHistorySearch(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {filteredHistory.length === 0 ? (
                                <p className="text-xs text-gray-500 italic pt-4">No saved queries.</p>
                            ) : (
                                filteredHistory.map((item) => (
                                    <div
                                        key={item.id}
                                        className="group flex items-start justify-between w-full hover:bg-gray-100 rounded-md px-2 py-1.5"
                                    >
                                        <button
                                            onClick={(e) => handleHistoryClick(e, item)}
                                            className="text-left flex-1"
                                            title="Run this saved query"
                                        >
                                            <p className="text-sm font-medium text-gray-800 capitalize line-clamp-2">
                                                {item.title}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-2">
                                                {new Date(item.timestamp).toLocaleDateString("en-US", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                })},{" "}
                                                {new Date(item.timestamp).toLocaleTimeString("en-US", {
                                                    hour: "numeric",
                                                    minute: "2-digit",
                                                    hour12: true,
                                                }).toLowerCase()}
                                            </p>
                                        </button>

                                        <button
                                            onClick={() => deleteChat(item.id)}
                                            className="p-1.5 rounded hover:bg-red-100 ml-2 flex-shrink-0"
                                            title="Delete"
                                        >
                                            <FiTrash2 className="w-4 h-4 text-red-500" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </aside>
                </div>
            )}


        </div>
    );
};

export default Interact;
